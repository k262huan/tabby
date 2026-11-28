import { useEffect, useMemo, useState } from "react";
import { useLocation } from "wouter";
import { startLogin } from "@/const";
import { useAuth } from "@/_core/hooks/useAuth";
import {
  AlertCircle,
  ArrowDownLeft,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Bell,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronRight,
  CircleDollarSign,
  Clipboard,
  Copy,
  Filter,
  LayoutDashboard,
  Link2,
  LogOut,
  Menu,
  MoreHorizontal,
  Pencil,
  Plane,
  Plus,
  ReceiptText,
  Search,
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
  activeBalances,
  buildEqualShares,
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
  sharesTotal,
  shortDate,
  type Category,
  type Expense,
  type Group,
  type Settlement,
  type SplitType,
  type Workspace,
} from "@/lib/tabby";

type ViewKey =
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
  total: string;
  date: string;
  payerId: string;
  participantIds: string[];
  category: Category;
  splitType: SplitType;
  customShares: Record<string, string>;
};

type SettlementDraft = {
  groupId: string;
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
};

const navItems: {
  key: ViewKey;
  label: string;
  icon: typeof LayoutDashboard;
}[] = [
  { key: "dashboard", label: "Overview", icon: LayoutDashboard },
  { key: "groups", label: "My groups", icon: Users },
  { key: "history", label: "History", icon: ReceiptText },
  { key: "settlements", label: "Settlements", icon: ArrowLeft },
];

function todayValue() {
  return new Date().toISOString().slice(0, 10);
}

function viewFromPath(path: string): ViewKey {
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
  const [expenseDraft, setExpenseDraft] = useState<ExpenseDraft | null>(null);
  const [settlementDraft, setSettlementDraft] =
    useState<SettlementDraft | null>(null);
  const [groupName, setGroupName] = useState("");
  const [groupEmoji, setGroupEmoji] = useState("✨");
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
  const personalNet = nets[CURRENT_MEMBER_ID] ?? 0;
  const owedToYou = Math.max(personalNet, 0);
  const youOwe = Math.max(-personalNet, 0);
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
    setExpenseDraft({
      groupId: group.id,
      description: "",
      total: "",
      date: todayValue(),
      payerId: CURRENT_MEMBER_ID,
      participantIds,
      category: "food",
      splitType: "equal",
      customShares: Object.fromEntries(participantIds.map(id => [id, ""])),
    });
    setFormError("");
    setModal("expense");
  }

  function openEditExpense(expense: Expense) {
    setExpenseEditingId(expense.id);
    setExpenseDraft({
      groupId: expense.groupId,
      description: expense.description,
      total: expense.amount.toFixed(2),
      date: expense.date,
      payerId: expense.payerId,
      participantIds: expense.participantIds,
      category: expense.category,
      splitType: expense.splitType,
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

  function closeModal() {
    setModal(null);
    setFormError("");
    if (location === "/add-expense") setLocation("/");
    if (location.startsWith("/join/")) setLocation("/groups");
  }

  function handleSaveExpense() {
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

    let shares: Record<string, number>;
    if (expenseDraft.splitType === "equal") {
      shares = buildEqualShares(total, expenseDraft.participantIds);
    } else {
      const rawShares = expenseDraft.participantIds.map(
        id => expenseDraft.customShares[id]?.trim() ?? ""
      );
      if (
        rawShares.some(
          value => !value || !Number.isFinite(Number.parseFloat(value))
        )
      ) {
        return setFormError("Enter a valid amount for every participant.");
      }
      shares = Object.fromEntries(
        expenseDraft.participantIds.map(id => [
          id,
          Number.parseFloat(expenseDraft.customShares[id] ?? "0") || 0,
        ])
      );
      if (
        Math.abs(sharesTotal(shares) - Math.round(total * 100) / 100) > 0.001
      ) {
        return setFormError(
          `Custom shares total ${money(sharesTotal(shares))}; they need to equal ${money(total)}.`
        );
      }
      if (Object.values(shares).some(value => value < 0))
        return setFormError("Shares cannot be negative.");
    }

    const nextExpense: Expense = {
      id: expenseEditingId ?? newId("expense"),
      groupId: expenseDraft.groupId,
      description: expenseDraft.description.trim(),
      amount: Math.round(total * 100) / 100,
      date: expenseDraft.date,
      payerId: expenseDraft.payerId,
      participantIds: expenseDraft.participantIds,
      shares,
      category: expenseDraft.category,
      splitType: expenseDraft.splitType,
    };
    setWorkspace(current => ({
      ...current,
      expenses: expenseEditingId
        ? current.expenses.map(expense =>
            expense.id === expenseEditingId ? nextExpense : expense
          )
        : [nextExpense, ...current.expenses],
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

  function handleCreateGroup() {
    if (!groupName.trim()) return setFormError("Give your group a name.");
    const group: Group = {
      id: newId("group"),
      name: groupName.trim(),
      emoji: groupEmoji || "✨",
      memberIds: [CURRENT_MEMBER_ID],
      inviteCode: `TABBY-${Math.random().toString(36).slice(2, 7).toUpperCase()}`,
      createdAt: todayValue(),
    };
    setWorkspace(current => ({
      ...current,
      groups: [group, ...current.groups],
    }));
    setGroupName("");
    setGroupEmoji("✨");
    closeModal();
    setSelectedGroupId(group.id);
    notify(`${group.name} is ready for its first expense.`);
    go("group", group.id);
  }

  async function copyInvite(groupId: string) {
    const group = groupById(workspace, groupId);
    if (!group) return;
    const link = `${window.location.origin}/join/${encodeURIComponent(group.inviteCode)}`;
    try {
      await navigator.clipboard.writeText(link);
    } catch {
      /* Clipboard may be unavailable in Preview. */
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
      return setFormError("That invite code does not match a Tabby group.");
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
                    {workspace.settlements.length}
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
          <div className={`sync-card ${isAuthenticated ? "is-synced" : ""}`}>
            <span className="sync-dot" />
            <div>
              <strong>
                {isAuthenticated
                  ? "Synced with your account"
                  : "Demo workspace"}
              </strong>
              <small>
                {isAuthenticated
                  ? "Your activity is ready"
                  : "Sign in to keep your own copy"}
              </small>
            </div>
          </div>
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
                    : navItems.find(item => item.key === activeView)?.label}
            </strong>
          </div>
          <div className="topbar-actions">
            <button className="icon-button" title="Search">
              <Search size={17} />
            </button>
            <button
              className="icon-button notification-button"
              title="Notifications"
            >
              <Bell size={17} />
              <i />
            </button>
            <div className="top-avatar">
              <Avatar
                name={workspace.profile.name}
                initials={workspace.profile.initials}
                color={currentMember.color}
                size="sm"
              />
            </div>
          </div>
        </header>

        {!isAuthenticated && (
          <div className="login-banner">
            <div>
              <strong>You're exploring a demo workspace.</strong>
              <span>
                Sign in with Manus to keep your own groups and expenses.
              </span>
            </div>
            <button
              className="button button-dark button-small"
              onClick={() => startLogin()}
            >
              Sign in <ArrowRight size={15} />
            </button>
          </div>
        )}

        <div className="page-wrap">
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
            />
          )}
          {activeView === "groups" && (
            <GroupsView
              workspace={workspace}
              nets={nets}
              go={go}
              openNewExpense={openNewExpense}
              openCreate={() => {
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
            />
          )}
          {activeView === "settlements" && (
            <SettlementsView
              workspace={workspace}
              nets={nets}
              openNewSettlement={openNewSettlement}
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
                    : item.label.split(" ")[0]}
                </span>
              </button>
            );
          })}
          <button className="mobile-add" onClick={() => openNewExpense()}>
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
          onSave={handleSaveExpense}
          onClose={closeModal}
          onDelete={
            expenseEditingId ? () => deleteExpense(expenseEditingId) : undefined
          }
        />
      )}
      {modal === "group" && (
        <Modal
          title="Create a group"
          subtitle="Start a shared space for a trip, dinner, or house project."
          onClose={closeModal}
        >
          <div className="form-stack">
            <label>
              Group name
              <input
                autoFocus
                value={groupName}
                onChange={event => setGroupName(event.target.value)}
                placeholder="e.g. Montreal weekend"
              />
            </label>
            <label>
              Group emoji
              <div className="emoji-row">
                {["✨", "🗾", "🍜", "🏡", "🎟️", "🌴"].map(emoji => (
                  <button
                    type="button"
                    key={emoji}
                    className={`emoji-option ${groupEmoji === emoji ? "selected" : ""}`}
                    onClick={() => setGroupEmoji(emoji)}
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            </label>
            {formError && <FormError text={formError} />}
            <button
              className="button button-dark button-full"
              onClick={handleCreateGroup}
            >
              Create group <ArrowRight size={16} />
            </button>
          </div>
        </Modal>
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
          subtitle="Paste an invite code from a friend to join their shared expenses."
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
}) {
  const groupExpenses = selectedGroup
    ? recentExpenses.filter(expense => expense.groupId === selectedGroup.id)
    : [];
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
            className="button button-outline"
            onClick={() => {
              if (selectedGroup) copyInvite(selectedGroup.id);
            }}
          >
            <Link2 size={16} /> Invite someone
          </button>
          <button
            className="button button-dark"
            onClick={() => openNewExpense()}
          >
            <Plus size={17} /> Add expense
          </button>
        </div>
      </section>
      <section className="stat-grid">
        <StatCard
          label="You owe"
          value={youOwe}
          note={youOwe ? "Across your active groups" : "Nothing outstanding"}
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
                className={nets.you >= 0 ? "positive-text" : "negative-text"}
              >
                {nets.you >= 0 ? "+" : "−"}
                {money(Math.abs(nets.you ?? 0))}
              </strong>
              <small>
                {nets.you >= 0 ? "You are owed" : "You owe the group"}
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
              Settle up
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
              <strong>Record a repayment</strong>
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
}: {
  workspace: Workspace;
  nets: Record<string, number>;
  go: (view: ViewKey, groupId?: string) => void;
  openNewExpense: (groupId?: string) => void;
  openCreate: () => void;
  openJoin: () => void;
}) {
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
      <section className="group-list">
        {workspace.groups.map(group => {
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
                if (event.key === "Enter" || event.key === " ") {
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
              <button
                className="quick-add"
                title="Add expense"
                onClick={event => {
                  event.stopPropagation();
                  openNewExpense(group.id);
                }}
              >
                <Plus size={17} />
              </button>
            </div>
          );
        })}
      </section>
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
}: {
  workspace: Workspace;
  group: Group;
  nets: Record<string, number>;
  go: (view: ViewKey, groupId?: string) => void;
  openNewExpense: (groupId?: string) => void;
  openEditExpense: (expense: Expense) => void;
  openNewSettlement: (groupId?: string) => void;
  openInvite: () => void;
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
          <p className="eyebrow">Shared group</p>
          <h1>{group.name}</h1>
          <p>
            {group.memberIds.length} members · {groupExpenses.length} expenses ·
            created {shortDate(group.createdAt)}
          </p>
        </div>
        <div className="hero-actions">
          <button className="button button-outline" onClick={openInvite}>
            <Link2 size={16} /> Invite
          </button>
          <button
            className="button button-dark"
            onClick={() => openNewExpense(group.id)}
          >
            <Plus size={17} /> Add expense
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
              Record repayment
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
            <button className="icon-button" onClick={openInvite}>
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

function HistoryView({
  workspace,
  category,
  setCategory,
  member,
  setMember,
  openEditExpense,
}: {
  workspace: Workspace;
  category: "all" | Category;
  setCategory: (value: "all" | Category) => void;
  member: string;
  setMember: (value: string) => void;
  openEditExpense: (expense: Expense) => void;
}) {
  const expenses = [...workspace.expenses]
    .filter(expense => category === "all" || expense.category === category)
    .filter(
      expense =>
        member === "all" ||
        expense.participantIds.includes(member) ||
        expense.payerId === member
    )
    .sort((a, b) => b.date.localeCompare(a.date));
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
          <Clipboard size={16} /> Export view
        </button>
      </section>
      <section className="filter-bar">
        <div className="filter-title">
          <Filter size={16} />
          <strong>Filter history</strong>
        </div>
        <select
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
        <select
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
        <span className="filter-result">
          {expenses.length} result{expenses.length === 1 ? "" : "s"}
        </span>
      </section>
      <section className="panel history-panel">
        {expenses.length ? (
          expenses.map(expense => (
            <ExpenseRow
              key={expense.id}
              expense={expense}
              workspace={workspace}
              onClick={() => openEditExpense(expense)}
              detailed
            />
          ))
        ) : (
          <EmptyState
            title="No expenses match"
            body="Try a different category or member filter."
          />
        )}
      </section>
    </>
  );
}

function SettlementsView({
  workspace,
  nets,
  openNewSettlement,
}: {
  workspace: Workspace;
  nets: Record<string, number>;
  openNewSettlement: (groupId?: string) => void;
}) {
  const repayments = [...workspace.settlements].sort((a, b) =>
    b.date.localeCompare(a.date)
  );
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
          <Plus size={17} /> Record repayment
        </button>
      </section>
      <section className="settlement-overview">
        <div className="settlement-callout">
          <div className="callout-icon">
            <Wallet size={20} />
          </div>
          <div>
            <p className="eyebrow">Your position</p>
            <h2>
              {(nets.you ?? 0) >= 0 ? "You are owed" : "You owe"}{" "}
              <span
                className={
                  (nets.you ?? 0) >= 0 ? "positive-text" : "negative-text"
                }
              >
                {money(Math.abs(nets.you ?? 0))}
              </span>
            </h2>
            <p>Based on every expense and repayment in your active groups.</p>
          </div>
        </div>
        <div className="settlement-stat">
          <span>Repayments logged</span>
          <strong>{repayments.length}</strong>
          <small>Nothing is double-counted</small>
        </div>
      </section>
      <section className="panel">
        <div className="panel-heading">
          <div>
            <p className="eyebrow">Repayment history</p>
            <h2>Recent settlements</h2>
          </div>
          <SlidersHorizontal size={17} className="muted-icon" />
        </div>
        {repayments.length ? (
          repayments.map(settlement => {
            const from = memberById(workspace, settlement.fromId);
            const to = memberById(workspace, settlement.toId);
            return (
              <div className="settlement-row" key={settlement.id}>
                <span className="settlement-icon">
                  <Check size={17} />
                </span>
                <div>
                  <strong>
                    {from.id === CURRENT_MEMBER_ID ? "You" : from.name} paid{" "}
                    {to.id === CURRENT_MEMBER_ID ? "you" : to.name}
                  </strong>
                  <small>
                    {settlement.note || "Repayment"} ·{" "}
                    {shortDate(settlement.date)}
                  </small>
                </div>
                <span className="settlement-amount">
                  {money(settlement.amount)}
                </span>
                <span className="status-chip">
                  <CheckCircle2 size={13} /> Settled
                </span>
              </div>
            );
          })
        ) : (
          <EmptyState
            title="No repayments yet"
            body="When someone pays their share, record it here."
          />
        )}
      </section>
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
            <span className="profile-edit-label">
              <Pencil size={14} /> Profile photo
            </span>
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
            {isAuthenticated ? "Your account is connected" : "Sign in to sync"}
          </h2>
          <p>
            {isAuthenticated
              ? "Your Manus sign-in is ready for private workspace access."
              : "Sign in with Manus to keep your workspace tied to your account."}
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
  onClose,
  onDelete,
}: {
  workspace: Workspace;
  draft: ExpenseDraft;
  setDraft: React.Dispatch<React.SetStateAction<ExpenseDraft | null>>;
  editingId: string | null;
  error: string;
  onSave: () => void;
  onClose: () => void;
  onDelete?: () => void;
}) {
  const group = groupById(workspace, draft.groupId);
  const members = group?.memberIds.map(id => memberById(workspace, id)) ?? [];
  const total = Number.parseFloat(draft.total) || 0;
  const equalShares = draft.participantIds.length
    ? buildEqualShares(total, draft.participantIds)
    : {};
  const customTotal = sharesTotal(
    Object.fromEntries(
      draft.participantIds.map(id => [
        id,
        Number.parseFloat(draft.customShares[id] ?? "0") || 0,
      ])
    )
  );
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
      });
  }
  function toggleParticipant(id: string) {
    const participantIds = draft.participantIds.includes(id)
      ? draft.participantIds.filter(item => item !== id)
      : [...draft.participantIds, id];
    update({
      participantIds,
      customShares: { ...draft.customShares, [id]: "" },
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
        <div className="form-two">
          <label>
            What was it?
            <input
              autoFocus
              value={draft.description}
              onChange={event => update({ description: event.target.value })}
              placeholder="e.g. Dinner at Kinka"
            />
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
                onClick={() => update({ splitType: "custom" })}
              >
                Custom
              </button>
            </div>
          </div>
          <div className="share-list">
            {draft.participantIds.map(id => {
              const member = memberById(workspace, id);
              const share =
                draft.splitType === "equal"
                  ? (equalShares[id] ?? 0)
                  : Number.parseFloat(draft.customShares[id] ?? "0") || 0;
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
                  {draft.splitType === "custom" ? (
                    <div className="share-input">
                      <span>$</span>
                      <input
                        inputMode="decimal"
                        value={draft.customShares[id] ?? ""}
                        onChange={event =>
                          update({
                            customShares: {
                              ...draft.customShares,
                              [id]: event.target.value,
                            },
                          })
                        }
                        placeholder="0.00"
                      />
                    </div>
                  ) : (
                    <strong>{money(share)}</strong>
                  )}
                </div>
              );
            })}
          </div>
          <div
            className={`split-total ${draft.splitType === "custom" && Math.abs(customTotal - total) > 0.001 ? "split-invalid" : ""}`}
          >
            <span>Allocated</span>
            <strong>
              {money(draft.splitType === "equal" ? total : customTotal)}{" "}
              <small>/ {money(total || 0)}</small>
            </strong>
          </div>
        </div>
        <label>
          Category
          <select
            value={draft.category}
            onChange={event =>
              update({ category: event.target.value as Category })
            }
          >
            {Object.entries(categoryLabels).map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
        </label>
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
            <button className="button button-dark" onClick={onSave}>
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
      title="Record a repayment"
      subtitle="Make a settled balance visible to everyone."
      onClose={onClose}
    >
      <div className="form-stack">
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
                autoFocus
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
              Record repayment <Check size={16} />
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
  const invite = `https://tabby.app/join/${group.inviteCode}`;
  return (
    <Modal
      title={`Invite to ${group.name}`}
      subtitle="Anyone with this link can join the group in the MVP workspace."
      onClose={onClose}
    >
      <div className="invite-visual">
        <div className="invite-icon">
          <Link2 size={24} />
        </div>
        <strong>Share the good stuff, not a spreadsheet.</strong>
        <p>Send this link to your friends and they can join with one tap.</p>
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
