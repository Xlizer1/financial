import type { SQLiteDatabase } from 'expo-sqlite';

import type { LedgerStore, Settings } from '../application/ledger';
import type { Entry } from '../domain/entry';

export type Database = Pick<
  SQLiteDatabase,
  'execAsync' | 'getAllAsync' | 'getFirstAsync' | 'runAsync'
>;

// Only ever append: phones run the steps they haven't seen yet.
const MIGRATIONS = [
  `CREATE TABLE entries (
     id INTEGER PRIMARY KEY AUTOINCREMENT,
     day TEXT NOT NULL,
     category TEXT NOT NULL,
     amount INTEGER NOT NULL,
     note TEXT NOT NULL
   );
   CREATE TABLE settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);`,
];

export async function migrate(db: Database): Promise<void> {
  const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  for (let version = row?.user_version ?? 0; version < MIGRATIONS.length; version++) {
    await db.execAsync(
      `BEGIN; ${MIGRATIONS[version]} PRAGMA user_version = ${version + 1}; COMMIT;`,
    );
  }
}

export function createSqliteLedgerStore(db: Database): LedgerStore {
  return {
    entries: () => db.getAllAsync<Entry>('SELECT * FROM entries ORDER BY day DESC, id DESC'),

    async add(entry) {
      const { lastInsertRowId } = await db.runAsync(
        'INSERT INTO entries (id, day, category, amount, note) VALUES (?, ?, ?, ?, ?)',
        [entry.id ?? null, entry.day, entry.category, entry.amount, entry.note],
      );
      return { ...entry, id: lastInsertRowId };
    },

    async update({ id, day, category, amount, note }) {
      await db.runAsync(
        'UPDATE entries SET day = ?, category = ?, amount = ?, note = ? WHERE id = ?',
        [day, category, amount, note, id],
      );
    },

    async remove(id) {
      await db.runAsync('DELETE FROM entries WHERE id = ?', [id]);
    },

    async settings() {
      const rows = await db.getAllAsync<{ key: keyof Settings; value: string }>(
        'SELECT key, value FROM settings',
      );
      const saved = Object.fromEntries(rows.map(({ key, value }) => [key, JSON.parse(value)]));
      return { payday: null, lastCount: null, ...saved };
    },

    async saveSettings(settings) {
      for (const [key, value] of Object.entries(settings)) {
        await db.runAsync('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)', [
          key,
          JSON.stringify(value),
        ]);
      }
    },
  };
}
