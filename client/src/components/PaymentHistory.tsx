import { useLocation, useRoute } from "wouter";
import { useState } from "react";
import { filterPayments, paymentHistory } from "@/lib/paymentHistory";
import { CURRENT_MEMBER_ID, money, type Workspace } from "@/lib/tabby";

const statuses = {
  pending: "Pending confirmation",
  confirmed: "Confirmed",
  rejected: "Payment not received",
  cancelled: "Cancelled",
};

export default function PaymentHistory({
  workspace,
  onBalances,
}: {
  workspace: Workspace;
  onBalances: () => void;
}) {
  const [, navigate] = useLocation();
  const [isDetail, params] = useRoute("/settlements/:id");
  const [status, setStatus] = useState("all");
  const [direction, setDirection] = useState("all");
  const [group, setGroup] = useState("all");
  const records = isDetail
    ? paymentHistory(workspace).filter(
        item => !item.legacy && item.id === params?.id
      )
    : filterPayments(paymentHistory(workspace), {
        status,
        direction,
        group,
      });
  const name = (id: string) =>
    id === CURRENT_MEMBER_ID
      ? "You"
      : (workspace.members.find(member => member.id === id)?.name ??
        "Former member");
  return (
    <section className="panel p-5 space-y-4">
      <div className="flex flex-wrap justify-between gap-3">
        <div>
          <h2>{isDetail ? "Repayment details" : "Payment history"}</h2>
          <p>
            Each repayment appears once, including payments across several
            groups. All amounts are CAD.
          </p>
        </div>
        <button className="button button-outline" onClick={onBalances}>
          Manage repayments
        </button>
      </div>
      {isDetail && (
        <button
          className="button button-outline"
          onClick={() => navigate("/settlements")}
        >
          Show all repayments
        </button>
      )}
      {!isDetail && (
        <>
          <div className="grid gap-3 sm:grid-cols-3">
            <label>
              Status
              <select
                className="w-full"
                value={status}
                onChange={event => setStatus(event.target.value)}
              >
                <option value="all">All statuses</option>
                {Object.entries(statuses).map(([key, label]) => (
                  <option key={key} value={key}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Direction
              <select
                className="w-full"
                value={direction}
                onChange={event => setDirection(event.target.value)}
              >
                <option value="all">All directions</option>
                <option value="incoming">Incoming to you</option>
                <option value="outgoing">Outgoing from you</option>
              </select>
            </label>
            <label>
              Group
              <select
                className="w-full"
                value={group}
                onChange={event => setGroup(event.target.value)}
              >
                <option value="all">All groups</option>
                {workspace.groups.map(item => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <p aria-live="polite">
              {records.length} repayment{records.length === 1 ? "" : "s"}
            </p>
            <button
              className="button button-outline"
              onClick={() => {
                setStatus("all");
                setDirection("all");
                setGroup("all");
              }}
            >
              Clear filters
            </button>
          </div>
          {group !== "all" && (
            <p className="text-sm">
              Showing full payment totals. The group breakdown identifies the
              amount allocated to the selected group.
            </p>
          )}
        </>
      )}
      {!records.length && (
        <p className="py-6">
          {isDetail
            ? "This repayment is not available in this browser workspace."
            : "No repayments match these filters."}
        </p>
      )}
      {records.map(item => (
        <article
          key={(item.legacy ? "legacy:" : "batch:") + item.id}
          className="border-t pt-4 space-y-2"
        >
          <div className="flex flex-wrap justify-between gap-2">
            <strong>
              {name(item.fromId)} → {name(item.toId)}
            </strong>
            <strong>
              {money(
                item.allocations.reduce(
                  (sum, allocation) => sum + allocation.cents,
                  0
                ) / 100
              )}
            </strong>
          </div>
          <p>
            {statuses[item.status]}
            {item.legacy
              ? " · Legacy entry (recorded immediately)"
              : " · Demo"}{" "}
            · {item.date}
          </p>
          {item.note && <p>{item.note}</p>}
          <ul>
            {item.allocations.map(allocation => (
              <li key={allocation.groupId}>
                {workspace.groups.find(group => group.id === allocation.groupId)
                  ?.name ?? "Former group"}
                : {money(allocation.cents / 100)}
              </li>
            ))}
          </ul>
          <p className="text-sm text-muted-foreground">
            Payment method: not recorded
          </p>
          {item.status === "pending" && (
            <button className="button button-soft" onClick={onBalances}>
              Review pending repayment
            </button>
          )}
        </article>
      ))}
    </section>
  );
}
