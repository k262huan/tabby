import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  obligations,
  reserved,
  submitBatch,
  transitionBatch,
} from "@/lib/balances";
import { decimalUnits } from "@/lib/splits";
import {
  CURRENT_MEMBER_ID,
  memberById,
  money,
  newId,
  type Workspace,
} from "@/lib/tabby";

type Props = {
  workspace: Workspace;
  onChange: (workspace: Workspace) => void;
  onHistory: () => void;
  onNotifications: () => void;
};
export default function PersonBalances({
  workspace,
  onChange,
  onHistory,
  onNotifications,
}: Props) {
  const [recipient, setRecipient] = useState<string | null>(null);
  const [amounts, setAmounts] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const debts = obligations(workspace).filter(
    item => item.fromId === CURRENT_MEMBER_ID || item.toId === CURRENT_MEMBER_ID
  );
  const people = [
    ...new Set(
      debts.map(item =>
        item.fromId === CURRENT_MEMBER_ID ? item.toId : item.fromId
      )
    ),
  ];
  const selectedDebts = debts.filter(
    item => item.fromId === CURRENT_MEMBER_ID && item.toId === recipient
  );
  const name = (id: string) =>
    id === CURRENT_MEMBER_ID ? "You" : memberById(workspace, id).name;
  const groupName = (id: string) =>
    workspace.groups.find(group => group.id === id)?.name ?? "Unknown group";
  const available = (item: (typeof debts)[number]) =>
    Math.max(0, item.cents - reserved(workspace, item));
  const total = Object.values(amounts).reduce((sum, value) => {
    try {
      return sum + decimalUnits(value);
    } catch {
      return sum;
    }
  }, 0);
  function submit() {
    try {
      const allocations = Object.entries(amounts).map(([groupId, value]) => ({
        groupId,
        cents: decimalUnits(value),
      }));
      const now = new Date();
      onChange(
        submitBatch(workspace, {
          id: newId("repayment"),
          fromId: CURRENT_MEMBER_ID,
          toId: recipient!,
          currency: "CAD",
          status: "pending",
          allocations,
          date: `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`,
        })
      );
      setRecipient(null);
      setError("");
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Check the repayment amounts."
      );
    }
  }
  function transition(
    id: string,
    status: "confirmed" | "cancelled" | "rejected"
  ) {
    try {
      onChange(transitionBatch(workspace, id, status));
      setError("");
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Unable to update repayment."
      );
    }
  }
  return (
    <>
      <section className="page-heading">
        <div>
          <p className="eyebrow">People, not spreadsheets</p>
          <h1>Balances</h1>
          <p className="lede">Suggested repayments across your groups · CAD</p>
        </div>
        <div className="flex flex-wrap gap-2 balance-header-actions">
          <button className="button button-outline" onClick={onNotifications}>
            Notifications (
            {workspace.notifications?.filter(item => !item.read).length ?? 0})
          </button>
          <button className="button button-outline" onClick={onHistory}>
            Payment history
          </button>
        </div>
      </section>
      <section className="finance-summary">
        <div className="finance-stat">
          <span>You owe</span>
          <strong className="negative-text">
            {money(
              debts
                .filter(item => item.fromId === CURRENT_MEMBER_ID)
                .reduce((sum, item) => sum + item.cents, 0) / 100
            )}
          </strong>
          <small>Across all groups · CAD</small>
        </div>
        <div className="finance-stat">
          <span>Owed to you</span>
          <strong className="positive-text">
            {money(
              debts
                .filter(item => item.toId === CURRENT_MEMBER_ID)
                .reduce((sum, item) => sum + item.cents, 0) / 100
            )}
          </strong>
          <small>Across all groups · CAD</small>
        </div>
      </section>
      <div className="section-intro">
        <h2>Balances by person</h2>
        <p>Choose a person to combine repayments across groups.</p>
      </div>
      {error && !recipient && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
      <section className="person-balance-grid">
        {!people.length && (
          <div className="panel p-6">
            <h2>All settled</h2>
            <p>No outstanding balances with other people.</p>
          </div>
        )}
        {people.map(id => {
          const outgoing = debts.filter(
            item => item.fromId === CURRENT_MEMBER_ID && item.toId === id
          );
          const incoming = debts.filter(
            item => item.toId === CURRENT_MEMBER_ID && item.fromId === id
          );
          const outgoingCents = outgoing.reduce(
            (sum, item) => sum + item.cents,
            0
          );
          const incomingCents = incoming.reduce(
            (sum, item) => sum + item.cents,
            0
          );
          const netCents = outgoingCents - incomingCents;
          return (
            <article className="panel person-balance-card" key={id}>
              <div className="person-card-heading">
                <span className="person-monogram" aria-hidden="true">
                  {name(id)
                    .split(" ")
                    .map(part => part[0])
                    .slice(0, 2)
                    .join("")}
                </span>
                <h3>{name(id)}</h3>
              </div>
              <p className="person-totals">
                You owe{" "}
                {money(
                  outgoing.reduce((sum, item) => sum + item.cents, 0) / 100
                )}{" "}
                · Owes you{" "}
                {money(
                  incoming.reduce((sum, item) => sum + item.cents, 0) / 100
                )}
              </p>
              <ul className="allocation-list">
                {[...outgoing, ...incoming].map(item => (
                  <li key={`${item.groupId}:${item.fromId}`}>
                    <strong>{groupName(item.groupId)}</strong> ·{" "}
                    {item.fromId === CURRENT_MEMBER_ID ? "You owe" : "Owes you"}{" "}
                    {money(item.cents / 100)}
                    {reserved(workspace, item) > 0 && (
                      <span>
                        {" "}
                        · {money(reserved(workspace, item) / 100)} pending
                      </span>
                    )}
                  </li>
                ))}
              </ul>
              {outgoing.length > 0 && (
                <button
                  className="button button-dark"
                  disabled={!outgoing.some(item => available(item) > 0)}
                  onClick={() => {
                    setRecipient(id);
                    setAmounts(
                      Object.fromEntries(
                        outgoing
                          .filter(item => available(item) > 0)
                          .map(item => [
                            item.groupId,
                            (available(item) / 100).toFixed(2),
                          ])
                      )
                    );
                    setError("");
                  }}
                >
                  Repay
                </button>
              )}
            </article>
          );
        })}
      </section>
      <section className="panel pending-panel">
        <h2 className="text-xl font-semibold">Awaiting confirmation</h2>
        <p className="field-hint">
          Simulate the recipient's receipt to finish a pending demo repayment.
        </p>
        {!workspace.repaymentBatches?.some(
          batch => batch.status === "pending"
        ) && (
          <p className="quiet-empty">
            You're up to date. No repayments need confirmation.
          </p>
        )}
        {workspace.repaymentBatches
          ?.filter(batch => batch.status === "pending")
          .map(batch => (
            <article key={batch.id} className="border-t py-4 mt-3">
              <strong>
                {name(batch.fromId)} → {name(batch.toId)} ·{" "}
                {money(
                  batch.allocations.reduce((sum, item) => sum + item.cents, 0) /
                    100
                )}
              </strong>
              <p>
                {batch.status === "pending"
                  ? "Pending confirmation"
                  : batch.status === "confirmed"
                    ? "Confirmed (simulated)"
                    : batch.status === "rejected"
                      ? "Payment not received (simulated)"
                      : "Cancelled"}{" "}
                · {batch.date}
              </p>
              <ul>
                {batch.allocations.map(item => (
                  <li key={item.groupId}>
                    {groupName(item.groupId)}: {money(item.cents / 100)}
                  </li>
                ))}
              </ul>
              {batch.status === "pending" && (
                <div className="flex flex-wrap gap-2 mt-3">
                  <button
                    className="button button-soft"
                    onClick={() => transition(batch.id, "confirmed")}
                  >
                    Simulate receipt by {name(batch.toId)}
                  </button>
                  <button
                    className="button button-outline"
                    onClick={() => transition(batch.id, "cancelled")}
                  >
                    Cancel request
                  </button>
                  <button
                    className="button button-outline"
                    onClick={() => transition(batch.id, "rejected")}
                  >
                    Simulate payment not received
                  </button>
                </div>
              )}
            </article>
          ))}
        <button className="button button-outline" onClick={onHistory}>
          View payment history
        </button>
      </section>
      <p className="finance-footnote">
        Repayments are recorded here; no money is transferred. Receipt
        confirmation is simulated in this demo.
      </p>
      {recipient && (
        <Dialog
          open
          onOpenChange={open => {
            if (!open) {
              setRecipient(null);
              setError("");
            }
          }}
        >
          <DialogContent className="repayment-dialog">
            <DialogHeader>
              <DialogTitle>Repay {name(recipient)}</DialogTitle>
              <DialogDescription>
                Select group amounts for one demo repayment. Balances stay
                outstanding until simulated receipt.
              </DialogDescription>
            </DialogHeader>
            <button
              className="button button-outline repayment-select-all"
              onClick={() =>
                setAmounts(
                  Object.fromEntries(
                    selectedDebts
                      .filter(item => available(item) > 0)
                      .map(item => [
                        item.groupId,
                        (available(item) / 100).toFixed(2),
                      ])
                  )
                )
              }
            >
              Select all available
            </button>
            <div className="form-stack repayment-group-list">
              {selectedDebts.map(item => (
                <div key={item.groupId} className="border-b pb-3">
                  <label className="repayment-group-toggle">
                    <input
                      type="checkbox"
                      checked={item.groupId in amounts}
                      disabled={available(item) <= 0}
                      onChange={event =>
                        setAmounts(current => {
                          const next = { ...current };
                          if (event.target.checked)
                            next[item.groupId] = (
                              available(item) / 100
                            ).toFixed(2);
                          else delete next[item.groupId];
                          return next;
                        })
                      }
                    />
                    {groupName(item.groupId)}
                  </label>
                  <p className="field-hint repayment-available">
                    Available: {money(available(item) / 100)}
                  </p>
                  {item.groupId in amounts && (
                    <label className="repayment-amount">
                      Amount for {groupName(item.groupId)}
                      <input
                        inputMode="decimal"
                        value={amounts[item.groupId]}
                        onChange={event =>
                          setAmounts(current => ({
                            ...current,
                            [item.groupId]: event.target.value,
                          }))
                        }
                      />
                    </label>
                  )}
                </div>
              ))}
            </div>
            <div className="repayment-total">
              <span>Total repayment</span>
              <strong>{money(total / 100)} CAD</strong>
            </div>
            {error && (
              <p className="form-error" role="alert">
                {error}
              </p>
            )}
            <button
              className="button button-dark repayment-submit"
              disabled={!Object.keys(amounts).length}
              onClick={submit}
            >
              Mark as sent (demo)
            </button>
          </DialogContent>
        </Dialog>
      )}
    </>
  );
}
