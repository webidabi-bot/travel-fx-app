/// <reference types="node" />
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { BUNDLED_RATES, ageInDays, convert, parseRatesFile } from '../src/lib/rates';
import { pressKey } from '../src/lib/amount';
import { totals, groupByDay, tripDay, type Trip, type Expense } from '../src/lib/trip';

test('conversion uses cross rates and round-trips without rounding intermediate values', () => {
  const rates = { EUR: 1, USD: 1.2, JPY: 180 };
  assert.equal(convert(1500, 'JPY', 'USD', rates), 10);
  assert.ok(Math.abs(convert(convert(12.34, 'USD', 'JPY', rates), 'JPY', 'USD', rates) - 12.34) < 1e-10);
  assert.equal(convert(25, 'USD', 'USD', rates), 25);
  assert.throws(() => convert(1, 'CHF', 'USD', rates));
});

test('bad rate files are rejected before replacing offline data', () => {
  assert.equal(parseRatesFile(BUNDLED_RATES).base, 'EUR');
  for (const change of [
    { schema: 2 }, { rateType: 'market' }, { date: '2026-02-30' },
    { fetchedAt: 'not-a-date' }, { rates: { EUR: 2 } },
    { rates: { EUR: 1, USD: -1 } }, { rates: { EUR: 1, USD: Infinity } },
  ]) assert.throws(() => parseRatesFile({ ...BUNDLED_RATES, ...change }));
  assert.equal(ageInDays({ ...BUNDLED_RATES, date: '2026-11-27' }, new Date('2026-11-28T12:00:00Z')), 1);
});

test('keypad respects zero-decimal currencies and two-decimal amounts', () => {
  assert.equal(pressKey('120', '.', 0), '120');
  assert.equal(pressKey('12.34', '5', 2), '12.34');
  assert.equal(pressKey('', '.', 2), '0.');
  assert.equal(pressKey('0', '5', 2), '5');
  assert.equal(pressKey('12.3', 'del', 2), '12.');
});

const trip: Trip = { id: 'trip', name: 'Fixture', localCurrency: 'JPY', homeCurrency: 'USD', budget: 100, startedOn: '2026-11-26', endedOn: null };
const expense = (id: string, amount: number, homeAmount: number, currency = 'JPY'): Expense => ({
  id, tripId: trip.id, amount, currency, homeAmount, homeCurrency: 'USD', rateDate: '2026-11-27',
  category: 'food', paidWith: 'card', note: 'Synthetic fixture', spentAt: '2026-11-28T12:00:00Z',
});
test('wallet totals use stored home values and separate local-currency amounts', () => {
  const sum = totals(trip, [expense('one', 1500, 10), expense('two', 20, 20, 'USD')]);
  assert.equal(sum.home, 30);
  assert.equal(sum.local, 1500);
  assert.equal(sum.byCategory.food, 30);
  assert.equal(sum.budgetUsed, 0.3);
  assert.equal(totals({ ...trip, budget: null }, []).budgetUsed, null);
  assert.equal(groupByDay([expense('one', 1500, 10)]).length, 1);
  assert.equal(tripDay(trip, '2026-11-28'), 3);
});
