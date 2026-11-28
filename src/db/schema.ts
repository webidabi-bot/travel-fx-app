import type { SQLiteDatabase } from 'expo-sqlite';

export const DATABASE_NAME = 'travelfx.db';

const DATABASE_VERSION = 1;

/**
 * Creates or upgrades the on-device database. Rows are sync-ready from the start: UUID ids,
 * ISO timestamps for created/updated, and soft deletes (deleted_at) so a later sync can
 * tell other devices that something was removed.
 */
export async function migrate(db: SQLiteDatabase): Promise<void> {
  const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  let version = row?.user_version ?? 0;
  if (version >= DATABASE_VERSION) return;

  if (version === 0) {
    await db.execAsync(`
      PRAGMA journal_mode = 'wal';
      CREATE TABLE trips (
        id TEXT PRIMARY KEY NOT NULL,
        name TEXT NOT NULL,
        local_currency TEXT NOT NULL,
        home_currency TEXT NOT NULL,
        budget REAL,
        started_on TEXT NOT NULL,
        ended_on TEXT,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        deleted_at TEXT
      );
      CREATE TABLE expenses (
        id TEXT PRIMARY KEY NOT NULL,
        trip_id TEXT NOT NULL REFERENCES trips(id),
        amount REAL NOT NULL CHECK (amount > 0),
        currency TEXT NOT NULL,
        home_amount REAL NOT NULL,
        home_currency TEXT NOT NULL,
        rate_date TEXT NOT NULL,
        category TEXT NOT NULL CHECK (category IN ('food', 'transport', 'stay', 'shopping', 'other')),
        paid_with TEXT NOT NULL CHECK (paid_with IN ('cash', 'card')),
        note TEXT NOT NULL DEFAULT '',
        spent_at TEXT NOT NULL,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        deleted_at TEXT
      );
      CREATE INDEX expenses_by_trip ON expenses (trip_id, spent_at);
    `);
    version = 1;
  }

  await db.execAsync(`PRAGMA user_version = ${DATABASE_VERSION}`);
}
