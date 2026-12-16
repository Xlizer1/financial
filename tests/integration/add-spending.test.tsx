import { act, screen } from '@testing-library/react-native';

import { UNKNOWN } from '../../src/domain/entry';
import { getDatabase } from '../support/expoSqlite';
import { freshPhone, openApp, openLedger, tap, type } from '../support/app';

freshPhone();

beforeEach(async () => {
  const ledger = await openLedger();
  await ledger.start(80_000, 19, '2026-03-07');
});

const stored = async () => (await (await openLedger()).load()).entries;

test('two taps save a usual amount', async () => {
  await openApp();
  await tap('Taxi');
  await tap('Save 5,000 now');

  expect(await screen.findByText('Taxi 5,000 saved')).toBeOnTheScreen();
  expect(screen.getByLabelText('75,000')).toBeOnTheScreen();
  expect((await stored())[0]).toMatchObject({
    category: 'Taxi',
    amount: -5_000,
    day: '2026-03-09',
  });
});

test('an impatient double tap saves once', async () => {
  await openApp();
  await tap('Taxi');
  const button = screen.getByRole('button', { name: 'Save 5,000 now' });
  await act(async () => {
    button.props.onClick?.({ nativeEvent: {} });
    button.props.onClick?.({ nativeEvent: {} });
  });
  await screen.findByText('Taxi 5,000 saved');
  expect(await stored()).toHaveLength(2);
});

test('notes, another day and a comment', async () => {
  await openApp();
  await tap('Groceries');
  await tap('Add 10,000');
  await tap('Add 1,000');
  await tap('Day before');
  await type('Note', 'for the weekend');
  await tap('Save 11,000');

  await screen.findByText('Groceries 11,000 saved');
  expect((await stored())[0]).toMatchObject({
    category: 'Groceries',
    amount: -11_000,
    day: '2026-03-08',
    note: 'for the weekend',
  });
});

test('no day after today, and none before the app was started', async () => {
  await openApp();
  await tap('Taxi');
  expect(screen.getByRole('button', { name: 'Day after' })).toBeDisabled();
  await tap('Day before');
  await tap('Day before');
  expect(screen.getByText('Sat 7 Mar')).toBeOnTheScreen();
  expect(screen.getByRole('button', { name: 'Day before' })).toBeDisabled();
});

test('undo takes the entry back', async () => {
  await openApp();
  await tap('Taxi');
  await tap('Save 5,000 now');
  await tap('Undo');

  expect(await screen.findByLabelText('80,000')).toBeOnTheScreen();
  expect(await stored()).toHaveLength(1);
});

test('a new category can be made, and is offered again', async () => {
  await openApp();
  await tap('More');
  await type('New category', ' gym ');
  await tap('Use');
  await tap('Add 5,000');
  await tap('Save 5,000');
  await screen.findByText('gym 5,000 saved');

  await tap('More');
  expect(screen.getByRole('button', { name: 'gym' })).toBeOnTheScreen();
});

test('names the app uses itself are refused', async () => {
  await openApp();
  await tap('More');
  await type('New category', 'salary');
  expect(screen.getByText('The app uses that name itself. Pick another.')).toBeOnTheScreen();
  expect(screen.getByRole('button', { name: 'Use' })).toBeDisabled();
});

describe('an entry that is already there', () => {
  beforeEach(async () => {
    const ledger = await openLedger();
    await ledger.record({ day: '2026-03-09', category: UNKNOWN, amount: 12_000, note: '' });
    await openApp();
    await tap("Don't know, 12,000");
  });

  test('can be given its real category once remembered', async () => {
    await tap('Change category');
    await tap('Family');
    await tap('Save 12,000');
    await screen.findByText('Changed to Family 12,000');
    expect((await stored())[0]).toMatchObject({ category: 'Family', amount: -12_000 });

    await tap('Undo');
    await screen.findByLabelText("Don't know, once, 12,000");
    expect((await stored())[0]).toMatchObject({ category: UNKNOWN });
  });

  test('can be deleted and brought back', async () => {
    await tap('Delete');
    expect(await screen.findByText("Don't know 12,000 deleted")).toBeOnTheScreen();
    expect(screen.getByLabelText('80,000')).toBeOnTheScreen();
    await tap('Undo');
    expect(await screen.findByLabelText('68,000')).toBeOnTheScreen();
  });
});

test('when saving fails, nothing typed is lost and trying again works', async () => {
  await openApp();
  await tap('Taxi');
  await tap('Add 1,000');
  const db = getDatabase();
  const runAsync = db.runAsync;
  db.runAsync = async () => {
    throw new Error('disk full');
  };
  await tap('Save 1,000');
  expect(
    await screen.findByText('That could not be saved. Nothing was lost, try again.'),
  ).toBeOnTheScreen();
  expect(screen.getByLabelText('Or tap the notes you paid with')).toHaveDisplayValue('1,000');

  db.runAsync = runAsync;
  await tap('Save 1,000');
  expect(await screen.findByText('Taxi 1,000 saved')).toBeOnTheScreen();
});

test('the notice goes away by itself', async () => {
  await openApp();
  await tap('Taxi');
  await tap('Save 5,000 now');
  await screen.findByText('Taxi 5,000 saved');
  await act(async () => jest.advanceTimersByTime(6_500));
  expect(screen.queryByText('Taxi 5,000 saved')).toBeNull();
});
