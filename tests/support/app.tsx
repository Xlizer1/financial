import { fireEvent, render, screen } from '@testing-library/react-native';

import App from '../../App';
import { createLedger } from '../../src/application/ledger';
import { createSqliteLedgerStore, migrate } from '../../src/infrastructure/sqliteLedgerStore';
import { phone } from './expoNotifications';
import { deleteDatabases, getDatabase } from './expoSqlite';

/** The evening of Monday 9 March 2026, with a clean phone. */
export function freshPhone() {
  beforeEach(() => {
    deleteDatabases();
    phone.reset();
    jest.useFakeTimers({ now: new Date(2026, 2, 9, 20, 0), advanceTimers: true });
  });
  afterEach(() => jest.useRealTimers());
}

/** Writes entries straight into the phone's database, as if logged earlier. */
export async function openLedger() {
  const db = getDatabase();
  await migrate(db);
  return createLedger(createSqliteLedgerStore(db));
}

export const openApp = () => render(<App />);

export const tap = async (label: string | RegExp) =>
  fireEvent.press(await screen.findByRole('button', { name: label }));

export const type = async (label: string, text: string) =>
  fireEvent.changeText(await screen.findByLabelText(label), text);
