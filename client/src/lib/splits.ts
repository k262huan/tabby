import type { SplitType } from "./tabby";

// Decimal text is converted to integer cents/basis points before arithmetic.
export function decimalUnits(value: string): number {
  const text = value.trim();
  if (!/^(?:\d+|\d*\.\d{1,2})$/.test(text)) {
    throw new Error(
      "Use a non-negative number with at most two decimal places."
    );
  }
  const [whole, fraction = ""] = text.split(".");
  const units = Number(whole || "0") * 100 + Number(fraction.padEnd(2, "0"));
  if (!Number.isSafeInteger(units))
    throw new Error("This amount is too large.");
  return units;
}

export function calculateSplit(
  totalText: string,
  ids: string[],
  type: SplitType,
  values: Record<string, string> = {}
) {
  const cents = decimalUnits(totalText);
  if (cents <= 0) throw new Error("Enter an amount greater than $0.");
  if (!ids.length || new Set(ids).size !== ids.length)
    throw new Error("Select at least one unique participant.");
  if (type === "custom") {
    const amounts = ids.map(id => decimalUnits(values[id] ?? ""));
    if (
      amounts.reduce((sum, value) => sum + BigInt(value), 0n) !== BigInt(cents)
    )
      throw new Error("Exact amounts must add up to the expense total.");
    return Object.fromEntries(
      ids.map((id, index) => [id, amounts[index] / 100])
    );
  }
  const weights =
    type === "percentage"
      ? ids.map(id => decimalUnits(values[id] ?? ""))
      : ids.map(() => 1);
  if (
    type === "percentage" &&
    (weights.some(value => value > 10000) ||
      weights.reduce((sum, value) => sum + value, 0) !== 10000)
  ) {
    throw new Error(
      "Percentages must total exactly 100% (up to two decimal places each)."
    );
  }
  const denominator = BigInt(weights.reduce((sum, value) => sum + value, 0));
  const portions = weights.map((weight, index) => {
    const numerator = BigInt(cents) * BigInt(weight);
    return {
      index,
      cents: Number(numerator / denominator),
      remainder: numerator % denominator,
    };
  });
  const remaining = cents - portions.reduce((sum, item) => sum + item.cents, 0);
  const ranked = [...portions].sort((a, b) =>
    a.remainder === b.remainder
      ? a.index - b.index
      : a.remainder > b.remainder
        ? -1
        : 1
  );
  for (let index = 0; index < remaining; index++) ranked[index].cents++;
  return Object.fromEntries(
    ids.map((id, index) => [id, portions[index].cents / 100])
  );
}
