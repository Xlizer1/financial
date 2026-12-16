import {
  balance,
  type Entry,
  resolveCategory,
  SALARY,
  signed,
  spendingCategories,
  STARTING_MONEY,
  UNKNOWN,
  usualAmounts,
} from './entry';

const entry = (category: string, amount: number): Entry => ({
  id: 1,
  day: '2026-03-09',
  category,
  amount,
  note: '',
});

test('the balance is money in minus spending', () => {
  expect(balance([])).toBe(0);
  expect(
    balance([
      entry(STARTING_MONEY, signed(STARTING_MONEY, 100_000)),
      entry('Taxi', signed('Taxi', 4_000)),
      entry(SALARY, signed(SALARY, 500_000)),
      entry(UNKNOWN, signed(UNKNOWN, 6_000)),
    ]),
  ).toBe(590_000);
});

test('own categories join the list; the ones the app uses itself do not', () => {
  const names = spendingCategories([
    entry('Gym', -1),
    entry('Gym', -1),
    entry(UNKNOWN, -1),
    entry(SALARY, 1),
  ]);
  expect(names.filter((name) => name === 'Gym')).toHaveLength(1);
  expect(names).toContain('Electricity');
  expect(names).not.toContain(UNKNOWN);
  expect(names).not.toContain(SALARY);
});

test.each([
  ['  gym   card ', 'gym card'],
  ['taxi ', 'Taxi'],
  ['قهوة', 'قهوة'],
  ['   ', null],
  ['salary', null],
  ["DON'T KNOW", null],
])('category typed as "%s"', (typed, expected) => {
  expect(resolveCategory(typed, ['Taxi', 'Lunch'])).toBe(expected);
});

test('usual amounts start with round ones, then follow the latest spending', () => {
  expect(usualAmounts([], 'Taxi')).toEqual([5_000, 10_000, 25_000]);
  expect(usualAmounts([entry('Taxi', -4_000), entry('Lunch', -9_000)], 'Taxi')).toEqual([
    4_000, 5_000, 10_000,
  ]);
  expect(
    usualAmounts(
      [-4_000, -4_000, -3_000, -2_000, -1_000].map((amount) => entry('Taxi', amount)),
      'Taxi',
    ),
  ).toEqual([2_000, 3_000, 4_000]);
});
