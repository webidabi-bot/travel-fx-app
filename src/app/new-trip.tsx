import { router } from 'expo-router';
import { useState } from 'react';
import { FlatList, KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '../components/Button';
import { Icon } from '../components/Icon';
import { CURRENCIES, findCurrency } from '../lib/currencies';
import { useSettings } from '../state/settings';
import { useTrip } from '../state/trip';
import { useTheme } from '../theme/useTheme';

export default function NewTrip() {
  const { colors, fonts, radius } = useTheme();
  const close = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/trip');
  };
  const { localCurrency, homeCurrency } = useSettings();
  const { startTrip } = useTrip();
  const [name, setName] = useState('');
  const [currency, setCurrency] = useState(localCurrency !== homeCurrency ? localCurrency : 'EUR');
  const [budget, setBudget] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const home = findCurrency(homeCurrency);
  const budgetValue = Number.parseFloat(budget);

  const save = async () => {
    if (!name.trim()) return;
    setError(null);
    setSaving(true);
    try {
      await startTrip({ name: name.trim(), localCurrency: currency, homeCurrency, budget: budgetValue > 0 ? budgetValue : null });
      close();
    } catch {
      setError('Could not start the trip. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const caps = { fontFamily: fonts.bodyStrong, fontSize: 10, letterSpacing: 1, color: colors.textMuted } as const;
  const input = [styles.input, { borderColor: colors.borderStrong, backgroundColor: colors.surfacePanel, borderRadius: radius.pill, color: colors.textHeading }];

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: colors.bgDeep }]} edges={['top', 'bottom']}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={styles.column}>
          <View style={styles.header}>
            <Pressable onPress={close} accessibilityRole="button" accessibilityLabel="Close" style={[styles.close, { borderColor: colors.borderStrong }]}>
              <Icon name="close" color={colors.textPrimary} />
            </Pressable>
            <Text style={{ fontFamily: fonts.display, fontSize: 20, color: colors.textHeading }} accessibilityRole="header">
              New trip
            </Text>
            <View style={{ width: 44 }} />
          </View>

          <View style={{ gap: 8 }}>
            <Text style={caps}>NAME</Text>
            <TextInput value={name} onChangeText={setName} placeholder="e.g. Japan" placeholderTextColor={colors.textFaint} accessibilityLabel="Trip name" maxLength={40} autoFocus style={[input, { fontFamily: fonts.body }]} />
          </View>

          <View style={{ gap: 8 }}>
            <Text style={caps}>BUDGET IN {home.code} · OPTIONAL</Text>
            <TextInput
              value={budget}
              onChangeText={(t) => setBudget(t.replace(/[^0-9]/g, '').slice(0, 9))}
              keyboardType="number-pad"
              placeholder={`e.g. ${home.symbol}1,500`}
              placeholderTextColor={colors.textFaint}
              accessibilityLabel={`Budget in ${home.name}, optional`}
              style={[input, { fontFamily: fonts.mono }]}
            />
          </View>

          <Text style={caps}>LOCAL CURRENCY</Text>
          <FlatList
            style={{ flex: 1 }}
            data={CURRENCIES.filter((c) => c.code !== homeCurrency)}
            keyExtractor={(c) => c.code}
            contentContainerStyle={{ gap: 6, paddingBottom: 8 }}
            keyboardShouldPersistTaps="handled"
            renderItem={({ item }) => {
              const on = item.code === currency;
              return (
                <Pressable
                  onPress={() => setCurrency(item.code)}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: on }}
                  accessibilityLabel={item.name}
                  style={[styles.row, { borderRadius: radius.pill, borderColor: on ? colors.navActiveBorder : colors.borderPanel, backgroundColor: on ? colors.selectedFill : colors.surfaceSoft }]}
                >
                  <Text style={{ width: 48, fontFamily: fonts.monoMedium, fontSize: 13, color: colors.textHeading }}>{item.code}</Text>
                  <Text style={{ flex: 1, fontFamily: fonts.body, fontSize: 14, color: colors.textPrimary }}>{item.name}</Text>
                </Pressable>
              );
            }}
          />

          {error ? <Text accessibilityRole="alert" style={{ color: colors.sysYellow }}>{error}</Text> : null}
          <Button label={name.trim() ? `start ${name.trim()}` : 'name your trip'} onPress={save} busy={saving} disabled={!name.trim()} />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  column: { flex: 1, width: '100%', maxWidth: 560, alignSelf: 'center', paddingHorizontal: 16, paddingBottom: 10, gap: 14 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: 8 },
  close: { width: 44, height: 44, borderRadius: 22, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  input: { height: 52, paddingHorizontal: 20, borderWidth: 1, fontSize: 14 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 52, paddingHorizontal: 18, borderWidth: 1 },
});
