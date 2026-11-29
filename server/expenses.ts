import { and, eq, inArray, isNull } from "drizzle-orm";
import { TRPCError } from "@trpc/server";
import { z } from "zod";
import {
  expenseSplits,
  expenses,
  groupMembers,
  groups,
} from "../drizzle/schema";
import { calculatePersistentSplits } from "./expenseSplits";
import { getDb } from "./db";
import { protectedProcedure, router } from "./_core/trpc";

const MAX_AMOUNT_CENTS = 2_147_483_647;
const expenseCategories = [
  "food",
  "transportation",
  "accommodation",
  "shopping",
  "entertainment",
  "groceries",
  "utilities",
  "activities",
  "other",
] as const;

const exactShareSchema = z.object({
  userId: z.number().int().positive(),
  amountCents: z.number().int().min(0).max(MAX_AMOUNT_CENTS),
});
const percentageShareSchema = z.object({
  userId: z.number().int().positive(),
  basisPoints: z.number().int().min(0).max(10_000),
});

const expenseFields = z
  .object({
    description: z.string().trim().min(1).max(240),
    amountCents: z.number().int().min(1).max(MAX_AMOUNT_CENTS),
    payerId: z.number().int().positive(),
    participantIds: z.array(z.number().int().positive()).min(1).max(100),
    splitType: z.enum(["equal", "exact", "percentage"]),
    exactShares: z.array(exactShareSchema).max(100).optional(),
    percentageShares: z.array(percentageShareSchema).max(100).optional(),
    expenseDate: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/)
      .refine(value => {
        const parsed = new Date(`${value}T00:00:00.000Z`);
        return (
          !Number.isNaN(parsed.valueOf()) &&
          parsed.toISOString().slice(0, 10) === value
        );
      }, "Enter a valid calendar date."),
    category: z.enum(expenseCategories).default("other"),
    notes: z.string().trim().max(5000).optional(),
  })
  .strict()
  .superRefine((value, ctx) => {
    if (value.splitType === "exact" && !value.exactShares) {
      ctx.addIssue({
        code: "custom",
        message: "Exact shares are required.",
        path: ["exactShares"],
      });
    }
    if (value.splitType === "exact" && value.percentageShares) {
      ctx.addIssue({
        code: "custom",
        message: "Exact splits do not accept percentage shares.",
        path: ["percentageShares"],
      });
    }
    if (value.splitType === "percentage" && !value.percentageShares) {
      ctx.addIssue({
        code: "custom",
        message: "Percentage shares are required.",
        path: ["percentageShares"],
      });
    }
    if (value.splitType === "percentage" && value.exactShares) {
      ctx.addIssue({
        code: "custom",
        message: "Percentage splits do not accept exact shares.",
        path: ["exactShares"],
      });
    }
    if (
      value.splitType === "equal" &&
      (value.exactShares || value.percentageShares)
    ) {
      ctx.addIssue({
        code: "custom",
        message: "Equal splits do not accept manual shares.",
      });
    }
  });

const createExpenseInput = expenseFields.extend({ groupId: z.string().uuid() });
const updateExpenseInput = expenseFields.extend({
  expenseId: z.string().uuid(),
});
const groupIdInput = z.object({ groupId: z.string().uuid() });
const expenseIdInput = z.object({ expenseId: z.string().uuid() });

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

function calculateSplits(input: z.infer<typeof expenseFields>) {
  try {
    return calculatePersistentSplits(input.amountCents, input.participantIds, {
      splitType: input.splitType,
      exactShares: input.exactShares,
      percentageShares: input.percentageShares,
    });
  } catch (error) {
    throw new TRPCError({
      code: "BAD_REQUEST",
      message:
        error instanceof Error ? error.message : "Invalid expense split.",
    });
  }
}

async function requireGroupMembers(
  executor: { select: (...args: any[]) => any },
  groupId: string,
  requestedIds: number[]
) {
  const uniqueIds = [...new Set(requestedIds)];
  const rows = await executor
    .select({ userId: groupMembers.userId, role: groupMembers.role })
    .from(groupMembers)
    .where(
      and(
        eq(groupMembers.groupId, groupId),
        inArray(groupMembers.userId, uniqueIds),
        isNull(groupMembers.leftAt)
      )
    );
  if (rows.length !== uniqueIds.length) {
    throw new TRPCError({
      code: "BAD_REQUEST",
      message: "Payer and participants must be active members of this group.",
    });
  }
  return rows as { userId: number; role: "owner" | "admin" | "member" }[];
}

async function requireWritableGroup(
  executor: { select: (...args: any[]) => any },
  groupId: string
) {
  const [group] = await executor
    .select({
      id: groups.id,
      currency: groups.currency,
      archivedAt: groups.archivedAt,
    })
    .from(groups)
    .where(eq(groups.id, groupId))
    .limit(1);
  if (!group)
    throw new TRPCError({ code: "NOT_FOUND", message: "Group not found." });
  if (group.archivedAt)
    throw new TRPCError({
      code: "FORBIDDEN",
      message: "Archived groups are read-only.",
    });
  return group;
}

async function requireExpenseEditor(
  executor: { select: (...args: any[]) => any },
  groupId: string,
  userId: number,
  expense: { createdBy: number; payerId: number }
) {
  const [membership] = await executor
    .select({ role: groupMembers.role })
    .from(groupMembers)
    .where(
      and(
        eq(groupMembers.groupId, groupId),
        eq(groupMembers.userId, userId),
        isNull(groupMembers.leftAt)
      )
    )
    .limit(1);
  if (!membership)
    throw new TRPCError({
      code: "FORBIDDEN",
      message: "You are not an active member of this group.",
    });
  if (
    userId !== expense.createdBy &&
    userId !== expense.payerId &&
    membership.role !== "owner" &&
    membership.role !== "admin"
  ) {
    throw new TRPCError({
      code: "FORBIDDEN",
      message:
        "Only the expense creator, payer, or a group admin can modify this expense.",
    });
  }
  return membership;
}

function splitRows(
  expenseId: string,
  splits: ReturnType<typeof calculatePersistentSplits>,
  splitType: "equal" | "exact" | "percentage",
  input: z.infer<typeof expenseFields>
) {
  return splits.map(split => ({
    expenseId,
    userId: split.userId,
    amountCents: split.amountCents,
    percentageBasisPoints:
      splitType === "percentage"
        ? (input.percentageShares?.find(share => share.userId === split.userId)
            ?.basisPoints ?? null)
        : null,
  }));
}

export const expensesRouter = router({
  list: protectedProcedure.input(groupIdInput).query(async ({ ctx, input }) => {
    const db = await requireDatabase();
    return db.transaction(async tx => {
      await requireGroupMembers(tx, input.groupId, [ctx.user.id]);
      const records = await tx
        .select()
        .from(expenses)
        .where(
          and(eq(expenses.groupId, input.groupId), isNull(expenses.deletedAt))
        )
        .orderBy(expenses.expenseDate, expenses.createdAt);
      if (records.length === 0) return [];
      const ids = records.map(record => record.id);
      const splitRecords = await tx
        .select()
        .from(expenseSplits)
        .where(inArray(expenseSplits.expenseId, ids));
      const splitsByExpense = new Map<string, typeof splitRecords>();
      for (const split of splitRecords) {
        const current = splitsByExpense.get(split.expenseId) ?? [];
        current.push(split);
        splitsByExpense.set(split.expenseId, current);
      }
      return records.map(record => ({
        ...record,
        splits: splitsByExpense.get(record.id) ?? [],
      }));
    });
  }),

  create: protectedProcedure
    .input(createExpenseInput)
    .mutation(async ({ ctx, input }) => {
      const splits = calculateSplits(input);
      const db = await requireDatabase();
      const id = crypto.randomUUID();
      const now = new Date();
      const currency = await db.transaction(async tx => {
        const group = await requireWritableGroup(tx, input.groupId);
        await requireGroupMembers(tx, input.groupId, [
          ctx.user.id,
          input.payerId,
          ...input.participantIds,
        ]);
        await tx.insert(expenses).values({
          id,
          groupId: input.groupId,
          createdBy: ctx.user.id,
          payerId: input.payerId,
          description: input.description,
          amountCents: input.amountCents,
          currency: group.currency,
          splitType: input.splitType,
          expenseDate: input.expenseDate,
          category: input.category,
          notes: input.notes ?? null,
        });
        await tx
          .insert(expenseSplits)
          .values(splitRows(id, splits, input.splitType, input));
        return group.currency;
      });
      return {
        id,
        createdBy: ctx.user.id,
        ...input,
        currency,
        splits,
        createdAt: now,
      };
    }),

  update: protectedProcedure
    .input(updateExpenseInput)
    .mutation(async ({ ctx, input }) => {
      const { expenseId, ...fields } = input;
      const splits = calculateSplits(fields);
      const db = await requireDatabase();
      await db.transaction(async tx => {
        const [existing] = await tx
          .select()
          .from(expenses)
          .where(eq(expenses.id, expenseId))
          .limit(1)
          .for("update");
        if (!existing || existing.deletedAt)
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "Expense not found.",
          });
        await requireExpenseEditor(tx, existing.groupId, ctx.user.id, existing);
        await requireWritableGroup(tx, existing.groupId);
        await requireGroupMembers(tx, existing.groupId, [
          ctx.user.id,
          fields.payerId,
          ...fields.participantIds,
        ]);
        await tx
          .update(expenses)
          .set({
            payerId: fields.payerId,
            description: fields.description,
            amountCents: fields.amountCents,
            splitType: fields.splitType,
            expenseDate: fields.expenseDate,
            category: fields.category,
            notes: fields.notes ?? null,
          })
          .where(eq(expenses.id, expenseId));
        await tx
          .delete(expenseSplits)
          .where(eq(expenseSplits.expenseId, expenseId));
        await tx
          .insert(expenseSplits)
          .values(splitRows(expenseId, splits, fields.splitType, fields));
      });
      return { success: true } as const;
    }),

  remove: protectedProcedure
    .input(expenseIdInput)
    .mutation(async ({ ctx, input }) => {
      const db = await requireDatabase();
      const now = new Date();
      await db.transaction(async tx => {
        const [existing] = await tx
          .select()
          .from(expenses)
          .where(eq(expenses.id, input.expenseId))
          .limit(1)
          .for("update");
        if (!existing || existing.deletedAt)
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "Expense not found.",
          });
        await requireExpenseEditor(tx, existing.groupId, ctx.user.id, existing);
        await requireWritableGroup(tx, existing.groupId);
        await tx
          .update(expenses)
          .set({ deletedAt: now, deletedBy: ctx.user.id })
          .where(eq(expenses.id, input.expenseId));
      });
      return { success: true, deletedAt: now } as const;
    }),
});
