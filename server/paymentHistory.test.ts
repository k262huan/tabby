import { describe, expect, it } from "vitest";
import {
  filterPayments,
  paymentHistory,
} from "../client/src/lib/paymentHistory";
import { seedWorkspace, type Workspace } from "../client/src/lib/tabby";

function fixture(): Workspace {
  return {
    ...structuredClone(seedWorkspace),
    repaymentBatches: [
      {
        id: "combined",
        fromId: "you",
        toId: "maya",
        status: "confirmed",
        currency: "CAD",
        date: "2026-11-29",
        allocations: [
          { groupId: "japan-trip", cents: 5000 },
          { groupId: "roomies", cents: 2000 },
        ],
      },
    ],
    settlements: [
      {
        id: "allocation",
        batchId: "combined",
        fromId: "you",
        toId: "maya",
        amount: 50,
        groupId: "japan-trip",
        date: "2026-11-29",
        note: "",
      },
      {
        id: "old",
        fromId: "maya",
        toId: "you",
        amount: 10,
        groupId: "roomies",
        date: "2026-11-28",
        note: "Cash",
      },
    ],
  };
}
describe("payment history", () => {
  it("lists combined payments once while preserving legacy entries and allocations", () => {
    const records = paymentHistory(fixture());
    expect(records).toHaveLength(2);
    expect(
      records[0].allocations.reduce((sum, item) => sum + item.cents, 0)
    ).toBe(7000);
    expect(records[1]).toMatchObject({
      legacy: true,
      note: "Cash",
      status: "confirmed",
    });
  });
  it("combines direction, group and status filters without shrinking payment totals", () => {
    const records = paymentHistory(fixture());
    const filtered = filterPayments(records, {
      direction: "outgoing",
      group: "roomies",
      status: "confirmed",
    });
    expect(filtered.map(item => item.id)).toEqual(["combined"]);
    expect(filtered[0].allocations).toHaveLength(2);
    expect(
      filterPayments(records, {
        direction: "incoming",
        group: "all",
        status: "all",
      }).map(item => item.id)
    ).toEqual(["old"]);
    expect(
      filterPayments(records, {
        direction: "all",
        group: "all",
        status: "pending",
      })
    ).toEqual([]);
  });
});
