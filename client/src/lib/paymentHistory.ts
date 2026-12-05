import {
  CURRENT_MEMBER_ID,
  type RepaymentBatch,
  type Workspace,
} from "./tabby";

export type PaymentRecord = {
  id: string;
  fromId: string;
  toId: string;
  date: string;
  status: RepaymentBatch["status"];
  legacy: boolean;
  note: string;
  allocations: { groupId: string; cents: number }[];
};

export function paymentHistory(workspace: Workspace): PaymentRecord[] {
  return [
    ...(workspace.repaymentBatches ?? []).map(batch => ({
      ...batch,
      legacy: false,
      note: "",
    })),
    ...workspace.settlements
      .filter(item => !item.batchId)
      .map(item => ({
        id: item.id,
        fromId: item.fromId,
        toId: item.toId,
        date: item.date,
        status: "confirmed" as const,
        legacy: true,
        note: item.title
          ? `${item.title}${item.note ? ` · ${item.note}` : ""}`
          : item.note,
        allocations: [
          { groupId: item.groupId, cents: Math.round(item.amount * 100) },
        ],
      })),
  ].sort((a, b) => b.date.localeCompare(a.date) || a.id.localeCompare(b.id));
}

export function filterPayments(
  records: PaymentRecord[],
  filters: {
    status: string;
    direction: string;
    group: string;
  }
) {
  return records.filter(
    item =>
      (filters.status === "all" || item.status === filters.status) &&
      (filters.direction === "all" ||
        (filters.direction === "incoming" && item.toId === CURRENT_MEMBER_ID) ||
        (filters.direction === "outgoing" &&
          item.fromId === CURRENT_MEMBER_ID)) &&
      (filters.group === "all" ||
        item.allocations.some(
          allocation => allocation.groupId === filters.group
        ))
  );
}
