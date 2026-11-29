import { describe, expect, it } from "vitest";
import { memberHasGroupHistory, seedWorkspace } from "../client/src/lib/tabby";

describe("group membership history", () => {
  it("protects a member even after their balance is settled", () => {
    const workspace = structuredClone(seedWorkspace);
    workspace.settlements = [];
    expect(memberHasGroupHistory(workspace, "japan-trip", "maya")).toBe(true);
  });
  it("protects repayment-only participants", () => {
    const workspace = structuredClone(seedWorkspace);
    workspace.expenses = [];
    expect(memberHasGroupHistory(workspace, "japan-trip", "maya")).toBe(true);
    expect(memberHasGroupHistory(workspace, "japan-trip", "you")).toBe(true);
  });
  it("allows removing a member with no history in this group", () => {
    expect(memberHasGroupHistory(seedWorkspace, "roomies", "maya")).toBe(false);
    expect(memberHasGroupHistory(seedWorkspace, "house-dinners", "zoe")).toBe(
      false
    );
  });
});
