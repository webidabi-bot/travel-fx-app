import { randomUUID } from 'expo-crypto';
import type { SQLiteDatabase } from 'expo-sqlite';

import { CATEGORIES, type Category, type Expense, type ExpenseInput, type PaidWith, type Trip, type TripInput } from '../lib/trip';

type TripRow = {
  id: string;
  name: string;
  local_currency: string;
  home_currency: string;
  budget: number | null;
  started_on: string;
  ended_on: string | null;
};

type ExpenseRow = {
  id: string;
  trip_id: string;
  amount: number;
  currency: string;
  home_amount: number;
  home_currency: string;
  rate_date: string;
  category: string;
  paid_with: string;
  note: string;
  spent_at: string;
};

const toTrip = (r: TripRow): Trip => ({
  id: r.id,
  name: r.name,
  localCurrency: r.local_currency,
  homeCurrency: r.home_currency,
  budget: r.budget,
  startedOn: r.started_on,
  endedOn: r.ended_on,
});

const toExpense = (r: ExpenseRow): Expense => ({
  id: r.id,
  tripId: r.trip_id,
  amount: r.amount,
  currency: r.currency,
  homeAmount: r.home_amount,
  homeCurrency: r.home_currency,
  rateDate: r.rate_date,
  category: (CATEGORIES as readonly string[]).includes(r.category) ? (r.category as Category) : 'other',
  paidWith: r.paid_with === 'cash' ? 'cash' : ('card' as PaidWith),
  note: r.note,
  spentAt: r.spent_at,
});

const now = () => new Date().toISOString();

/** The trip in progress, if any. One trip is active at a time. */
export async function getActiveTrip(db: SQLiteDatabase): Promise<Trip | null> {
  const row = await db.getFirstAsync<TripRow>(
    'SELECT * FROM trips WHERE ended_on IS NULL AND deleted_at IS NULL ORDER BY created_at DESC LIMIT 1',
  );
  return row ? toTrip(row) : null;
}

/** Finished trips remain available without changing the active trip. */
export async function listCompletedTrips(db: SQLiteDatabase): Promise<Trip[]> {
  const rows = await db.getAllAsync<TripRow>(
    'SELECT * FROM trips WHERE ended_on IS NOT NULL AND deleted_at IS NULL ORDER BY ended_on DESC, created_at DESC',
  );
  return rows.map(toTrip);
}

export async function createTrip(db: SQLiteDatabase, input: TripInput, today: string): Promise<string> {
  const id = randomUUID();
  const at = now();
  await db.runAsync(
    `INSERT INTO trips (id, name, local_currency, home_currency, budget, started_on, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    id, input.name, input.localCurrency, input.homeCurrency, input.budget, today, at, at,
  );
  return id;
}

export async function endTrip(db: SQLiteDatabase, id: string, today: string): Promise<void> {
  await db.runAsync('UPDATE trips SET ended_on = ?, updated_at = ? WHERE id = ?', today, now(), id);
}

export async function listExpenses(db: SQLiteDatabase, tripId: string): Promise<Expense[]> {
  const rows = await db.getAllAsync<ExpenseRow>(
    'SELECT * FROM expenses WHERE trip_id = ? AND deleted_at IS NULL ORDER BY spent_at DESC',
    tripId,
  );
  return rows.map(toExpense);
}

export async function getExpense(db: SQLiteDatabase, id: string): Promise<Expense | null> {
  const row = await db.getFirstAsync<ExpenseRow>('SELECT * FROM expenses WHERE id = ? AND deleted_at IS NULL', id);
  return row ? toExpense(row) : null;
}

/** Adds an expense, or updates it when `id` is given. */
export async function saveExpense(db: SQLiteDatabase, input: ExpenseInput, id?: string): Promise<string> {
  const at = now();
  if (id) {
    await db.runAsync(
      `UPDATE expenses SET amount = ?, currency = ?, home_amount = ?, home_currency = ?, rate_date = ?,
         category = ?, paid_with = ?, note = ?, spent_at = ?, updated_at = ? WHERE id = ?`,
      input.amount, input.currency, input.homeAmount, input.homeCurrency, input.rateDate,
      input.category, input.paidWith, input.note, input.spentAt, at, id,
    );
    return id;
  }
  const newId = randomUUID();
  await db.runAsync(
    `INSERT INTO expenses (id, trip_id, amount, currency, home_amount, home_currency, rate_date,
       category, paid_with, note, spent_at, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    newId, input.tripId, input.amount, input.currency, input.homeAmount, input.homeCurrency, input.rateDate,
    input.category, input.paidWith, input.note, input.spentAt, at, at,
  );
  return newId;
}

/** Marks an expense deleted; the row stays so a later sync can pass the deletion on. */
export async function deleteExpense(db: SQLiteDatabase, id: string): Promise<void> {
  const at = now();
  await db.runAsync('UPDATE expenses SET deleted_at = ?, updated_at = ? WHERE id = ?', at, at, id);
}
