import {
  SplitType,
  ExpenseCategory,
  PaymentStatus,
  PaymentMethod,
  FriendRequestStatus,
  GroupMemberRole,
  ActivityType,
  MessageType,
  RecurringFrequency,
  NotificationType,
  NotificationPriority,
} from './enums';

// ─── User ────────────────────────────────────────────────────
export interface User {
  id: string;
  email: string;
  name: string;
  phone?: string;
  profilePicture?: string;
  preferredCurrency: string;
  emailVerified: boolean;
  createdAt: string;
  updatedAt: string;
}

export type AuthUser = Omit<User, 'passwordHash'>;

// ─── Group ───────────────────────────────────────────────────
export interface Group {
  id: string;
  name: string;
  description?: string;
  image?: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface GroupMember {
  id: string;
  groupId: string;
  userId: string;
  role: GroupMemberRole;
  joinedAt: string;
  user?: Pick<User, 'id' | 'name' | 'email' | 'profilePicture'>;
}

export interface GroupWithMembers extends Group {
  members: GroupMember[];
  _count?: { members: number };
}

// ─── Expense ─────────────────────────────────────────────────
export interface Expense {
  id: string;
  description: string;
  amount: number;
  currency: string;
  date: string;
  paidBy: string;
  groupId?: string;
  category?: ExpenseCategory;
  receipt?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ExpenseSplit {
  id: string;
  expenseId: string;
  userId: string;
  amount: number;
  percentage?: number;
  shares?: number;
  settled: boolean;
  createdAt: string;
  user?: Pick<User, 'id' | 'name' | 'email' | 'profilePicture'>;
}

export interface ExpenseWithDetails extends Expense {
  splits: ExpenseSplit[];
  payer?: Pick<User, 'id' | 'name' | 'email' | 'profilePicture'>;
  group?: Pick<Group, 'id' | 'name'>;
}

// ─── Payment ─────────────────────────────────────────────────
export interface Payment {
  id: string;
  fromUserId: string;
  toUserId: string;
  amount: number;
  currency: string;
  method?: PaymentMethod;
  status: PaymentStatus;
  groupId?: string;
  note?: string;
  confirmedAt?: string;
  createdAt: string;
  fromUser?: Pick<User, 'id' | 'name' | 'email' | 'profilePicture'>;
  toUser?: Pick<User, 'id' | 'name' | 'email' | 'profilePicture'>;
}

// ─── Balance ─────────────────────────────────────────────────
export interface BalanceEntry {
  userId: string;
  name: string;
  email: string;
  profilePicture?: string;
  amount: number;
  currency: string;
}

export interface BalanceSummary {
  totalOwed: number;
  totalOwing: number;
  netBalance: number;
  currency: string;
  balances: BalanceEntry[];
}

export interface SimplifiedDebt {
  from: Pick<User, 'id' | 'name' | 'email' | 'profilePicture'>;
  to: Pick<User, 'id' | 'name' | 'email' | 'profilePicture'>;
  amount: number;
  currency: string;
}

// ─── Friend ──────────────────────────────────────────────────
export interface Friend {
  id: string;
  name: string;
  email: string;
  profilePicture?: string;
}

export interface FriendRequest {
  id: string;
  senderId: string;
  receiverId: string;
  status: FriendRequestStatus;
  createdAt: string;
  sender?: Pick<User, 'id' | 'name' | 'email' | 'profilePicture'>;
  receiver?: Pick<User, 'id' | 'name' | 'email' | 'profilePicture'>;
}

// ─── Activity ────────────────────────────────────────────────
export interface Activity {
  id: string;
  type: ActivityType;
  userId: string;
  groupId?: string;
  entityId?: string;
  entityType?: string;
  metadata?: Record<string, unknown>;
  createdAt: string;
  user?: Pick<User, 'id' | 'name' | 'email' | 'profilePicture'>;
  group?: Pick<Group, 'id' | 'name'>;
}

// ─── Message ─────────────────────────────────────────────────
export interface Message {
  id: string;
  groupId: string;
  userId: string;
  content: string;
  type: MessageType;
  createdAt: string;
  user?: Pick<User, 'id' | 'name' | 'email' | 'profilePicture'>;
}

// ─── Recurring Expense ───────────────────────────────────────
export interface RecurringExpense {
  id: string;
  description: string;
  amount: number;
  currency: string;
  paidBy: string;
  groupId?: string;
  category?: ExpenseCategory;
  splitType: SplitType;
  frequency: RecurringFrequency;
  startDate: string;
  endDate?: string;
  nextDueDate: string;
  isActive: boolean;
  participantData?: unknown;
  createdAt: string;
  updatedAt: string;
  payer?: Pick<User, 'id' | 'name' | 'email'>;
  group?: Pick<Group, 'id' | 'name'>;
}

// ─── Notification ────────────────────────────────────────────
export interface Notification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  data?: Record<string, unknown>;
  isRead: boolean;
  priority: NotificationPriority;
  createdAt: string;
}

// ─── Dashboard ───────────────────────────────────────────────
export interface DashboardSummary {
  balanceSummary: BalanceSummary;
  recentExpenses: ExpenseWithDetails[];
  recentGroups: GroupWithMembers[];
}

// ─── Comment ─────────────────────────────────────────────────
export interface ExpenseComment {
  id: string;
  expenseId: string;
  userId: string;
  content: string;
  createdAt: string;
  updatedAt: string;
  user?: Pick<User, 'id' | 'name' | 'email' | 'profilePicture'>;
}

// ─── Category ────────────────────────────────────────────────
export interface CustomCategory {
  id: string;
  userId: string;
  name: string;
  icon?: string;
  color?: string;
}

// ─── Profile Stats ───────────────────────────────────────────
export interface ProfileStats {
  totalExpenses: number;
  totalGroups: number;
  totalFriends: number;
  totalSettled: number;
}
