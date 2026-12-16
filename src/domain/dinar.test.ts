import { formatDinar, MAX_AMOUNT, parseDinar } from './dinar';

test.each([
  [0, '0'],
  [250, '250'],
  [6_000, '6,000'],
  [1_234_500, '1,234,500'],
  [-43_000, '-43,000'],
])('formats %d', (amount, text) => {
  expect(formatDinar(amount)).toBe(text);
});

test.each([
  ['6000', 6_000],
  ['1,234,500', 1_234_500],
  ['٦٠٠٠', 6_000],
  ['', 0],
  ['abc', 0],
  ['-500', 500],
  ['99999999999999', MAX_AMOUNT],
])('reads "%s"', (text, amount) => {
  expect(parseDinar(text)).toBe(amount);
});
