/**
 * database.ts — everything the app needs to know about its SQLite database.
 *
 * The app stores its data in an on-device SQLite file (via expo-sqlite), so it
 * works with no network connection at all. Data written here survives closing
 * and reopening the app because it lives in a real file on the phone.
 */
import type { SQLiteDatabase } from 'expo-sqlite';

/** File name of the database on the device. */
export const DATABASE_NAME = 'users.db';

/** Shape of one row in the `users` table. */
export type User = {
  id: number; // primary key, assigned by SQLite
  name: string;
  email: string;
};

/**
 * Runs once when <SQLiteProvider> opens the database (see app/_layout.tsx).
 *
 * `CREATE TABLE IF NOT EXISTS` makes this safe to run on every launch: the
 * first launch creates the table, and later launches leave the existing table
 * (and all the saved rows in it) untouched.
 */
export async function createDbIfNeeded(db: SQLiteDatabase) {
  console.log('Creating database (if needed)');
  try {
    await db.execAsync(`
      PRAGMA journal_mode = WAL;
      CREATE TABLE IF NOT EXISTS users (
        id    INTEGER PRIMARY KEY AUTOINCREMENT,
        name  TEXT NOT NULL,
        email TEXT NOT NULL
      );
    `);
  } catch (error) {
    // A failure here means no screen can read or write, so make it obvious.
    console.error('Error creating database:', error);
  }
}
