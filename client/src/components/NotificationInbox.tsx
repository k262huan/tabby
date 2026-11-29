import { type Workspace } from "@/lib/tabby";

export default function NotificationInbox({
  workspace,
  onChange,
  onBalances,
  onPayment,
}: {
  workspace: Workspace;
  onChange: (workspace: Workspace) => void;
  onBalances: () => void;
  onPayment: (id: string) => void;
}) {
  const notifications = workspace.notifications ?? [];
  const unread = notifications.filter(item => !item.read).length;
  function markRead(id?: string) {
    onChange({
      ...workspace,
      notifications: notifications.map(item =>
        !id || item.id === id ? { ...item, read: true } : item
      ),
    });
  }
  return (
    <div className="space-y-6">
      <div className="page-heading">
        <div>
          <h1>Notifications</h1>
          <p>Demo inbox · {unread} unread</p>
        </div>
        <button className="button button-outline" onClick={onBalances}>
          Back to balances
        </button>
      </div>
      <p>
        This demo shows notifications for both sides of a repayment. No real
        notifications are sent.
      </p>
      <button
        className="button button-soft"
        disabled={!unread}
        onClick={() => markRead()}
      >
        Mark all as read
      </button>
      {!notifications.length && (
        <div className="panel p-6">
          No notifications yet. Mark a repayment as sent from Balances to try
          it.
        </div>
      )}
      {notifications.map(item => (
        <article className="panel p-5" key={item.id}>
          <p className="text-sm text-muted-foreground">
            For{" "}
            {workspace.members.find(member => member.id === item.recipientId)
              ?.name ?? "Demo member"}{" "}
            · {item.read ? "Read" : "Unread"}
          </p>
          <p className="my-3">{item.message}</p>
          <div className="flex flex-wrap gap-2">
            <button
              className="button button-outline"
              onClick={() => {
                markRead(item.id);
                onPayment(item.batchId);
              }}
            >
              View repayment
            </button>
            {!item.read && (
              <button
                className="button button-soft"
                onClick={() => markRead(item.id)}
              >
                Mark as read
              </button>
            )}
          </div>
        </article>
      ))}
    </div>
  );
}
