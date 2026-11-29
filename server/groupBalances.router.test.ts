import { describe, expect, it } from "vitest";
import { groupBalancesRouter } from "./groupBalances";

const context = { req: {} as never, res: {} as never };
const groupId = "f615ec73-52e1-467a-9c84-21c4754d94bf";

describe("database-backed group balances router", () => {
  it("requires authentication", async () => {
    const caller = groupBalancesRouter.createCaller({ ...context, user: null });
    await expect(caller.get({ groupId })).rejects.toMatchObject({
      code: "UNAUTHORIZED",
    });
  });

  it("validates the group ID before database access", async () => {
    const caller = groupBalancesRouter.createCaller({
      ...context,
      user: {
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
      },
    });
    await expect(caller.get({ groupId: "invalid" })).rejects.toMatchObject({
      code: "BAD_REQUEST",
    });
  });
});
