import { addDays, type Day, daysBetween, toDate, toDay } from './day';
import { balance, type Entry, SALARY, STARTING_MONEY } from './entry';

const SMALLEST_NOTE = 250;
const DAYS_PAY_CAN_BE_EARLY = 5;

/** Payday in the month `offset` months from `today`; the 31st becomes the last day of a short month. */
function paydayInMonth(today: Day, payday: number, offset: number): Day {
  const date = toDate(today);
  const lastDate = new Date(date.getFullYear(), date.getMonth() + offset + 1, 0);
  lastDate.setDate(Math.min(payday, lastDate.getDate()));
  return toDay(lastDate);
}

const wasPaid = (entries: Entry[], date: Day) =>
  entries.some(
    ({ category, day }) => category === SALARY && day >= addDays(date, -DAYS_PAY_CAN_BE_EARLY),
  );

/** The next payday still to come, skipping one that was already paid early. */
export function nextPayday(entries: Entry[], today: Day, payday: number): Day {
  const thisMonth = paydayInMonth(today, payday, 0);
  const upcoming = thisMonth > today ? 0 : 1;
  const date = paydayInMonth(today, payday, upcoming);
  return wasPaid(entries, date) ? paydayInMonth(today, payday, upcoming + 1) : date;
}

/** True once payday has come and no salary was logged for it. */
export function salaryDue(entries: Entry[], today: Day, payday: number): boolean {
  const thisMonth = paydayInMonth(today, payday, 0);
  const latest = thisMonth <= today ? thisMonth : paydayInMonth(today, payday, -1);
  const startedSince = entries.some(
    ({ category, day }) => category === STARTING_MONEY && day >= latest,
  );
  return !startedSince && !wasPaid(entries, latest);
}

/** What can be spent each day until payday, rounded down to the smallest note. */
export function perDay(entries: Entry[], today: Day, payday: number): number {
  const amount = balance(entries) / daysBetween(today, nextPayday(entries, today, payday));
  return Math.max(0, Math.floor(amount / SMALLEST_NOTE) * SMALLEST_NOTE);
}
