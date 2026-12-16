import { createContext, type ReactNode, useContext, useEffect, useState } from 'react';

import type { Database } from '../../src/infrastructure/sqliteLedgerStore';
import { openNodeDatabase } from './nodeDatabase';

// Stands in for expo-sqlite, with the same provider but Node's own SQLite underneath.
const files = new Map<string, Database>();
const Context = createContext<Database | null>(null);

type Props = { databaseName: string; onInit: (db: Database) => Promise<void>; children: ReactNode };

/** Like the real file on a phone, the database outlives the app being closed. */
export function getDatabase(name = 'till.db'): Database {
  const db = files.get(name) ?? openNodeDatabase();
  files.set(name, db);
  return db;
}

export const deleteDatabases = () => files.clear();

export function SQLiteProvider({ databaseName, onInit, children }: Props) {
  const [db, setDb] = useState<Database | null>(null);
  useEffect(() => {
    const opened = getDatabase(databaseName);
    onInit(opened).then(() => setDb(opened));
  }, [databaseName, onInit]);
  return db && <Context.Provider value={db}>{children}</Context.Provider>;
}

export const useSQLiteContext = () => useContext(Context)!;
