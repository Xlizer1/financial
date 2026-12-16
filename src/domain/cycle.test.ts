import { categoryTotals, cycles } from './cycle';
import { type Entry, MONEY_IN, SALARY, STARTING_MONEY, UNKNOWN } from './entry';

const entry = (id: number, day: string, category: string, amount: number): Entry => ({
  id,
  day,
  category,
  amount,
  note: '',
});

test('no entries, no cycles', () => {
  expect(cycles([])).toEqual([]);
});

test('each salary opens a new cycle', () => {
  const start = entry(1, '2026-03-01', STARTING_MONEY, 50_000);
  const before = entry(2, '2026-03-10', 'Taxi', -4_000);
  const salary = entry(3, '2026-03-10', SALARY, 500_000);
  const after = entry(4, '2026-03-10', 'Lunch', -7_000);

  expect(cycles([after, salary, before, start])).toEqual([
    { from: '2026-03-10', to: null, entries: [after, salary] },
    { from: '2026-03-01', to: '2026-03-10', entries: [before, start] },
  ]);
});

test('a salary as the oldest entry does not leave an empty cycle behind', () => {
  expect(cycles([entry(1, '2026-03-10', SALARY, 500_000)])).toHaveLength(1);
});

test('totals rank spending and leave money in out', () => {
  expect(
    categoryTotals([
      entry(1, '2026-03-01', SALARY, 500_000),
      entry(2, '2026-03-02', 'Taxi', -4_000),
      entry(3, '2026-03-03', UNKNOWN, -20_000),
      entry(4, '2026-03-04', 'Taxi', -6_000),
      entry(5, '2026-03-05', MONEY_IN, 9_000),
    ]),
  ).toEqual([
    { category: UNKNOWN, total: 20_000, count: 1 },
    { category: 'Taxi', total: 10_000, count: 2 },
  ]);
});
