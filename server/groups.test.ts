import { describe, expect, it } from "vitest";
import {
  memberHasGroupHistory,
  seedWorkspace,
  setGroupArchived,
} from "../client/src/lib/tabby";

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

describe("group archiving", () => {
  it("marks a group archived without deleting its financial history", () => {
    const workspace = structuredClone(seedWorkspace);
    const archived = setGroupArchived(workspace, "japan-trip", "2026-11-29");

    expect(
      archived.groups.find(group => group.id === "japan-trip")?.archivedAt
    ).toBe("2026-11-29");
    expect(archived.expenses).toEqual(workspace.expenses);
    expect(archived.settlements).toEqual(workspace.settlements);
  });

  it("restores an archived group without changing its history", () => {
    const archived = setGroupArchived(
      structuredClone(seedWorkspace),
      "japan-trip",
      "2026-11-29"
    );
    const restored = setGroupArchived(archived, "japan-trip");

    expect(
      restored.groups.find(group => group.id === "japan-trip")?.archivedAt
    ).toBeUndefined();
    expect(restored.expenses).toEqual(archived.expenses);
    expect(restored.settlements).toEqual(archived.settlements);
  });
});
