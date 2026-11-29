import { describe, expect, it } from "vitest";
import { expensesRouter } from "./expenses";

const baseContext = { req: {} as never, res: {} as never };
const testUser = {
  id: 7,
  openId: "test-user",
  name: "Test User",
  email: "test@example.invalid",
  loginMethod: "test",
  role: "user" as const,
  preferredCurrency: "CAD",
  avatarUrl: null,
  createdAt: new Date(),
  updatedAt: new Date(),
  lastSignedIn: new Date(),
};
const groupId = "f615ec73-52e1-467a-9c84-21c4754d94bf";
const expenseId = "2d9c632e-8c9b-42dc-b57e-04035ad91b1b";
const validExpense = {
  groupId,
  description: "Coffee",
  amountCents: 1000,
  payerId: 7,
  participantIds: [7],
  splitType: "equal" as const,
  expenseDate: "2026-11-29",
  category: "food" as const,
};

describe("database-backed expenses router", () => {
  it("requires authentication for expense list/create/update/remove", async () => {
    const caller = expensesRouter.createCaller({ ...baseContext, user: null });
    await expect(caller.list({ groupId })).rejects.toMatchObject({
      code: "UNAUTHORIZED",
    });
    await expect(caller.create(validExpense)).rejects.toMatchObject({
      code: "UNAUTHORIZED",
    });
    await expect(
      caller.update({ ...validExpense, expenseId })
    ).rejects.toMatchObject({ code: "UNAUTHORIZED" });
    await expect(caller.remove({ expenseId })).rejects.toMatchObject({
      code: "UNAUTHORIZED",
    });
  });

  it("rejects invalid IDs, amounts, dates, and split payloads before database access", async () => {
    const caller = expensesRouter.createCaller({
      ...baseContext,
      user: testUser,
    });
    await expect(caller.list({ groupId: "bad-id" })).rejects.toMatchObject({
      code: "BAD_REQUEST",
    });
    await expect(caller.remove({ expenseId: "bad-id" })).rejects.toMatchObject({
      code: "BAD_REQUEST",
    });
    await expect(
      caller.create({ ...validExpense, amountCents: 0 })
    ).rejects.toMatchObject({ code: "BAD_REQUEST" });
    await expect(
      caller.create({ ...validExpense, expenseDate: "2026-02-30" })
    ).rejects.toMatchObject({ code: "BAD_REQUEST" });
    await expect(
      caller.create({ ...validExpense, splitType: "exact" })
    ).rejects.toMatchObject({ code: "BAD_REQUEST" });
  });

  it("validates exact cent totals and percentage totals on the server", async () => {
    const caller = expensesRouter.createCaller({
      ...baseContext,
      user: testUser,
    });
    await expect(
      caller.create({
        ...validExpense,
        participantIds: [7, 8],
        splitType: "exact",
        exactShares: [
          { userId: 7, amountCents: 500 },
          { userId: 8, amountCents: 400 },
        ],
      })
    ).rejects.toMatchObject({ code: "BAD_REQUEST" });
    await expect(
      caller.create({
        ...validExpense,
        participantIds: [7, 8],
        splitType: "percentage",
        percentageShares: [
          { userId: 7, basisPoints: 5000 },
          { userId: 8, basisPoints: 4000 },
        ],
      })
    ).rejects.toMatchObject({ code: "BAD_REQUEST" });
  });
});
