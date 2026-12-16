import { useCallback, useEffect, useState } from 'react';
import { AppState } from 'react-native';

import type { Reminder } from '../application/reminder';

/** Whether the nightly reminder is on; null until that is known. */
export function useReminder(reminder: Reminder) {
  const [isOn, setIsOn] = useState<boolean | null>(null);

  // Permission can change in the phone's settings while the app is in the background.
  useEffect(() => {
    const check = () => reminder.resume().then(setIsOn, () => setIsOn(false));
    check();
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') check();
    });
    return () => subscription.remove();
  }, [reminder]);

  const turnOn = useCallback(
    () => reminder.turnOn().then(setIsOn, () => setIsOn(false)),
    [reminder],
  );

  return { isOn, turnOn };
}
