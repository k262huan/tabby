import PaymentHistory from "@/components/PaymentHistory";
import NotificationInbox from "@/components/NotificationInbox";
import PersonBalances from "@/components/PersonBalances";
import { calculateSplit, decimalUnits } from "@/lib/splits";
import GroupEditor from "@/components/GroupEditor";
import { useEffect, useMemo, useState } from "react";
import { useLocation } from "wouter";
import { startLogin } from "@/const";
import { useAuth } from "@/_core/hooks/useAuth";
import {
  ShoppingBasket,
  Lightbulb,
  Bike,
  Shapes,
  AlertCircle,
  ArrowDownLeft,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronRight,
  CircleDollarSign,
  Clipboard,
  Copy,
  Edit3,
  Filter,
  LayoutDashboard,
  Link2,
  LogOut,
  Menu,
  MoreHorizontal,
  Plane,
  Plus,
  ReceiptText,
  Settings2,
  SlidersHorizontal,
  Sparkles,
  TrainFront,
  Trash2,
  UserRound,
  Users,
  Utensils,
  Wallet,
  WalletCards,
  X,
} from "lucide-react";
import {
  setGroupArchived,
  activeBalances,
  personalBalances,
  inviteLink,
  calculateMemberNet,
  categoryColors,
  categoryLabels,
  CURRENT_MEMBER_ID,
  groupById,
  initialsFor,
  loadWorkspace,
  memberById,
  money,
  newId,
  relativeDate,
  saveWorkspace,
  shortDate,
  type Category,
  type Expense,
  type ExpensePlaceholder,
  type Group,
  type Settlement,
  type SplitType,
  type Workspace,
} from "@/lib/tabby";

type ViewKey =
  | "notifications"
  | "balances"
  | "dashboard"
  | "groups"
  | "group"
  | "history"
  | "settlements"
  | "profile";
type ModalKey = "expense" | "group" | "settlement" | "invite" | "join" | null;

type ExpenseDraft = {
  groupId: string;
  description: string;
  notes: string;
  total: string;
  date: string;
  payerId: string;
  participantIds: string[];
  category: Category;
  splitType: SplitType;
  customShares: Record<string, string>;
  percentages: Record<string, string>;
};

type SettlementDraft = {
  groupId: string;
  title: string;
  fromId: string;
  toId: string;
  amount: string;
  date: string;
  note: string;
};

const categoryIcons: Record<Category, typeof Utensils> = {
  food: Utensils,
  transportation: TrainFront,
  accommodation: Plane,
  shopping: WalletCards,
  entertainment: Sparkles,
  groceries: ShoppingBasket,
  utilities: Lightbulb,
  activities: Bike,
  other: Shapes,
};

const navItems: {
  key: ViewKey;
  label: string;
  icon: typeof LayoutDashboard;
}[] = [
  { key: "dashboard", label: "Overview", icon: LayoutDashboard },
  { key: "groups", label: "My groups", icon: Users },
  { key: "balances", label: "Balances", icon: Wallet },
  { key: "history", label: "History", icon: ReceiptText },
  { key: "settlements", label: "Settlements", icon: ArrowLeft },
];

function todayValue() {
  return new Date().toISOString().slice(0, 10);
}

function titleWords(value: string) {
  return value
    .toLocaleLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .split(" ")
    .filter(word => word.length > 2);
}

function titlesAreSimilar(left: string, right: string) {
  const a = left.trim().toLocaleLowerCase();
  const b = right.trim().toLocaleLowerCase();
  if (!a || !b) return false;
  if (a.includes(b) || b.includes(a)) return true;
  const leftWords = new Set(titleWords(a));
  const rightWords = new Set(titleWords(b));
  const overlap = [...leftWords].filter(word => rightWords.has(word)).length;
  return overlap > 0 && overlap >= Math.min(leftWords.size, rightWords.size) / 2;
}

function settlementTitle(settlement: Settlement) {
  return settlement.title?.trim() || settlement.note.trim();
}

function viewFromPath(path: string): ViewKey {
  if (path.startsWith("/notifications")) return "notifications";
  if (path.startsWith("/balances")) return "balances";
  if (path.startsWith("/groups")) return "groups";
  if (path.startsWith("/group/")) return "group";
  if (path.startsWith("/join/")) return "groups";
  if (path.startsWith("/history")) return "history";
  if (path.startsWith("/settlements")) return "settlements";
  if (path.startsWith("/profile")) return "profile";
  return "dashboard";
}

function Avatar({
  name,
  initials,
  color,
  size = "md",
}: {
  name: string;
  initials?: string;
  color?: string;
  size?: "sm" | "md" | "lg";
}) {
  return (
    <span
      className={`avatar avatar-${size}`}
      style={{ background: color ?? "#233D4D" }}
      title={name}
    >
      {initials ?? initialsFor(name)}
    </span>
  );
}

function Amount({
  value,
  className = "",
}: {
  value: number;
  className?: string;
}) {
  return (
    <span
      className={`amount ${value >= 0 ? "amount-positive" : "amount-negative"} ${className}`}
    >
      {money(Math.abs(value))}
    </span>
  );
}

function EmptyState({
  title,
  body,
  action,
}: {
  title: string;
  body: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="empty-state">
      <div className="empty-icon">
        <ReceiptText size={20} />
      </div>
      <h3>{title}</h3>
      <p>{body}</p>
      {action}
    </div>
  );
}

export default function Home() {
  const { user, loading: authLoading, isAuthenticated, logout } = useAuth();
  const [location, setLocation] = useLocation();
  const userKey = user?.openId ?? "demo";
  const [workspace, setWorkspace] = useState<Workspace>(() =>
    loadWorkspace("demo")
  );
  const [workspaceLoadedFor, setWorkspaceLoadedFor] = useState("demo");
  const [modal, setModal] = useState<ModalKey>(null);
  const [toast, setToast] = useState("");
  const [selectedGroupId, setSelectedGroupId] = useState("japan-trip");
  const [expenseEditingId, setExpenseEditingId] = useState<string | null>(null);
  const [placeholderEditingId, setPlaceholderEditingId] = useState<string | null>(null);
  const [expenseDraft, setExpenseDraft] = useState<ExpenseDraft | null>(null);
  const [settlementDraft, setSettlementDraft] =
    useState<SettlementDraft | null>(null);
  const [editingGroup, setEditingGroup] = useState<Group | undefined>();
  const [inviteGroupId, setInviteGroupId] = useState("japan-trip");
  const [joinCode, setJoinCode] = useState("");
  const [formError, setFormError] = useState("");
  const [historyCategory, setHistoryCategory] = useState<"all" | Category>(
    "all"
  );
  const [historyMember, setHistoryMember] = useState("all");
  const [profileName, setProfileName] = useState("");
  const [profileEmail, setProfileEmail] = useState("");

  const activeView = viewFromPath(location);
  const selectedGroup =
    groupById(workspace, selectedGroupId) ?? workspace.groups[0];
  const currentMember = memberById(workspace, CURRENT_MEMBER_ID);
  const nets = useMemo(() => calculateMemberNet(workspace), [workspace]);
  const { owedToYou, youOwe } = personalBalances(workspace);
  const totalTracked = workspace.expenses.reduce(
    (sum, expense) => sum + expense.amount,
    0
  );
  const recentExpenses = [...workspace.expenses].sort((a, b) =>
    b.date.localeCompare(a.date)
  );

  useEffect(() => {
    const next = loadWorkspace(userKey, {
      name: user?.name ?? undefined,
      email: user?.email ?? undefined,
    });
    setWorkspace(next);
    setProfileName(next.profile.name);
    setProfileEmail(next.profile.email);
    setWorkspaceLoadedFor(userKey);
  }, [userKey, user?.email, user?.name]);

  useEffect(() => {
    if (workspaceLoadedFor !== userKey) return;
    saveWorkspace(userKey, workspace);
  }, [userKey, workspace, workspaceLoadedFor]);

  useEffect(() => {
    if (toast) {
      const timer = window.setTimeout(() => setToast(""), 3200);
      return () => window.clearTimeout(timer);
    }
  }, [toast]);

  useEffect(() => {
    if (activeView === "group" && location.startsWith("/group/")) {
      setSelectedGroupId(location.replace("/group/", ""));
    }
  }, [activeView, location]);

  useEffect(() => {
    if (activeView === "profile") {
      setProfileName(workspace.profile.name);
      setProfileEmail(workspace.profile.email);
    }
  }, [activeView, workspace.profile.email, workspace.profile.name]);

  useEffect(() => {
    if (location === "/add-expense" && modal === null) {
      openNewExpense(selectedGroupId);
    }
  }, [location, modal, selectedGroupId]);

  useEffect(() => {
    if (location.startsWith("/join/") && modal === null) {
      setJoinCode(decodeURIComponent(location.replace("/join/", "")));
      setFormError("");
      setModal("join");
    }
  }, [location, modal]);

  function notify(message: string) {
    setToast(message);
  }

  function go(view: ViewKey, groupId?: string) {
    if (view === "notifications") {
      setLocation("/notifications");
      setModal(null);
    }
    if (view === "balances") {
      setLocation("/balances");
      setModal(null);
    }
    if (view === "dashboard") setLocation("/");
    if (view === "groups") setLocation("/groups");
    if (view === "history") setLocation("/history");
    if (view === "settlements") setLocation("/settlements");
    if (view === "profile") setLocation("/profile");
    if (view === "group") {
      const id = groupId ?? selectedGroup?.id ?? "japan-trip";
      setSelectedGroupId(id);
      setLocation(`/group/${id}`);
    }
    if (
      view === "dashboard" ||
      view === "groups" ||
      view === "history" ||
      view === "settlements" ||
      view === "profile"
    ) {
      setModal(null);
    }
  }

  function openNewExpense(
    groupId = selectedGroup?.id ?? workspace.groups[0]?.id
  ) {
    const group = groupById(workspace, groupId ?? "");
    if (!group) return;
    const participantIds = group.memberIds.slice();
    setExpenseEditingId(null);
    setPlaceholderEditingId(null);
    setExpenseDraft({
      groupId: group.id,
      description: "",
      notes: "",
      total: "",
      date: todayValue(),
      payerId: CURRENT_MEMBER_ID,
      participantIds,
      category: "food",
      splitType: "equal",
      customShares: Object.fromEntries(participantIds.map(id => [id, ""])),
      percentages: {},
    });
    setFormError("");
    setModal("expense");
  }

  function openEditExpense(expense: Expense) {
    setExpenseEditingId(expense.id);
    setPlaceholderEditingId(null);
    setExpenseDraft({
      groupId: expense.groupId,
      description: expense.description,
      notes: expense.notes ?? "",
      total: expense.amount.toFixed(2),
      date: expense.date,
      payerId: expense.payerId,
      participantIds: expense.participantIds,
      category: expense.category,
      splitType: expense.splitType,
      percentages: Object.fromEntries(
        Object.entries(expense.percentages ?? {}).map(([id, value]) => [
          id,
          String(value),
        ])
      ),
      customShares: Object.fromEntries(
        Object.entries(expense.shares).map(([id, value]) => [
          id,
          value.toFixed(2),
        ])
      ),
    });
    setFormError("");
    setModal("expense");
  }

  function openPlaceholder(placeholder: ExpensePlaceholder) {
    const group = groupById(workspace, placeholder.groupId) ?? selectedGroup;
    if (!group) return;
    const participantIds = group.memberIds.slice();
    setExpenseEditingId(null);
    setPlaceholderEditingId(placeholder.id);
    setExpenseDraft({
      groupId: group.id,
      description: placeholder.description || placeholder.notes,
      notes: placeholder.notes,
      total: placeholder.amount ? placeholder.amount.toFixed(2) : "",
      date: placeholder.date || todayValue(),
      payerId: placeholder.payerId || CURRENT_MEMBER_ID,
      participantIds,
      category: "other",
      splitType: "equal",
      customShares: Object.fromEntries(participantIds.map(id => [id, ""])),
      percentages: {},
    });
    setFormError("");
    setModal("expense");
  }

  function closeModal() {
    setModal(null);
    setFormError("");
    if (location === "/add-expense") setLocation("/");
    if (location.startsWith("/join/")) setLocation("/groups");
  }

  function handleSaveExpense(asTemplate = false) {
    if (!expenseDraft) return;
    const total = Number.parseFloat(expenseDraft.total);
    if (!expenseDraft.description.trim())
      return setFormError("Give this expense a short description.");
    if (!Number.isFinite(total) || total <= 0)
      return setFormError("Enter an amount greater than $0.");
    if (!expenseDraft.date)
      return setFormError("Choose a date for this expense.");
    if (!expenseDraft.payerId) return setFormError("Choose who paid.");
    if (!expenseDraft.participantIds.length)
      return setFormError("Select at least one participant.");

    const expenseGroup = groupById(workspace, expenseDraft.groupId);
    if (
      !expenseGroup ||
      !expenseGroup.memberIds.includes(expenseDraft.payerId) ||
      expenseDraft.participantIds.some(
        id => !expenseGroup.memberIds.includes(id)
      )
    ) {
      return setFormError(
        "Group membership changed. Choose a current payer and participants."
      );
    }

    let shares: Record<string, number>;
    try {
      shares = calculateSplit(
        expenseDraft.total,
        expenseDraft.participantIds,
        expenseDraft.splitType,
        expenseDraft.splitType === "percentage"
          ? expenseDraft.percentages
          : expenseDraft.customShares
      );
    } catch (error) {
      return setFormError(
        error instanceof Error ? error.message : "Check your split amounts."
      );
    }

    const nextExpense: Expense = {
      id: expenseEditingId ?? newId("expense"),
      groupId: expenseDraft.groupId,
      description: expenseDraft.description.trim(),
      notes: expenseDraft.notes.trim() || undefined,
      amount: decimalUnits(expenseDraft.total) / 100,
      date: expenseDraft.date,
      payerId: expenseDraft.payerId,
      participantIds: expenseDraft.participantIds,
      shares,
      category: expenseDraft.category,
      splitType: expenseDraft.splitType,
      percentages:
        expenseDraft.splitType === "percentage"
          ? Object.fromEntries(
              expenseDraft.participantIds.map(id => [
                id,
                decimalUnits(expenseDraft.percentages[id]) / 100,
              ])
            )
          : undefined,
    };
    if (asTemplate) {
      const { date, ...template } = nextExpense;
      setWorkspace(current => ({
        ...current,
        expenseTemplates: [
          { ...template, id: newId("template") },
          ...(current.expenseTemplates ?? []),
        ],
      }));
      closeModal();
      notify("Template saved. No expense was recorded.");
      return;
    }
    setWorkspace(current => ({
      ...current,
      expenses: expenseEditingId
        ? current.expenses.map(expense =>
            expense.id === expenseEditingId ? nextExpense : expense
          )
        : [nextExpense, ...current.expenses],
      expensePlaceholders: placeholderEditingId
        ? (current.expensePlaceholders ?? []).filter(item => item.id !== placeholderEditingId)
        : current.expensePlaceholders,
    }));
    closeModal();
    notify(
      expenseEditingId
        ? "Expense updated and balances recalculated."
        : "Expense added. Balances are up to date."
    );
  }

  function deleteExpense(expenseId: string) {
    setWorkspace(current => ({
      ...current,
      expenses: current.expenses.filter(expense => expense.id !== expenseId),
    }));
    closeModal();
    notify("Expense deleted.");
  }

  function updateExpense(expenseId: string, patch: Partial<Expense>) {
    setWorkspace(current => ({
      ...current,
      expenses: current.expenses.map(expense =>
        expense.id === expenseId ? { ...expense, ...patch } : expense
      ),
    }));
  }

  function deletePlaceholder(placeholderId: string) {
    setWorkspace(current => ({
      ...current,
      expensePlaceholders: (current.expensePlaceholders ?? []).filter(
        item => item.id !== placeholderId
      ),
    }));
    notify("Placeholder removed.");
  }

  function updatePlaceholder(placeholderId: string, patch: Partial<ExpensePlaceholder>) {
    setWorkspace(current => ({
      ...current,
      expensePlaceholders: (current.expensePlaceholders ?? []).map(item =>
        item.id === placeholderId ? { ...item, ...patch } : item
      ),
    }));
  }

  function openNewSettlement(
    groupId = selectedGroup?.id ?? workspace.groups[0]?.id
  ) {
    const group = groupById(workspace, groupId ?? "");
    if (!group) return;
    const firstOther =
      group.memberIds.find(id => id !== CURRENT_MEMBER_ID) ??
      group.memberIds[0];
    setSettlementDraft({
      groupId: group.id,
      title: "",
      fromId: CURRENT_MEMBER_ID,
      toId: firstOther,
      amount: "",
      date: todayValue(),
      note: "",
    });
    setFormError("");
    setModal("settlement");
  }

  function handleSaveSettlement() {
    if (!settlementDraft) return;
    const amount = Number.parseFloat(settlementDraft.amount);
    if (!Number.isFinite(amount) || amount <= 0)
      return setFormError("Enter a repayment amount greater than $0.");
    if (!settlementDraft.date)
      return setFormError("Choose a date for this repayment.");
    if (settlementDraft.fromId === settlementDraft.toId)
      return setFormError("Sender and recipient need to be different people.");
    const settlement: Settlement = {
      ...settlementDraft,
      title: settlementDraft.title.trim() || undefined,
      id: newId("settlement"),
      amount: Math.round(amount * 100) / 100,
    };
    setWorkspace(current => ({
      ...current,
      settlements: [settlement, ...current.settlements],
    }));
    closeModal();
    notify("Repayment recorded. Outstanding balances updated.");
  }

  async function copyInvite(groupId: string) {
    const group = groupById(workspace, groupId);
    if (!group) return;
    const link = inviteLink(window.location.origin, group.inviteCode);
    try {
      await navigator.clipboard.writeText(link);
    } catch {
      notify(
        "Could not copy the link. Open Invite and copy the displayed link manually."
      );
      return;
    }
    notify("Invite link copied to your clipboard.");
  }

  function handleJoinGroup() {
    const code = joinCode.trim().toUpperCase();
    const group = workspace.groups.find(
      item =>
        item.inviteCode === code ||
        item.id.toUpperCase() === code ||
        code.includes(item.inviteCode)
    );
    if (!group)
      return setFormError(
        "No group with that code is saved in this browser. Joining groups from other devices is not supported yet."
      );
    if (group.memberIds.includes(CURRENT_MEMBER_ID)) {
      notify("You are already a member of this group.");
    } else {
      setWorkspace(current => ({
        ...current,
        groups: current.groups.map(item =>
          item.id === group.id
            ? { ...item, memberIds: [...item.memberIds, CURRENT_MEMBER_ID] }
            : item
        ),
      }));
      notify(`You joined ${group.name}.`);
    }
    setJoinCode("");
    closeModal();
    go("group", group.id);
  }

  function saveProfile() {
    if (!profileName.trim() || !profileEmail.trim())
      return setFormError("Name and email are required.");
    if (!/^\S+@\S+\.\S+$/.test(profileEmail.trim()))
      return setFormError("Enter a valid email address.");
    const initials = initialsFor(profileName);
    setWorkspace(current => ({
      ...current,
      profile: {
        name: profileName.trim(),
        email: profileEmail.trim(),
        initials,
      },
      members: current.members.map(member =>
        member.id === CURRENT_MEMBER_ID
          ? {
              ...member,
              name: profileName.trim(),
              email: profileEmail.trim(),
              initials,
            }
          : member
      ),
    }));
    notify("Profile saved locally for this workspace.");
    setFormError("");
  }

  if (authLoading) {
    return (
      <div className="loading-screen">
        <div className="brand-mark">T</div>
        <p>Loading your workspace…</p>
      </div>
    );
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div
          className="brand-lockup"
          onClick={() => go("dashboard")}
          role="button"
          tabIndex={0}
        >
          <span className="brand-mark">T</span>
          <span className="brand-name">tabby</span>
        </div>
        <div className="workspace-switcher">
          <div className="workspace-dot">J</div>
          <div>
            <span className="eyebrow">Workspace</span>
            <strong>{selectedGroup?.name ?? "My expenses"}</strong>
          </div>
          <ChevronRight size={15} />
        </div>
        <nav className="side-nav" aria-label="Main navigation">
          <p className="nav-label">Manage</p>
          {navItems.map(item => {
            const Icon = item.icon;
            return (
              <button
                key={item.key}
                className={`nav-item ${activeView === item.key ? "active" : ""}`}
                onClick={() => go(item.key)}
              >
                <Icon size={17} />
                <span>{item.label}</span>
                {item.key === "settlements" && owedToYou + youOwe > 0 ? (
                  <span className="nav-count">
                    {workspace.settlements.filter(item => !item.batchId)
                      .length + (workspace.repaymentBatches?.length ?? 0)}
                  </span>
                ) : null}
              </button>
            );
          })}
          <p className="nav-label nav-label-spaced">Account</p>
          <button
            className={`nav-item ${activeView === "profile" ? "active" : ""}`}
            onClick={() => go("profile")}
          >
            <Settings2 size={17} />
            <span>Profile & settings</span>
          </button>
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-user">
            <Avatar
              name={workspace.profile.name}
              initials={workspace.profile.initials}
              color={currentMember.color}
            />
            <div className="user-copy">
              <strong>{workspace.profile.name}</strong>
              <small>{workspace.profile.email}</small>
            </div>
            {isAuthenticated ? (
              <button
                className="icon-button ghost"
                onClick={() => logout()}
                title="Log out"
              >
                <LogOut size={15} />
              </button>
            ) : (
              <button className="text-button" onClick={() => startLogin()}>
                Log in
              </button>
            )}
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="mobile-brand">
            <span className="brand-mark">T</span>
            <span className="brand-name">tabby</span>
          </div>
          <div className="breadcrumbs">
            <span>Workspace</span>
            <ChevronRight size={13} />
            <strong>
              {activeView === "group"
                ? selectedGroup?.name
                : activeView === "dashboard"
                  ? "Overview"
                  : activeView === "profile"
                    ? "Profile & settings"
                    : activeView === "notifications"
                      ? "Notifications"
                      : navItems.find(item => item.key === activeView)?.label}
            </strong>
          </div>
          <div className="topbar-actions">
            <button
              className="top-avatar"
              aria-label="Profile and settings"
              onClick={() => go("profile")}
            >
              <Avatar
                name={workspace.profile.name}
                initials={workspace.profile.initials}
                color={currentMember.color}
                size="sm"
              />
            </button>
          </div>
        </header>

        <div className="page-wrap">
          {activeView === "notifications" && (
            <NotificationInbox
              workspace={workspace}
              onChange={setWorkspace}
              onPayment={id =>
                setLocation("/settlements/" + encodeURIComponent(id))
              }
              onBalances={() => go("balances")}
            />
          )}
          {activeView === "balances" && (
            <PersonBalances
              workspace={workspace}
              onChange={setWorkspace}
              onHistory={() => go("settlements")}
              onNotifications={() => go("notifications")}
            />
          )}
          {activeView === "dashboard" && (
            <DashboardView
              workspace={workspace}
              selectedGroup={selectedGroup}
              recentExpenses={recentExpenses}
              nets={nets}
              owedToYou={owedToYou}
              youOwe={youOwe}
              totalTracked={totalTracked}
              go={go}
              openNewExpense={openNewExpense}
              openNewSettlement={openNewSettlement}
              openEditExpense={openEditExpense}
              copyInvite={copyInvite}
              openPlaceholder={openPlaceholder}
              updateExpense={updateExpense}
              deleteExpense={deleteExpense}
              deletePlaceholder={deletePlaceholder}
              updatePlaceholder={updatePlaceholder}
              addPlaceholder={row =>
                setWorkspace(current => ({
                  ...current,
                  expensePlaceholders: [row, ...(current.expensePlaceholders ?? [])],
                }))
              }
            />
          )}
          {activeView === "groups" && (
            <GroupsView
              workspace={workspace}
              nets={nets}
              go={go}
              onArchive={(id, archived) =>
                setWorkspace(current => setGroupArchived(current, id, archived))
              }
              openNewExpense={openNewExpense}
              openCreate={() => {
                setEditingGroup(undefined);
                setFormError("");
                setModal("group");
              }}
              openJoin={() => {
                setFormError("");
                setModal("join");
              }}
            />
          )}
          {activeView === "group" && selectedGroup && (
            <GroupDetailView
              workspace={workspace}
              group={selectedGroup}
              openSettings={() => {
                setEditingGroup(selectedGroup);
                setModal("group");
              }}
              nets={nets}
              go={go}
              openNewExpense={openNewExpense}
              openEditExpense={openEditExpense}
              openNewSettlement={openNewSettlement}
              openInvite={() => {
                setInviteGroupId(selectedGroup.id);
                setModal("invite");
              }}
            />
          )}
          {activeView === "history" && (
            <HistoryView
              workspace={workspace}
              category={historyCategory}
              setCategory={setHistoryCategory}
              member={historyMember}
              setMember={setHistoryMember}
              openEditExpense={openEditExpense}
              openPlaceholder={openPlaceholder}
              updateExpense={updateExpense}
              deleteExpense={deleteExpense}
              deletePlaceholder={deletePlaceholder}
              updatePlaceholder={updatePlaceholder}
              addPlaceholder={row =>
                setWorkspace(current => ({
                  ...current,
                  expensePlaceholders: [row, ...(current.expensePlaceholders ?? [])],
                }))
              }
            />
          )}
          {activeView === "settlements" && (
            <SettlementsView
              workspace={workspace}
              nets={nets}
              openNewSettlement={openNewSettlement}
              onBalances={() => go("balances")}
            />
          )}
          {activeView === "profile" && (
            <ProfileView
              workspace={workspace}
              profileName={profileName}
              profileEmail={profileEmail}
              setProfileName={setProfileName}
              setProfileEmail={setProfileEmail}
              saveProfile={saveProfile}
              isAuthenticated={isAuthenticated}
              onLogin={() => startLogin()}
              onLogout={() => logout()}
            />
          )}
        </div>

        <nav className="mobile-nav" aria-label="Mobile navigation">
          {navItems.slice(0, 4).map(item => {
            const Icon = item.icon;
            return (
              <button
                key={item.key}
                className={activeView === item.key ? "active" : ""}
                onClick={() => go(item.key)}
              >
                <Icon size={19} />
                <span>
                  {item.label === "Overview"
                    ? "Home"
                    : item.key === "groups"
                      ? "Groups"
                      : item.label}
                </span>
              </button>
            );
          })}
          <button
            className="mobile-add"
            aria-label="Add expense"
            onClick={() => openNewExpense()}
          >
            <Plus size={21} />
          </button>
        </nav>
      </main>

      {modal === "expense" && expenseDraft && (
        <ExpenseModal
          workspace={workspace}
          draft={expenseDraft}
          setDraft={setExpenseDraft}
          editingId={expenseEditingId}
          error={formError}
          onSave={() => handleSaveExpense()}
          onSaveTemplate={() => handleSaveExpense(true)}
          onUseTemplate={id => {
            const template = workspace.expenseTemplates?.find(
              item => item.id === id
            );
            if (!template) return;
            const group = groupById(workspace, template.groupId);
            if (
              !group ||
              !group.memberIds.includes(template.payerId) ||
              template.participantIds.some(
                member => !group.memberIds.includes(member)
              )
            ) {
              setFormError(
                "This template references a removed group member. Remove it and save a new template."
              );
              return;
            }
            openEditExpense({ ...template, date: todayValue() });
            setExpenseEditingId(null);
          }}
          onRemoveTemplate={id =>
            setWorkspace(current => ({
              ...current,
              expenseTemplates: current.expenseTemplates?.filter(
                item => item.id !== id
              ),
            }))
          }
          onClose={closeModal}
          onDelete={
            expenseEditingId ? () => deleteExpense(expenseEditingId) : undefined
          }
        />
      )}
      {modal === "group" && (
        <GroupEditor
          workspace={workspace}
          group={editingGroup}
          onClose={closeModal}
          onSave={(group, newMembers) => {
            setWorkspace(current => ({
              ...current,
              members: [...current.members, ...newMembers],
              groups: editingGroup
                ? current.groups.map(item =>
                    item.id === group.id ? group : item
                  )
                : [group, ...current.groups],
            }));
            closeModal();
            go("group", group.id);
            notify(
              editingGroup
                ? "Group updated on this device."
                : "Demo group created."
            );
          }}
        />
      )}
      {modal === "invite" && (
        <InviteModal
          workspace={workspace}
          groupId={inviteGroupId}
          onClose={closeModal}
          onCopy={copyInvite}
        />
      )}
      {modal === "join" && (
        <Modal
          title="Join a group"
          subtitle="Open a group already saved in this browser. Cross-device invitations are not available yet."
          onClose={closeModal}
        >
          <div className="form-stack">
            <label>
              Invite code
              <input
                autoFocus
                value={joinCode}
                onChange={event => setJoinCode(event.target.value)}
                placeholder="e.g. JAPAN-2025"
              />
            </label>
            {formError && <FormError text={formError} />}
            <button
              className="button button-dark button-full"
              onClick={handleJoinGroup}
            >
              Join group <ArrowRight size={16} />
            </button>
          </div>
        </Modal>
      )}
      {modal === "settlement" && settlementDraft && (
        <SettlementModal
          workspace={workspace}
          draft={settlementDraft}
          setDraft={setSettlementDraft}
          error={formError}
          onSave={handleSaveSettlement}
          onClose={closeModal}
        />
      )}
      {toast && (
        <div className="toast">
          <CheckCircle2 size={17} />
          <span>{toast}</span>
          <button onClick={() => setToast("")}>
            <X size={14} />
          </button>
        </div>
      )}
    </div>
  );
}

function DashboardView({
  workspace,
  selectedGroup,
  recentExpenses,
  nets,
  owedToYou,
  youOwe,
  totalTracked,
  go,
  openNewExpense,
  openNewSettlement,
  openEditExpense,
  copyInvite,
  openPlaceholder,
  updateExpense,
  deleteExpense,
  deletePlaceholder,
  updatePlaceholder,
  addPlaceholder,
}: {
  workspace: Workspace;
  selectedGroup?: Group;
  recentExpenses: Expense[];
  nets: Record<string, number>;
  owedToYou: number;
  youOwe: number;
  totalTracked: number;
  go: (view: ViewKey, groupId?: string) => void;
  openNewExpense: (groupId?: string) => void;
  openNewSettlement: (groupId?: string) => void;
  openEditExpense: (expense: Expense) => void;
  copyInvite: (groupId: string) => void;
  openPlaceholder: (placeholder: ExpensePlaceholder) => void;
  updateExpense: (expenseId: string, patch: Partial<Expense>) => void;
  deleteExpense: (expenseId: string) => void;
  deletePlaceholder: (placeholderId: string) => void;
  updatePlaceholder: (placeholderId: string, patch: Partial<ExpensePlaceholder>) => void;
  addPlaceholder: (row: ExpensePlaceholder) => void;
}) {
  const groupExpenses = selectedGroup
    ? recentExpenses.filter(expense => expense.groupId === selectedGroup.id)
    : [];
  const focusNet = selectedGroup
    ? (calculateMemberNet(workspace, selectedGroup.id)[CURRENT_MEMBER_ID] ?? 0)
    : 0;
  const dashboardDate = new Intl.DateTimeFormat("en-CA", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(new Date());
  return (
    <>
      <section className="page-heading dashboard-heading">
        <div>
          <p className="eyebrow">{dashboardDate}</p>
          <h1>
            Good morning, {workspace.profile.name.split(" ")[0]}{" "}
            <span className="wave">✦</span>
          </h1>
          <p className="lede">
            Keep the good part of the trip. Tabby keeps the numbers tidy.
          </p>
        </div>
        <div className="heading-actions">
          <button
            className="button button-soft"
            onClick={() => openNewSettlement()}
          >
            <ArrowLeft size={17} /> Log repayment
          </button>
          <button
            className="button button-dark"
            onClick={() => openNewExpense()}
          >
            <Plus size={17} /> Add expense
          </button>
          <button
            className="button button-outline"
            onClick={() => {
              if (selectedGroup) copyInvite(selectedGroup.id);
            }}
          >
            <Link2 size={16} /> Invite someone
          </button>
        </div>
      </section>
      <section className="stat-grid">
        <StatCard
          label="You owe"
          value={youOwe}
          note={youOwe ? "Across all your groups" : "Nothing outstanding"}
          tone="coral"
          icon={<ArrowUpRight size={18} />}
        />
        <StatCard
          label="Owed to you"
          value={owedToYou}
          note={owedToYou ? "Friends are catching up" : "You're all settled"}
          tone="mint"
          icon={<ArrowDownLeft size={18} />}
        />
        <StatCard
          label="Total tracked"
          value={totalTracked}
          note={`${workspace.expenses.length} expenses in your groups`}
          tone="ink"
          icon={<CircleDollarSign size={18} />}
        />
      </section>
      <ExpenseSpreadsheet
        workspace={workspace}
        expenses={workspace.expenses}
        placeholders={workspace.expensePlaceholders ?? []}
        openEditExpense={openEditExpense}
        openPlaceholder={openPlaceholder}
        updateExpense={updateExpense}
        deleteExpense={deleteExpense}
        deletePlaceholder={deletePlaceholder}
        updatePlaceholder={updatePlaceholder}
        addPlaceholder={addPlaceholder}
      />
      <section className="dashboard-grid">
        <div className="panel trip-panel">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">Your focus group</p>
              <h2>
                {selectedGroup?.emoji} {selectedGroup?.name}
              </h2>
            </div>
            <button
              className="icon-button"
              onClick={() => selectedGroup && go("group", selectedGroup.id)}
            >
              <MoreHorizontal size={17} />
            </button>
          </div>
          <div className="trip-balance">
            <div>
              <span className="balance-label">Your balance</span>
              <strong
                className={focusNet >= 0 ? "positive-text" : "negative-text"}
              >
                {focusNet >= 0 ? "+" : "−"}
                {money(Math.abs(focusNet))}
              </strong>
              <small>
                {focusNet >= 0 ? "You are owed" : "You owe the group"}
              </small>
            </div>
            <div className="balance-pill">
              <span className="sync-dot" />{" "}
              {selectedGroup?.memberIds.length ?? 0} members
            </div>
          </div>
          <div className="avatar-stack">
            {selectedGroup?.memberIds.map(id => {
              const member = memberById(workspace, id);
              return (
                <Avatar
                  key={id}
                  name={member.name}
                  initials={member.initials}
                  color={member.color}
                  size="sm"
                />
              );
            })}
            <button
              className="stack-add"
              onClick={() => selectedGroup && go("group", selectedGroup.id)}
            >
              <Plus size={14} />
            </button>
          </div>
          <div className="trip-actions">
            <button
              className="button button-soft"
              onClick={() => selectedGroup && go("group", selectedGroup.id)}
            >
              View group <ArrowRight size={15} />
            </button>
            <button
              className="button button-ghost"
              onClick={() => openNewSettlement(selectedGroup?.id)}
            >
              Log repayment
            </button>
          </div>
        </div>
        <div className="panel activity-panel">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">Latest activity</p>
              <h2>Recent expenses</h2>
            </div>
            <button className="text-button" onClick={() => go("history")}>
              See all <ArrowRight size={14} />
            </button>
          </div>
          {groupExpenses.slice(0, 4).map(expense => (
            <ExpenseRow
              key={expense.id}
              expense={expense}
              workspace={workspace}
              onClick={() => openEditExpense(expense)}
            />
          ))}
          {groupExpenses.length === 0 && (
            <EmptyState
              title="No expenses yet"
              body="Add the first shared expense to this group."
              action={
                <button
                  className="button button-soft"
                  onClick={() => openNewExpense(selectedGroup?.id)}
                >
                  Add expense
                </button>
              }
            />
          )}
        </div>
      </section>
      <section className="section-block">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Keep moving</p>
            <h2>Shortcuts for real life</h2>
          </div>
        </div>
        <div className="shortcut-grid">
          <button
            className="shortcut-card shortcut-mint"
            onClick={() => openNewExpense()}
          >
            <span className="shortcut-icon">
              <Plus size={19} />
            </span>
            <span>
              <strong>Add an expense</strong>
              <small>Before the receipt gets lost</small>
            </span>
            <ArrowRight size={16} />
          </button>
          <button
            className="shortcut-card shortcut-oat"
            onClick={() => openNewSettlement()}
          >
            <span className="shortcut-icon">
              <ArrowLeft size={19} />
            </span>
            <span>
              <strong>Log a repayment</strong>
              <small>Close the loop in seconds</small>
            </span>
            <ArrowRight size={16} />
          </button>
          <button
            className="shortcut-card shortcut-lilac"
            onClick={() => go("groups")}
          >
            <span className="shortcut-icon">
              <Users size={19} />
            </span>
            <span>
              <strong>Manage groups</strong>
              <small>Keep everyone in the know</small>
            </span>
            <ArrowRight size={16} />
          </button>
        </div>
      </section>
    </>
  );
}

function StatCard({
  label,
  value,
  note,
  tone,
  icon,
}: {
  label: string;
  value: number;
  note: string;
  tone: string;
  icon: React.ReactNode;
}) {
  return (
    <div className={`stat-card stat-${tone}`}>
      <div className="stat-top">
        <span>{label}</span>
        <span className="stat-icon">{icon}</span>
      </div>
      <strong>{money(value)}</strong>
      <small>{note}</small>
    </div>
  );
}

function GroupsView({
  workspace,
  nets,
  go,
  openNewExpense,
  openCreate,
  openJoin,
  onArchive,
}: {
  workspace: Workspace;
  nets: Record<string, number>;
  go: (view: ViewKey, groupId?: string) => void;
  openNewExpense: (groupId?: string) => void;
  openCreate: () => void;
  openJoin: () => void;
  onArchive: (id: string, archived: boolean) => void;
}) {
  const [showArchived, setShowArchived] = useState(false);
  const [archiveTarget, setArchiveTarget] = useState<Group | null>(null);
  const visibleGroups = workspace.groups.filter(
    group => Boolean(group.archived) === showArchived
  );
  const outstanding = archiveTarget
    ? Object.values(calculateMemberNet(workspace, archiveTarget.id)).some(
        net => Math.abs(net) >= 0.005
      )
    : false;
  const pending = archiveTarget
    ? (workspace.repaymentBatches ?? []).filter(
        batch =>
          batch.status === "pending" &&
          batch.allocations.some(item => item.groupId === archiveTarget.id)
      ).length
    : 0;
  return (
    <>
      <section className="page-heading">
        <div>
          <p className="eyebrow">Your people, in one place</p>
          <h1>My groups</h1>
          <p className="lede">
            A clear view of every shared plan and every open tab.
          </p>
        </div>
        <div className="heading-actions">
          <button className="button button-outline" onClick={openJoin}>
            <Link2 size={16} /> Join with code
          </button>
          <button className="button button-dark" onClick={openCreate}>
            <Plus size={17} /> New group
          </button>
        </div>
      </section>
      <div className="flex flex-wrap gap-2 mb-5">
        <button
          className={
            showArchived ? "button button-outline" : "button button-dark"
          }
          aria-pressed={!showArchived}
          onClick={() => setShowArchived(false)}
        >
          Active groups (
          {workspace.groups.filter(group => !group.archived).length})
        </button>
        <button
          className={
            showArchived ? "button button-dark" : "button button-outline"
          }
          aria-pressed={showArchived}
          onClick={() => setShowArchived(true)}
        >
          Archived groups (
          {workspace.groups.filter(group => group.archived).length})
        </button>
      </div>
      {!visibleGroups.length && (
        <EmptyState
          title={showArchived ? "No archived groups" : "No active groups"}
          body={
            showArchived
              ? "Finished groups will appear here after archiving."
              : "Create a group or restore one from Archived groups."
          }
        />
      )}
      <section className="group-list">
        {visibleGroups.map(group => {
          const balance = nets[CURRENT_MEMBER_ID] ?? 0;
          const groupNets = calculateMemberNet(workspace, group.id);
          const groupBalance = groupNets[CURRENT_MEMBER_ID] ?? 0;
          return (
            <div
              role="button"
              tabIndex={0}
              className="group-list-card"
              key={group.id}
              onClick={() => go("group", group.id)}
              onKeyDown={event => {
                if (
                  event.target === event.currentTarget &&
                  (event.key === "Enter" || event.key === " ")
                ) {
                  event.preventDefault();
                  go("group", group.id);
                }
              }}
            >
              <div className="group-poster">{group.emoji}</div>
              <div className="group-info">
                <div className="group-name-line">
                  <h2>{group.name}</h2>
                  <ChevronRight size={18} />
                </div>
                <p>
                  {group.memberIds.length} members ·{" "}
                  {
                    workspace.expenses.filter(
                      expense => expense.groupId === group.id
                    ).length
                  }{" "}
                  expenses
                </p>
                <div className="mini-avatars">
                  {group.memberIds.slice(0, 4).map(id => {
                    const member = memberById(workspace, id);
                    return (
                      <Avatar
                        key={id}
                        name={member.name}
                        initials={member.initials}
                        color={member.color}
                        size="sm"
                      />
                    );
                  })}
                </div>
              </div>
              <div className="group-card-balance">
                <span>Your balance</span>
                <strong
                  className={
                    groupBalance >= 0 ? "positive-text" : "negative-text"
                  }
                >
                  {groupBalance >= 0 ? "+" : "−"}
                  {money(Math.abs(groupBalance))}
                </strong>
                <small>{groupBalance >= 0 ? "owed to you" : "you owe"}</small>
              </div>
              <div className="group-card-actions">
                <button
                  className="button button-outline"
                  onClick={event => {
                    event.stopPropagation();
                    if (group.archived) onArchive(group.id, false);
                    else setArchiveTarget(group);
                  }}
                >
                  {group.archived ? "Restore" : "Archive"}
                </button>
                <button
                  className="quick-add"
                  title="Add expense"
                  aria-label={"Add expense to " + group.name}
                  onClick={event => {
                    event.stopPropagation();
                    openNewExpense(group.id);
                  }}
                >
                  <Plus size={17} />
                </button>
              </div>
            </div>
          );
        })}
      </section>
      {archiveTarget && (
        <Modal
          title={"Archive " + archiveTarget.name + "?"}
          subtitle="Move this group out of your active list."
          onClose={() => setArchiveTarget(null)}
        >
          <div className="space-y-4">
            <p>
              Expenses, balances and repayment history stay available. Archived
              groups still count toward what you owe and are owed, and you can
              restore them anytime.
            </p>
            {(outstanding || pending > 0) && (
              <p
                role="alert"
                className="rounded-xl bg-amber-50 p-4 text-amber-950"
              >
                {outstanding
                  ? "This group has outstanding balances. Archiving does not settle them. "
                  : ""}
                {pending > 0
                  ? pending + " repayment request(s) still await confirmation."
                  : ""}
              </p>
            )}
            <div className="flex flex-wrap gap-2">
              <button
                className="button button-outline"
                onClick={() => setArchiveTarget(null)}
              >
                Cancel
              </button>
              <button
                className="button button-dark"
                onClick={() => {
                  onArchive(archiveTarget.id, true);
                  setArchiveTarget(null);
                }}
              >
                Archive group
              </button>
            </div>
          </div>
        </Modal>
      )}
      <div className="join-prompt">
        <div className="join-prompt-icon">
          <Link2 size={19} />
        </div>
        <div>
          <strong>Have an invite code?</strong>
          <p>Join a friend's group without starting from scratch.</p>
        </div>
        <button className="button button-soft" onClick={openJoin}>
          Join a group <ArrowRight size={15} />
        </button>
      </div>
    </>
  );
}

function GroupDetailView({
  workspace,
  group,
  nets,
  go,
  openNewExpense,
  openEditExpense,
  openNewSettlement,
  openInvite,
  openSettings,
}: {
  workspace: Workspace;
  group: Group;
  nets: Record<string, number>;
  go: (view: ViewKey, groupId?: string) => void;
  openNewExpense: (groupId?: string) => void;
  openEditExpense: (expense: Expense) => void;
  openNewSettlement: (groupId?: string) => void;
  openInvite: () => void;
  openSettings: () => void;
}) {
  const groupExpenses = workspace.expenses
    .filter(expense => expense.groupId === group.id)
    .sort((a, b) => b.date.localeCompare(a.date));
  const groupNets = calculateMemberNet(workspace, group.id);
  return (
    <>
      <button className="back-link" onClick={() => go("groups")}>
        <ArrowLeft size={15} /> Back to groups
      </button>
      <section className="group-hero">
        <div className="hero-emoji">{group.emoji}</div>
        <div className="hero-copy">
          <p className="eyebrow">
            {group.type ?? "Other"} · {group.format ?? "ongoing"} ·{" "}
            {group.currency ?? "CAD"}
          </p>
          <h1>{group.name}</h1>
          {group.archived && (
            <p>Archived · Restore from My groups → Archived groups.</p>
          )}
          {group.description && <p>{group.description}</p>}
          <p>
            {group.memberIds.length} members · {groupExpenses.length} expenses ·
            created {shortDate(group.createdAt)}
          </p>
        </div>
        <div className="hero-actions">
          <button
            className="button button-soft"
            onClick={() => openNewSettlement(group.id)}
          >
            <ArrowLeft size={17} /> Log repayment
          </button>
          <button
            className="button button-dark"
            onClick={() => openNewExpense(group.id)}
          >
            <Plus size={17} /> Add expense
          </button>
          <button className="button button-outline" onClick={openSettings}>
            <Settings2 size={16} /> Group settings
          </button>
          <button className="button button-outline" onClick={openInvite}>
            <Link2 size={16} /> Invite
          </button>
        </div>
      </section>
      <section className="group-summary-grid">
        <div className="panel">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">Group balance</p>
              <h2>Who is up next?</h2>
            </div>
            <button
              className="text-button"
              onClick={() => openNewSettlement(group.id)}
            >
              Log repayment
            </button>
          </div>
          <div className="balance-list">
            {group.memberIds.map(id => {
              const member = memberById(workspace, id);
              const value = groupNets[id] ?? 0;
              return (
                <div className="balance-row" key={id}>
                  <div className="person">
                    <Avatar
                      name={member.name}
                      initials={member.initials}
                      color={member.color}
                      size="sm"
                    />
                    <div>
                      <strong>
                        {id === CURRENT_MEMBER_ID ? "You" : member.name}
                      </strong>
                      <small>
                        {value >= 0.01
                          ? "is owed"
                          : value <= -0.01
                            ? "owes the group"
                            : "all settled"}
                      </small>
                    </div>
                  </div>
                  <span
                    className={
                      value >= 0.01
                        ? "positive-text"
                        : value <= -0.01
                          ? "negative-text"
                          : "settled-text"
                    }
                  >
                    {Math.abs(value) < 0.01
                      ? "Settled"
                      : `${value >= 0 ? "+" : "−"}${money(Math.abs(value))}`}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
        <div className="panel members-panel">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">People</p>
              <h2>{group.memberIds.length} members</h2>
            </div>
            <button
              className="icon-button"
              onClick={openSettings}
              aria-label="Manage members"
            >
              <Plus size={17} />
            </button>
          </div>
          <div className="member-grid">
            {group.memberIds.map(id => {
              const member = memberById(workspace, id);
              return (
                <div className="member-card" key={id}>
                  <Avatar
                    name={member.name}
                    initials={member.initials}
                    color={member.color}
                  />
                  <strong>
                    {id === CURRENT_MEMBER_ID
                      ? "You"
                      : member.name.split(" ")[0]}
                  </strong>
                  <small>
                    {id === CURRENT_MEMBER_ID
                      ? "Your account"
                      : member.email.split("@")[0]}
                  </small>
                </div>
              );
            })}
          </div>
        </div>
      </section>
      <section className="panel group-expenses-panel">
        <div className="panel-heading">
          <div>
            <p className="eyebrow">Shared expenses</p>
            <h2>{groupExpenses.length} transactions</h2>
          </div>
          <button className="text-button" onClick={() => go("history")}>
            Open full history <ArrowRight size={14} />
          </button>
        </div>
        {groupExpenses.map(expense => (
          <ExpenseRow
            key={expense.id}
            expense={expense}
            workspace={workspace}
            onClick={() => openEditExpense(expense)}
            detailed
          />
        ))}
      </section>
      <section className="panel p-6 mt-4">
        <h2>Repayments in this group</h2>
        {workspace.settlements
          .filter(item => item.groupId === group.id)
          .map(item => (
            <p key={item.id}>
              {memberById(workspace, item.fromId).name} →{" "}
              {memberById(workspace, item.toId).name}: {money(item.amount)} ·{" "}
              {item.batchId
                ? "Combined repayment allocation (simulated)"
                : "Recorded repayment"}
            </p>
          ))}
      </section>
    </>
  );
}

function ExpenseRow({
  expense,
  workspace,
  onClick,
  detailed = false,
}: {
  expense: Expense;
  workspace: Workspace;
  onClick: () => void;
  detailed?: boolean;
}) {
  const Icon = categoryIcons[expense.category];
  const payer = memberById(workspace, expense.payerId);
  const group = groupById(workspace, expense.groupId);
  const participantNames = expense.participantIds
    .map(id =>
      id === CURRENT_MEMBER_ID
        ? "You"
        : memberById(workspace, id).name.split(" ")[0]
    )
    .join(", ");
  return (
    <button className="expense-row" onClick={onClick}>
      <span
        className="expense-icon"
        style={{
          background: `${categoryColors[expense.category]}30`,
          color: categoryColors[expense.category],
        }}
      >
        <Icon size={17} />
      </span>
      <span className="expense-main">
        <strong>{expense.description}</strong>
        <small>
          {payer.id === CURRENT_MEMBER_ID ? "You" : payer.name} paid ·{" "}
          {detailed
            ? `${group?.name ?? "Group"} · ${categoryLabels[expense.category]} · ${participantNames}`
            : `${expense.participantIds.length} people`}
        </small>
      </span>
      <span className="expense-date">
        {detailed ? shortDate(expense.date) : relativeDate(expense.date)}
      </span>
      <span className="expense-amount">{money(expense.amount)}</span>
      <ChevronRight size={16} className="expense-chevron" />
    </button>
  );
}

function ExpenseSpreadsheet({
  workspace,
  expenses,
  placeholders,
  openEditExpense,
  openPlaceholder,
  updateExpense,
  deleteExpense,
  deletePlaceholder,
  updatePlaceholder,
  addPlaceholder,
}: {
  workspace: Workspace;
  expenses: Expense[];
  placeholders: ExpensePlaceholder[];
  openEditExpense: (expense: Expense) => void;
  openPlaceholder: (placeholder: ExpensePlaceholder) => void;
  updateExpense: (expenseId: string, patch: Partial<Expense>) => void;
  deleteExpense: (expenseId: string) => void;
  deletePlaceholder: (placeholderId: string) => void;
  updatePlaceholder: (placeholderId: string, patch: Partial<ExpensePlaceholder>) => void;
  addPlaceholder: (row: ExpensePlaceholder) => void;
}) {
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState<"newest" | "oldest" | "amount-high" | "amount-low" | "name">("newest");
  const blankRow = (): ExpensePlaceholder => ({
    id: newId("placeholder"),
    groupId: workspace.groups[0]?.id ?? "",
    description: "",
    notes: "",
    date: "",
    payerId: "",
  });
  const searchTerm = search.trim().toLocaleLowerCase();
  const matchesSearch = (value: string) =>
    !searchTerm || value.toLocaleLowerCase().includes(searchTerm);
  const sortedExpenses = expenses
    .filter(expense =>
      matchesSearch(
        `${expense.description} ${expense.notes ?? ""} ${groupById(workspace, expense.groupId)?.name ?? ""} ${memberById(workspace, expense.payerId).name}`
      )
    )
    .sort((a, b) => {
      if (sortBy === "name") return a.description.localeCompare(b.description);
      if (sortBy === "amount-high") return b.amount - a.amount;
      if (sortBy === "amount-low") return a.amount - b.amount;
      return sortBy === "newest"
        ? b.date.localeCompare(a.date) || b.id.localeCompare(a.id)
        : a.date.localeCompare(b.date) || a.id.localeCompare(b.id);
    });
  const sortedPlaceholders = placeholders
    .filter(placeholder =>
      matchesSearch(
        `${placeholder.description} ${placeholder.notes} ${groupById(workspace, placeholder.groupId)?.name ?? ""} ${placeholder.payerId ? memberById(workspace, placeholder.payerId).name : ""}`
      )
    )
    .sort((a, b) => {
      if (sortBy === "name") return a.description.localeCompare(b.description);
      if (sortBy === "amount-high") return (b.amount ?? 0) - (a.amount ?? 0);
      if (sortBy === "amount-low") return (a.amount ?? 0) - (b.amount ?? 0);
      const leftDate = a.date || (sortBy === "newest" ? "9999-12-31" : "0000-01-01");
      const rightDate = b.date || (sortBy === "newest" ? "9999-12-31" : "0000-01-01");
      return sortBy === "newest"
        ? rightDate.localeCompare(leftDate) || b.id.localeCompare(a.id)
        : leftDate.localeCompare(rightDate) || a.id.localeCompare(b.id);
    });
  function inputCell(
    value: string,
    onChange: (value: string) => void,
    placeholder: string,
    className = ""
  ) {
    return (
      <input
        className={`spreadsheet-input ${className}`}
        value={value}
        onChange={event => onChange(event.target.value)}
        placeholder={placeholder}
      />
    );
  }
  return (
    <section className="panel history-panel spreadsheet-panel workspace-spreadsheet">
      <div className="panel-heading spreadsheet-toolbar">
        <div>
          <p className="eyebrow">Shared expenses</p>
          <h2>{expenses.length + placeholders.length} rows to keep tabs on</h2>
          <p className="lede">
            Fill in a row as you remember it. Notes can stand alone until someone adds the details.
          </p>
        </div>
        <div className="spreadsheet-toolbar-actions">
          <button
            className="icon-button spreadsheet-plus-button"
            onClick={() => addPlaceholder(blankRow())}
            title="Add expense row"
            aria-label="Add expense row"
          >
            <Plus size={19} />
          </button>
        </div>
      </div>
      <div className="spreadsheet-controls">
        <label>
          Search expenses
          <input type="search" value={search} onChange={event => setSearch(event.target.value)} placeholder="Search names, notes, groups…" />
        </label>
        <label>
          Sort by
          <select value={sortBy} onChange={event => setSortBy(event.target.value as typeof sortBy)}>
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
            <option value="amount-high">Amount: high to low</option>
            <option value="amount-low">Amount: low to high</option>
            <option value="name">Name: A to Z</option>
          </select>
        </label>
        <span className="spreadsheet-result-count">{sortedExpenses.length + sortedPlaceholders.length} matching rows</span>
      </div>
      <div className="spreadsheet-scroll">
        <div className="spreadsheet-table">
          <div className="spreadsheet-header">
            <span>DESCRIPTION / NOTE</span>
            <span>GROUP</span>
            <span>DATE</span>
            <span>PAID BY</span>
            <span>AMOUNT</span>
            <span>STATUS</span>
            <span />
          </div>
          {sortedExpenses.map(expense => (
            <div className="spreadsheet-row" key={expense.id}>
              <div className="spreadsheet-description-cell">
                {inputCell(expense.description, value => updateExpense(expense.id, { description: value }), "What was it?")}
                {inputCell(expense.notes ?? "", value => updateExpense(expense.id, { notes: value }), "Optional note", "spreadsheet-note")}
              </div>
              <span className="spreadsheet-static">{groupById(workspace, expense.groupId)?.name ?? "Unknown group"}</span>
              <input className="spreadsheet-input" type="date" value={expense.date} onChange={event => updateExpense(expense.id, { date: event.target.value })} />
              <select className="spreadsheet-input" value={expense.payerId} onChange={event => updateExpense(expense.id, { payerId: event.target.value })}>
                {workspace.members.map(item => <option key={item.id} value={item.id}>{item.id === CURRENT_MEMBER_ID ? "You" : item.name}</option>)}
              </select>
              <button className="spreadsheet-amount-button" onClick={() => openEditExpense(expense)}>{money(expense.amount)}</button>
              <span className="spreadsheet-status status-complete">{expense.splitType === "equal" ? "Even" : expense.splitType === "custom" ? "Exact" : "Percent"}</span>
              <div className="spreadsheet-actions"><button className="icon-button" onClick={() => openEditExpense(expense)} aria-label={`Edit ${expense.description}`}><MoreHorizontal size={15} /></button><button className="icon-button" onClick={() => deleteExpense(expense.id)} aria-label={`Delete ${expense.description}`}><Trash2 size={15} /></button></div>
            </div>
          ))}
          {sortedPlaceholders.map(placeholder => (
            <div className="spreadsheet-row spreadsheet-row-incomplete" key={placeholder.id}>
              <div className="spreadsheet-description-cell">
                {inputCell(placeholder.description, value => updatePlaceholder(placeholder.id, { description: value }), "What was it?")}
                {inputCell(placeholder.notes, value => updatePlaceholder(placeholder.id, { notes: value }), "Note for later", "spreadsheet-note")}
              </div>
              <select className="spreadsheet-input" value={placeholder.groupId} onChange={event => updatePlaceholder(placeholder.id, { groupId: event.target.value })}>
                {workspace.groups.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
              </select>
              <input className="spreadsheet-input" type="date" value={placeholder.date} onChange={event => updatePlaceholder(placeholder.id, { date: event.target.value })} />
              <select className="spreadsheet-input" value={placeholder.payerId} onChange={event => updatePlaceholder(placeholder.id, { payerId: event.target.value })}>
                <option value="">Unassigned</option>
                {workspace.members.map(item => <option key={item.id} value={item.id}>{item.id === CURRENT_MEMBER_ID ? "You" : item.name}</option>)}
              </select>
              <div className="spreadsheet-money"><span>$</span><input className="spreadsheet-input" type="number" min="0" step="0.01" value={placeholder.amount ?? ""} onChange={event => updatePlaceholder(placeholder.id, { amount: event.target.value ? Number(event.target.value) : undefined })} placeholder="—" /></div>
              <span className="spreadsheet-status status-incomplete">Needs details</span>
              <div className="spreadsheet-actions"><button className="button button-soft button-xs" onClick={() => openPlaceholder(placeholder)}>Complete</button><button className="icon-button" onClick={() => deletePlaceholder(placeholder.id)} aria-label="Delete placeholder"><Trash2 size={15} /></button></div>
            </div>
          ))}
          {!sortedExpenses.length && !sortedPlaceholders.length ? (
            <EmptyState
              title={search ? "No matching rows" : "No expenses yet"}
              body={
                search
                  ? "Try a different search."
                  : "Use the plus button to add your first spreadsheet row."
              }
            />
          ) : null}
        </div>
      </div>
      <p className="spreadsheet-footnote"><Edit3 size={13} /> Amounts and split details open the full editor so balances stay accurate.</p>
    </section>
  );
}

function HistoryView({
  workspace,
  category,
  setCategory,
  member,
  setMember,
  openEditExpense,
  openPlaceholder,
  updateExpense,
  deleteExpense,
  deletePlaceholder,
  updatePlaceholder,
  addPlaceholder,
}: {
  workspace: Workspace;
  category: "all" | Category;
  setCategory: (value: "all" | Category) => void;
  member: string;
  setMember: (value: string) => void;
  openEditExpense: (expense: Expense) => void;
  openPlaceholder: (placeholder: ExpensePlaceholder) => void;
  updateExpense: (expenseId: string, patch: Partial<Expense>) => void;
  deleteExpense: (expenseId: string) => void;
  deletePlaceholder: (placeholderId: string) => void;
  updatePlaceholder: (placeholderId: string, patch: Partial<ExpensePlaceholder>) => void;
  addPlaceholder: (row: ExpensePlaceholder) => void;
}) {
  const [query, setQuery] = useState("");
  const [payer, setPayer] = useState("all");
  const [group, setGroup] = useState("all");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const invalidDates = Boolean(fromDate && toDate && fromDate > toDate);
  const expenses = [...workspace.expenses]
    .filter(expense => !invalidDates)
    .filter(expense =>
      expense.description
        .toLocaleLowerCase()
        .includes(query.trim().toLocaleLowerCase())
    )
    .filter(expense => category === "all" || expense.category === category)
    .filter(expense => payer === "all" || expense.payerId === payer)
    .filter(expense => group === "all" || expense.groupId === group)
    .filter(expense => !fromDate || expense.date >= fromDate)
    .filter(expense => !toDate || expense.date <= toDate)
    .filter(
      expense =>
        member === "all" ||
        expense.participantIds.includes(member) ||
        expense.payerId === member
    )
    .sort((a, b) => b.date.localeCompare(a.date));
  const placeholders = (workspace.expensePlaceholders ?? [])
    .filter(item =>
      `${item.description} ${item.notes}`
        .toLocaleLowerCase()
        .includes(query.trim().toLocaleLowerCase())
    )
    .filter(item => group === "all" || item.groupId === group)
    .filter(item => !fromDate || !item.date || item.date >= fromDate)
    .filter(item => !toDate || !item.date || item.date <= toDate);
  function clearFilters() {
    setQuery("");
    setPayer("all");
    setGroup("all");
    setFromDate("");
    setToDate("");
    setCategory("all");
    setMember("all");
  }
  return (
    <>
      <section className="page-heading">
        <div>
          <p className="eyebrow">Everything, in order</p>
          <h1>Expense history</h1>
          <p className="lede">
            A complete record of shared purchases across your groups.
          </p>
        </div>
        <button
          className="button button-outline"
          onClick={() => window.print()}
        >
          <Clipboard size={16} /> Print / Save PDF
        </button>
      </section>
      <details className="panel history-filters">
        <summary className="filter-title">
          <Filter size={16} />
          <strong>Search &amp; filter</strong>
          <span className="filter-summary-count">
            {expenses.length} results
          </span>
        </summary>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <label>
            Search descriptions
            <input
              className="w-full"
              type="search"
              placeholder="Search expenses"
              value={query}
              onChange={event => setQuery(event.target.value)}
            />
          </label>
          <label>
            Category
            <select
              className="w-full"
              value={category}
              onChange={event =>
                setCategory(event.target.value as "all" | Category)
              }
            >
              <option value="all">All categories</option>
              {Object.entries(categoryLabels).map(([key, label]) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <label>
            Member involved
            <select
              className="w-full"
              value={member}
              onChange={event => setMember(event.target.value)}
            >
              <option value="all">All members</option>
              {workspace.members.map(item => (
                <option key={item.id} value={item.id}>
                  {item.id === CURRENT_MEMBER_ID ? "You" : item.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Paid by
            <select
              className="w-full"
              value={payer}
              onChange={event => setPayer(event.target.value)}
            >
              <option value="all">Any payer</option>
              {workspace.members.map(item => (
                <option key={item.id} value={item.id}>
                  {item.id === CURRENT_MEMBER_ID ? "You" : item.name}
                </option>
              ))}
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
            From date
            <input
              className="w-full"
              type="date"
              value={fromDate}
              onChange={event => setFromDate(event.target.value)}
            />
          </label>
          <label>
            Through date
            <input
              className="w-full"
              type="date"
              value={toDate}
              onChange={event => setToDate(event.target.value)}
            />
          </label>
        </div>
        {invalidDates && (
          <p role="alert">Choose an end date on or after the start date.</p>
        )}
        <div className="flex flex-wrap items-center gap-3">
          <span aria-live="polite">
            {expenses.length} result{expenses.length === 1 ? "" : "s"} ·{" "}
            {money(expenses.reduce((sum, expense) => sum + expense.amount, 0))}{" "}
            CAD in matching expenses
          </span>
          <button className="button button-outline" onClick={clearFilters}>
            Clear filters
          </button>
        </div>
      </details>
      <ExpenseSpreadsheet
        workspace={workspace}
        expenses={expenses}
        placeholders={placeholders}
        openEditExpense={openEditExpense}
        openPlaceholder={openPlaceholder}
        updateExpense={updateExpense}
        deleteExpense={deleteExpense}
        deletePlaceholder={deletePlaceholder}
        updatePlaceholder={updatePlaceholder}
        addPlaceholder={addPlaceholder}
      />
    </>
  );
}

function SettlementsView({
  workspace,
  nets,
  openNewSettlement,
  onBalances,
}: {
  onBalances: () => void;
  workspace: Workspace;
  nets: Record<string, number>;
  openNewSettlement: (groupId?: string) => void;
}) {
  const repayments = workspace.settlements
    .filter(item => !item.batchId)
    .sort((a, b) => b.date.localeCompare(a.date));
  return (
    <>
      <section className="page-heading">
        <div>
          <p className="eyebrow">Close the loop</p>
          <h1>Settlements</h1>
          <p className="lede">
            Keep repayments visible so the group always knows what is left.
          </p>
        </div>
        <button
          className="button button-dark"
          onClick={() => openNewSettlement()}
        >
          <Plus size={17} /> Log repayment
        </button>
      </section>
      <section className="finance-summary">
        <div className="finance-stat">
          <span>Awaiting confirmation</span>
          <strong>
            {workspace.repaymentBatches?.filter(
              item => item.status === "pending"
            ).length ?? 0}
          </strong>
          <small>Requests still open</small>
        </div>
        <div className="finance-stat">
          <span>Completed repayments</span>
          <strong>
            {repayments.length +
              (workspace.repaymentBatches?.filter(
                item => item.status === "confirmed"
              ).length ?? 0)}
          </strong>
          <small>Recorded across all groups</small>
        </div>
      </section>
      <PaymentHistory workspace={workspace} onBalances={onBalances} />
    </>
  );
}

function ProfileView({
  workspace,
  profileName,
  profileEmail,
  setProfileName,
  setProfileEmail,
  saveProfile,
  isAuthenticated,
  onLogin,
  onLogout,
}: {
  workspace: Workspace;
  profileName: string;
  profileEmail: string;
  setProfileName: (value: string) => void;
  setProfileEmail: (value: string) => void;
  saveProfile: () => void;
  isAuthenticated: boolean;
  onLogin: () => void;
  onLogout: () => void;
}) {
  return (
    <>
      <section className="page-heading">
        <div>
          <p className="eyebrow">Your account</p>
          <h1>Profile & settings</h1>
          <p className="lede">
            Keep your name and contact details ready for every group.
          </p>
        </div>
      </section>
      <section className="profile-layout">
        <div className="panel profile-card">
          <div className="profile-cover">
            <div className="profile-avatar">
              <Avatar
                name={workspace.profile.name}
                initials={workspace.profile.initials}
                color="#233D4D"
                size="lg"
              />
            </div>
            <span className="profile-edit-label">Profile initials</span>
          </div>
          <div className="profile-card-body">
            <h2>{workspace.profile.name}</h2>
            <p>{workspace.profile.email}</p>
            <span
              className={`account-status ${isAuthenticated ? "connected" : ""}`}
            >
              <span className="sync-dot" />{" "}
              {isAuthenticated ? "Manus account connected" : "Demo mode"}
            </span>
          </div>
        </div>
        <div className="panel profile-form">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">Personal details</p>
              <h2>How friends see you</h2>
            </div>
            <UserRound size={18} className="muted-icon" />
          </div>
          <div className="form-stack">
            <label>
              Full name
              <input
                value={profileName}
                onChange={event => setProfileName(event.target.value)}
              />
            </label>
            <label>
              Email address
              <input
                type="email"
                value={profileEmail}
                onChange={event => setProfileEmail(event.target.value)}
              />
            </label>
            <p className="field-hint">
              This MVP keeps profile edits on this device so you can test the
              full experience right away.
            </p>
            <button className="button button-dark" onClick={saveProfile}>
              Save changes <Check size={16} />
            </button>
          </div>
        </div>
      </section>
      <section className="panel account-actions">
        <div>
          <p className="eyebrow">Account access</p>
          <h2>
            {isAuthenticated
              ? "Your account is connected"
              : "Sign in for a local workspace"}
          </h2>
          <p>
            {isAuthenticated
              ? "Your account is connected. Expenses are stored only in this browser."
              : "Sign in with Manus for a separate workspace on this device. Cloud sync is not available."}
          </p>
        </div>
        {isAuthenticated ? (
          <button className="button button-outline" onClick={onLogout}>
            <LogOut size={16} /> Log out
          </button>
        ) : (
          <button className="button button-dark" onClick={onLogin}>
            Sign in <ArrowRight size={16} />
          </button>
        )}
      </section>
    </>
  );
}

function ExpenseModal({
  workspace,
  draft,
  setDraft,
  editingId,
  error,
  onSave,
  onSaveTemplate,
  onUseTemplate,
  onRemoveTemplate,
  onClose,
  onDelete,
}: {
  workspace: Workspace;
  draft: ExpenseDraft;
  setDraft: React.Dispatch<React.SetStateAction<ExpenseDraft | null>>;
  editingId: string | null;
  error: string;
  onSave: () => void;
  onSaveTemplate: () => void;
  onUseTemplate: (id: string) => void;
  onRemoveTemplate: (id: string) => void;
  onClose: () => void;
  onDelete?: () => void;
}) {
  const group = groupById(workspace, draft.groupId);
  const members = group?.memberIds.map(id => memberById(workspace, id)) ?? [];
  const matchingRepayment = draft.description.trim()
    ? workspace.settlements
        .filter(item => item.groupId === draft.groupId)
        .find(item => titlesAreSimilar(draft.description, settlementTitle(item)))
    : undefined;
  const total = Number(draft.total) || 0;
  let preview: Record<string, number> = {};
  let splitError = "";
  try {
    preview = calculateSplit(
      draft.total,
      draft.participantIds,
      draft.splitType,
      draft.splitType === "percentage" ? draft.percentages : draft.customShares
    );
  } catch (error) {
    splitError = error instanceof Error ? error.message : "Check your split.";
  }
  const percentageTotal =
    draft.participantIds.reduce((sum, id) => {
      try {
        return sum + decimalUnits(draft.percentages[id] ?? "");
      } catch {
        return sum;
      }
    }, 0) / 100;
  const customTotal =
    draft.participantIds.reduce((sum, id) => {
      try {
        return sum + decimalUnits(draft.customShares[id] ?? "");
      } catch {
        return sum;
      }
    }, 0) / 100;
  function update(next: Partial<ExpenseDraft>) {
    setDraft(current => (current ? { ...current, ...next } : current));
  }
  function switchGroup(groupId: string) {
    const next = groupById(workspace, groupId);
    if (next)
      update({
        groupId,
        participantIds: next.memberIds,
        payerId: next.memberIds[0],
        customShares: Object.fromEntries(next.memberIds.map(id => [id, ""])),
        percentages: {},
      });
  }
  function toggleParticipant(id: string) {
    const participantIds = draft.participantIds.includes(id)
      ? draft.participantIds.filter(item => item !== id)
      : [...draft.participantIds, id];
    update({
      participantIds,
      customShares: { ...draft.customShares, [id]: "" },
      percentages: { ...draft.percentages, [id]: "" },
    });
  }
  return (
    <Modal
      wide
      title={editingId ? "Edit expense" : "Add an expense"}
      subtitle="Capture it now, keep the group chat clean later."
      onClose={onClose}
    >
      <div className="expense-form">
        {!editingId && (
          <details className="rounded-xl border p-4">
            <summary className="cursor-pointer">
              Saved templates ({workspace.expenseTemplates?.length ?? 0})
            </summary>
            <p className="text-sm my-3">
              Reuse an expense setup with today's date. Review it before adding;
              nothing is scheduled automatically.
            </p>
            {!workspace.expenseTemplates?.length && (
              <p>
                No templates yet. Fill in an expense and choose Save as
                template.
              </p>
            )}
            {workspace.expenseTemplates?.map(template => (
              <div
                key={template.id}
                className="flex flex-wrap items-center justify-between gap-2 border-t py-3"
              >
                <span>
                  {template.description} ·{" "}
                  {groupById(workspace, template.groupId)?.name ??
                    "Unavailable group"}{" "}
                  · {money(template.amount)}
                </span>
                <div className="flex gap-2">
                  <button
                    className="button button-soft"
                    onClick={() => onUseTemplate(template.id)}
                  >
                    Use template
                  </button>
                  <button
                    className="button button-outline"
                    onClick={() => onRemoveTemplate(template.id)}
                  >
                    Remove template
                  </button>
                </div>
              </div>
            ))}
          </details>
        )}

        <div className="form-two">
          <label>
            What was it?
            <input
              autoFocus
              value={draft.description}
              onChange={event => update({ description: event.target.value })}
              placeholder="e.g. Dinner at Kinka"
            />
            {matchingRepayment && (
              <button
                type="button"
                className="title-match-suggestion"
                onClick={() => update({ description: settlementTitle(matchingRepayment) })}
              >
                Suggested repayment match: <strong>{settlementTitle(matchingRepayment)}</strong>
              </button>
            )}
          </label>
          <label>
            Total amount
            <div className="amount-input">
              <span>$</span>
              <input
                inputMode="decimal"
                value={draft.total}
                onChange={event => update({ total: event.target.value })}
                placeholder="0.00"
              />
            </div>
          </label>
        </div>
        <div className="form-three">
          <label>
            Group
            <select
              value={draft.groupId}
              onChange={event => switchGroup(event.target.value)}
            >
              {workspace.groups.map(item => (
                <option key={item.id} value={item.id}>
                  {item.emoji} {item.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Date
            <div className="input-with-icon">
              <CalendarDays size={15} />
              <input
                type="date"
                value={draft.date}
                onChange={event => update({ date: event.target.value })}
              />
            </div>
          </label>
          <label>
            Paid by
            <select
              value={draft.payerId}
              onChange={event => update({ payerId: event.target.value })}
            >
              {members.map(member => (
                <option key={member.id} value={member.id}>
                  {member.id === CURRENT_MEMBER_ID ? "You" : member.name}
                </option>
              ))}
            </select>
          </label>
        </div>
        <label className="expense-notes-field">
          Notes (optional)
          <textarea
            rows={2}
            maxLength={500}
            value={draft.notes}
            onChange={event => update({ notes: event.target.value })}
            placeholder="e.g. Taxi from the airport — add the receipt when you find it"
          />
        </label>
        <div className="form-section">
          <div className="form-section-heading">
            <div>
              <strong>Who was involved?</strong>
              <small>Select everyone sharing this expense.</small>
            </div>
            <button
              className="text-button"
              onClick={() =>
                update({ participantIds: members.map(member => member.id) })
              }
            >
              Select all
            </button>
          </div>
          <div className="participant-picker">
            {members.map(member => (
              <button
                type="button"
                key={member.id}
                className={`participant-chip ${draft.participantIds.includes(member.id) ? "selected" : ""}`}
                onClick={() => toggleParticipant(member.id)}
              >
                <Avatar
                  name={member.name}
                  initials={member.initials}
                  color={member.color}
                  size="sm"
                />
                <span>
                  {member.id === CURRENT_MEMBER_ID
                    ? "You"
                    : member.name.split(" ")[0]}
                </span>
                {draft.participantIds.includes(member.id) && (
                  <Check size={14} />
                )}
              </button>
            ))}
          </div>
        </div>
        <div className="form-section">
          <div className="form-section-heading">
            <div>
              <strong>How should it split?</strong>
              <small>
                {draft.splitType === "equal"
                  ? "Everyone pays an equal share."
                  : draft.splitType === "percentage"
                    ? "Assign percentages that total 100%."
                    : "Set an exact amount for each person."}
              </small>
            </div>
            <div className="segmented">
              <button
                className={draft.splitType === "equal" ? "active" : ""}
                onClick={() => update({ splitType: "equal" })}
              >
                Equal
              </button>
              <button
                className={draft.splitType === "custom" ? "active" : ""}
                onClick={() => {
                  if (draft.splitType === "custom") return;
                  let customShares = Object.fromEntries(
                    draft.participantIds.map(id => [id, ""])
                  );
                  try {
                    const equalShares = calculateSplit(
                      draft.total,
                      draft.participantIds,
                      "equal",
                      {}
                    );
                    customShares = Object.fromEntries(
                      Object.entries(equalShares).map(([id, amount]) => [
                        id,
                        amount.toFixed(2),
                      ])
                    );
                  } catch {
                    // Leave fields empty until a valid total and participants are supplied.
                  }
                  update({ splitType: "custom", customShares });
                }}
              >
                Exact
              </button>
              <button
                className={draft.splitType === "percentage" ? "active" : ""}
                onClick={() => update({ splitType: "percentage" })}
              >
                Percentage
              </button>
            </div>
          </div>
          <div className="share-list">
            {draft.participantIds.map(id => {
              const member = memberById(workspace, id);
              const share = preview[id] ?? 0;
              return (
                <div className="share-row" key={id}>
                  <div className="person">
                    <Avatar
                      name={member.name}
                      initials={member.initials}
                      color={member.color}
                      size="sm"
                    />
                    <span>
                      {id === CURRENT_MEMBER_ID ? "You" : member.name}
                    </span>
                  </div>
                  {draft.splitType !== "equal" ? (
                    <div className="share-input">
                      <span>
                        {draft.splitType === "percentage" ? "%" : "$"}
                      </span>
                      <input
                        aria-label={`${member.name} ${draft.splitType === "percentage" ? "percentage" : "exact amount"}`}
                        inputMode="decimal"
                        value={
                          (draft.splitType === "percentage"
                            ? draft.percentages
                            : draft.customShares)[id] ?? ""
                        }
                        onChange={event =>
                          update({
                            [draft.splitType === "percentage"
                              ? "percentages"
                              : "customShares"]: {
                              ...(draft.splitType === "percentage"
                                ? draft.percentages
                                : draft.customShares),
                              [id]: event.target.value,
                            },
                          })
                        }
                        placeholder="0.00"
                      />
                      {draft.splitType === "percentage" && (
                        <strong>{splitError ? "—" : money(share)}</strong>
                      )}
                    </div>
                  ) : (
                    <strong>{money(share)}</strong>
                  )}
                </div>
              );
            })}
          </div>
          <div
            className={`split-total ${Boolean(splitError) ? "split-invalid" : ""}`}
          >
            <span>Allocated</span>
            <strong>
              {draft.splitType === "percentage"
                ? `${percentageTotal.toFixed(2)}% / 100%`
                : `${money(draft.splitType === "equal" ? total : customTotal)} / ${money(total)}`}
            </strong>
          </div>
          {draft.splitType === "percentage" && (
            <p className="field-hint" aria-live="polite">
              {percentageTotal > 100
                ? `${(percentageTotal - 100).toFixed(2)}% over allocated`
                : `${(100 - percentageTotal).toFixed(2)}% remaining`}
              . Rounding cents go to the largest fractional shares.
            </p>
          )}
          {splitError && draft.total && (
            <p role="alert" className="field-hint">
              {splitError}
            </p>
          )}
        </div>
        <fieldset className="expense-category-picker">
          <legend>Category</legend>
          <div className="expense-category-options">
            {(Object.entries(categoryLabels) as [Category, string][]).map(
              ([key, label]) => {
                const Icon = categoryIcons[key];
                return (
                  <label key={key} className="expense-category-option">
                    <input
                      type="radio"
                      name="expense-category"
                      value={key}
                      checked={draft.category === key}
                      onChange={() => update({ category: key })}
                    />
                    <span>
                      <Icon size={18} aria-hidden="true" />
                      {label}
                    </span>
                  </label>
                );
              }
            )}
          </div>
        </fieldset>

        <div className="template-save-row">
          <div>
            <strong>Use this expense again</strong>
            <p>Save a reusable template for next time.</p>
          </div>
          <button
            className="button button-outline"
            onClick={onSaveTemplate}
            disabled={Boolean(splitError)}
          >
            Save as template
          </button>
        </div>
        {error && <FormError text={error} />}
        <div className="modal-actions">
          {onDelete ? (
            <button className="button button-danger-ghost" onClick={onDelete}>
              <Trash2 size={15} /> Delete
            </button>
          ) : (
            <span />
          )}
          <div>
            <button className="button button-outline" onClick={onClose}>
              Cancel
            </button>
            <button
              className="button button-dark"
              onClick={onSave}
              disabled={Boolean(splitError)}
            >
              {editingId ? "Save changes" : "Add expense"}{" "}
              <ArrowRight size={16} />
            </button>
          </div>
        </div>
      </div>
    </Modal>
  );
}

function SettlementModal({
  workspace,
  draft,
  setDraft,
  error,
  onSave,
  onClose,
}: {
  workspace: Workspace;
  draft: SettlementDraft;
  setDraft: React.Dispatch<React.SetStateAction<SettlementDraft | null>>;
  error: string;
  onSave: () => void;
  onClose: () => void;
}) {
  const group = groupById(workspace, draft.groupId);
  const members = group?.memberIds.map(id => memberById(workspace, id)) ?? [];
  const matchingExpense = draft.title.trim()
    ? workspace.expenses
        .filter(item => item.groupId === draft.groupId)
        .filter(
          expense =>
            !workspace.settlements.some(
              settlement =>
                settlement.groupId === expense.groupId &&
                titlesAreSimilar(expense.description, settlementTitle(settlement))
            )
        )
        .find(item => titlesAreSimilar(draft.title, item.description))
    : undefined;
  function update(next: Partial<SettlementDraft>) {
    setDraft(current => (current ? { ...current, ...next } : current));
  }
  function changeGroup(groupId: string) {
    const next = groupById(workspace, groupId);
    if (next)
      update({
        groupId,
        fromId: next.memberIds[0],
        toId: next.memberIds[1] ?? next.memberIds[0],
      });
  }
  return (
    <Modal
      title="Log a repayment"
      subtitle="Record a payment already received. This updates the group balance immediately."
      onClose={onClose}
    >
      <div className="form-stack">
        <label>
          What is this repayment for?
          <input
            autoFocus
            value={draft.title}
            onChange={event => update({ title: event.target.value })}
            placeholder="e.g. Shinjuku hotel"
          />
          {matchingExpense && (
            <button
              type="button"
              className="title-match-suggestion"
              onClick={() => update({ title: matchingExpense.description })}
            >
              Suggested expense match: <strong>{matchingExpense.description}</strong>
            </button>
          )}
        </label>
        <label>
          Group
          <select
            value={draft.groupId}
            onChange={event => changeGroup(event.target.value)}
          >
            {workspace.groups.map(item => (
              <option key={item.id} value={item.id}>
                {item.emoji} {item.name}
              </option>
            ))}
          </select>
        </label>
        <div className="form-two">
          <label>
            From
            <select
              value={draft.fromId}
              onChange={event => update({ fromId: event.target.value })}
            >
              {members.map(member => (
                <option key={member.id} value={member.id}>
                  {member.id === CURRENT_MEMBER_ID ? "You" : member.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            To
            <select
              value={draft.toId}
              onChange={event => update({ toId: event.target.value })}
            >
              {members.map(member => (
                <option key={member.id} value={member.id}>
                  {member.id === CURRENT_MEMBER_ID ? "You" : member.name}
                </option>
              ))}
            </select>
          </label>
        </div>
        <div className="form-two">
          <label>
            Amount
            <div className="amount-input">
              <span>$</span>
              <input
                inputMode="decimal"
                value={draft.amount}
                onChange={event => update({ amount: event.target.value })}
                placeholder="0.00"
              />
            </div>
          </label>
          <label>
            Date
            <input
              type="date"
              value={draft.date}
              onChange={event => update({ date: event.target.value })}
            />
          </label>
        </div>
        <label>
          Note <span className="optional">Optional</span>
          <input
            value={draft.note}
            onChange={event => update({ note: event.target.value })}
            placeholder="e.g. E-transfer for hotel"
          />
        </label>
        {error && <FormError text={error} />}
        <div className="modal-actions">
          <span />
          <div>
            <button className="button button-outline" onClick={onClose}>
              Cancel
            </button>
            <button className="button button-dark" onClick={onSave}>
              Log repayment <Check size={16} />
            </button>
          </div>
        </div>
      </div>
    </Modal>
  );
}

function InviteModal({
  workspace,
  groupId,
  onClose,
  onCopy,
}: {
  workspace: Workspace;
  groupId: string;
  onClose: () => void;
  onCopy: (groupId: string) => void;
}) {
  const group = groupById(workspace, groupId);
  if (!group) return null;
  const invite = inviteLink(window.location.origin, group.inviteCode);
  return (
    <Modal
      title={`Invite to ${group.name}`}
      subtitle="Local preview only: this link cannot share a group with another device."
      onClose={onClose}
    >
      <div className="invite-visual">
        <div className="invite-icon">
          <Link2 size={24} />
        </div>
        <strong>Share the good stuff, not a spreadsheet.</strong>
        <p>
          This link opens a group already saved in this browser. Shared
          invitations require cloud storage.
        </p>
      </div>
      <div className="copy-field">
        <span>{invite}</span>
        <button
          className="button button-dark button-small"
          onClick={() => onCopy(group.id)}
        >
          <Copy size={15} /> Copy
        </button>
      </div>
      <div className="invite-members">
        <span className="eyebrow">Already here</span>
        <div className="avatar-stack">
          {group.memberIds.map(id => {
            const member = memberById(workspace, id);
            return (
              <Avatar
                key={id}
                name={member.name}
                initials={member.initials}
                color={member.color}
                size="sm"
              />
            );
          })}
        </div>
      </div>
      <button className="button button-outline button-full" onClick={onClose}>
        Done
      </button>
    </Modal>
  );
}

function Modal({
  title,
  subtitle,
  onClose,
  children,
  wide = false,
}: {
  title: string;
  subtitle: string;
  onClose: () => void;
  children: React.ReactNode;
  wide?: boolean;
}) {
  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <div className={`modal-card ${wide ? "modal-wide" : ""}`}>
        <div className="modal-header">
          <div>
            <h2>{title}</h2>
            <p>{subtitle}</p>
          </div>
          <button className="icon-button" onClick={onClose} title="Close">
            <X size={18} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

function FormError({ text }: { text: string }) {
  return (
    <div className="form-error">
      <AlertCircle size={15} />
      <span>{text}</span>
    </div>
  );
}
