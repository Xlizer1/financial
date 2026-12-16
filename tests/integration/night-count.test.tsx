import { screen } from '@testing-library/react-native';

import { MONEY_IN, UNKNOWN } from '../../src/domain/entry';
import { freshPhone, openApp, openLedger, tap, type } from '../support/app';

freshPhone();

beforeEach(async () => {
  const ledger = await openLedger();
  await ledger.start(80_000, 19, '2026-03-08');
});

const stored = async () => (await openLedger()).load();

async function count(money: string) {
  await openApp();
  await tap('Count my money');
  await type('Cash and card together', money);
  await tap('Check');
}

test('money that cannot be explained is logged as unknown', async () => {
  await count('68000');
  expect(screen.getByRole('header', { name: 'Missing' })).toBeOnTheScreen();
  expect(screen.getByLabelText('12,000')).toBeOnTheScreen();
  await tap("I don't know, log 12,000");

  expect(await screen.findByText('Counted. Everything adds up.')).toBeOnTheScreen();
  expect(screen.getByLabelText('68,000')).toBeOnTheScreen();
  expect(screen.getByText('Last count: today')).toBeOnTheScreen();
  expect((await stored()).entries[0]).toMatchObject({ category: UNKNOWN, amount: -12_000 });
});

test('remembering part of it leaves only the rest unknown', async () => {
  await count('68000');
  await tap('Snacks');
  await tap('Clear');
  await tap('Add 5,000');
  await tap('Save 5,000');
  await tap("I don't know, log 7,000");

  await screen.findByText('Counted. Everything adds up.');
  expect((await stored()).entries).toMatchObject([
    { category: UNKNOWN, amount: -7_000 },
    { category: 'Snacks', amount: -5_000 },
    { amount: 80_000 },
  ]);
});

test('remembering all of it ends the count with nothing unknown', async () => {
  await count('68000');
  await tap('Family');
  await tap('Save 12,000');
  expect(await screen.findByRole('header', { name: 'All accounted for' })).toBeOnTheScreen();
  await tap('Done');

  await screen.findByText('Last count: today');
  const { entries, lastCount } = await stored();
  expect(entries).toHaveLength(2);
  expect(lastCount).toBe('2026-03-09');
});

test('more money than expected becomes money in', async () => {
  await count('85000');
  await tap('Log 5,000 as money in');
  await screen.findByText('Last count: today');
  expect((await stored()).entries[0]).toMatchObject({ category: MONEY_IN, amount: 5_000 });
});

test('a wrong count can be done again, and cancelling changes nothing', async () => {
  await count('6800');
  await tap('Count again');
  expect(screen.getByLabelText('Cash and card together')).toHaveDisplayValue('6,800');
  await tap('Cancel');
  const { entries, lastCount } = await stored();
  expect(entries).toHaveLength(1);
  expect(lastCount).toBe('2026-03-08');
});
