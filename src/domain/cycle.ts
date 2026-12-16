import type { Day } from './day';
import { type Entry, isMoneyIn, SALARY } from './entry';

/** The time from one salary to the next. `to` is null while it is still running. */
export type Cycle = { from: Day; to: Day | null; entries: Entry[] };

/** Splits entries, newest first, into cycles, newest first. Each salary opens a new one. */
export function cycles(entries: Entry[]): Cycle[] {
  const result: Cycle[] = [];
  let current: Entry[] = [];
  let to: Day | null = null;

  entries.forEach((entry, index) => {
    current.push(entry);
    if (entry.category === SALARY || index === entries.length - 1) {
      result.push({ from: entry.day, to, entries: current });
      to = entry.day;
      current = [];
    }
  });
  return result;
}

export type CategoryTotal = { category: string; total: number; count: number };

/** What was spent on each category, biggest first. */
export function categoryTotals(entries: Entry[]): CategoryTotal[] {
  const totals = new Map<string, CategoryTotal>();
  for (const { category, amount } of entries) {
    if (isMoneyIn(category)) continue;
    const row = totals.get(category) ?? { category, total: 0, count: 0 };
    totals.set(category, { category, total: row.total - amount, count: row.count + 1 });
  }
  return [...totals.values()].sort((a, b) => b.total - a.total);
}
