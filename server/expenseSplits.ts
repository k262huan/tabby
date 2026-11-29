export type PersistentSplitType = "equal" | "exact" | "percentage";

export type ExactShareInput = {
  userId: number;
  amountCents: number;
};

export type PercentageShareInput = {
  userId: number;
  basisPoints: number;
};

export type SplitInputs = {
  splitType: PersistentSplitType;
  exactShares?: ExactShareInput[];
  percentageShares?: PercentageShareInput[];
};

const MAX_AMOUNT_CENTS = 2_147_483_647;
const BASIS_POINT_TOTAL = 10_000;

function assertDistinctMemberIds(memberIds: number[]) {
  if (
    memberIds.length < 1 ||
    memberIds.length > 100 ||
    memberIds.some(id => !Number.isSafeInteger(id) || id < 1) ||
    new Set(memberIds).size !== memberIds.length
  ) {
    throw new Error("Choose between 1 and 100 distinct valid participants.");
  }
}

function assertSameParticipants(memberIds: number[], inputIds: number[]) {
  if (
    inputIds.length !== memberIds.length ||
    new Set(inputIds).size !== inputIds.length ||
    memberIds.some(id => !inputIds.includes(id))
  ) {
    throw new Error(
      "Split details must match the selected participants exactly."
    );
  }
}

/**
 * Calculate durable expense contributions without floating-point money values.
 * For equal and percentage remainder cents, selected participant order is the
 * deterministic tie-breaker.
 */
export function calculatePersistentSplits(
  amountCents: number,
  participantIds: number[],
  input: SplitInputs
): ExactShareInput[] {
  if (
    !Number.isSafeInteger(amountCents) ||
    amountCents < 1 ||
    amountCents > MAX_AMOUNT_CENTS
  ) {
    throw new Error("Expense amount is outside the supported range.");
  }
  assertDistinctMemberIds(participantIds);

  if (input.splitType === "equal") {
    const each = Math.floor(amountCents / participantIds.length);
    let remainder = amountCents % participantIds.length;
    return participantIds.map(userId => ({
      userId,
      amountCents: each + (remainder-- > 0 ? 1 : 0),
    }));
  }

  if (input.splitType === "exact") {
    const shares = input.exactShares ?? [];
    assertSameParticipants(
      participantIds,
      shares.map(share => share.userId)
    );
    if (
      shares.some(
        share =>
          !Number.isSafeInteger(share.amountCents) ||
          share.amountCents < 0 ||
          share.amountCents > amountCents
      ) ||
      shares.reduce((sum, share) => sum + share.amountCents, 0) !== amountCents
    ) {
      throw new Error(
        "Exact shares must be non-negative whole cents that sum to the expense total."
      );
    }
    const byUser = new Map(
      shares.map(share => [share.userId, share.amountCents])
    );
    return participantIds.map(userId => ({
      userId,
      amountCents: byUser.get(userId)!,
    }));
  }

  const shares = input.percentageShares ?? [];
  assertSameParticipants(
    participantIds,
    shares.map(share => share.userId)
  );
  if (
    shares.some(
      share =>
        !Number.isSafeInteger(share.basisPoints) ||
        share.basisPoints < 0 ||
        share.basisPoints > BASIS_POINT_TOTAL
    ) ||
    shares.reduce((sum, share) => sum + share.basisPoints, 0) !==
      BASIS_POINT_TOTAL
  ) {
    throw new Error(
      "Percentage shares must use basis points and total exactly 100%."
    );
  }

  const basisPointsByUser = new Map(
    shares.map(share => [share.userId, share.basisPoints])
  );
  const allocated = participantIds.map((userId, order) => {
    const product = amountCents * basisPointsByUser.get(userId)!;
    return {
      userId,
      order,
      amountCents: Math.floor(product / BASIS_POINT_TOTAL),
      remainder: product % BASIS_POINT_TOTAL,
    };
  });
  let remaining =
    amountCents - allocated.reduce((sum, share) => sum + share.amountCents, 0);
  const remainderOrder = [...allocated].sort(
    (a, b) => b.remainder - a.remainder || a.order - b.order
  );
  for (let index = 0; index < remaining; index += 1) {
    remainderOrder[index]!.amountCents += 1;
  }
  return allocated.map(({ userId, amountCents: cents }) => ({
    userId,
    amountCents: cents,
  }));
}
