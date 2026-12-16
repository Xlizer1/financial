import { DatabaseSync, type SQLInputValue } from 'node:sqlite';

import type { Database } from '../../src/infrastructure/sqliteLedgerStore';

/** A real SQLite database behind the part of expo-sqlite's interface the app uses. */
export function openNodeDatabase(path = ':memory:'): Database {
  const db = new DatabaseSync(path);
  const params = (values: unknown[]) => values.flat() as SQLInputValue[];

  return {
    execAsync: async (sql: string) => db.exec(sql),
    getAllAsync: async (sql: string, ...values: unknown[]) =>
      db
        .prepare(sql)
        .all(...params(values))
        .map((row) => ({ ...row })),
    getFirstAsync: async (sql: string, ...values: unknown[]) =>
      db.prepare(sql).get(...params(values)) ?? null,
    runAsync: async (sql: string, ...values: unknown[]) => {
      const { changes, lastInsertRowid } = db.prepare(sql).run(...params(values));
      return { changes: Number(changes), lastInsertRowId: Number(lastInsertRowid) };
    },
  } as Database;
}
