export type Category =
  | "food"
  | "transportation"
  | "accommodation"
  | "shopping"
  | "entertainment"
  | "groceries"
  | "utilities"
  | "activities"
  | "other";

export type SplitType = "equal" | "custom" | "percentage";

export type Member = {
  id: string;
  name: string;
  email: string;
  initials: string;
  color: string;
  isCurrent?: boolean;
};

export const groupTypes = [
  "Trip",
  "Friends",
  "Siblings",
  "Family",
  "Roommates",
  "Colleagues",
  "Event",
  "Other",
] as const;
export type GroupType = (typeof groupTypes)[number];

export type Group = {
  archived?: boolean;
  id: string;
  name: string;
  emoji: string;
  memberIds: string[];
  type?: GroupType;
  format?: "temporary" | "ongoing";
  description?: string;
  currency?: "CAD";
  inviteCode: string;
  createdAt: string;
  archivedAt?: string;
};

export type Expense = {
  id: string;
  groupId: string;
  description: string;
  amount: number;
  date: string;
  payerId: string;
  participantIds: string[];
  shares: Record<string, number>;
  category: Category;
  splitType: SplitType;
  percentages?: Record<string, number>;
};

export type RepaymentBatch = {
  id: string;
  fromId: string;
  toId: string;
  currency: "CAD";
  allocations: { groupId: string; cents: number }[];
  status: "pending" | "confirmed" | "cancelled" | "rejected";
  date: string;
};

export type Settlement = {
  batchId?: string;
  id: string;
  groupId: string;
  fromId: string;
  toId: string;
  amount: number;
  date: string;
  note: string;
};

export type ExpenseTemplate = Omit<Expense, "date">;

export type Workspace = {
  expenseTemplates?: ExpenseTemplate[];
  profile: {
    name: string;
    email: string;
    initials: string;
  };
  members: Member[];
  groups: Group[];
  expenses: Expense[];
  settlements: Settlement[];
  repaymentBatches?: RepaymentBatch[];
  notifications?: {
    id: string;
    batchId: string;
    recipientId: string;
    message: string;
    read: boolean;
  }[];
};

export const CURRENT_MEMBER_ID = "you";

export const categoryLabels: Record<Category, string> = {
  food: "Food & drinks",
  transportation: "Transportation",
  accommodation: "Accommodation",
  shopping: "Shopping",
  entertainment: "Entertainment",
  groceries: "Groceries",
  utilities: "Utilities",
  activities: "Activities",
  other: "Other expenses",
};

export const categoryColors: Record<Category, string> = {
  food: "#F4B85B",
  transportation: "#85B6FF",
  accommodation: "#C69CF3",
  shopping: "#F18D9A",
  entertainment: "#70D2BD",
  groceries: "#A3C97A",
  utilities: "#F2C96D",
  activities: "#A6A0E8",
  other: "#A2B1BC",
};

const currentYear = new Date().getFullYear();

const members: Member[] = [
  {
    id: "you",
    name: "Alex Chen",
    email: "alex.chen@example.com",
    initials: "AC",
    color: "#233D4D",
    isCurrent: true,
  },
  {
    id: "maya",
    name: "Maya Singh",
    email: "maya.singh@example.com",
    initials: "MS",
    color: "#E48B70",
  },
  {
    id: "liam",
    name: "Liam Wong",
    email: "liam.wong@example.com",
    initials: "LW",
    color: "#74AFA0",
  },
  {
    id: "zoe",
    name: "Zoe Martin",
    email: "zoe.martin@example.com",
    initials: "ZM",
    color: "#A88AD9",
  },
];

const allMembers = ["you", "maya", "liam", "zoe"];

export const seedWorkspace: Workspace = {
  profile: {
    name: "Alex Chen",
    email: "alex.chen@example.com",
    initials: "AC",
  },
  members,
  groups: [
    {
      id: "roomies",
      name: "roomies",
      emoji: "🏠",
      memberIds: [...allMembers],
      inviteCode: "ROOMIES-DEMO",
      createdAt: "2026-11-29",
    },
    {
      id: "japan-trip",
      name: "Japan Trip",
      emoji: "🗾",
      memberIds: allMembers,
      inviteCode: "JAPAN-2025",
      createdAt: `${currentYear}-01-12`,
    },
    {
      id: "house-dinners",
      name: "House dinners",
      emoji: "🍜",
      memberIds: ["you", "maya", "liam"],
      inviteCode: "DINNER-041",
      createdAt: `${currentYear}-02-04`,
    },
  ],
  expenses: [
    {
      id: "hotel",
      groupId: "japan-trip",
      description: "Shinjuku hotel",
      amount: 1240,
      date: `${currentYear}-02-14`,
      payerId: "maya",
      participantIds: allMembers,
      shares: { you: 310, maya: 310, liam: 310, zoe: 310 },
      category: "accommodation",
      splitType: "equal",
    },
    {
      id: "dinner",
      groupId: "japan-trip",
      description: "Sushi dinner",
      amount: 186,
      date: `${currentYear}-02-15`,
      payerId: "you",
      participantIds: allMembers,
      shares: { you: 46.5, maya: 46.5, liam: 46.5, zoe: 46.5 },
      category: "food",
      splitType: "equal",
    },
    {
      id: "train",
      groupId: "japan-trip",
      description: "JR train passes",
      amount: 228,
      date: `${currentYear}-02-16`,
      payerId: "liam",
      participantIds: allMembers,
      shares: { you: 57, maya: 57, liam: 57, zoe: 57 },
      category: "transportation",
      splitType: "equal",
    },
    {
      id: "shopping",
      groupId: "japan-trip",
      description: "Shibuya shopping",
      amount: 94,
      date: `${currentYear}-02-17`,
      payerId: "zoe",
      participantIds: ["you", "zoe"],
      shares: { you: 47, zoe: 47 },
      category: "shopping",
      splitType: "custom",
    },
    {
      id: "konbini",
      groupId: "japan-trip",
      description: "Konbini run",
      amount: 52,
      date: `${currentYear}-02-18`,
      payerId: "you",
      participantIds: allMembers,
      shares: { you: 13, maya: 13, liam: 13, zoe: 13 },
      category: "food",
      splitType: "equal",
    },
    {
      id: "ramen",
      groupId: "house-dinners",
      description: "Ramen night",
      amount: 72,
      date: `${currentYear}-02-22`,
      payerId: "liam",
      participantIds: ["you", "maya", "liam"],
      shares: { you: 24, maya: 24, liam: 24 },
      category: "food",
      splitType: "equal",
    },
  ],
  settlements: [
    {
      id: "settle-1",
      groupId: "japan-trip",
      fromId: "you",
      toId: "maya",
      amount: 150,
      date: `${currentYear}-02-20`,
      note: "First hotel payment",
    },
  ],
};

export function initialsFor(name: string) {
  return (
    name
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map(part => part[0]?.toUpperCase() ?? "")
      .join("") || "TB"
  );
}

export function money(value: number) {
  return new Intl.NumberFormat("en-CA", {
    style: "currency",
    currency: "CAD",
    maximumFractionDigits: 2,
  }).format(value);
}

export function shortDate(value: string) {
  return new Intl.DateTimeFormat("en-CA", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(`${value}T12:00:00`));
}

export function relativeDate(value: string) {
  const today = new Date();
  const date = new Date(`${value}T12:00:00`);
  const days = Math.round((today.getTime() - date.getTime()) / 86400000);
  if (days === 0) return "Today";
  if (days === 1) return "Yesterday";
  if (days > 1 && days < 7) return `${days} days ago`;
  return shortDate(value);
}

export function memberById(workspace: Workspace, id: string) {
  return (
    workspace.members.find(member => member.id === id) ?? workspace.members[0]
  );
}

export function groupById(workspace: Workspace, id: string) {
  return workspace.groups.find(group => group.id === id);
}

export function setGroupArchived(
  workspace: Workspace,
  groupId: string,
  archivedAt?: string
): Workspace {
  return {
    ...workspace,
    groups: workspace.groups.map(group =>
      group.id === groupId ? { ...group, archivedAt } : group
    ),
  };
}

export function buildEqualShares(total: number, participantIds: string[]) {
  const totalCents = Math.round(total * 100);
  const base = Math.floor(totalCents / participantIds.length);
  const remainder = totalCents - base * participantIds.length;
  return Object.fromEntries(
    participantIds.map((id, index) => [
      id,
      (base + (index < remainder ? 1 : 0)) / 100,
    ])
  );
}

export function sharesTotal(shares: Record<string, number>) {
  return (
    Object.values(shares).reduce(
      (total, value) => total + Math.round(value * 100),
      0
    ) / 100
  );
}

export function calculateMemberNet(workspace: Workspace, groupId?: string) {
  const nets: Record<string, number> = Object.fromEntries(
    workspace.members.map(member => [member.id, 0])
  );
  workspace.expenses
    .filter(expense => !groupId || expense.groupId === groupId)
    .forEach(expense => {
      nets[expense.payerId] = (nets[expense.payerId] ?? 0) + expense.amount;
      Object.entries(expense.shares).forEach(([memberId, share]) => {
        nets[memberId] = (nets[memberId] ?? 0) - share;
      });
    });
  workspace.settlements
    .filter(settlement => !groupId || settlement.groupId === groupId)
    .forEach(settlement => {
      nets[settlement.fromId] =
        (nets[settlement.fromId] ?? 0) + settlement.amount;
      nets[settlement.toId] = (nets[settlement.toId] ?? 0) - settlement.amount;
    });
  return Object.fromEntries(
    Object.entries(nets).map(([id, value]) => [
      id,
      Math.round(value * 100) / 100,
    ])
  );
}

export function activeBalances(workspace: Workspace, groupId?: string) {
  return Object.entries(calculateMemberNet(workspace, groupId))
    .filter(([, amount]) => Math.abs(amount) >= 0.01)
    .sort(([, a], [, b]) => b - a);
}

export function persistKey(userKey: string) {
  return `tabby-workspace-${userKey}`;
}

export function loadWorkspace(
  userKey = "demo",
  profile?: Partial<Workspace["profile"]>
): Workspace {
  if (typeof window !== "undefined") {
    try {
      const stored = window.localStorage.getItem(persistKey(userKey));
      if (stored) {
        const workspace = JSON.parse(stored) as Workspace;
        // Add the deployment-demo group without replacing saved expenses or profiles.
        if (!workspace.groups.some(group => group.id === "roomies")) {
          const roomies = seedWorkspace.groups.find(
            group => group.id === "roomies"
          )!;
          workspace.groups.unshift(structuredClone(roomies));
          for (const id of roomies.memberIds) {
            if (!workspace.members.some(member => member.id === id)) {
              workspace.members.push(
                structuredClone(
                  seedWorkspace.members.find(member => member.id === id)!
                )
              );
            }
          }
        }
        return workspace;
      }
    } catch {
      // Ignore malformed local data and restore the demo workspace.
    }
  }
  const next = structuredClone(seedWorkspace) as Workspace;
  if (profile?.name) next.profile.name = profile.name;
  if (profile?.email) next.profile.email = profile.email;
  next.profile.initials = initialsFor(next.profile.name);
  next.members = next.members.map(member =>
    member.id === CURRENT_MEMBER_ID
      ? {
          ...member,
          name: next.profile.name,
          email: next.profile.email,
          initials: next.profile.initials,
        }
      : member
  );
  return next;
}

export function saveWorkspace(userKey: string, workspace: Workspace) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(persistKey(userKey), JSON.stringify(workspace));
}

export function newId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

// Keep obligations in independent groups separate instead of cancelling them.
export function personalBalances(
  workspace: Workspace,
  memberId = CURRENT_MEMBER_ID
) {
  let owedCents = 0;
  let owingCents = 0;
  for (const group of workspace.groups) {
    const cents = Math.round(
      (calculateMemberNet(workspace, group.id)[memberId] ?? 0) * 100
    );
    owedCents += Math.max(cents, 0);
    owingCents += Math.max(-cents, 0);
  }
  return { owedToYou: owedCents / 100, youOwe: owingCents / 100 };
}

export function inviteLink(origin: string, code: string) {
  return `${origin}/join/${encodeURIComponent(code)}`;
}

export function memberHasGroupHistory(
  workspace: Workspace,
  groupId: string,
  memberId: string
) {
  return (
    workspace.expenses.some(
      expense =>
        expense.groupId === groupId &&
        (expense.payerId === memberId ||
          expense.participantIds.includes(memberId) ||
          memberId in expense.shares)
    ) ||
    workspace.settlements.some(
      payment =>
        payment.groupId === groupId &&
        (payment.fromId === memberId || payment.toId === memberId)
    )
  );
}

export function setGroupArchived(
  workspace: Workspace,
  groupId: string,
  archived: boolean
): Workspace {
  if (!workspace.groups.some(group => group.id === groupId))
    throw new Error("Group not found.");
  return {
    ...workspace,
    groups: workspace.groups.map(group =>
      group.id === groupId ? { ...group, archived } : group
    ),
  };
}
