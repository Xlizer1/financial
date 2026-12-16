import type { Day } from '../domain/day';
import { MAX_AMOUNT } from '../domain/dinar';
import { balance, type Entry, MONEY_IN, signed, STARTING_MONEY, UNKNOWN } from '../domain/entry';

export type Settings = { payday: number | null; lastCount: Day | null };

export interface LedgerStore {
  /** Newest first. */
  entries(): Promise<Entry[]>;
  /** Gives the entry an id unless it already has one. */
  add(entry: Omit<Entry, 'id'> & { id?: number }): Promise<Entry>;
  update(entry: Entry): Promise<void>;
  remove(id: number): Promise<void>;
  settings(): Promise<Settings>;
  saveSettings(settings: Partial<Settings>): Promise<void>;
}

/** What the user fills in. The amount is always positive; the category decides its direction. */
export type Details = { day: Day; category: string; amount: number; note: string };

function toEntry({ day, category, amount, note }: Details): Omit<Entry, 'id'> {
  const smallest = category === STARTING_MONEY ? 0 : 1;
  if (!Number.isInteger(amount) || amount < smallest || amount > MAX_AMOUNT) {
    throw new RangeError(`Not a valid amount: ${amount}`);
  }
  return { day, category, amount: signed(category, amount), note: note.trim() };
}

export type Ledger = ReturnType<typeof createLedger>;

export function createLedger(store: LedgerStore) {
  const record = async (details: Details) => store.add(toEntry(details));

  async function changePayday(payday: number) {
    if (!Number.isInteger(payday) || payday < 1 || payday > 31) {
      throw new RangeError(`Not a day of the month: ${payday}`);
    }
    await store.saveSettings({ payday });
  }

  return {
    async load() {
      const [entries, settings] = await Promise.all([store.entries(), store.settings()]);
      return { entries, ...settings };
    },

    /** Settings go first: without entries the app still counts as not started, so a retry is safe. */
    async start(money: number, payday: number, today: Day) {
      await changePayday(payday);
      await store.saveSettings({ lastCount: today });
      await record({ day: today, category: STARTING_MONEY, amount: money, note: '' });
    },

    record,
    changePayday,
    edit: async (id: number, details: Details) => store.update({ id, ...toEntry(details) }),
    remove: (entry: Entry) => store.remove(entry.id),
    restore: (entry: Entry) => store.add(entry),

    /** Makes the balance match the money that was counted, logging any difference. */
    async settle(counted: number, today: Day) {
      const missing = balance(await store.entries()) - counted;
      if (missing !== 0) {
        await record({
          day: today,
          category: missing > 0 ? UNKNOWN : MONEY_IN,
          amount: Math.abs(missing),
          note: 'From the count',
        });
      }
      await store.saveSettings({ lastCount: today });
    },
  };
}
