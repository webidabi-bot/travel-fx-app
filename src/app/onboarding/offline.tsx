import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '../../components/Button';
import { StepHeader } from '../../components/StepHeader';
import { ageInDays, shortDate, STALE_AFTER_DAYS } from '../../lib/rates';
import { useRates } from '../../state/rates';
import { useSettings } from '../../state/settings';
import { useTheme } from '../../theme/useTheme';

export default function OfflineStep() {
  const { colors, fonts, radius } = useTheme();
  const { file, origin, refreshing, lastError, refresh } = useRates();
  const { completeOnboarding } = useSettings();

  const current = ageInDays(file) <= STALE_AFTER_DAYS;
  const count = Object.keys(file.rates).length;
  const status = refreshing ? 'checking for today’s rates…' : current ? 'ready offline' : 'saved, but out of date';
  const statusColor = refreshing ? colors.textMuted : current ? colors.sysGreen : colors.sysYellow;

  const finish = () => {
    completeOnboarding();
    router.replace('/');
  };

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: colors.bgDeep }]} edges={['top', 'bottom']}>
      <View style={styles.column}>
        <StepHeader step={3} total={3} />

        <View style={{ gap: 12 }}>
          <Text style={{ fontFamily: fonts.display, fontSize: 30, lineHeight: 34, color: colors.textHeading }} accessibilityRole="header">
            Rates that work offline
          </Text>
          <Text style={{ fontFamily: fonts.body, fontSize: 15, lineHeight: 23, color: colors.textPrimary }}>
            The day’s rates for every currency are kept on your phone, so the converter works in airplane mode and without roaming data. They update by
            themselves once a day when you’re online.
          </Text>
        </View>

        <View style={[styles.pack, { backgroundColor: colors.surfacePanel, borderColor: colors.borderPanel, borderRadius: radius.lg }]}>
          <View style={styles.packHead}>
            <Text style={{ fontFamily: fonts.display, fontSize: 16, color: colors.textHeading }}>Rates on this phone</Text>
            <Text style={{ fontFamily: fonts.mono, fontSize: 11, color: statusColor }} accessibilityLiveRegion="polite">
              [ {status.toUpperCase()} ]
            </Text>
          </View>
          <Text style={{ fontFamily: fonts.mono, fontSize: 12, lineHeight: 19, color: colors.textMuted }}>
            {count} currencies · {shortDate(file)} · under 2 KB{'\n'}
            {origin === 'downloaded' ? 'downloaded just now' : 'built into the app'} · {file.source.attribution}
          </Text>
          {lastError && !refreshing ? (
            <Text style={{ fontFamily: fonts.body, fontSize: 12, color: colors.textMuted }}>
              Couldn’t reach the rates server, so the saved rates are used. They’ll update next time you’re online.
            </Text>
          ) : null}
          {!current && !refreshing ? <Button label="try again" variant="secondary" onPress={refresh} /> : null}
        </View>

        <View style={{ flex: 1 }} />
        <Button label="start converting" onPress={finish} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  column: { flex: 1, width: '100%', maxWidth: 560, alignSelf: 'center', paddingHorizontal: 22, paddingBottom: 16, gap: 22 },
  pack: { borderWidth: 1, paddingHorizontal: 22, paddingVertical: 18, gap: 12 },
  packHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
});
