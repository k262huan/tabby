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
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState<"newest" | "oldest" | "amount-high" | "amount-low" | "title">("newest");
  const name = (id: string) =>
    id === CURRENT_MEMBER_ID
      ? "You"
      : (workspace.members.find(member => member.id === id)?.name ??
        "Former member");
  const filteredRecords = isDetail
    ? paymentHistory(workspace).filter(
        item => !item.legacy && item.id === params?.id
      )
    : filterPayments(paymentHistory(workspace), {
        status,
        direction,
        group,
      });
  const searchTerm = search.trim().toLocaleLowerCase();
  const records = [...filteredRecords]
    .filter(item =>
      !searchTerm ||
      `${item.note} ${name(item.fromId)} ${name(item.toId)} ${item.date}`
        .toLocaleLowerCase()
        .includes(searchTerm)
    )
    .sort((a, b) => {
      if (sortBy === "title") return a.note.localeCompare(b.note);
      if (sortBy === "amount-high" || sortBy === "amount-low") {
        const left = a.allocations.reduce((sum, allocation) => sum + allocation.cents, 0);
        const right = b.allocations.reduce((sum, allocation) => sum + allocation.cents, 0);
        return sortBy === "amount-high" ? right - left : left - right;
      }
      return sortBy === "newest"
        ? b.date.localeCompare(a.date) || b.id.localeCompare(a.id)
        : a.date.localeCompare(b.date) || a.id.localeCompare(b.id);
    });
  return (
    <section className="panel payment-history-panel">
      <div className="payment-panel-heading">
        <div>
          <h2>{isDetail ? "Repayment details" : "Payment history"}</h2>
          <p>Track payments and their group breakdowns · CAD</p>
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
          <div className="payment-filter-grid">
            <label>
              Search repayments
              <input
                className="w-full"
                type="search"
                value={search}
                onChange={event => setSearch(event.target.value)}
                placeholder="Search titles, people, dates…"
              />
            </label>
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
            <label>
              Sort by
              <select
                className="w-full"
                value={sortBy}
                onChange={event =>
                  setSortBy(event.target.value as typeof sortBy)
                }
              >
                <option value="newest">Newest first</option>
                <option value="oldest">Oldest first</option>
                <option value="amount-high">Amount: high to low</option>
                <option value="amount-low">Amount: low to high</option>
                <option value="title">Title: A to Z</option>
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
                setSearch("");
                setStatus("all");
                setDirection("all");
                setGroup("all");
                setSortBy("newest");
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
          className="payment-record"
        >
          <div className="payment-record-heading">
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
          <p className="payment-meta">
            <span className={"payment-status status-" + item.status}>
              {statuses[item.status]}
            </span>
            {item.legacy ? " · Legacy entry (recorded immediately)" : " · Demo"}{" "}
            · {item.date}
          </p>
          {item.note && <p>{item.note}</p>}
          <ul className="allocation-list">
            {item.allocations.map(allocation => (
              <li key={allocation.groupId}>
                {workspace.groups.find(group => group.id === allocation.groupId)
                  ?.name ?? "Former group"}
                : {money(allocation.cents / 100)}
              </li>
            ))}
          </ul>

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
