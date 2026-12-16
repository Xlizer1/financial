import { useCallback, useEffect, useState } from 'react';
import { AppState } from 'react-native';

import type { Ledger } from '../application/ledger';
import { toDay } from '../domain/day';

type Data = Awaited<ReturnType<Ledger['load']>>;

/** Makes a change, then shows what is stored. Rejects if it could not be saved. */
export type Apply = <T>(change: (ledger: Ledger) => Promise<T>) => Promise<T>;

/** What is stored, kept current on screen, and today's date. */
export function useLedger(ledger: Ledger) {
  const [data, setData] = useState<Data | null>(null);
  const [failed, setFailed] = useState(false);
  const [today, setToday] = useState(() => toDay(new Date()));

  useEffect(() => {
    ledger.load().then(setData, () => setFailed(true));
  }, [ledger]);

  // Android keeps the app open overnight, so the date can change while it is in the background.
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') setToday(toDay(new Date()));
    });
    return () => subscription.remove();
  }, []);

  const apply: Apply = useCallback(
    async (change) => {
      const result = await change(ledger);
      setData(await ledger.load());
      return result;
    },
    [ledger],
  );

  return { data, failed, today, apply };
}
