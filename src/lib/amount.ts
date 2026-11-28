export type Key = '0' | '1' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '.' | 'del';

const MAX_DIGITS = 9;

/**
 * Applies one number-pad key to the typed amount, kept as a plain digit string
 * ("4800", "12.5"). Rejects keys that would make the amount invalid.
 */
export function pressKey(current: string, key: Key, decimals: number): string {
  if (key === 'del') return current.slice(0, -1);

  if (key === '.') {
    if (decimals === 0 || current.includes('.')) return current;
    return (current || '0') + '.';
  }

  const dot = current.indexOf('.');
  if (dot >= 0 && current.length - dot > decimals) return current;
  if (current.replace('.', '').length >= MAX_DIGITS) return current;
  return current === '0' ? key : current + key;
}

export function parseAmount(typed: string): number {
  return Number.parseFloat(typed) || 0;
}

/** Formats a typed amount for display without disturbing what the user typed. */
export function formatTyped(typed: string): string {
  const [whole, fraction] = (typed || '0').split('.');
  const grouped = Number(whole || '0').toLocaleString('en-US');
  return fraction === undefined ? grouped : `${grouped}.${fraction}`;
}

export function formatMoney(value: number, decimals: number): string {
  return value.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
}
