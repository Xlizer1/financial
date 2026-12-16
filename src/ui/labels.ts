import { addDays, type Day, toDate } from '../domain/day';

export const shortDate = (day: Day) =>
  toDate(day).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });

export function dayLabel(day: Day, today: Day): string {
  if (day === today) return 'Today';
  if (day === addDays(today, -1)) return 'Yesterday';
  return toDate(day).toLocaleDateString('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });
}
