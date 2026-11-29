import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const migration = readFileSync(
  resolve(process.cwd(), "drizzle/0001_shared_workspace_domain.sql"),
  "utf8"
);
const expenseSoftDeleteMigration = readFileSync(
  resolve(process.cwd(), "drizzle/0002_expense_soft_delete.sql"),
  "utf8"
);
const expenseSplitTypeMigration = readFileSync(
  resolve(process.cwd(), "drizzle/0003_expense_split_type.sql"),
  "utf8"
);

describe("shared workspace migration", () => {
  it("creates the required domain tables and extends the existing users table", () => {
    for (const table of [
      "groups",
      "groupMembers",
      "groupInvitations",
      "expenses",
      "expenseSplits",
      "settlementBatches",
      "settlementAllocations",
      "settlementStatusHistory",
      "notifications",
    ]) {
      expect(migration).toContain(`CREATE TABLE \`${table}\``);
    }

    expect(migration).toContain(
      "ALTER TABLE `users` ADD `preferredCurrency` char(3) DEFAULT 'CAD' NOT NULL"
    );
    expect(migration).toContain("ALTER TABLE `users` ADD `avatarUrl`");
    expect(migration).not.toMatch(/DROP TABLE|TRUNCATE|DELETE FROM/i);
  });

  it("uses restrictive foreign keys for financial records", () => {
    expect(migration).toContain("ON DELETE restrict");
    expect(migration).toContain("`amountCents` int unsigned NOT NULL");
  });

  it("adds expense deletion metadata without deleting expense records", () => {
    expect(expenseSoftDeleteMigration).toContain(
      "ALTER TABLE `expenses` ADD `deletedAt` timestamp"
    );
    expect(expenseSoftDeleteMigration).toContain(
      "ALTER TABLE `expenses` ADD `deletedBy` int"
    );
    expect(expenseSoftDeleteMigration).toContain("ON DELETE restrict");
    expect(expenseSoftDeleteMigration).not.toMatch(
      /DROP TABLE|TRUNCATE|DELETE FROM/i
    );
  });

  it("adds a split type with a backward-compatible equal-split default", () => {
    expect(expenseSplitTypeMigration).toContain(
      "ALTER TABLE `expenses` ADD `splitType` enum('equal','exact','percentage') DEFAULT 'equal' NOT NULL"
    );
    expect(expenseSplitTypeMigration).not.toMatch(
      /DROP TABLE|TRUNCATE|DELETE FROM/i
    );
  });
});
