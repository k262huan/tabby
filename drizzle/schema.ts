import {
  char,
  date,
  index,
  int,
  mysqlEnum,
  mysqlTable,
  text,
  timestamp,
  uniqueIndex,
  varchar,
} from "drizzle-orm/mysql-core";

/**
 * Core user table backing the existing Manus OAuth flow. Keep the OAuth
 * identifier stable; product records reference this table's numeric id.
 */
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  preferredCurrency: char("preferredCurrency", { length: 3 })
    .default("CAD")
    .notNull(),
  avatarUrl: varchar("avatarUrl", { length: 2048 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

export const groups = mysqlTable(
  "groups",
  {
    id: varchar("id", { length: 36 }).primaryKey(),
    createdBy: int("createdBy")
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }),
    name: varchar("name", { length: 80 }).notNull(),
    emoji: varchar("emoji", { length: 32 }).notNull().default("👥"),
    type: varchar("type", { length: 32 }).notNull().default("Other"),
    format: mysqlEnum("format", ["temporary", "ongoing"])
      .notNull()
      .default("ongoing"),
    description: varchar("description", { length: 1000 }),
    currency: char("currency", { length: 3 }).notNull().default("CAD"),
    archivedAt: timestamp("archivedAt"),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  },
  table => [index("groups_created_by_idx").on(table.createdBy)]
);

export const groupMembers = mysqlTable(
  "groupMembers",
  {
    id: int("id").autoincrement().primaryKey(),
    groupId: varchar("groupId", { length: 36 })
      .notNull()
      .references(() => groups.id, { onDelete: "restrict" }),
    userId: int("userId")
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }),
    role: mysqlEnum("role", ["owner", "admin", "member"])
      .notNull()
      .default("member"),
    joinedAt: timestamp("joinedAt").defaultNow().notNull(),
    leftAt: timestamp("leftAt"),
  },
  table => [
    uniqueIndex("group_members_group_user_uq").on(table.groupId, table.userId),
    index("group_members_user_idx").on(table.userId),
  ]
);

export const groupInvitations = mysqlTable(
  "groupInvitations",
  {
    id: varchar("id", { length: 36 }).primaryKey(),
    groupId: varchar("groupId", { length: 36 })
      .notNull()
      .references(() => groups.id, { onDelete: "restrict" }),
    createdBy: int("createdBy")
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }),
    tokenHash: char("tokenHash", { length: 64 }).notNull().unique(),
    expiresAt: timestamp("expiresAt").notNull(),
    revokedAt: timestamp("revokedAt"),
    acceptedBy: int("acceptedBy").references(() => users.id, {
      onDelete: "restrict",
    }),
    acceptedAt: timestamp("acceptedAt"),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
  },
  table => [
    index("group_invitations_group_idx").on(table.groupId),
    index("group_invitations_expiry_idx").on(table.expiresAt),
  ]
);

export const expenses = mysqlTable(
  "expenses",
  {
    id: varchar("id", { length: 36 }).primaryKey(),
    groupId: varchar("groupId", { length: 36 })
      .notNull()
      .references(() => groups.id, { onDelete: "restrict" }),
    createdBy: int("createdBy")
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }),
    payerId: int("payerId")
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }),
    description: varchar("description", { length: 240 }).notNull(),
    amountCents: int("amountCents", { unsigned: true }).notNull(),
    currency: char("currency", { length: 3 }).notNull(),
    splitType: mysqlEnum("splitType", ["equal", "exact", "percentage"])
      .notNull()
      .default("equal"),
    expenseDate: date("expenseDate", { mode: "string" }).notNull(),
    category: varchar("category", { length: 32 }).notNull().default("other"),
    notes: text("notes"),
    deletedAt: timestamp("deletedAt"),
    deletedBy: int("deletedBy").references(() => users.id, {
      onDelete: "restrict",
    }),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  },
  table => [
    index("expenses_group_date_idx").on(table.groupId, table.expenseDate),
    index("expenses_payer_idx").on(table.payerId),
  ]
);

export const expenseSplits = mysqlTable(
  "expenseSplits",
  {
    id: int("id").autoincrement().primaryKey(),
    expenseId: varchar("expenseId", { length: 36 })
      .notNull()
      .references(() => expenses.id, { onDelete: "restrict" }),
    userId: int("userId")
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }),
    amountCents: int("amountCents", { unsigned: true }).notNull(),
    percentageBasisPoints: int("percentageBasisPoints", { unsigned: true }),
  },
  table => [
    uniqueIndex("expense_splits_expense_user_uq").on(
      table.expenseId,
      table.userId
    ),
    index("expense_splits_user_idx").on(table.userId),
  ]
);

export const settlementBatches = mysqlTable(
  "settlementBatches",
  {
    id: varchar("id", { length: 36 }).primaryKey(),
    senderId: int("senderId")
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }),
    recipientId: int("recipientId")
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }),
    currency: char("currency", { length: 3 }).notNull(),
    totalCents: int("totalCents", { unsigned: true }).notNull(),
    status: mysqlEnum("status", [
      "pending",
      "confirmed",
      "rejected",
      "cancelled",
    ])
      .notNull()
      .default("pending"),
    paymentMethod: varchar("paymentMethod", { length: 80 }),
    note: text("note"),
    decisionReason: text("decisionReason"),
    submittedAt: timestamp("submittedAt").defaultNow().notNull(),
    confirmedAt: timestamp("confirmedAt"),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  },
  table => [
    index("settlement_batches_sender_status_idx").on(
      table.senderId,
      table.status
    ),
    index("settlement_batches_recipient_status_idx").on(
      table.recipientId,
      table.status
    ),
  ]
);

export const settlementAllocations = mysqlTable(
  "settlementAllocations",
  {
    id: int("id").autoincrement().primaryKey(),
    batchId: varchar("batchId", { length: 36 })
      .notNull()
      .references(() => settlementBatches.id, { onDelete: "restrict" }),
    groupId: varchar("groupId", { length: 36 })
      .notNull()
      .references(() => groups.id, { onDelete: "restrict" }),
    amountCents: int("amountCents", { unsigned: true }).notNull(),
  },
  table => [
    uniqueIndex("settlement_allocations_batch_group_uq").on(
      table.batchId,
      table.groupId
    ),
    index("settlement_allocations_group_idx").on(table.groupId),
  ]
);

export const settlementStatusHistory = mysqlTable(
  "settlementStatusHistory",
  {
    id: int("id").autoincrement().primaryKey(),
    batchId: varchar("batchId", { length: 36 })
      .notNull()
      .references(() => settlementBatches.id, { onDelete: "restrict" }),
    actorId: int("actorId")
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }),
    previousStatus: mysqlEnum("previousStatus", [
      "pending",
      "confirmed",
      "rejected",
      "cancelled",
    ]),
    newStatus: mysqlEnum("newStatus", [
      "pending",
      "confirmed",
      "rejected",
      "cancelled",
    ]).notNull(),
    reason: text("reason"),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
  },
  table => [index("settlement_status_batch_idx").on(table.batchId)]
);

export const notifications = mysqlTable(
  "notifications",
  {
    id: varchar("id", { length: 36 }).primaryKey(),
    userId: int("userId")
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }),
    kind: mysqlEnum("kind", [
      "group_invitation",
      "payment_confirmation",
      "payment_confirmed",
      "payment_rejected",
      "payment_cancelled",
    ]).notNull(),
    title: varchar("title", { length: 160 }).notNull(),
    body: varchar("body", { length: 500 }).notNull(),
    referenceType: varchar("referenceType", { length: 32 }),
    referenceId: varchar("referenceId", { length: 36 }),
    dedupeKey: char("dedupeKey", { length: 64 }).notNull().unique(),
    readAt: timestamp("readAt"),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
  },
  table => [
    index("notifications_user_read_created_idx").on(
      table.userId,
      table.readAt,
      table.createdAt
    ),
  ]
);

// Foreign keys and indexes are defined above; records with financial history
// are deliberately restrictive on delete so application code must preserve them.
export const schema = {
  users,
  groups,
  groupMembers,
  groupInvitations,
  expenses,
  expenseSplits,
  settlementBatches,
  settlementAllocations,
  settlementStatusHistory,
  notifications,
};

export type GroupRecord = typeof groups.$inferSelect;
export type NewGroupRecord = typeof groups.$inferInsert;
export type ExpenseRecord = typeof expenses.$inferSelect;
export type NewExpenseRecord = typeof expenses.$inferInsert;
export type SettlementBatchRecord = typeof settlementBatches.$inferSelect;
export type NewSettlementBatchRecord = typeof settlementBatches.$inferInsert;
