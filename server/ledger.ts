export type LedgerSplit = { userId: number; amountCents: number };
export type LedgerExpense = {
  payerId: number;
  amountCents: number;
  splits: LedgerSplit[];
};
export type ConfirmedAllocation = {
  senderId: number;
  recipientId: number;
  amountCents: number;
};
export type SuggestedRepayment = {
  fromId: number;
  toId: number;
  amountCents: number;
};

function requireValidCents(value: number, label: string) {
  if (!Number.isSafeInteger(value) || value < 0 || value > 2_147_483_647) {
    throw new Error(`${label} must be a supported whole-cent amount.`);
  }
}

/** Derive a group's member net balances from active expenses and confirmed allocations. */
export function calculateGroupLedger(
  memberIds: number[],
  activeExpenses: LedgerExpense[],
  confirmedAllocations: ConfirmedAllocation[] = []
): Record<number, number> {
  if (
    memberIds.length < 1 ||
    new Set(memberIds).size !== memberIds.length ||
    memberIds.some(id => !Number.isSafeInteger(id) || id < 1)
  ) {
    throw new Error("A group ledger requires distinct valid members.");
  }
  const members = new Set(memberIds);
  const net = Object.fromEntries(memberIds.map(id => [id, 0])) as Record<
    number,
    number
  >;

  for (const expense of activeExpenses) {
    requireValidCents(expense.amountCents, "Expense amount");
    if (expense.amountCents < 1 || !members.has(expense.payerId)) {
      throw new Error("An expense payer must be an active group member.");
    }
    if (
      expense.splits.length < 1 ||
      new Set(expense.splits.map(item => item.userId)).size !==
        expense.splits.length
    ) {
      throw new Error("An expense must have distinct participant splits.");
    }
    const splitTotal = expense.splits.reduce((sum, split) => {
      requireValidCents(split.amountCents, "Expense split");
      if (!members.has(split.userId))
        throw new Error("Expense participants must be active group members.");
      return sum + split.amountCents;
    }, 0);
    if (splitTotal !== expense.amountCents) {
      throw new Error("Expense splits must equal the expense total.");
    }
    net[expense.payerId] += expense.amountCents;
    for (const split of expense.splits) net[split.userId] -= split.amountCents;
  }

  for (const allocation of confirmedAllocations) {
    requireValidCents(allocation.amountCents, "Confirmed allocation");
    if (
      allocation.amountCents < 1 ||
      allocation.senderId === allocation.recipientId ||
      !members.has(allocation.senderId) ||
      !members.has(allocation.recipientId)
    ) {
      throw new Error(
        "Confirmed allocations must connect distinct active group members."
      );
    }
    net[allocation.senderId] += allocation.amountCents;
    net[allocation.recipientId] -= allocation.amountCents;
  }

  if (Object.values(net).reduce((sum, cents) => sum + cents, 0) !== 0) {
    throw new Error("Group ledger is not zero-sum.");
  }
  return net;
}

/** Match net debtors to net creditors in stable user-ID order. */
export function suggestGroupRepayments(
  netBalances: Record<number, number>
): SuggestedRepayment[] {
  const entries = Object.entries(netBalances).map(([id, cents]) => {
    if (!Number.isSafeInteger(cents))
      throw new Error("Net balances must be whole cents.");
    return { id: Number(id), cents };
  });
  const debtors = entries
    .filter(entry => entry.cents < 0)
    .sort((a, b) => a.id - b.id)
    .map(entry => ({ id: entry.id, cents: -entry.cents }));
  const creditors = entries
    .filter(entry => entry.cents > 0)
    .sort((a, b) => a.id - b.id)
    .map(entry => ({ id: entry.id, cents: entry.cents }));

  const suggestions: SuggestedRepayment[] = [];
  let debtorIndex = 0;
  let creditorIndex = 0;
  while (debtorIndex < debtors.length && creditorIndex < creditors.length) {
    const debtor = debtors[debtorIndex]!;
    const creditor = creditors[creditorIndex]!;
    const amountCents = Math.min(debtor.cents, creditor.cents);
    suggestions.push({ fromId: debtor.id, toId: creditor.id, amountCents });
    debtor.cents -= amountCents;
    creditor.cents -= amountCents;
    if (debtor.cents === 0) debtorIndex += 1;
    if (creditor.cents === 0) creditorIndex += 1;
  }
  return suggestions;
}
