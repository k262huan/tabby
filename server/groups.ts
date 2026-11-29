import { and, desc, eq, isNull } from "drizzle-orm";
import { TRPCError } from "@trpc/server";
import { createHash, randomBytes } from "node:crypto";
import { z } from "zod";
import { groupInvitations, groupMembers, groups } from "../drizzle/schema";
import { getDb } from "./db";
import { protectedProcedure, router } from "./_core/trpc";

const createGroupInput = z.object({
  name: z.string().trim().min(1).max(80),
  emoji: z.string().trim().min(1).max(32).default("👥"),
  type: z
    .enum([
      "Trip",
      "Friends",
      "Siblings",
      "Family",
      "Roommates",
      "Colleagues",
      "Event",
      "Other",
    ])
    .default("Other"),
  format: z.enum(["temporary", "ongoing"]).default("ongoing"),
  description: z.string().trim().max(1000).optional(),
});

const invitationInput = z.object({
  groupId: z.string().uuid(),
  expiresInDays: z.number().int().min(1).max(30).default(7),
});

const acceptInvitationInput = z.object({
  token: z.string().min(32).max(128),
});

const revokeInvitationInput = z.object({
  invitationId: z.string().uuid(),
});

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

export const groupsRouter = router({
  list: protectedProcedure.query(async ({ ctx }) => {
    const db = await requireDatabase();
    return db
      .select({
        id: groups.id,
        name: groups.name,
        emoji: groups.emoji,
        type: groups.type,
        format: groups.format,
        description: groups.description,
        currency: groups.currency,
        archivedAt: groups.archivedAt,
        createdAt: groups.createdAt,
        role: groupMembers.role,
      })
      .from(groupMembers)
      .innerJoin(groups, eq(groupMembers.groupId, groups.id))
      .where(
        and(eq(groupMembers.userId, ctx.user.id), isNull(groupMembers.leftAt))
      )
      .orderBy(desc(groups.createdAt));
  }),

  create: protectedProcedure
    .input(createGroupInput)
    .mutation(async ({ ctx, input }) => {
      const db = await requireDatabase();
      const groupId = crypto.randomUUID();
      const group = {
        id: groupId,
        createdBy: ctx.user.id,
        name: input.name,
        emoji: input.emoji,
        type: input.type,
        format: input.format,
        description: input.description || null,
        currency: "CAD",
      } as const;

      await db.transaction(async tx => {
        await tx.insert(groups).values(group);
        await tx.insert(groupMembers).values({
          groupId,
          userId: ctx.user.id,
          role: "owner",
        });
      });

      return { ...group, archivedAt: null };
    }),

  createInvitation: protectedProcedure
    .input(invitationInput)
    .mutation(async ({ ctx, input }) => {
      const db = await requireDatabase();
      const [membership] = await db
        .select({ role: groupMembers.role })
        .from(groupMembers)
        .where(
          and(
            eq(groupMembers.groupId, input.groupId),
            eq(groupMembers.userId, ctx.user.id),
            isNull(groupMembers.leftAt)
          )
        )
        .limit(1);
      if (!membership || !["owner", "admin"].includes(membership.role)) {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "Only group admins can invite members.",
        });
      }

      const [group] = await db
        .select({ archivedAt: groups.archivedAt })
        .from(groups)
        .where(eq(groups.id, input.groupId))
        .limit(1);
      if (!group || group.archivedAt) {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "Invitations cannot be created for an archived group.",
        });
      }

      const token = randomBytes(32).toString("base64url");
      const expiresAt = new Date(Date.now() + input.expiresInDays * 86_400_000);
      const id = crypto.randomUUID();
      await db.insert(groupInvitations).values({
        id,
        groupId: input.groupId,
        createdBy: ctx.user.id,
        tokenHash: createHash("sha256").update(token).digest("hex"),
        expiresAt,
      });
      // The plaintext token is returned once; only its hash is persisted.
      return { id, token, expiresAt };
    }),

  revokeInvitation: protectedProcedure
    .input(revokeInvitationInput)
    .mutation(async ({ ctx, input }) => {
      const db = await requireDatabase();
      const [invitation] = await db
        .select({
          id: groupInvitations.id,
          groupId: groupInvitations.groupId,
          revokedAt: groupInvitations.revokedAt,
          acceptedAt: groupInvitations.acceptedAt,
        })
        .from(groupInvitations)
        .where(eq(groupInvitations.id, input.invitationId))
        .limit(1);
      if (!invitation) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Invitation not found.",
        });
      }
      const [membership] = await db
        .select({ role: groupMembers.role })
        .from(groupMembers)
        .where(
          and(
            eq(groupMembers.groupId, invitation.groupId),
            eq(groupMembers.userId, ctx.user.id),
            isNull(groupMembers.leftAt)
          )
        )
        .limit(1);
      if (!membership || !["owner", "admin"].includes(membership.role)) {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "Only group admins can revoke invitations.",
        });
      }
      if (invitation.revokedAt || invitation.acceptedAt) {
        throw new TRPCError({
          code: "CONFLICT",
          message: "This invitation is no longer active.",
        });
      }
      await db
        .update(groupInvitations)
        .set({ revokedAt: new Date() })
        .where(
          and(
            eq(groupInvitations.id, invitation.id),
            isNull(groupInvitations.revokedAt),
            isNull(groupInvitations.acceptedAt)
          )
        );
      return { success: true } as const;
    }),

  acceptInvitation: protectedProcedure
    .input(acceptInvitationInput)
    .mutation(async ({ ctx, input }) => {
      const db = await requireDatabase();
      const tokenHash = createHash("sha256").update(input.token).digest("hex");
      return db.transaction(async tx => {
        const [invitation] = await tx
          .select()
          .from(groupInvitations)
          .where(eq(groupInvitations.tokenHash, tokenHash))
          .limit(1)
          .for("update");
        const now = new Date();
        if (
          !invitation ||
          invitation.revokedAt ||
          invitation.acceptedAt ||
          invitation.expiresAt <= now
        ) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "This invitation is invalid, expired, or already used.",
          });
        }

        const [group] = await tx
          .select({
            id: groups.id,
            name: groups.name,
            archivedAt: groups.archivedAt,
          })
          .from(groups)
          .where(eq(groups.id, invitation.groupId))
          .limit(1);
        if (!group || group.archivedAt) {
          throw new TRPCError({
            code: "FORBIDDEN",
            message: "This group is unavailable.",
          });
        }

        const [priorMembership] = await tx
          .select({ id: groupMembers.id, leftAt: groupMembers.leftAt })
          .from(groupMembers)
          .where(
            and(
              eq(groupMembers.groupId, invitation.groupId),
              eq(groupMembers.userId, ctx.user.id)
            )
          )
          .limit(1)
          .for("update");
        if (priorMembership?.leftAt) {
          await tx
            .update(groupMembers)
            .set({ leftAt: null, joinedAt: now })
            .where(eq(groupMembers.id, priorMembership.id));
        } else if (!priorMembership) {
          await tx.insert(groupMembers).values({
            groupId: invitation.groupId,
            userId: ctx.user.id,
            role: "member",
          });
        }

        await tx
          .update(groupInvitations)
          .set({ acceptedBy: ctx.user.id, acceptedAt: now })
          .where(eq(groupInvitations.id, invitation.id));
        return { groupId: group.id, groupName: group.name };
      });
    }),
});
