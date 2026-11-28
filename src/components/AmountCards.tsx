import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { Currency } from '../lib/currencies';
import { useTheme } from '../theme/useTheme';
import { Icon } from './Icon';

type Props = {
  from: Currency;
  to: Currency;
  shown: string;
  result: string;
  rateText: string;
  /** Kind and date of the rate, e.g. "ECB reference rate · 2 Oct". */
  rateNote: string;
  onSwap: () => void;
  onPickFrom: () => void;
  onPickTo: () => void;
  /** Shown as "+ add to trip" beside the rate when given. */
  onAddToTrip?: () => void;
};

/** "You pay" and "You get", stacked with the swap button between them. */
export function AmountCards({ from, to, shown, result, rateText, rateNote, onSwap, onPickFrom, onPickTo, onAddToTrip }: Props) {
  const { colors, fonts, radius } = useTheme();

  const chip = (currency: Currency, label: string, onPress: () => void, borderColor: string) => (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label} hitSlop={8} style={styles.chipRow}>
      <View style={[styles.code, { borderColor, borderRadius: radius.pill }]}>
        <Text style={{ fontFamily: fonts.monoMedium, fontSize: 12, color: colors.textHeading }}>{currency.code}</Text>
      </View>
      <Text style={{ fontFamily: fonts.bodyStrong, fontSize: 13, color: colors.textPrimary }}>{currency.name}</Text>
      <Icon name="chevronDown" size={14} color={colors.textPrimary} />
    </Pressable>
  );

  const caps = { fontFamily: fonts.bodyStrong, fontSize: 10, letterSpacing: 1, color: colors.textMuted } as const;
  const amount = { fontFamily: fonts.monoMedium, color: colors.textHeading } as const;

  return (
    <View style={styles.stack}>
      <View style={[styles.card, { backgroundColor: colors.surfacePanel, borderColor: colors.borderPanel, borderRadius: radius.lg }]}>
        <View style={styles.cardHead}>
          {chip(from, 'Change the currency you pay in', onPickFrom, colors.borderStrong)}
          <Text style={caps}>YOU PAY</Text>
        </View>
        <Text style={[amount, styles.big]} numberOfLines={1} adjustsFontSizeToFit accessibilityLabel={`You pay ${from.symbol}${shown}`}>
          {from.symbol}
          {shown}
        </Text>
      </View>

      <View style={styles.swapRow}>
        <View style={[styles.rule, { backgroundColor: colors.borderPanel }]} />
        <Pressable
          onPress={onSwap}
          accessibilityRole="button"
          accessibilityLabel="Swap currencies"
          style={[styles.swap, { borderColor: colors.borderStrong, borderRadius: radius.pill }]}
        >
          <Icon name="swapVertical" color={colors.textPrimary} />
        </Pressable>
        <View style={[styles.rule, { backgroundColor: colors.borderPanel }]} />
      </View>

      <View
        style={[
          styles.card,
          { backgroundColor: colors.selectedFill, borderColor: colors.borderPanel, borderLeftColor: colors.accentBlue, borderLeftWidth: 2, borderRadius: radius.lg },
        ]}
      >
        <View style={styles.cardHead}>
          {chip(to, 'Change the currency you get', onPickTo, colors.navActiveBorder)}
          <Text style={caps}>YOU GET</Text>
        </View>
        <Text style={[amount, styles.result]} numberOfLines={1} adjustsFontSizeToFit accessibilityLabel={`You get ${to.symbol}${result}`}>
          {to.symbol}
          {result}
        </Text>
        <View style={styles.rateRow}>
          <Text style={{ flex: 1, fontFamily: fonts.mono, fontSize: 11, lineHeight: 16, color: colors.textMuted }}>
            1 {from.code} = {rateText} {to.code}
            {'\n'}
            {rateNote}
          </Text>
          {onAddToTrip ? (
            <Pressable
              onPress={onAddToTrip}
              accessibilityRole="button"
              accessibilityLabel="Add this amount to your trip"
              style={({ pressed }) => [styles.add, { borderRadius: radius.pill, backgroundColor: colors.primaryFill, opacity: pressed ? 0.85 : 1 }]}
            >
              <Text style={{ fontFamily: fonts.monoMedium, fontSize: 12, color: colors.primaryOn }}>+ add to trip</Text>
            </Pressable>
          ) : null}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  stack: { gap: 8 },
  card: { borderWidth: 1, paddingHorizontal: 18, paddingTop: 12, paddingBottom: 16, gap: 8 },
  cardHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  chipRow: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 44 },
  code: { borderWidth: 1, paddingHorizontal: 9, paddingVertical: 3 },
  big: { fontSize: 46, lineHeight: 50 },
  result: { fontSize: 40, lineHeight: 44 },
  swapRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  rule: { flex: 1, height: 1 },
  rateRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  add: { minHeight: 44, paddingHorizontal: 16, alignItems: 'center', justifyContent: 'center' },
  swap: { width: 48, height: 48, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
});
