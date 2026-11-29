import { describe, expect, it } from "vitest";
import { groupsRouter } from "./groups";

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

describe("database-backed groups router", () => {
  it("requires authentication to list groups", async () => {
    const caller = groupsRouter.createCaller({ ...baseContext, user: null });
    await expect(caller.list()).rejects.toMatchObject({ code: "UNAUTHORIZED" });
  });

  it("requires authentication to create groups", async () => {
    const caller = groupsRouter.createCaller({ ...baseContext, user: null });
    await expect(caller.create({ name: "Weekend trip" })).rejects.toMatchObject(
      { code: "UNAUTHORIZED" }
    );
  });

  it("validates group names before attempting database access", async () => {
    const caller = groupsRouter.createCaller({
      ...baseContext,
      user: testUser,
    });
    await expect(caller.create({ name: "  " })).rejects.toMatchObject({
      code: "BAD_REQUEST",
    });
    await expect(caller.create({ name: "x".repeat(81) })).rejects.toMatchObject(
      { code: "BAD_REQUEST" }
    );
  });

  it("requires authentication for invitation acceptance", async () => {
    const caller = groupsRouter.createCaller({ ...baseContext, user: null });
    await expect(
      caller.acceptInvitation({ token: "a".repeat(32) })
    ).rejects.toMatchObject({
      code: "UNAUTHORIZED",
    });
  });

  it("requires authentication for invitation creation and revocation", async () => {
    const caller = groupsRouter.createCaller({ ...baseContext, user: null });
    const groupId = "f615ec73-52e1-467a-9c84-21c4754d94bf";
    await expect(caller.createInvitation({ groupId })).rejects.toMatchObject({
      code: "UNAUTHORIZED",
    });
    await expect(
      caller.revokeInvitation({ invitationId: groupId })
    ).rejects.toMatchObject({
      code: "UNAUTHORIZED",
    });
  });

  it("rejects malformed invitation inputs before database access", async () => {
    const caller = groupsRouter.createCaller({
      ...baseContext,
      user: testUser,
    });
    await expect(
      caller.createInvitation({ groupId: "not-a-uuid" })
    ).rejects.toMatchObject({
      code: "BAD_REQUEST",
    });
    await expect(
      caller.acceptInvitation({ token: "short" })
    ).rejects.toMatchObject({
      code: "BAD_REQUEST",
    });
    await expect(
      caller.revokeInvitation({ invitationId: "not-a-uuid" })
    ).rejects.toMatchObject({
      code: "BAD_REQUEST",
    });
  });
});
