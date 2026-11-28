import { describe, expect, it } from "vitest";
import {
  buildEqualShares,
  calculateMemberNet,
  inviteLink,
  personalBalances,
  seedWorkspace,
  sharesTotal,
  type Workspace,
} from "../client/src/lib/tabby";

function fixture(): Workspace {
  const w = structuredClone(seedWorkspace);
  w.expenses = [
    {
      id: "e",
      groupId: w.groups[0].id,
      description: "Dinner",
      amount: 100,
      date: "2026-01-01",
      payerId: "maya",
      participantIds: ["you", "maya"],
      shares: { you: 50, maya: 50 },
      category: "food",
      splitType: "equal",
    },
  ];
  w.settlements = [];
  return w;
}

describe("expense balances", () => {
  it("reduces debt on partial repayment and clears both balances on full repayment", () => {
    const w = fixture();
    expect(calculateMemberNet(w)).toMatchObject({ you: -50, maya: 50 });
    w.settlements.push({
      id: "s",
      groupId: w.groups[0].id,
      fromId: "you",
      toId: "maya",
      amount: 20,
      date: "2026-01-02",
      note: "",
    });
    expect(calculateMemberNet(w)).toMatchObject({ you: -30, maya: 30 });
    w.settlements[0].amount = 50;
    expect(calculateMemberNet(w)).toMatchObject({ you: 0, maya: 0 });
    expect(personalBalances(w)).toEqual({ youOwe: 0, owedToYou: 0 });
  });
  it("keeps debts and receivables in different groups visible", () => {
    const w = fixture();
    w.expenses.push({
      ...w.expenses[0],
      id: "other",
      groupId: w.groups[1].id,
      payerId: "you",
    });
    expect(calculateMemberNet(w).you).toBe(0);
    expect(personalBalances(w)).toEqual({ youOwe: 50, owedToYou: 50 });
    expect(calculateMemberNet(w, w.groups[0].id).you).toBe(-50);
    expect(calculateMemberNet(w, w.groups[1].id).you).toBe(50);
  });
  it("does not apply another group's repayments to the selected group", () => {
    const w = fixture();
    w.settlements.push({
      id: "s",
      groupId: w.groups[1].id,
      fromId: "you",
      toId: "maya",
      amount: 20,
      date: "2026-01-02",
      note: "",
    });
    expect(calculateMemberNet(w, w.groups[0].id).you).toBe(-50);
    expect(
      Object.values(calculateMemberNet(w)).reduce((a, b) => a + b, 0)
    ).toBe(0);
  });
  it("recomputes balances after expense edits and deletion", () => {
    const w = fixture();
    w.expenses[0].amount = 60;
    w.expenses[0].shares = { you: 30, maya: 30 };
    expect(calculateMemberNet(w).you).toBe(-30);
    w.expenses = [];
    expect(calculateMemberNet(w).you).toBe(0);
  });
  it("preserves every cent in equal splits", () => {
    const shares = buildEqualShares(10, ["you", "maya", "liam"]);
    expect(shares).toEqual({ you: 3.34, maya: 3.33, liam: 3.33 });
    expect(sharesTotal(shares)).toBe(10);
  });
  it("builds invitation links using the actual host and encoded code", () => {
    expect(inviteLink("https://preview.example", "A B/1")).toBe(
      "https://preview.example/join/A%20B%2F1"
    );
  });
});
