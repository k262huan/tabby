import { describe, expect, it } from "vitest";
import { calculateSplit, decimalUnits } from "../client/src/lib/splits";
import { calculateMemberNet, seedWorkspace } from "../client/src/lib/tabby";
import { calculatePersistentSplits } from "./expenseSplits";

describe("expense splitting", () => {
  it("allocates percentage remainders deterministically without losing cents", () => {
    expect(
      calculateSplit("10", ["a", "b", "c"], "percentage", {
        a: "33.33",
        b: "33.33",
        c: "33.34",
      })
    ).toEqual({ a: 3.33, b: 3.33, c: 3.34 });
    expect(
      calculateSplit("0.01", ["a", "b"], "percentage", { a: "50", b: "50" })
    ).toEqual({ a: 0.01, b: 0 });
    expect(
      calculateSplit("10", ["a", "b"], "percentage", { a: "0", b: "100" })
    ).toEqual({ a: 0, b: 10 });
  });
  it("ignores excluded participants and preserves selected percentages", () => {
    expect(
      calculateSplit("120", ["maya", "liam"], "percentage", {
        you: "100",
        maya: "25",
        liam: "75",
      })
    ).toEqual({ maya: 30, liam: 90 });
  });
  it("requires complete percentages totalling 100", () => {
    for (const values of [
      { a: "30", b: "60" },
      { a: "60", b: "60" },
      { a: "100", b: "" },
      { a: "-1", b: "101" },
      { a: "50.001", b: "49.999" },
    ]) {
      expect(() =>
        calculateSplit("10", ["a", "b"], "percentage", values)
      ).toThrow();
    }
  });
  it("rejects fractional cents, malformed text and invalid totals", () => {
    for (const amount of ["", "0", "-1", "1.001", "1oops", "Infinity", "1e3"])
      expect(() => calculateSplit(amount, ["a"], "equal")).toThrow();
    expect(() =>
      calculateSplit("1.01", ["a", "b", "c"], "custom", {
        a: ".335",
        b: ".335",
        c: ".33",
      })
    ).toThrow();
    expect(() => calculateSplit("10", [], "equal")).toThrow();
    expect(() => calculateSplit("10", ["a", "a"], "equal")).toThrow();
    expect(() => decimalUnits("99999999999999999999")).toThrow();
  });
  it("preserves equal and exact splits", () => {
    expect(calculateSplit("10", ["a", "b", "c"], "equal")).toEqual({
      a: 3.34,
      b: 3.33,
      c: 3.33,
    });
    expect(
      calculateSplit("10", ["a", "b"], "custom", { a: "2.25", b: "7.75" })
    ).toEqual({ a: 2.25, b: 7.75 });
    expect(() =>
      calculateSplit("10", ["a", "b"], "custom", { a: "2", b: "7" })
    ).toThrow();
  });
  it("preserves zero-sum balances for a payer excluded from the split", () => {
    const w = structuredClone(seedWorkspace);
    w.settlements = [];
    w.expenses = [
      {
        ...w.expenses[0],
        amount: 10,
        payerId: "you",
        participantIds: ["maya", "liam", "zoe"],
        splitType: "percentage",
        shares: calculateSplit("10", ["maya", "liam", "zoe"], "percentage", {
          maya: "33.33",
          liam: "33.33",
          zoe: "33.34",
        }),
      },
    ];
    expect(calculateMemberNet(w)).toEqual({
      you: 10,
      maya: -3.33,
      liam: -3.33,
      zoe: -3.34,
    });
  });

  it("validates and allocates persistent splits using integer cents", () => {
    expect(
      calculatePersistentSplits(1000, [1, 2, 3], { splitType: "equal" })
    ).toEqual([
      { userId: 1, amountCents: 334 },
      { userId: 2, amountCents: 333 },
      { userId: 3, amountCents: 333 },
    ]);
    expect(
      calculatePersistentSplits(1001, [1, 2], {
        splitType: "exact",
        exactShares: [
          { userId: 1, amountCents: 250 },
          { userId: 2, amountCents: 751 },
        ],
      })
    ).toEqual([
      { userId: 1, amountCents: 250 },
      { userId: 2, amountCents: 751 },
    ]);
    expect(
      calculatePersistentSplits(1000, [1, 2, 3], {
        splitType: "percentage",
        percentageShares: [
          { userId: 1, basisPoints: 3333 },
          { userId: 2, basisPoints: 3333 },
          { userId: 3, basisPoints: 3334 },
        ],
      })
    ).toEqual([
      { userId: 1, amountCents: 333 },
      { userId: 2, amountCents: 333 },
      { userId: 3, amountCents: 334 },
    ]);
  });

  it("rejects mismatched participants and inaccurate split totals", () => {
    expect(() =>
      calculatePersistentSplits(100, [1, 2], {
        splitType: "exact",
        exactShares: [{ userId: 1, amountCents: 100 }],
      })
    ).toThrow();
    expect(() =>
      calculatePersistentSplits(100, [1, 2], {
        splitType: "percentage",
        percentageShares: [
          { userId: 1, basisPoints: 5000 },
          { userId: 2, basisPoints: 4000 },
        ],
      })
    ).toThrow();
    expect(() =>
      calculatePersistentSplits(0, [1], { splitType: "equal" })
    ).toThrow();
  });
});
