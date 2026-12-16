import { addDays, daysBetween, toDate, toDay } from './day';

test('a day is the local date, even just before midnight', () => {
  expect(toDay(new Date(2026, 2, 9, 23, 59))).toBe('2026-03-09');
  expect(toDay(toDate('2026-03-09'))).toBe('2026-03-09');
});

test('adding days crosses months and years', () => {
  expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
  expect(addDays('2028-03-01', -1)).toBe('2028-02-29');
});

test('days between two dates', () => {
  expect(daysBetween('2026-12-30', '2027-01-02')).toBe(3);
  expect(daysBetween('2026-01-01', '2027-01-01')).toBe(365);
  expect(daysBetween('2026-03-09', '2026-03-09')).toBe(0);
});
