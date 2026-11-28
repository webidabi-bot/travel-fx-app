import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '../theme/useTheme';
import { Icon } from './Icon';

/** Back link, "step N of total" and the segmented progress bar of first-run setup. */
export function StepHeader({ step, total }: { step: number; total: number }) {
  const { colors, fonts, radius } = useTheme();
  return (
    <View style={{ gap: 8 }}>
      <View style={styles.row}>
        <Pressable onPress={() => router.back()} accessibilityRole="button" accessibilityLabel="Back" hitSlop={8} style={styles.back}>
          <Icon name="back" size={16} color={colors.accentBlue} />
          <Text style={{ fontFamily: fonts.mono, fontSize: 12, color: colors.accentBlue }}>back</Text>
        </Pressable>
        <Text style={{ fontFamily: fonts.mono, fontSize: 11, color: colors.textMuted }}>
          step {step} of {total}
        </Text>
      </View>
      <View style={styles.bar} accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: total, now: step }}>
        {Array.from({ length: total }, (_, i) => (
          <View key={i} style={[styles.segment, { borderRadius: radius.pill, backgroundColor: i < step ? colors.accentBlue : colors.borderStrong }]} />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  back: { flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 44 },
  bar: { flexDirection: 'row', gap: 6 },
  segment: { flex: 1, height: 4 },
});
