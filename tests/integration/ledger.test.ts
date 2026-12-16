import { createLedger, type Ledger } from '../../src/application/ledger';
import { balance, MONEY_IN, SALARY, STARTING_MONEY, UNKNOWN } from '../../src/domain/entry';
import {
  createSqliteLedgerStore,
  type Database,
  migrate,
} from '../../src/infrastructure/sqliteLedgerStore';
import { openNodeDatabase } from '../support/nodeDatabase';

const today = '2026-03-09';
let db: Database;
let ledger: Ledger;

beforeEach(async () => {
  db = openNodeDatabase();
  await migrate(db);
  ledger = createLedger(createSqliteLedgerStore(db));
});

const spend = (category: string, amount: number, day = today) =>
  ledger.record({ day, category, amount, note: '' });
const currentBalance = async () => balance((await ledger.load()).entries);

test('a new app is empty', async () => {
  expect(await ledger.load()).toEqual({ entries: [], payday: null, lastCount: null });
});

test('starting saves the money, payday and first count', async () => {
  await ledger.start(80_000, 10, today);
  const { entries, payday, lastCount } = await ledger.load();
  expect(entries).toMatchObject([{ category: STARTING_MONEY, amount: 80_000, day: today }]);
  expect({ payday, lastCount }).toEqual({ payday: 10, lastCount: today });
});

test('starting with no money at all works', async () => {
  await ledger.start(0, 10, today);
  expect((await ledger.load()).entries).toHaveLength(1);
});

test('spending lowers the balance and salary raises it', async () => {
  await ledger.start(80_000, 10, today);
  await spend('Taxi', 4_000);
  await ledger.record({ day: today, category: SALARY, amount: 500_000, note: '' });
  expect(await currentBalance()).toBe(576_000);
});

test('entries come back newest first, with late additions on their own day', async () => {
  await spend('Taxi', 1, '2026-03-08');
  await spend('Lunch', 2, '2026-03-09');
  await spend('Snacks', 3, '2026-03-08');
  expect((await ledger.load()).entries.map((entry) => entry.category)).toEqual([
    'Lunch',
    'Snacks',
    'Taxi',
  ]);
});

test('editing can change everything, including the category', async () => {
  const { id } = await spend(UNKNOWN, 12_000);
  await ledger.edit(id, { day: '2026-03-08', category: 'Family', amount: 11_000, note: ' gift ' });
  expect((await ledger.load()).entries).toEqual([
    { id, day: '2026-03-08', category: 'Family', amount: -11_000, note: 'gift' },
  ]);
});

test('a removed entry can be restored exactly', async () => {
  const entry = await spend('Taxi', 4_000);
  await spend('Lunch', 7_000);
  const before = (await ledger.load()).entries;
  await ledger.remove(entry);
  expect(await currentBalance()).toBe(-7_000);
  await ledger.restore(entry);
  expect((await ledger.load()).entries).toEqual(before);
});

test('text that looks like SQL is stored as text', async () => {
  const note = `'); DROP TABLE entries; --`;
  await ledger.record({ day: today, category: "Dad's", amount: 1_000, note });
  expect((await ledger.load()).entries).toMatchObject([{ category: "Dad's", note }]);
});

test.each([0, -5, 1.5, NaN, 1_000_000_000])(
  'refuses the amount %p and saves nothing',
  async (amount) => {
    await expect(spend('Taxi', amount)).rejects.toThrow(RangeError);
    expect((await ledger.load()).entries).toEqual([]);
  },
);

test.each([0, 32, 1.5])('refuses payday %p', async (payday) => {
  await expect(ledger.start(1_000, payday, today)).rejects.toThrow(RangeError);
  expect((await ledger.load()).entries).toEqual([]);
});

describe('the nightly count', () => {
  beforeEach(() => ledger.start(80_000, 10, '2026-03-08'));

  test('logs missing money as unknown', async () => {
    await ledger.settle(68_000, today);
    const { entries, lastCount } = await ledger.load();
    expect(entries[0]).toMatchObject({ category: UNKNOWN, amount: -12_000, day: today });
    expect(balance(entries)).toBe(68_000);
    expect(lastCount).toBe(today);
  });

  test('logs only what is left after something was remembered', async () => {
    await spend('Snacks', 9_000);
    await ledger.settle(68_000, today);
    expect((await ledger.load()).entries[0]).toMatchObject({ category: UNKNOWN, amount: -3_000 });
  });

  test('logs extra money as money in', async () => {
    await ledger.settle(85_000, today);
    expect((await ledger.load()).entries[0]).toMatchObject({ category: MONEY_IN, amount: 5_000 });
    expect(await currentBalance()).toBe(85_000);
  });

  test('adds nothing when it matches', async () => {
    await ledger.settle(80_000, today);
    const { entries, lastCount } = await ledger.load();
    expect(entries).toHaveLength(1);
    expect(lastCount).toBe(today);
  });
});

test('opening an existing database again keeps everything', async () => {
  await ledger.start(80_000, 10, today);
  await spend('Taxi', 4_000);
  const before = await ledger.load();
  await migrate(db);
  expect(await ledger.load()).toEqual(before);
});
