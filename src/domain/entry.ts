import type { Day } from './day';

/** Spending is negative and money in is positive, so the balance is the sum. */
export type Entry = { id: number; day: Day; category: string; amount: number; note: string };

export const STARTING_MONEY = 'Starting money';
export const SALARY = 'Salary';
export const MONEY_IN = 'Money in';
export const UNKNOWN = "Don't know";

const MONEY_IN_CATEGORIES = [STARTING_MONEY, SALARY, MONEY_IN];
const RESERVED = [...MONEY_IN_CATEGORIES, UNKNOWN];

/** The tiles that are always on screen. */
export const EVERYDAY = ['Lunch', 'Taxi', 'Groceries', 'Snacks', 'Family', 'Shopping', 'Going out'];
const OCCASIONAL = ['Electricity', 'Internet', 'Phone', 'Water', 'Health', 'Other'];

export const isMoneyIn = (category: string) => MONEY_IN_CATEGORIES.includes(category);

export const signed = (category: string, amount: number) =>
  isMoneyIn(category) ? amount : -amount;

export const balance = (entries: Entry[]) =>
  entries.reduce((sum, entry) => sum + entry.amount, 0);

/** Everything money can be spent on: the built-in categories, then the ones the user made. */
export function spendingCategories(entries: Entry[]): string[] {
  const used = entries.map((entry) => entry.category).filter((name) => !RESERVED.includes(name));
  return [...new Set([...EVERYDAY, ...OCCASIONAL, ...used])];
}

/** Matches "taxi " to the existing "Taxi". Null if the name is empty or the app uses it itself. */
export function resolveCategory(typed: string, existing: string[]): string | null {
  const name = typed.trim().replace(/\s+/g, ' ');
  const same = (other: string) => other.toLowerCase() === name.toLowerCase();
  if (!name || RESERVED.some(same)) return null;
  return existing.find(same) ?? name;
}

const STARTER_AMOUNTS = [5_000, 10_000, 25_000];

/** The last three different amounts for a category, topped up with round ones. Newest entries first. */
export function usualAmounts(entries: Entry[], category: string): number[] {
  const past = entries
    .filter((entry) => entry.category === category && entry.amount !== 0)
    .map((entry) => Math.abs(entry.amount));
  return [...new Set([...past, ...STARTER_AMOUNTS])].slice(0, 3).sort((a, b) => a - b);
}
