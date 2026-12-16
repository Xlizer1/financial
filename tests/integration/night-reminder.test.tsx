import { act, screen } from '@testing-library/react-native';
import { Linking } from 'react-native';

import { freshPhone, openApp, openLedger, tap } from '../support/app';
import { phone } from '../support/expoNotifications';

freshPhone();

beforeEach(async () => (await openLedger()).start(80_000, 19, '2026-03-08'));

test('when allowed it is scheduled for every night, once', async () => {
  const first = await openApp();
  await screen.findByLabelText('80,000');
  await first.unmount();
  await openApp();
  await screen.findByLabelText('80,000');

  expect([...phone.scheduled.values()]).toMatchObject([
    { trigger: { type: 'daily', hour: 21, minute: 30 } },
  ]);
  expect(screen.queryByRole('button', { name: 'Remind me at 21:30' })).toBeNull();
});

test('when off it is offered, and one tap turns it on', async () => {
  phone.granted = false;
  await openApp();
  await tap('Remind me at 21:30');

  expect(screen.queryByRole('button', { name: 'Remind me at 21:30' })).toBeNull();
  expect(phone.scheduled.size).toBe(1);
});

test('refused for good, the offer leads to the phone settings', async () => {
  const openSettings = jest.spyOn(Linking, 'openSettings').mockResolvedValue();
  Object.assign(phone, { granted: false, answer: false, canAskAgain: false });
  await openApp();
  await tap('Remind me at 21:30');

  expect(openSettings).toHaveBeenCalled();
  expect(screen.getByRole('button', { name: 'Remind me at 21:30' })).toBeOnTheScreen();
  expect(phone.scheduled.size).toBe(0);
});

test('tapping the reminder opens the count, also when it starts the app', async () => {
  phone.openedBy = {};
  await openApp();
  expect(await screen.findByRole('header', { name: 'Count your money' })).toBeOnTheScreen();
  await tap('Cancel');
  expect(screen.queryByRole('header', { name: 'Count your money' })).toBeNull();

  await act(async () => phone.listeners.forEach((listener) => listener()));
  expect(screen.getByRole('header', { name: 'Count your money' })).toBeOnTheScreen();
});
