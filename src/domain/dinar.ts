export const NOTES = [250, 500, 1_000, 5_000, 10_000, 25_000, 50_000] as const;

export const MAX_AMOUNT = 999_999_999;

export const formatDinar = (amount: number): string =>
  String(amount).replace(/\B(?=(\d{3})+$)/g, ',');

/** Reads what was typed, in Western or Arabic digits. Everything else is ignored. */
export function parseDinar(text: string): number {
  const digits = text
    .replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - 0x660))
    .replace(/\D/g, '');
  return Math.min(Number(digits), MAX_AMOUNT);
}
