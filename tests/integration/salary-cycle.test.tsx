import { act, screen } from '@testing-library/react-native';
import { AppState } from 'react-native';

import { SALARY } from '../../src/domain/entry';
import { freshPhone, openApp, openLedger, tap, type } from '../support/app';

freshPhone();

const record = async (day: string, category: string, amount: number) =>
  (await openLedger()).record({ day, category, amount, note: '' });

test('on payday the salary is asked for, and it starts a new cycle', async () => {
  await (await openLedger()).start(30_000, 10, '2026-03-02');
  await record('2026-03-05', 'Taxi', 4_000);
  jest.setSystemTime(new Date(2026, 2, 10, 9, 0));
  await openApp();

  expect(await screen.findByRole('button', { name: 'Salary arrived' })).toBeOnTheScreen();
  expect(screen.queryByText(/a day until/)).toBeNull();
  await tap('Salary arrived');
  await type('How much?', '500000');
  await tap('Save 500,000');

  expect(await screen.findByLabelText('526,000')).toBeOnTheScreen();
  expect(screen.queryByRole('button', { name: 'Salary arrived' })).toBeNull();
  expect(screen.getByRole('button', { name: /a day until 10 Apr/ })).toBeOnTheScreen();
  expect(screen.getByText('Nothing yet. Tap below when you pay for something.')).toBeOnTheScreen();

  await tap('Earlier salary');
  expect(screen.getByText('4,000 from 2 Mar to 10 Mar')).toBeOnTheScreen();
  expect(screen.getByRole('button', { name: 'Earlier salary' })).toBeDisabled();
  await tap('Later salary');
  expect(screen.getByRole('button', { name: 'Later salary' })).toBeDisabled();
});

test('the last salary is filled in, so a normal month takes one tap', async () => {
  await (await openLedger()).start(0, 10, '2026-02-02');
  await record('2026-02-10', SALARY, 500_000);
  jest.setSystemTime(new Date(2026, 2, 12, 9, 0));
  await openApp();
  await tap('Salary arrived');
  await tap('Save 500,000');
  expect(await screen.findByLabelText('1,000,000')).toBeOnTheScreen();
});

test('payday can be changed by tapping the date', async () => {
  await (await openLedger()).start(30_000, 19, '2026-03-09');
  await openApp();
  await tap(/a day until 19 Mar/);
  await type('Payday', '15');
  await tap('Save');
  expect(await screen.findByRole('button', { name: /5,000 a day until 15 Mar/ })).toBeOnTheScreen();
});

test('left open overnight, the app moves on to the new day', async () => {
  const listeners: ((state: 'active') => void)[] = [];
  jest.spyOn(AppState, 'addEventListener').mockImplementation((_, listener) => {
    listeners.push(listener as (state: 'active') => void);
    return { remove: () => {} } as ReturnType<typeof AppState.addEventListener>;
  });
  await (await openLedger()).start(30_000, 10, '2026-03-08');
  await openApp();
  await screen.findByRole('button', { name: /a day until 10 Mar/ });

  jest.setSystemTime(new Date(2026, 2, 10, 7, 0));
  await act(async () => listeners.forEach((listener) => listener('active')));
  expect(screen.getByRole('button', { name: 'Salary arrived' })).toBeOnTheScreen();
});

test('logging more than there was is pointed out', async () => {
  await (await openLedger()).start(1_000, 19, '2026-03-09');
  await record('2026-03-09', 'Taxi', 4_000);
  await openApp();
  expect(await screen.findByLabelText('-3,000')).toBeOnTheScreen();
  expect(screen.getByText('You logged more than you had. Count to fix it.')).toBeOnTheScreen();
});
