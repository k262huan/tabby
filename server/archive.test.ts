import { describe, expect, it } from "vitest";
import {
  seedWorkspace,
  setGroupArchived,
  calculateMemberNet,
} from "../client/src/lib/tabby";

describe("group archiving", () => {
  it("preserves balances, records and other groups through archive and restore", () => {
    const workspace = structuredClone(seedWorkspace);
    const archived = setGroupArchived(workspace, "japan-trip", true);
    expect(
      archived.groups.find(group => group.id === "japan-trip")?.archived
    ).toBe(true);
    expect(archived.expenses).toBe(workspace.expenses);
    expect(archived.settlements).toBe(workspace.settlements);
    expect(calculateMemberNet(archived)).toEqual(calculateMemberNet(workspace));
    expect(
      workspace.groups.find(group => group.id === "japan-trip")?.archived
    ).toBeUndefined();
    const restored = setGroupArchived(archived, "japan-trip", false);
    expect(
      restored.groups.find(group => group.id === "japan-trip")?.archived
    ).toBe(false);
    expect(restored.groups.find(group => group.id === "roomies")).toBe(
      workspace.groups.find(group => group.id === "roomies")
    );
  });
  it("rejects unknown groups without changing the workspace", () => {
    expect(() => setGroupArchived(seedWorkspace, "missing", true)).toThrow(
      "Group not found"
    );
  });
});
