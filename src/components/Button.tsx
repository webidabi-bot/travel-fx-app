import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';

import { useTheme } from '../theme/useTheme';

type Props = {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary';
  busy?: boolean;
  disabled?: boolean;
  accessibilityLabel?: string;
};

/** Full-width pill button. Primary is the one main action on a screen. */
export function Button({ label, onPress, variant = 'primary', busy = false, disabled = false, accessibilityLabel }: Props) {
  const { colors, fonts, radius } = useTheme();
  const primary = variant === 'primary';
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || busy}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled: disabled || busy, busy }}
      style={({ pressed }) => [
        styles.button,
        { borderRadius: radius.pill, minHeight: primary ? 52 : 48, opacity: disabled ? 0.4 : pressed ? 0.85 : 1 },
        primary ? { backgroundColor: colors.primaryFill } : { borderWidth: 1, borderColor: colors.borderStrong, backgroundColor: pressed ? colors.hoverFill : 'transparent' },
      ]}
    >
      {busy ? (
        <ActivityIndicator color={primary ? colors.primaryOn : colors.textPrimary} />
      ) : (
        <Text style={{ fontFamily: primary ? fonts.monoMedium : fonts.mono, fontSize: 13, color: primary ? colors.primaryOn : colors.textPrimary }}>{label}</Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { alignItems: 'center', justifyContent: 'center', paddingHorizontal: 20 },
});
