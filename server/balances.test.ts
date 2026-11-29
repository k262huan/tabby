import { describe, it, expect } from "vitest";
import {
  obligations,
  reserved,
  submitBatch,
  transitionBatch,
} from "../client/src/lib/balances";
import {
  calculateMemberNet,
  seedWorkspace,
  type RepaymentBatch,
} from "../client/src/lib/tabby";
import { calculateGroupLedger, suggestGroupRepayments } from "./ledger";
function fixture() {
  const w = structuredClone(seedWorkspace);
  w.groups = w.groups
    .filter(g => g.id !== "roomies")
    .map(g => ({ ...g, memberIds: ["you", "maya"] }));
  w.settlements = [];
  w.repaymentBatches = [];
  w.expenses = w.groups.map(g => ({
    ...seedWorkspace.expenses[0],
    id: g.id,
    groupId: g.id,
    amount: 100,
    payerId: "maya",
    participantIds: ["you", "maya"],
    shares: { you: 50, maya: 50 },
  }));
  return w;
}
function batch(): RepaymentBatch {
  return {
    id: "batch",
    fromId: "you",
    toId: "maya",
    currency: "CAD",
    date: "2026-11-29",
    status: "pending",
    allocations: [
      { groupId: "japan-trip", cents: 5000 },
      { groupId: "house-dinners", cents: 5000 },
    ],
  };
}
describe("combined demo repayments", () => {
  it("aggregates two $50 obligations and reserves pending amounts without clearing debt", () => {
    const w = submitBatch(fixture(), batch());
    expect(obligations(w).map(x => x.cents)).toEqual([5000, 5000]);
    expect(calculateMemberNet(w).you).toBe(-100);
    expect(reserved(w, obligations(w)[0])).toBe(5000);
  });
  it("confirms once with separate group allocations", () => {
    const w = transitionBatch(
      submitBatch(fixture(), batch()),
      "batch",
      "confirmed"
    );
    expect(w.repaymentBatches).toHaveLength(1);
    expect(w.settlements).toHaveLength(2);
    expect(calculateMemberNet(w).you).toBe(0);
    expect(calculateMemberNet(w, "japan-trip").you).toBe(0);
    expect(() => transitionBatch(w, "batch", "confirmed")).toThrow();
  });
  it("supports $70 partial repayment leaving $30", () => {
    const b = batch();
    b.allocations[1].cents = 2000;
    const w = transitionBatch(submitBatch(fixture(), b), b.id, "confirmed");
    expect(calculateMemberNet(w).you).toBe(-30);
    expect(calculateMemberNet(w, "house-dinners").you).toBe(-30);
  });
  it("cancellation releases reservations and preserves debt", () => {
    const w = transitionBatch(
      submitBatch(fixture(), batch()),
      "batch",
      "cancelled"
    );
    expect(calculateMemberNet(w).you).toBe(-100);
    expect(w.settlements).toHaveLength(0);
    expect(reserved(w, obligations(w)[0])).toBe(0);
  });
  it("rejects duplicate submissions, overpayment and duplicate group allocation", () => {
    const w = submitBatch(fixture(), batch());
    expect(() => submitBatch(w, batch())).toThrow();
    expect(() => submitBatch(w, { ...batch(), id: "another" })).toThrow();
    const b = batch();
    b.allocations[0].cents = 5001;
    expect(() => submitBatch(fixture(), b)).toThrow();
    b.allocations = [
      { groupId: "japan-trip", cents: 100 },
      { groupId: "japan-trip", cents: 100 },
    ];
    expect(() => submitBatch(fixture(), b)).toThrow();
  });
  it("detects changed expenses before confirmation without partially applying", () => {
    const w = submitBatch(fixture(), batch());
    w.expenses = w.expenses.filter(e => e.groupId !== "house-dinners");
    expect(() => transitionBatch(w, "batch", "confirmed")).toThrow();
    expect(w.settlements).toHaveLength(0);
    expect(w.repaymentBatches![0].status).toBe("pending");
  });
  it("keeps opposite group directions separate", () => {
    const w = fixture();
    w.expenses[1].payerId = "you";
    const debts = obligations(w);
    expect(debts).toHaveLength(2);
    expect(debts.map(d => [d.fromId, d.toId, d.cents])).toEqual([
      ["you", "maya", 5000],
      ["maya", "you", 5000],
    ]);
  });
  it("rejects invalid participants, currencies and fractional allocations", () => {
    for (const b of [
      { ...batch(), toId: "liam" },
      { ...batch(), fromId: "maya" },
      { ...batch(), currency: "USD" as "CAD" },
      { ...batch(), allocations: [{ groupId: "japan-trip", cents: 0.5 }] },
    ])
      expect(() => submitBatch(fixture(), b)).toThrow();
  });
});

describe("demo repayment notifications", () => {
  it("rejects without clearing debt and releases pending allocations", () => {
    const pending = submitBatch(fixture(), batch());
    expect(pending.notifications?.[0]).toMatchObject({
      recipientId: "maya",
      read: false,
    });
    const rejected = transitionBatch(pending, "batch", "rejected");
    expect(calculateMemberNet(rejected).you).toBe(-100);
    expect(rejected.settlements).toHaveLength(0);
    expect(reserved(rejected, obligations(rejected)[0])).toBe(0);
    expect(rejected.notifications?.[0]).toMatchObject({
      recipientId: "you",
      read: false,
    });
    expect(() => transitionBatch(rejected, "batch", "confirmed")).toThrow();
    expect(rejected.notifications).toHaveLength(2);
  });
  it("notifies the sender on receipt and the recipient on cancellation", () => {
    const pending = submitBatch(fixture(), batch());
    expect(
      transitionBatch(pending, "batch", "confirmed").notifications?.[0]
        .recipientId
    ).toBe("you");
    expect(
      transitionBatch(pending, "batch", "cancelled").notifications?.[0]
        .recipientId
    ).toBe("maya");
  });
});

describe("server group ledger", () => {
  it("calculates integer-cent balances and deterministic repayment suggestions", () => {
    const net = calculateGroupLedger(
      [1, 2, 3],
      [
        {
          payerId: 1,
          amountCents: 1000,
          splits: [
            { userId: 1, amountCents: 500 },
            { userId: 2, amountCents: 300 },
            { userId: 3, amountCents: 200 },
          ],
        },
      ]
    );
    expect(net).toEqual({ 1: 500, 2: -300, 3: -200 });
    expect(suggestGroupRepayments(net)).toEqual([
      { fromId: 2, toId: 1, amountCents: 300 },
      { fromId: 3, toId: 1, amountCents: 200 },
    ]);
  });

  it("applies only confirmed allocations and preserves group zero-sum", () => {
    const net = calculateGroupLedger(
      [1, 2, 3],
      [
        {
          payerId: 1,
          amountCents: 1000,
          splits: [
            { userId: 1, amountCents: 500 },
            { userId: 2, amountCents: 300 },
            { userId: 3, amountCents: 200 },
          ],
        },
      ],
      [{ senderId: 2, recipientId: 1, amountCents: 100 }]
    );
    expect(net).toEqual({ 1: 400, 2: -200, 3: -200 });
    expect(Object.values(net).reduce((sum, value) => sum + value, 0)).toBe(0);
  });

  it("rejects incorrect expense totals, inactive members, and invalid allocations", () => {
    expect(() =>
      calculateGroupLedger(
        [1, 2],
        [
          {
            payerId: 1,
            amountCents: 100,
            splits: [{ userId: 2, amountCents: 99 }],
          },
        ]
      )
    ).toThrow();
    expect(() =>
      calculateGroupLedger(
        [1, 2],
        [
          {
            payerId: 1,
            amountCents: 100,
            splits: [{ userId: 3, amountCents: 100 }],
          },
        ]
      )
    ).toThrow();
    expect(() =>
      calculateGroupLedger(
        [1, 2],
        [],
        [{ senderId: 1, recipientId: 3, amountCents: 10 }]
      )
    ).toThrow();
  });
});
