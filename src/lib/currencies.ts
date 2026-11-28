export type Currency = {
  code: string;
  name: string;
  symbol: string;
  /** Digits shown after the decimal point. */
  decimals: number;
  /** Lower-case country names, matched by search. */
  countries: string;
  /** Three amounts offered as one-tap shortcuts when paying in this currency. */
  quick: [number, number, number];
};

export const CURRENCIES: Currency[] = [
  { code: 'AUD', name: 'Australian dollar', symbol: 'A$', decimals: 2, countries: 'australia', quick: [10, 50, 100] },
  { code: 'CAD', name: 'Canadian dollar', symbol: 'C$', decimals: 2, countries: 'canada', quick: [10, 50, 100] },
  { code: 'CHF', name: 'Swiss franc', symbol: 'CHF ', decimals: 2, countries: 'switzerland', quick: [10, 50, 100] },
  { code: 'CNY', name: 'Chinese yuan', symbol: '¥', decimals: 2, countries: 'china', quick: [50, 200, 500] },
  { code: 'EUR', name: 'Euro', symbol: '€', decimals: 2, countries: 'france germany italy spain portugal netherlands', quick: [10, 50, 100] },
  { code: 'GBP', name: 'British pound', symbol: '£', decimals: 2, countries: 'united kingdom england scotland wales', quick: [10, 50, 100] },
  { code: 'JPY', name: 'Japanese yen', symbol: '¥', decimals: 0, countries: 'japan', quick: [1000, 5000, 10000] },
  { code: 'KRW', name: 'South Korean won', symbol: '₩', decimals: 0, countries: 'korea', quick: [10000, 50000, 100000] },
  { code: 'MXN', name: 'Mexican peso', symbol: 'MX$', decimals: 2, countries: 'mexico', quick: [100, 500, 1000] },
  { code: 'SGD', name: 'Singapore dollar', symbol: 'S$', decimals: 2, countries: 'singapore', quick: [10, 50, 100] },
  { code: 'THB', name: 'Thai baht', symbol: '฿', decimals: 2, countries: 'thailand', quick: [100, 500, 1000] },
  { code: 'USD', name: 'US dollar', symbol: '$', decimals: 2, countries: 'united states america', quick: [10, 50, 100] },
];

export function findCurrency(code: string): Currency {
  const found = CURRENCIES.find((c) => c.code === code);
  if (!found) throw new Error(`Unknown currency ${code}`);
  return found;
}

export function searchCurrencies(query: string): Currency[] {
  const q = query.trim().toLowerCase();
  if (!q) return CURRENCIES;
  return CURRENCIES.filter((c) => `${c.code} ${c.name} ${c.countries}`.toLowerCase().includes(q));
}
