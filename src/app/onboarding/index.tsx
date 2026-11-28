import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '../../components/Button';
import { Icon } from '../../components/Icon';
import { formatMoney } from '../../lib/amount';
import { convert, shortDate } from '../../lib/rates';
import { useRates } from '../../state/rates';
import { useTheme } from '../../theme/useTheme';

export default function Welcome() {
  const { colors, fonts, radius } = useTheme();
  const { file } = useRates();
  // The example uses the real rate of the day, so it is never a made-up number.
  const example = formatMoney(convert(4800, 'JPY', 'USD', file.rates), 2);
  const caps = { fontFamily: fonts.bodyStrong, fontSize: 10, letterSpacing: 1, color: colors.textMuted } as const;

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: colors.bgDeep }]} edges={['top', 'bottom']}>
      <View style={styles.column}>
        <Text style={{ fontFamily: fonts.display, fontSize: 18, color: colors.textHeading }}>Travel FX</Text>

        <View style={styles.example} accessible accessibilityLabel={`Example: 4,800 Japanese yen is about ${example} US dollars`}>
          <View style={[styles.card, { backgroundColor: colors.surfacePanel, borderColor: colors.borderPanel, borderRadius: radius.lg }]}>
            <Text style={caps}>MENU PRICE · JPY</Text>
            <Text style={{ fontFamily: fonts.monoMedium, fontSize: 36, color: colors.textHeading }}>¥4,800</Text>
          </View>
          <View style={{ alignItems: 'center' }}>
            <Icon name="chevronDown" size={22} color={colors.accentBlue} />
          </View>
          <View style={[styles.card, { backgroundColor: colors.selectedFill, borderColor: colors.borderPanel, borderLeftColor: colors.accentBlue, borderLeftWidth: 2, borderRadius: radius.lg }]}>
            <Text style={caps}>AT HOME · USD · {shortDate(file).toUpperCase()}</Text>
            <Text style={{ fontFamily: fonts.monoMedium, fontSize: 36, color: colors.textHeading }}>${example}</Text>
          </View>
        </View>

        <View style={{ gap: 14 }}>
          <Text style={{ fontFamily: fonts.display, fontSize: 34, lineHeight: 38, color: colors.textHeading }} accessibilityRole="header">
            Know what it costs at home.
          </Text>
          <Text style={{ fontFamily: fonts.body, fontSize: 15, lineHeight: 23, color: colors.textPrimary }}>
            Every price abroad, converted to your own currency — instantly, and even offline.
          </Text>
          <View style={{ gap: 6 }}>
            {['switches currency when you land', 'works offline with saved rates', 'daily European Central Bank rates'].map((point) => (
              <Text key={point} style={{ fontFamily: fonts.mono, fontSize: 12, color: colors.textMuted }}>
                — {point}
              </Text>
            ))}
          </View>
        </View>

        <Button label="get started" onPress={() => router.push('/onboarding/home')} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  column: { flex: 1, width: '100%', maxWidth: 560, alignSelf: 'center', paddingHorizontal: 22, paddingTop: 16, paddingBottom: 16, gap: 20, justifyContent: 'space-between' },
  example: { gap: 8, paddingHorizontal: 16 },
  card: { borderWidth: 1, paddingHorizontal: 20, paddingVertical: 14, gap: 6 },
});
