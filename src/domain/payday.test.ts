import { type Entry, SALARY, STARTING_MONEY } from './entry';
import { nextPayday, perDay, salaryDue } from './payday';

const entry = (day: string, category: string, amount = 0): Entry => ({
  id: 1,
  day,
  category,
  amount,
  note: '',
});
const started = entry('2026-01-02', STARTING_MONEY);

describe('nextPayday', () => {
  test.each([
    ['the day before', '2026-03-09', 10, '2026-03-10'],
    ['payday itself counts towards the next one', '2026-03-10', 10, '2026-04-10'],
    ['the day after', '2026-03-11', 10, '2026-04-10'],
    ['across New Year', '2026-12-15', 10, '2027-01-10'],
    ['the 31st in a short month', '2026-02-03', 31, '2026-02-28'],
    ['the 31st in a leap year', '2028-02-03', 31, '2028-02-29'],
    ['the 31st after a short month', '2026-02-28', 31, '2026-03-31'],
  ])('%s', (_, today, payday, expected) => {
    expect(nextPayday([started], today, payday)).toBe(expected);
  });

  test('skips a payday that was paid early', () => {
    expect(nextPayday([entry('2026-03-07', SALARY)], '2026-03-08', 10)).toBe('2026-04-10');
  });
});

describe('salaryDue', () => {
  test.each([
    ['not before payday', '2026-03-09', [started, entry('2026-02-10', SALARY)], false],
    ['on payday', '2026-03-10', [started, entry('2026-02-10', SALARY)], true],
    ['still waiting when pay is late', '2026-03-19', [started, entry('2026-02-10', SALARY)], true],
    ['not once it arrived late', '2026-03-19', [started, entry('2026-03-18', SALARY)], false],
    [
      'not when it came up to 5 days early',
      '2026-03-10',
      [started, entry('2026-03-05', SALARY)],
      false,
    ],
    [
      'an older salary does not count as early',
      '2026-03-10',
      [started, entry('2026-03-04', SALARY)],
      true,
    ],
    ['not for a payday before the app was started', '2026-01-03', [started], false],
    ['not when started on payday', '2026-03-10', [entry('2026-03-10', STARTING_MONEY)], false],
    ['on the first payday after starting', '2026-01-10', [started], true],
  ])('%s', (_, today, entries, expected) => {
    expect(salaryDue(entries, today, 10)).toBe(expected);
  });
});

describe('perDay', () => {
  const having = (amount: number) => [entry('2026-03-01', STARTING_MONEY, amount)];

  test('splits what is left over the days to payday', () => {
    expect(perDay(having(70_000), '2026-03-03', 10)).toBe(10_000);
  });
  test('rounds down to a note that exists', () => {
    expect(perDay(having(100_000), '2026-03-03', 10)).toBe(14_250);
  });
  test('gives everything on the last day', () => {
    expect(perDay(having(30_000), '2026-03-09', 10)).toBe(30_000);
  });
  test('is never negative', () => {
    expect(perDay(having(-5_000), '2026-03-03', 10)).toBe(0);
  });
  test('uses the following payday when pay came early', () => {
    const early = [entry('2026-03-07', SALARY, 330_000)];
    expect(perDay(early, '2026-03-08', 10)).toBe(10_000);
  });
});
