import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '../theme/useTheme';

type Props = { items: { label: string; value: number }[]; onPick: (value: number) => void };

/** One-tap common amounts in the currency being paid. */
export function QuickAmounts({ items, onPick }: Props) {
  const { colors, fonts, radius } = useTheme();
  return (
    <View style={styles.row}>
      {items.map((item) => (
        <Pressable
          key={item.label}
          onPress={() => onPick(item.value)}
          accessibilityRole="button"
          accessibilityLabel={`Set amount to ${item.label}`}
          style={({ pressed }) => [
            styles.button,
            { borderColor: colors.borderPanel, borderRadius: radius.pill, backgroundColor: pressed ? colors.hoverFill : 'transparent' },
          ]}
        >
          <Text style={{ fontFamily: fonts.mono, fontSize: 12, color: colors.textPrimary }}>{item.label}</Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 8 },
  button: { flex: 1, height: 44, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
});
