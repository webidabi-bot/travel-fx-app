import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '../components/Button';
import { Icon } from '../components/Icon';
import { formatMoney } from '../lib/amount';
import { findCurrency } from '../lib/currencies';
import { convert, formatShortDate, hasRate } from '../lib/rates';
import { CATEGORIES, CATEGORY_LABELS, type Category, type Expense, type PaidWith } from '../lib/trip';
import { useRates } from '../state/rates';
import { useTrip } from '../state/trip';
import { useTheme } from '../theme/useTheme';

/** Keeps typed text to a valid amount: digits, one decimal point, limited decimals. */
function cleanAmount(text: string, decimals: number): string {
  let out = text.replace(',', '.').replace(/[^0-9.]/g, '');
  const dot = out.indexOf('.');
  if (dot >= 0) out = decimals === 0 ? out.slice(0, dot) : out.slice(0, dot + 1) + out.slice(dot + 1).replace(/\./g, '').slice(0, decimals);
  return out.slice(0, 12);
}

export default function ExpenseScreen() {
  const { colors, fonts, radius } = useTheme();
  const close = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/trip');
  };
  const params = useLocalSearchParams<{ id?: string; amount?: string; currency?: string }>();
  const { trip, loading: tripLoading, saveExpense, deleteExpense, getExpense } = useTrip();
  const { file } = useRates();

  const editing = typeof params.id === 'string' && params.id.length > 0;
  const choices = trip ? [...new Set([trip.localCurrency, trip.homeCurrency])] : [];
  const [original, setOriginal] = useState<Expense | null>(null);
  // A prefilled amount only counts in one of the trip's currencies; otherwise start empty.
  const prefilled = params.currency !== undefined && choices.includes(params.currency);
  const [currency, setCurrency] = useState(prefilled && params.currency ? params.currency : (trip?.localCurrency ?? 'USD'));
  const [amount, setAmount] = useState(prefilled ? (params.amount ?? '') : '');
  const [category, setCategory] = useState<Category>('food');
  const [paidWith, setPaidWith] = useState<PaidWith>('card');
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!editing || !params.id || tripLoading || !trip) return;
    let cancelled = false;
    getExpense(params.id).then((e) => {
      if (cancelled) return;
      if (!e || e.tripId !== trip.id) {
        setError('This expense is not part of the active trip. Open completed trips from the Trip tab.');
        return;
      }
      setError(null);
      setOriginal(e);
      setCurrency(e.currency);
      setAmount(String(e.amount));
      setCategory(e.category);
      setPaidWith(e.paidWith);
      setNote(e.note);
    }).catch(() => {
      if (!cancelled) setError('Could not load the expense. Close this screen and try again.');
    });
    return () => { cancelled = true; };
  }, [editing, params.id, getExpense, trip, tripLoading]);

  if (tripLoading || (trip && editing && original?.id !== params.id && !error)) {
    return (
      <SafeAreaView style={[styles.screen, { backgroundColor: colors.bgDeep }]}>
        <Text style={{ color: colors.textPrimary, padding: 24 }}>Loading expense…</Text>
      </SafeAreaView>
    );
  }

  if (!trip) {
    return (
      <SafeAreaView style={[styles.screen, { backgroundColor: colors.bgDeep }]}>
        <View style={[styles.column, { justifyContent: 'center', gap: 16 }]}>
          <Text style={{ fontFamily: fonts.display, fontSize: 24, color: colors.textHeading, textAlign: 'center' }}>Start a trip first</Text>
          <Text style={{ fontFamily: fonts.body, fontSize: 14, color: colors.textMuted, textAlign: 'center' }}>Expenses are kept per trip.</Text>
          <Button label="start a trip" onPress={() => router.replace('/new-trip')} />
          <Button label="not now" variant="secondary" onPress={close} />
        </View>
      </SafeAreaView>
    );
  }

  const cur = findCurrency(currency);
  const home = findCurrency(trip.homeCurrency);
  const value = Number.parseFloat(amount) || 0;
  const unchanged = original !== null && original.amount === value && original.currency === currency;
  const canConvert = hasRate(currency, file.rates) && hasRate(home.code, file.rates);
  const homeAmount = unchanged ? original.homeAmount : canConvert ? Number(convert(value, currency, home.code, file.rates).toFixed(home.decimals)) : 0;
  const rateDate = unchanged ? original.rateDate : file.date;

  const save = async () => {
    if (value <= 0 || !canConvert || (editing && original?.id !== params.id)) return;
    setError(null);
    setSaving(true);
    try {
      await saveExpense(
        { amount: value, currency, homeAmount, homeCurrency: home.code, rateDate, category, paidWith, note: note.trim(), spentAt: original?.spentAt ?? new Date().toISOString() },
        editing ? params.id : undefined,
      );
      close();
    } catch {
      setError('Could not save the expense. Your changes are still here; please try again.');
    } finally {
      setSaving(false);
    }
  };

  const deleteCurrent = async () => {
    setError(null);
    try {
      if (params.id) await deleteExpense(params.id);
      close();
    } catch {
      setError('Could not delete the expense. Please try again.');
    }
  };
  const remove = () => {
    if (Platform.OS === 'web') {
      if (window.confirm('Delete this expense?')) void deleteCurrent();
      return;
    }
    Alert.alert('Delete this expense?', undefined, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: deleteCurrent },
    ]);
  };

  const pill = (on: boolean) => ({ borderRadius: radius.pill, borderColor: on ? colors.navActiveBorder : colors.borderStrong, backgroundColor: on ? colors.navActiveFill : 'transparent' });
  const caps = { fontFamily: fonts.bodyStrong, fontSize: 10, letterSpacing: 1, color: colors.textMuted } as const;
  const spentAt = original ? new Date(original.spentAt) : new Date();

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: colors.bgDeep }]} edges={['top', 'bottom']}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={styles.column}>
          <View style={styles.header}>
            <Pressable onPress={close} accessibilityRole="button" accessibilityLabel="Close without saving" style={[styles.close, { borderColor: colors.borderStrong }]}>
              <Icon name="close" color={colors.textPrimary} />
            </Pressable>
            <View style={{ alignItems: 'center', gap: 4 }}>
              <Text style={{ fontFamily: fonts.display, fontSize: 20, color: colors.textHeading }} accessibilityRole="header">
                {editing ? 'Edit expense' : 'Add expense'}
              </Text>
              <Text style={caps}>{trip.name.toUpperCase()}</Text>
            </View>
            <View style={{ width: 44 }} />
          </View>

          <ScrollView contentContainerStyle={{ gap: 18, paddingBottom: 12 }} keyboardShouldPersistTaps="handled">
            <View style={[styles.card, { backgroundColor: colors.surfacePanel, borderColor: colors.borderPanel, borderRadius: radius.lg }]}>
              <View style={styles.spread}>
                <Text style={caps}>AMOUNT</Text>
                <View style={{ flexDirection: 'row', gap: 4 }} accessibilityRole="radiogroup">
                  {choices.map((c) => (
                    <Pressable
                      key={c}
                      onPress={() => {
                        setCurrency(c);
                        setAmount((a) => cleanAmount(a, findCurrency(c).decimals));
                      }}
                      accessibilityRole="radio"
                      accessibilityState={{ checked: c === currency }}
                      style={[styles.smallPill, pill(c === currency)]}
                    >
                      <Text style={{ fontFamily: fonts.mono, fontSize: 12, color: c === currency ? colors.textHeading : colors.textMuted }}>{c}</Text>
                    </Pressable>
                  ))}
                </View>
              </View>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <Text style={{ fontFamily: fonts.mono, fontSize: 34, color: colors.textMuted }}>{cur.symbol.trim()}</Text>
                <TextInput
                  value={amount}
                  onChangeText={(t) => setAmount(cleanAmount(t, cur.decimals))}
                  keyboardType="decimal-pad"
                  placeholder="0"
                  placeholderTextColor={colors.textFaint}
                  accessibilityLabel={`Amount in ${cur.name}`}
                  autoFocus={!editing && !prefilled}
                  style={{ flex: 1, minWidth: 0, fontFamily: fonts.monoMedium, fontSize: 40, color: colors.textHeading, paddingVertical: 4 }}
                />
              </View>
              {currency !== home.code ? (
                <View style={[styles.converted, { backgroundColor: colors.selectedFill, borderLeftColor: colors.accentBlue }]}>
                  <Text style={{ fontFamily: fonts.mono, fontSize: 16, color: colors.textHeading }}>
                    ≈ {home.symbol}
                    {formatMoney(homeAmount, home.decimals)}
                  </Text>
                  <Text style={{ fontFamily: fonts.mono, fontSize: 11, color: colors.textMuted }}>ECB rate · {formatShortDate(rateDate)}</Text>
                </View>
              ) : null}
            </View>

            <View style={{ gap: 8 }}>
              <Text style={caps}>CATEGORY</Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }} accessibilityRole="radiogroup">
                {CATEGORIES.map((c) => (
                  <Pressable key={c} onPress={() => setCategory(c)} accessibilityRole="radio" accessibilityState={{ checked: c === category }} style={[styles.pill, pill(c === category)]}>
                    <Text style={{ fontFamily: fonts.body, fontSize: 13, color: c === category ? colors.textHeading : colors.textPrimary }}>{CATEGORY_LABELS[c]}</Text>
                  </Pressable>
                ))}
              </View>
            </View>

            <View style={{ gap: 8 }}>
              <Text style={caps}>PAID WITH</Text>
              <View style={{ flexDirection: 'row', gap: 6 }} accessibilityRole="radiogroup">
                {(['cash', 'card'] as const).map((p) => (
                  <Pressable key={p} onPress={() => setPaidWith(p)} accessibilityRole="radio" accessibilityState={{ checked: p === paidWith }} style={[styles.pill, { flex: 1 }, pill(p === paidWith)]}>
                    <Text style={{ fontFamily: fonts.mono, fontSize: 13, color: p === paidWith ? colors.textHeading : colors.textPrimary }}>{p}</Text>
                  </Pressable>
                ))}
              </View>
            </View>

            <View style={{ gap: 8 }}>
              <Text style={caps}>WHAT WAS IT?</Text>
              <TextInput
                value={note}
                onChangeText={setNote}
                placeholder="e.g. Ramen, Shinjuku"
                placeholderTextColor={colors.textFaint}
                accessibilityLabel="What was it?"
                maxLength={80}
                style={[styles.input, { borderColor: colors.borderStrong, backgroundColor: colors.surfacePanel, borderRadius: radius.pill, color: colors.textHeading, fontFamily: fonts.body }]}
              />
            </View>

            <Text style={{ fontFamily: fonts.mono, fontSize: 11, color: colors.textMuted }}>
              {editing ? 'spent' : 'today'} · {spentAt.toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
            </Text>
          </ScrollView>

          <View style={{ gap: 8 }}>
            {error ? <Text accessibilityRole="alert" style={{ color: colors.sysYellow }}>{error}</Text> : null}
            <Button
              label={value > 0 ? `save ${home.symbol}${formatMoney(homeAmount, home.decimals)}` : 'enter an amount'}
              onPress={save}
              busy={saving}
              disabled={value <= 0 || !canConvert || (editing && original?.id !== params.id)}
            />
            {editing && original?.id === params.id ? <Button label="delete expense" variant="secondary" onPress={remove} /> : null}
          </View>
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
  card: { borderWidth: 1, paddingHorizontal: 20, paddingVertical: 16, gap: 10 },
  spread: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  smallPill: { minHeight: 32, minWidth: 52, paddingHorizontal: 10, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  pill: { minHeight: 44, paddingHorizontal: 16, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  converted: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 14, paddingVertical: 10, borderRadius: 14, borderLeftWidth: 2 },
  input: { height: 52, paddingHorizontal: 20, borderWidth: 1, fontSize: 14 },
});
