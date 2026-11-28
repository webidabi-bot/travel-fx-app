// Trip wallet types and the sums shown on the Trip screen. No React or database
// code here, so the arithmetic is easy to test.

export const CATEGORIES = ['food', 'transport', 'stay', 'shopping', 'other'] as const;
export type Category = (typeof CATEGORIES)[number];
export type PaidWith = 'cash' | 'card';

export const CATEGORY_LABELS: Record<Category, string> = {
  food: 'Food',
  transport: 'Transport',
  stay: 'Stay',
  shopping: 'Shopping',
  other: 'Other',
};

export type Trip = {
  id: string;
  name: string;
  localCurrency: string;
  homeCurrency: string;
  /** Planned spend in the home currency, if set. */
  budget: number | null;
  /** Local date the trip started, YYYY-MM-DD. */
  startedOn: string;
  endedOn: string | null;
};

export type TripInput = Pick<Trip, 'name' | 'localCurrency' | 'homeCurrency' | 'budget'>;

export type Expense = {
  id: string;
  tripId: string;
  /** What was paid, in `currency`. */
  amount: number;
  currency: string;
  /** The same amount in the home currency, fixed at the rate of `rateDate`. */
  homeAmount: number;
  homeCurrency: string;
  rateDate: string;
  category: Category;
  paidWith: PaidWith;
  note: string;
  /** ISO timestamp. */
  spentAt: string;
};

export type ExpenseInput = Omit<Expense, 'id'>;

/** Local calendar date, YYYY-MM-DD. */
export function localDate(d: Date = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** Day of the trip, counting the start date as day 1. */
export function tripDay(trip: Trip, today: string = localDate()): number {
  const start = Date.parse(`${trip.startedOn}T00:00:00Z`);
  const now = Date.parse(`${today}T00:00:00Z`);
  return Math.max(1, Math.floor((now - start) / 86_400_000) + 1);
}

export type TripTotals = {
  /** Total in the home currency. */
  home: number;
  /** Total of expenses entered in the trip's local currency, in that currency. */
  local: number;
  byCategory: Record<Category, number>;
  /** Share of the budget used, 0–1+, or null without a budget. */
  budgetUsed: number | null;
};

export function totals(trip: Trip, expenses: Expense[]): TripTotals {
  const byCategory = Object.fromEntries(CATEGORIES.map((c) => [c, 0])) as Record<Category, number>;
  let home = 0;
  let local = 0;
  for (const e of expenses) {
    home += e.homeAmount;
    byCategory[e.category] += e.homeAmount;
    if (e.currency === trip.localCurrency) local += e.amount;
  }
  return { home, local, byCategory, budgetUsed: trip.budget ? home / trip.budget : null };
}

export type DayGroup = { date: string; expenses: Expense[]; home: number };

/** Expenses grouped by local day, newest day first. Expects input sorted newest first. */
export function groupByDay(expenses: Expense[]): DayGroup[] {
  const groups: DayGroup[] = [];
  for (const e of expenses) {
    const date = localDate(new Date(e.spentAt));
    let group = groups[groups.length - 1];
    if (!group || group.date !== date) {
      group = { date, expenses: [], home: 0 };
      groups.push(group);
    }
    group.expenses.push(e);
    group.home += e.homeAmount;
  }
  return groups;
}

/** "Today", "Yesterday" or "Mon 29 Sep". */
export function dayLabel(date: string, today: string = localDate()): string {
  const diff = Math.round((Date.parse(`${today}T00:00:00Z`) - Date.parse(`${date}T00:00:00Z`)) / 86_400_000);
  if (diff === 0) return 'Today';
  if (diff === 1) return 'Yesterday';
  return new Date(`${date}T00:00:00Z`).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' });
}
