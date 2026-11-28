import { useSQLiteContext, type SQLiteDatabase } from 'expo-sqlite';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import * as store from '../db/trips';
import { localDate, type Expense, type ExpenseInput, type Trip, type TripInput } from '../lib/trip';

type TripContextValue = {
  /** The trip in progress, or null when there is none. */
  trip: Trip | null;
  /** Its expenses, newest first. */
  expenses: Expense[];
  loading: boolean;
  completedTrips: Trip[];
  getTripExpenses: (tripId: string) => Promise<Expense[]>;
  startTrip: (input: TripInput) => Promise<void>;
  endTrip: () => Promise<void>;
  saveExpense: (input: Omit<ExpenseInput, 'tripId'>, id?: string) => Promise<void>;
  deleteExpense: (id: string) => Promise<void>;
  getExpense: (id: string) => Promise<Expense | null>;
};

const TripContext = createContext<TripContextValue | null>(null);

async function load(db: SQLiteDatabase): Promise<{ trip: Trip | null; expenses: Expense[]; completedTrips: Trip[] }> {
  const trip = await store.getActiveTrip(db);
  return { trip, expenses: trip ? await store.listExpenses(db, trip.id) : [], completedTrips: await store.listCompletedTrips(db) };
}

export function TripProvider({ children }: { children: ReactNode }) {
  const db = useSQLiteContext();
  const [trip, setTrip] = useState<Trip | null>(null);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [completedTrips, setCompletedTrips] = useState<Trip[]>([]);
  const getExpense = useCallback((id: string) => store.getExpense(db, id), [db]);
  const getTripExpenses = useCallback((tripId: string) => store.listExpenses(db, tripId), [db]);
  const [loading, setLoading] = useState(true);

  const reload = useCallback(async () => {
    const data = await load(db);
    setCompletedTrips(data.completedTrips);
    setTrip(data.trip);
    setExpenses(data.expenses);
    setLoading(false);
  }, [db]);

  useEffect(() => {
    let cancelled = false;
    load(db).then((data) => {
      if (cancelled) return;
      setCompletedTrips(data.completedTrips);
      setTrip(data.trip);
      setExpenses(data.expenses);
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [db]);

  const value = useMemo<TripContextValue>(
    () => ({
      trip,
      expenses,
      loading,
      completedTrips,
      getTripExpenses,
      startTrip: async (input) => {
        await store.createTrip(db, input, localDate());
        await reload();
      },
      endTrip: async () => {
        if (!trip) return;
        await store.endTrip(db, trip.id, localDate());
        await reload();
      },
      saveExpense: async (input, id) => {
        if (!trip) throw new Error('No trip in progress');
        await store.saveExpense(db, { ...input, tripId: trip.id }, id);
        await reload();
      },
      deleteExpense: async (id) => {
        await store.deleteExpense(db, id);
        await reload();
      },
      getExpense,
    }),
    [db, trip, expenses, loading, reload, completedTrips, getTripExpenses, getExpense],
  );

  return <TripContext.Provider value={value}>{children}</TripContext.Provider>;
}

export function useTrip(): TripContextValue {
  const value = useContext(TripContext);
  if (!value) throw new Error('useTrip must be used inside TripProvider');
  return value;
}
