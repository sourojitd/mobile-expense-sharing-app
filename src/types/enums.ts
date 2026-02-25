export enum SplitType {
  EQUAL = 'equal',
  EXACT = 'exact',
  PERCENTAGE = 'percentage',
  SHARES = 'shares',
}

export enum ExpenseCategory {
  FOOD = 'food',
  TRANSPORTATION = 'transportation',
  ACCOMMODATION = 'accommodation',
  ENTERTAINMENT = 'entertainment',
  SHOPPING = 'shopping',
  UTILITIES = 'utilities',
  HEALTHCARE = 'healthcare',
  EDUCATION = 'education',
  OTHER = 'other',
}

export enum PaymentStatus {
  PENDING = 'PENDING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
  CANCELLED = 'CANCELLED',
}

export enum PaymentMethod {
  CASH = 'cash',
  PAYPAL = 'paypal',
  VENMO = 'venmo',
  BANK_TRANSFER = 'bank_transfer',
  UPI = 'upi',
}

export enum FriendRequestStatus {
  PENDING = 'PENDING',
  ACCEPTED = 'ACCEPTED',
  REJECTED = 'REJECTED',
}

export enum GroupMemberRole {
  MEMBER = 'member',
  ADMIN = 'admin',
}

export enum ActivityType {
  EXPENSE_CREATED = 'EXPENSE_CREATED',
  EXPENSE_UPDATED = 'EXPENSE_UPDATED',
  EXPENSE_DELETED = 'EXPENSE_DELETED',
  PAYMENT_RECORDED = 'PAYMENT_RECORDED',
  PAYMENT_CONFIRMED = 'PAYMENT_CONFIRMED',
  GROUP_CREATED = 'GROUP_CREATED',
  GROUP_MEMBER_ADDED = 'GROUP_MEMBER_ADDED',
  GROUP_MEMBER_REMOVED = 'GROUP_MEMBER_REMOVED',
  COMMENT_ADDED = 'COMMENT_ADDED',
  FRIEND_REQUEST_SENT = 'FRIEND_REQUEST_SENT',
  FRIEND_REQUEST_ACCEPTED = 'FRIEND_REQUEST_ACCEPTED',
}

export enum MessageType {
  TEXT = 'TEXT',
  SYSTEM = 'SYSTEM',
  EXPENSE = 'EXPENSE',
  PAYMENT = 'PAYMENT',
}

export enum RecurringFrequency {
  DAILY = 'DAILY',
  WEEKLY = 'WEEKLY',
  BIWEEKLY = 'BIWEEKLY',
  MONTHLY = 'MONTHLY',
  QUARTERLY = 'QUARTERLY',
  YEARLY = 'YEARLY',
}

export enum NotificationType {
  EXPENSE_ADDED = 'EXPENSE_ADDED',
  PAYMENT_RECEIVED = 'PAYMENT_RECEIVED',
  PAYMENT_REMINDER = 'PAYMENT_REMINDER',
  FRIEND_REQUEST = 'FRIEND_REQUEST',
  GROUP_INVITE = 'GROUP_INVITE',
  SETTLEMENT_DUE = 'SETTLEMENT_DUE',
  RECURRING_DUE = 'RECURRING_DUE',
  COMMENT_ADDED = 'COMMENT_ADDED',
  SYSTEM = 'SYSTEM',
}

export enum NotificationPriority {
  LOW = 'LOW',
  NORMAL = 'NORMAL',
  HIGH = 'HIGH',
  URGENT = 'URGENT',
}

export const SUPPORTED_CURRENCIES = [
  'USD', 'EUR', 'GBP', 'INR', 'AUD', 'CAD', 'JPY', 'CNY', 'CHF', 'SGD',
  'AED', 'BRL', 'MXN', 'KRW', 'SEK', 'NOK', 'DKK', 'NZD', 'ZAR', 'THB',
] as const;

export const EXPENSE_CATEGORY_LABELS: Record<ExpenseCategory, string> = {
  [ExpenseCategory.FOOD]: 'Food & Drink',
  [ExpenseCategory.TRANSPORTATION]: 'Transportation',
  [ExpenseCategory.ACCOMMODATION]: 'Accommodation',
  [ExpenseCategory.ENTERTAINMENT]: 'Entertainment',
  [ExpenseCategory.SHOPPING]: 'Shopping',
  [ExpenseCategory.UTILITIES]: 'Utilities',
  [ExpenseCategory.HEALTHCARE]: 'Healthcare',
  [ExpenseCategory.EDUCATION]: 'Education',
  [ExpenseCategory.OTHER]: 'Other',
};
