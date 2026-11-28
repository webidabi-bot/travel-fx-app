// Time zone to currency, for the currencies the app supports. Pure data, so it
// can be tested outside the app; region.ts reads the phone's time zone.

import { CURRENCIES } from './currencies';

const SUPPORTED = new Set(CURRENCIES.map((c) => c.code));

/** Exact time zones, for countries whose zones don't share a simple prefix. */
const ZONES: Record<string, string> = {
  'Asia/Tokyo': 'JPY',
  'Asia/Seoul': 'KRW',
  'Asia/Bangkok': 'THB',
  'Asia/Singapore': 'SGD',
  'Asia/Shanghai': 'CNY',
  'Asia/Urumqi': 'CNY',
  'Europe/London': 'GBP',
  'Europe/Belfast': 'GBP',
  'Europe/Zurich': 'CHF',
  'Pacific/Honolulu': 'USD',
  'Asia/Nicosia': 'EUR',
  'Atlantic/Canary': 'EUR',
  'Atlantic/Madeira': 'EUR',
  'Atlantic/Azores': 'EUR',
};

const EURO_ZONES = [
  'Amsterdam', 'Andorra', 'Athens', 'Berlin', 'Bratislava', 'Brussels', 'Dublin', 'Helsinki', 'Lisbon', 'Ljubljana',
  'Luxembourg', 'Madrid', 'Malta', 'Monaco', 'Paris', 'Riga', 'Rome', 'San_Marino', 'Tallinn', 'Vatican', 'Vienna',
  'Vilnius', 'Zagreb',
];
for (const city of EURO_ZONES) ZONES[`Europe/${city}`] = 'EUR';

const MEXICO = ['Mexico_City', 'Cancun', 'Merida', 'Monterrey', 'Matamoros', 'Chihuahua', 'Ciudad_Juarez', 'Ojinaga', 'Mazatlan', 'Bahia_Banderas', 'Hermosillo', 'Tijuana'];
for (const city of MEXICO) ZONES[`America/${city}`] = 'MXN';

const CANADA = ['Toronto', 'Vancouver', 'Edmonton', 'Winnipeg', 'Halifax', 'St_Johns', 'Regina', 'Swift_Current', 'Whitehorse', 'Dawson', 'Dawson_Creek', 'Fort_Nelson', 'Yellowknife', 'Iqaluit', 'Rankin_Inlet', 'Resolute', 'Cambridge_Bay', 'Inuvik', 'Moncton', 'Glace_Bay', 'Goose_Bay', 'Atikokan', 'Blanc-Sablon', 'Creston'];
for (const city of CANADA) ZONES[`America/${city}`] = 'CAD';

const USA = ['New_York', 'Chicago', 'Denver', 'Los_Angeles', 'Phoenix', 'Anchorage', 'Juneau', 'Sitka', 'Yakutat', 'Nome', 'Metlakatla', 'Adak', 'Detroit', 'Boise', 'Menominee'];
for (const city of USA) ZONES[`America/${city}`] = 'USD';

/** Prefixes covering every zone of a country. */
const PREFIXES: [string, string][] = [
  ['Australia/', 'AUD'],
  ['America/Indiana/', 'USD'],
  ['America/Kentucky/', 'USD'],
  ['America/North_Dakota/', 'USD'],
];

/** The supported currency used in a time zone, or null if none is known. */
export function currencyForTimeZone(timeZone: string | null | undefined): string | null {
  if (!timeZone) return null;
  const code = ZONES[timeZone] ?? PREFIXES.find(([prefix]) => timeZone.startsWith(prefix))?.[1] ?? null;
  return code && SUPPORTED.has(code) ? code : null;
}
