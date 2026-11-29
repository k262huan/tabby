import { and, eq, inArray, isNull } from "drizzle-orm";
import { TRPCError } from "@trpc/server";
import { z } from "zod";
import {
  expenseSplits,
  expenses,
  groupMembers,
  groups,
  settlementAllocations,
  settlementBatches,
  users,
} from "../drizzle/schema";
import { calculateGroupLedger, suggestGroupRepayments } from "./ledger";
import { getDb } from "./db";
import { protectedProcedure, router } from "./_core/trpc";

const groupInput = z.object({ groupId: z.string().uuid() });

function requireDatabase() {
  return getDb().then(db => {
    if (!db) {
      throw new TRPCError({
        code: "SERVICE_UNAVAILABLE",
        message: "Tabby database is not configured.",
      });
    }
    return db;
  });
}

export const groupBalancesRouter = router({
  get: protectedProcedure.input(groupInput).query(async ({ ctx, input }) => {
    const db = await requireDatabase();
    // Expense headers, split rows and settlement rows must come from one
    // consistent snapshot to avoid transient mixed-ledger calculations.
    return db.transaction(async tx => {
      const [membership] = await tx
        .select({ id: groupMembers.id })
        .from(groupMembers)
        .where(
          and(
            eq(groupMembers.groupId, input.groupId),
            eq(groupMembers.userId, ctx.user.id),
            isNull(groupMembers.leftAt)
          )
        )
        .limit(1);
      if (!membership) {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "You are not an active member of this group.",
        });
      }

      const [group] = await tx
        .select({ id: groups.id, name: groups.name, currency: groups.currency })
        .from(groups)
        .where(eq(groups.id, input.groupId))
        .limit(1);
      if (!group) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Group not found." });
      }

      // Include former members because their historical balances remain part
      // of the group's financial record.
      const members = await tx
        .select({
          userId: groupMembers.userId,
          role: groupMembers.role,
          leftAt: groupMembers.leftAt,
          name: users.name,
          avatarUrl: users.avatarUrl,
        })
        .from(groupMembers)
        .innerJoin(users, eq(groupMembers.userId, users.id))
        .where(eq(groupMembers.groupId, input.groupId));
      const memberIds = members.map(member => member.userId);

      const expenseRecords = await tx
        .select({
          id: expenses.id,
          payerId: expenses.payerId,
          amountCents: expenses.amountCents,
        })
        .from(expenses)
        .where(
          and(eq(expenses.groupId, input.groupId), isNull(expenses.deletedAt))
        );
      const expenseIds = expenseRecords.map(expense => expense.id);
      const splitRecords = expenseIds.length
        ? await tx
            .select({
              expenseId: expenseSplits.expenseId,
              userId: expenseSplits.userId,
              amountCents: expenseSplits.amountCents,
            })
            .from(expenseSplits)
            .where(inArray(expenseSplits.expenseId, expenseIds))
        : [];
      const splitsByExpense = new Map<
        string,
        { userId: number; amountCents: number }[]
      >();
      for (const split of splitRecords) {
        const existing = splitsByExpense.get(split.expenseId) ?? [];
        existing.push({ userId: split.userId, amountCents: split.amountCents });
        splitsByExpense.set(split.expenseId, existing);
      }

      const allocationRows = await tx
        .select({
          senderId: settlementBatches.senderId,
          recipientId: settlementBatches.recipientId,
          amountCents: settlementAllocations.amountCents,
          status: settlementBatches.status,
        })
        .from(settlementAllocations)
        .innerJoin(
          settlementBatches,
          eq(settlementAllocations.batchId, settlementBatches.id)
        )
        .where(eq(settlementAllocations.groupId, input.groupId));
      const confirmedAllocations = allocationRows
        .filter(allocation => allocation.status === "confirmed")
        .map(({ senderId, recipientId, amountCents }) => ({
          senderId,
          recipientId,
          amountCents,
        }));
      const pendingAllocations = allocationRows.filter(
        allocation => allocation.status === "pending"
      );

      let netBalances: Record<number, number>;
      try {
        netBalances = calculateGroupLedger(
          memberIds,
          expenseRecords.map(expense => ({
            payerId: expense.payerId,
            amountCents: expense.amountCents,
            splits: splitsByExpense.get(expense.id) ?? [],
          })),
          confirmedAllocations
        );
      } catch (error) {
        console.error("[Group ledger] Invalid financial records", {
          groupId: input.groupId,
          error: error instanceof Error ? error.message : "Unknown error",
        });
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "This group's balances could not be calculated safely.",
        });
      }

      const settlements = suggestGroupRepayments(netBalances).map(
        suggestion => {
          const reservedCents = pendingAllocations
            .filter(
              item =>
                item.senderId === suggestion.fromId &&
                item.recipientId === suggestion.toId
            )
            .reduce((sum, item) => sum + item.amountCents, 0);
          const reserved = Math.min(suggestion.amountCents, reservedCents);
          return {
            ...suggestion,
            reservedCents: reserved,
            availableCents: suggestion.amountCents - reserved,
          };
        }
      );

      return {
        group,
        currency: group.currency,
        members: members.map(member => ({
          userId: member.userId,
          role: member.role,
          active: member.leftAt === null,
          name: member.name,
          avatarUrl: member.avatarUrl,
          netCents: netBalances[member.userId] ?? 0,
        })),
        settlements,
      };
    });
  }),
});
