import {
  calculateMemberNet,
  CURRENT_MEMBER_ID,
  type RepaymentBatch,
  type Workspace,
} from "./tabby";

export type Obligation = {
  groupId: string;
  fromId: string;
  toId: string;
  cents: number;
  currency: "CAD";
};

// A stable greedy matching of each group's net positions. Opposite directions in
// different groups stay separate. These are suggestions, not original IOUs.
export function obligations(workspace: Workspace): Obligation[] {
  const result: Obligation[] = [];
  for (const group of workspace.groups) {
    const nets = calculateMemberNet(workspace, group.id);
    const debtors = group.memberIds
      .filter(id => nets[id] < 0)
      .sort()
      .map(id => ({ id, cents: -Math.round(nets[id] * 100) }));
    const creditors = group.memberIds
      .filter(id => nets[id] > 0)
      .sort()
      .map(id => ({ id, cents: Math.round(nets[id] * 100) }));
    let debtor = 0,
      creditor = 0;
    while (debtor < debtors.length && creditor < creditors.length) {
      const from = debtors[debtor],
        to = creditors[creditor];
      const cents = Math.min(from.cents, to.cents);
      result.push({
        groupId: group.id,
        fromId: from.id,
        toId: to.id,
        cents,
        currency: group.currency ?? "CAD",
      });
      from.cents -= cents;
      to.cents -= cents;
      if (!from.cents) debtor++;
      if (!to.cents) creditor++;
    }
  }
  return result;
}

export function reserved(
  workspace: Workspace,
  obligation: Obligation,
  excludingBatch?: string
) {
  return (workspace.repaymentBatches ?? [])
    .filter(
      batch =>
        batch.status === "pending" &&
        batch.id !== excludingBatch &&
        batch.fromId === obligation.fromId &&
        batch.toId === obligation.toId &&
        batch.currency === obligation.currency
    )
    .flatMap(batch => batch.allocations)
    .filter(item => item.groupId === obligation.groupId)
    .reduce((sum, item) => sum + item.cents, 0);
}

function validate(
  workspace: Workspace,
  batch: RepaymentBatch,
  excludingBatch?: string
) {
  if (
    batch.fromId !== CURRENT_MEMBER_ID ||
    batch.fromId === batch.toId ||
    !batch.allocations.length
  )
    throw new Error("Choose a person you owe and at least one group.");
  if (
    new Set(batch.allocations.map(item => item.groupId)).size !==
    batch.allocations.length
  )
    throw new Error("A group can only be selected once.");
  const current = obligations(workspace);
  for (const allocation of batch.allocations) {
    const debt = current.find(
      item =>
        item.groupId === allocation.groupId &&
        item.fromId === batch.fromId &&
        item.toId === batch.toId &&
        item.currency === batch.currency
    );
    if (
      !debt ||
      !Number.isSafeInteger(allocation.cents) ||
      allocation.cents <= 0 ||
      allocation.cents > debt.cents - reserved(workspace, debt, excludingBatch)
    ) {
      throw new Error(
        "Balances changed or this amount is already reserved. Cancel this request and select the available balances again."
      );
    }
  }
}

export function submitBatch(
  workspace: Workspace,
  batch: RepaymentBatch
): Workspace {
  if ((workspace.repaymentBatches ?? []).some(item => item.id === batch.id))
    throw new Error("This repayment has already been submitted.");
  if (batch.status !== "pending")
    throw new Error("New repayments must be pending.");
  validate(workspace, batch);
  return {
    ...workspace,
    repaymentBatches: [batch, ...(workspace.repaymentBatches ?? [])],
    notifications: [
      {
        id: `${batch.id}:pending`,
        batchId: batch.id,
        recipientId: batch.toId,
        message: "Payment sent — awaiting your receipt confirmation.",
        read: false,
      },
      ...(workspace.notifications ?? []),
    ],
  };
}

export function transitionBatch(
  workspace: Workspace,
  id: string,
  status: "confirmed" | "cancelled" | "rejected"
): Workspace {
  const batch = workspace.repaymentBatches?.find(item => item.id === id);
  if (!batch || batch.status !== "pending")
    throw new Error("This repayment is no longer pending.");
  if (status === "confirmed") validate(workspace, batch, id);
  return {
    ...workspace,
    repaymentBatches: workspace.repaymentBatches!.map(item =>
      item.id === id ? { ...item, status } : item
    ),
    notifications: [
      {
        id: `${id}:${status}`,
        batchId: id,
        recipientId: status === "cancelled" ? batch.toId : batch.fromId,
        message:
          status === "confirmed"
            ? "Payment receipt confirmed (simulated)."
            : status === "rejected"
              ? "Payment not received (simulated). Your balance remains outstanding."
              : "Pending repayment cancelled.",
        read: false,
      },
      ...(workspace.notifications ?? []),
    ],
    settlements:
      status !== "confirmed"
        ? workspace.settlements
        : [
            ...batch.allocations.map(item => ({
              id: `${id}:${item.groupId}`,
              batchId: id,
              groupId: item.groupId,
              fromId: batch.fromId,
              toId: batch.toId,
              amount: item.cents / 100,
              date: batch.date,
              note: "Combined demo repayment",
            })),
            ...workspace.settlements,
          ],
  };
}
