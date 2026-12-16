import { screen } from '@testing-library/react-native';

import { UNKNOWN } from '../../src/domain/entry';
import { openApp, openLedger, tap, type, freshPhone } from '../support/app';

freshPhone();

test('the first open asks for money and payday, then shows home', async () => {
  await openApp();
  await type('Money you have right now', '80000');
  await type('Payday', '19');
  await tap('Start');

  expect(await screen.findByLabelText('80,000')).toBeOnTheScreen();
  expect(screen.getByText('8,000 a day until 19 Mar')).toBeOnTheScreen();
});

test('money can be counted by tapping notes', async () => {
  await openApp();
  await tap('Add 25,000');
  await tap('Add 25,000');
  await tap('Add 250');
  expect(screen.getByLabelText('Money you have right now')).toHaveDisplayValue('50,250');
  await tap('Clear');
  expect(screen.getByLabelText('Money you have right now')).toHaveDisplayValue('');
});

test('it cannot start without a real payday', async () => {
  await openApp();
  expect(await screen.findByRole('button', { name: 'Start' })).toBeDisabled();
  await type('Payday', '32');
  expect(screen.getByText('Pick a day from 1 to 31.')).toBeOnTheScreen();
  expect(screen.getByRole('button', { name: 'Start' })).toBeDisabled();
});

test('home ranks where the money went and lists entries by day', async () => {
  const ledger = await openLedger();
  await ledger.start(80_000, 19, '2026-03-07');
  const spend = (category: string, amount: number, day: string, note = '') =>
    ledger.record({ category, amount, day, note });
  await spend('Taxi', 4_000, '2026-03-08');
  await spend(UNKNOWN, 12_000, '2026-03-08');
  await spend('Taxi', 3_000, '2026-03-09', 'to the market');

  await openApp();
  expect(await screen.findByLabelText('61,000')).toBeOnTheScreen();
  expect(screen.getByText('19,000 since 7 Mar')).toBeOnTheScreen();
  const ranking = screen.getAllByLabelText(/(once|times),/);
  expect(ranking.map((row) => row.props.accessibilityLabel)).toEqual([
    "Don't know, once, 12,000",
    'Taxi, 2 times, 7,000',
  ]);
  expect(screen.getByText('Today')).toBeOnTheScreen();
  expect(screen.getByText('Yesterday')).toBeOnTheScreen();
  expect(screen.getByText('to the market')).toBeOnTheScreen();
});

test('closing and reopening the app keeps everything', async () => {
  const first = await openApp();
  await type('Money you have right now', '80000');
  await type('Payday', '19');
  await tap('Start');
  await screen.findByLabelText('80,000');
  await first.unmount();

  await openApp();
  expect(await screen.findByLabelText('80,000')).toBeOnTheScreen();
});
