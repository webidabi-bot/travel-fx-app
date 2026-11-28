// Exchange rates come from the public reference-rates feed, which publishes the
// European Central Bank's daily reference rates, unmodified, once a day.
// The app keeps the last good copy on the device and ships a dated snapshot
// so the first launch works offline.

import bundled from './bundled-rates.json';

export const RATES_URL = 'https://webidabi-bot.github.io/travel-fx-rates/latest.json';

/** Units of each currency per one unit of `base`. */
export type RateTable = Record<string, number>;

export type RatesFile = {
  schema: 1;
  base: string;
  /** ECB publication date, YYYY-MM-DD. */
  date: string;
  fetchedAt: string;
  rateType: 'reference';
  source: { name: string; attribution: string; via: string; url: string };
  rates: RateTable;
};

/** Checks a downloaded rates file; throws if it is not one this app can use. */
export function parseRatesFile(data: unknown): RatesFile {
  const file = data as Partial<RatesFile> | null;
  if (!file || file.schema !== 1) throw new Error('Unsupported rates file');
  if (file.rateType !== 'reference') throw new Error('Expected reference rates');
  if (file.base !== 'EUR' || typeof file.fetchedAt !== 'string' || !Number.isFinite(Date.parse(file.fetchedAt))) throw new Error('Invalid rates metadata');
  if (typeof file.base !== 'string' || typeof file.date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(file.date)) throw new Error('Rates file has no date');
  if (!file.source || ['name', 'attribution', 'via', 'url'].some((key) => typeof file.source?.[key as keyof RatesFile['source']] !== 'string')) throw new Error('Rates file has no source');
  const published = new Date(`${file.date}T00:00:00Z`);
  if (!Number.isFinite(published.getTime()) || published.toISOString().slice(0, 10) !== file.date) throw new Error('Invalid rates date');
  const rates = file.rates;
  if (!rates || typeof rates !== 'object') throw new Error('Rates file has no rates');
  for (const [code, rate] of Object.entries(rates)) {
    if (!/^[A-Z]{3}$/.test(code) || typeof rate !== 'number' || !Number.isFinite(rate) || rate <= 0) throw new Error(`Bad rate for ${code}`);
  }
  if (rates[file.base] !== 1) throw new Error('Base currency rate must be 1');
  return file as RatesFile;
}

export const BUNDLED_RATES: RatesFile = parseRatesFile(bundled);

export function hasRate(code: string, rates: RateTable): boolean {
  return typeof rates[code] === 'number';
}

/** Converts an amount between two currencies through the table's base currency. */
export function convert(amount: number, from: string, to: string, rates: RateTable): number {
  const fromRate = rates[from];
  const toRate = rates[to];
  if (!fromRate || !toRate) throw new Error(`No rate for ${from} or ${to}`);
  if (from === to) return amount;
  return (amount / fromRate) * toRate;
}

/** How many units of `to` one unit of `from` buys. */
export function crossRate(from: string, to: string, rates: RateTable): number {
  return convert(1, from, to, rates);
}

/** Whole days between the rates' publication date and `now`. */
export function ageInDays(file: RatesFile, now: Date = new Date()): number {
  const published = Date.parse(`${file.date}T00:00:00Z`);
  const today = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  return Math.max(0, Math.round((today - published) / 86_400_000));
}

/** "2 Oct" for a YYYY-MM-DD date. */
export function formatShortDate(date: string): string {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });
}

/** "2 Oct" — short publication date of a rates file, for labels. */
export function shortDate(file: RatesFile): string {
  return formatShortDate(file.date);
}

/**
 * Rates older than this are flagged. The ECB skips weekends and holidays,
 * so up to four days is normal (a Friday's rates seen on a holiday Tuesday).
 */
export const STALE_AFTER_DAYS = 4;
