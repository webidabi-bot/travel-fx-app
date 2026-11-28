import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { Key } from '../lib/amount';
import { useTheme } from '../theme/useTheme';
import { Icon } from './Icon';

const ROWS: Key[][] = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
  ['.', '0', 'del'],
];

/** The number pad. Grows to fill the space it is given. */
export function Keypad({ onPress }: { onPress: (key: Key) => void }) {
  const { colors, fonts, radius } = useTheme();
  return (
    <View style={styles.grid}>
      {ROWS.map((row) => (
        <View key={row.join('')} style={styles.row}>
          {row.map((key) => (
            <Pressable
              key={key}
              onPress={() => onPress(key)}
              accessibilityRole="button"
              accessibilityLabel={key === 'del' ? 'Delete digit' : key === '.' ? 'Decimal point' : key}
              style={({ pressed }) => [
                styles.key,
                {
                  borderColor: colors.borderPanel,
                  borderRadius: radius.pill,
                  backgroundColor: pressed ? colors.navActiveFill : colors.surfaceSoft,
                },
              ]}
            >
              {key === 'del' ? (
                <Icon name="backspace" size={22} strokeWidth={1.8} color={colors.textHeading} />
              ) : (
                <Text style={{ fontFamily: fonts.mono, fontSize: 24, color: colors.textHeading }}>{key}</Text>
              )}
            </Pressable>
          ))}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flex: 1, gap: 6 },
  row: { flex: 1, flexDirection: 'row', gap: 6 },
  key: { flex: 1, minHeight: 44, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
});
