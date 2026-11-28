// Works out which currency applies where the phone is, from its time zone.
// Phones update their time zone automatically on arrival, so this needs no
// location permission and nothing leaves the device.

import { getCalendars, getLocales } from 'expo-localization';

import { CURRENCIES } from './currencies';
import { currencyForTimeZone } from './timezones';

const SUPPORTED = new Set(CURRENCIES.map((c) => c.code));

/** The currency where the phone is now, from its time zone. */
export function detectLocalCurrency(): string | null {
  try {
    return currencyForTimeZone(getCalendars()[0]?.timeZone);
  } catch {
    return null;
  }
}

/** A home-currency suggestion from the phone's region setting. */
export function suggestHomeCurrency(): string | null {
  try {
    const code = getLocales()[0]?.currencyCode;
    return code && SUPPORTED.has(code) ? code : null;
  } catch {
    return null;
  }
}
