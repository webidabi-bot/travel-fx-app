import { Redirect, router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AmountCards } from '../../components/AmountCards';
import { Keypad } from '../../components/Keypad';
import { QuickAmounts } from '../../components/QuickAmounts';
import { formatMoney, formatTyped, parseAmount, pressKey, type Key } from '../../lib/amount';
import { findCurrency } from '../../lib/currencies';
import { ageInDays, convert, crossRate, hasRate, shortDate, STALE_AFTER_DAYS } from '../../lib/rates';
import { useRates } from '../../state/rates';
import { useSettings } from '../../state/settings';
import { useTheme } from '../../theme/useTheme';

export default function ConvertScreen() {
  const { colors, fonts } = useTheme();
  const { localCurrency, homeCurrency, onboarded } = useSettings();
  const { file, refreshing, refresh } = useRates();
  const [typed, setTyped] = useState('4800');
  const [swapped, setSwapped] = useState(false);

  const from = findCurrency(swapped ? homeCurrency : localCurrency);
  const to = findCurrency(swapped ? localCurrency : homeCurrency);
  const rates = file.rates;
  const available = hasRate(from.code, rates) && hasRate(to.code, rates);
  const result = available ? convert(parseAmount(typed), from.code, to.code, rates) : 0;
  const unit = available ? crossRate(from.code, to.code, rates) : 0;

  const age = ageInDays(file);
  const stale = age > STALE_AFTER_DAYS;
  const status = refreshing ? '[ UPDATING… ]' : stale ? `[ RATES FROM ${shortDate(file).toUpperCase()} ]` : `[ RATES · ${shortDate(file).toUpperCase()} ]`;
  const statusColor = refreshing ? colors.textMuted : stale ? colors.sysYellow : colors.sysGreen;

  const onKey = (key: Key) => setTyped((current) => pressKey(current, key, from.decimals));

  const onSwap = () => {
    // Carry the converted amount across so the swap reads naturally.
    setTyped(to.decimals === 0 ? String(Math.round(result)) : result.toFixed(to.decimals));
    setSwapped((s) => !s);
  };

  const pick = (side: 'local' | 'home') => router.push({ pathname: '/currencies', params: { side } });

  if (!onboarded) return <Redirect href="/onboarding" />;

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: colors.bgDeep }]} edges={['top']}>
      <View style={styles.column}>
        <View style={styles.header}>
          <View style={{ gap: 6 }}>
            <Text style={{ fontFamily: fonts.bodyStrong, fontSize: 10, letterSpacing: 1, color: colors.textMuted }}>TRAVEL FX</Text>
            <Text style={{ fontFamily: fonts.display, fontSize: 26, color: colors.textHeading }} accessibilityRole="header">
              Convert
            </Text>
          </View>
          <Pressable
            onPress={refresh}
            disabled={refreshing}
            accessibilityRole="button"
            accessibilityLabel={`Rates from ${shortDate(file)}${stale ? ', out of date' : ''}. Tap to update.`}
            hitSlop={10}
            style={styles.status}
          >
            <Text style={{ fontFamily: fonts.mono, fontSize: 11, color: statusColor }}>{status}</Text>
          </Pressable>
        </View>

        <AmountCards
          from={from}
          to={to}
          shown={formatTyped(typed)}
          result={available ? formatMoney(result, to.decimals) : '—'}
          rateText={available ? formatMoney(unit, unit >= 100 ? 2 : 4) : '—'}
          rateNote={available ? `ECB reference rate · ${shortDate(file)}` : 'no rate for this currency'}
          onSwap={onSwap}
          onPickFrom={() => pick(swapped ? 'home' : 'local')}
          onPickTo={() => pick(swapped ? 'local' : 'home')}
          onAddToTrip={() => router.push({ pathname: '/expense', params: { amount: typed, currency: from.code } })}
        />

        <QuickAmounts
          items={from.quick.map((value) => ({ value, label: from.symbol + formatMoney(value, 0) }))}
          onPick={(value) => setTyped(String(value))}
        />

        <Keypad onPress={onKey} />

        <Text style={{ fontFamily: fonts.mono, fontSize: 10, color: colors.textMuted, textAlign: 'center' }}>
          {file.source.attribution} · daily reference rates, not card rates
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  // Phones use the full width; tablets get a centred column like the design's phone layout.
  column: { flex: 1, width: '100%', maxWidth: 560, alignSelf: 'center', paddingHorizontal: 16, paddingBottom: 8, gap: 10 },
  header: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', paddingTop: 12, paddingBottom: 4 },
  status: { minHeight: 44, justifyContent: 'center' },
});
