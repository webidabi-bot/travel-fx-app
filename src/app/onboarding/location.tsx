import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '../../components/Button';
import { StepHeader } from '../../components/StepHeader';
import { findCurrency } from '../../lib/currencies';
import { detectLocalCurrency } from '../../lib/region';
import { useSettings } from '../../state/settings';
import { useTheme } from '../../theme/useTheme';

export default function ArrivalStep() {
  const { colors, fonts, radius } = useTheme();
  const { homeCurrency, setAutoDetect, arriveIn } = useSettings();
  const [detected] = useState(detectLocalCurrency);

  const choose = (auto: boolean) => {
    setAutoDetect(auto);
    // Start from where the phone is now when it is somewhere we know, and remember it as the
    // starting point, so the next switch happens on the next real arrival.
    if (detected) arriveIn(detected);
    router.push('/onboarding/offline');
  };

  const here = detected ? findCurrency(detected) : null;
  const atHome = detected === homeCurrency;

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: colors.bgDeep }]} edges={['top', 'bottom']}>
      <View style={styles.column}>
        <StepHeader step={2} total={3} />

        <View style={styles.middle}>
          <View
            style={[styles.detected, { backgroundColor: colors.surfacePanel, borderColor: colors.borderPanel, borderRadius: radius.pill }]}
            accessible
            accessibilityLabel={here ? `Your phone is set to ${here.name}` : 'No supported currency for your current time zone'}
          >
            <Text style={{ fontFamily: fonts.mono, fontSize: 11, color: colors.accentCyan }}>● {here ? (atHome ? 'you’re at home' : 'detected here') : 'not detected'}</Text>
            <Text style={{ fontFamily: fonts.mono, fontSize: 11, color: colors.textMuted }}>→</Text>
            <View style={[styles.code, { borderColor: colors.navActiveBorder, borderRadius: radius.pill }]}>
              <Text style={{ fontFamily: fonts.mono, fontSize: 12, color: colors.textHeading }}>{here?.code ?? '—'}</Text>
            </View>
          </View>
        </View>

        <View style={{ gap: 14 }}>
          <Text style={{ fontFamily: fonts.display, fontSize: 30, lineHeight: 34, color: colors.textHeading }} accessibilityRole="header">
            Switch currency when you land?
          </Text>
          <Text style={{ fontFamily: fonts.body, fontSize: 15, lineHeight: 23, color: colors.textPrimary }}>
            We set “You pay” to the currency wherever you are, so there’s nothing to pick at the airport.
          </Text>
          <View style={[styles.note, { borderColor: colors.borderPanel, backgroundColor: colors.surfaceSoft, borderRadius: 14 }]}>
            <Text style={{ fontFamily: fonts.body, fontSize: 12, lineHeight: 18, color: colors.textMuted }}>
              Uses your phone’s time zone, which updates by itself when you arrive. No location permission, and nothing leaves your phone.
            </Text>
          </View>
        </View>

        <View style={{ gap: 8 }}>
          <Button label="switch automatically" onPress={() => choose(true)} />
          <Button label="I'll choose myself" variant="secondary" onPress={() => choose(false)} />
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  column: { flex: 1, width: '100%', maxWidth: 560, alignSelf: 'center', paddingHorizontal: 22, paddingBottom: 16, gap: 20 },
  middle: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  detected: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 16, paddingVertical: 10, borderWidth: 1 },
  code: { borderWidth: 1, paddingHorizontal: 9, paddingVertical: 3 },
  note: { borderWidth: 1, paddingHorizontal: 14, paddingVertical: 12 },
});
