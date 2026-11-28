import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '../../components/Button';
import { formatMoney } from '../../lib/amount';
import { findCurrency } from '../../lib/currencies';
import { CATEGORIES, CATEGORY_LABELS, dayLabel, groupByDay, totals, tripDay, type Category, type Trip, type Expense } from '../../lib/trip';
import { useTrip } from '../../state/trip';
import { useTheme } from '../../theme/useTheme';

export default function TripScreen() {
  const { colors, fonts, radius } = useTheme();
  const { trip: activeTrip, expenses: activeExpenses, loading, endTrip, completedTrips, getTripExpenses } = useTrip();
  const [historyTrip, setHistoryTrip] = useState<Trip | null>(null);
  const [historyExpenses, setHistoryExpenses] = useState<Expense[]>([]);
  const [opening, setOpening] = useState(false);
  const [historyError, setHistoryError] = useState<string | null>(null);
  const trip = historyTrip ?? activeTrip;
  const expenses = historyTrip ? historyExpenses : activeExpenses;
  const [filter, setFilter] = useState<Category | 'all'>('all');

  const openCompleted = async (item: Trip) => {
    setOpening(true);
    setHistoryError(null);
    try {
      setHistoryExpenses(await getTripExpenses(item.id));
      setHistoryTrip(item);
      setFilter('all');
    } catch {
      setHistoryError('Could not open this trip. Please try again.');
    } finally {
      setOpening(false);
    }
  };

  const history = completedTrips.length > 0 && !historyTrip ? (
    <View style={{ gap: 8 }}>
      <Text style={{ fontFamily: fonts.bodyStrong, color: colors.textMuted }}>Completed trips</Text>
      <ScrollView style={{ maxHeight: 160 }}>
        {completedTrips.map((item) => (
          <Pressable key={item.id} disabled={opening} onPress={() => openCompleted(item)} accessibilityRole="button"
            accessibilityLabel={`View completed trip ${item.name}`}
            style={[styles.row, { backgroundColor: colors.surfaceSoft, borderColor: colors.borderPanel }]}>
            <View style={{ gap: 4, flex: 1 }}>
              <Text style={{ fontFamily: fonts.bodyStrong, color: colors.textHeading }}>{item.name}</Text>
              <Text style={{ fontFamily: fonts.mono, fontSize: 11, color: colors.textMuted }}>{item.startedOn} – {item.endedOn}</Text>
            </View>
            <Text style={{ color: colors.textPrimary }}>View</Text>
          </Pressable>
        ))}
      </ScrollView>
      {historyError ? <Text accessibilityRole="alert" style={{ color: colors.sysYellow }}>{historyError}</Text> : null}
    </View>
  ) : null;

  if (loading) return <View style={{ flex: 1, backgroundColor: colors.bgDeep }} />;

  if (!trip) {
    return (
      <SafeAreaView style={[styles.screen, { backgroundColor: colors.bgDeep }]} edges={['top']}>
        <View style={[styles.column, styles.empty]}>
          <Text style={{ fontFamily: fonts.display, fontSize: 28, color: colors.textHeading, textAlign: 'center' }} accessibilityRole="header">
            No trip yet
          </Text>
          <Text style={{ fontFamily: fonts.body, fontSize: 15, lineHeight: 23, color: colors.textMuted, textAlign: 'center' }}>
            Start a trip to keep track of what you spend, converted to your home currency as you go.
          </Text>
          <View style={{ alignSelf: 'stretch' }}>
            <Button label="start a trip" onPress={() => router.push('/new-trip')} />
            {history}
          </View>
        </View>
      </SafeAreaView>
    );
  }

  const home = findCurrency(trip.homeCurrency);
  const local = findCurrency(trip.localCurrency);
  const sum = totals(trip, expenses);
  const shown = filter === 'all' ? expenses : expenses.filter((e) => e.category === filter);
  const groups = groupByDay(shown);
  const money = (value: number) => home.symbol + formatMoney(value, home.decimals);
  const over = sum.budgetUsed !== null && sum.budgetUsed > 1;
  const caps = { fontFamily: fonts.bodyStrong, fontSize: 10, letterSpacing: 1, color: colors.textMuted } as const;

  const finish = async () => {
    try {
      await endTrip();
    } catch {
      setHistoryError('Could not end the trip. Please try again.');
    }
  };
  const confirmEnd = () => {
    if (Platform.OS === 'web') {
      if (window.confirm('End this trip? Its expenses will remain in Completed trips.')) void finish();
      return;
    }
    Alert.alert('End this trip?', 'Its expenses are kept in Completed trips.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'End trip', style: 'destructive', onPress: finish },
    ]);
  };

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: colors.bgDeep }]} edges={['top']}>
      <View style={styles.column}>
        <View style={styles.header}>
          <View style={{ gap: 6, flex: 1 }}>
            <Text style={caps}>{historyTrip ? `COMPLETED · ${trip.endedOn}` : `ACTIVE TRIP · DAY ${tripDay(trip)}`}</Text>
            <Text style={{ fontFamily: fonts.display, fontSize: 26, color: colors.textHeading }} accessibilityRole="header" numberOfLines={1}>
              {trip.name}
            </Text>
          </View>
          <Pressable onPress={historyTrip ? () => { setHistoryTrip(null); setFilter('all'); } : confirmEnd} accessibilityRole="button" hitSlop={8} style={[styles.small, { borderColor: colors.borderPanel, borderRadius: radius.pill }]}>
            <Text style={{ fontFamily: fonts.mono, fontSize: 12, color: colors.textPrimary }}>{historyTrip ? 'back to trips' : 'end trip'}</Text>
          </Pressable>
        </View>

        <ScrollView contentContainerStyle={{ gap: 12, paddingBottom: 12 }}>
          <View style={[styles.card, { backgroundColor: colors.surfacePanel, borderColor: colors.borderPanel, borderRadius: radius.lg }]}>
            <View style={styles.spread}>
              <Text style={caps}>{historyTrip ? 'TOTAL SPENT' : 'SPENT SO FAR'}</Text>
              {sum.budgetUsed !== null ? (
                <Text style={{ fontFamily: fonts.mono, fontSize: 11, color: over ? colors.sysYellow : colors.sysGreen }}>{over ? '[ OVER BUDGET ]' : '[ ON BUDGET ]'}</Text>
              ) : null}
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 10, flexWrap: 'wrap' }}>
              <Text style={{ fontFamily: fonts.monoMedium, fontSize: 40, color: colors.textHeading }}>{money(sum.home)}</Text>
              {local.code !== home.code ? (
                <Text style={{ fontFamily: fonts.mono, fontSize: 12, color: colors.textMuted }}>
                  {local.symbol}
                  {formatMoney(sum.local, local.decimals)} in {local.code}
                </Text>
              ) : null}
            </View>
            {sum.budgetUsed !== null && trip.budget !== null ? (
              <View style={{ gap: 6 }} accessible accessibilityLabel={`${Math.round(sum.budgetUsed * 100)}% of the ${money(trip.budget)} budget used`}>
                <View style={[styles.track, { backgroundColor: colors.borderPanel, borderRadius: radius.pill }]}>
                  <View
                    style={{ width: `${Math.min(100, sum.budgetUsed * 100)}%`, height: 6, borderRadius: radius.pill, backgroundColor: over ? colors.sysYellow : colors.accentBlue }}
                  />
                </View>
                <Text style={{ fontFamily: fonts.mono, fontSize: 11, color: colors.textMuted }}>
                  {Math.round(sum.budgetUsed * 100)}% of {money(trip.budget)}
                </Text>
              </View>
            ) : null}
          </View>

          <View style={styles.grid}>
            {CATEGORIES.filter((c) => c !== 'other' || sum.byCategory.other > 0).map((c) => (
              <View key={c} style={[styles.cell, { backgroundColor: colors.surfaceSoft, borderColor: colors.borderPanel }]}>
                <Text style={caps}>{CATEGORY_LABELS[c].toUpperCase()}</Text>
                <Text style={{ fontFamily: fonts.mono, fontSize: 18, color: colors.textHeading }}>{money(sum.byCategory[c])}</Text>
              </View>
            ))}
          </View>

          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }} accessibilityRole="tablist">
            {(['all', ...CATEGORIES] as const).map((c) => {
              const on = filter === c;
              return (
                <Pressable
                  key={c}
                  onPress={() => setFilter(c)}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: on }}
                  style={[styles.chip, { borderRadius: radius.pill, borderColor: on ? colors.navActiveBorder : colors.borderStrong, backgroundColor: on ? colors.navActiveFill : 'transparent' }]}
                >
                  <Text style={{ fontFamily: fonts.body, fontSize: 12, color: on ? colors.textHeading : colors.textPrimary }}>{c === 'all' ? 'All' : CATEGORY_LABELS[c]}</Text>
                </Pressable>
              );
            })}
          </View>

          {groups.length === 0 ? (
            <Text style={{ fontFamily: fonts.mono, fontSize: 12, color: colors.textMuted, padding: 16, textAlign: 'center' }}>
              {expenses.length === 0 ? 'no expenses yet' : 'nothing in this category'}
            </Text>
          ) : (
            groups.map((g) => (
              <View key={g.date} style={{ gap: 6 }}>
                <View style={[styles.spread, { paddingTop: 4 }]}>
                  <Text style={{ fontFamily: fonts.display, fontSize: 12, letterSpacing: 1, color: colors.textMuted }}>{dayLabel(g.date).toUpperCase()}</Text>
                  <Text style={{ fontFamily: fonts.mono, fontSize: 11, color: colors.textMuted }}>{money(g.home)}</Text>
                </View>
                {g.expenses.map((e) => {
                  const cur = findCurrency(e.currency);
                  return (
                    <Pressable
                      key={e.id}
                      disabled={historyTrip !== null}
                      onPress={() => router.push({ pathname: '/expense', params: { id: e.id } })}
                      accessibilityRole="button"
                      accessibilityLabel={`${e.note || CATEGORY_LABELS[e.category]}, ${money(e.homeAmount)}.${historyTrip ? ' Completed trip, read only' : ' Edit'}`}
                      style={[styles.row, { backgroundColor: colors.surfaceSoft, borderColor: colors.borderPanel }]}
                    >
                      <View style={{ flex: 1, gap: 2 }}>
                        <Text style={{ fontFamily: fonts.bodyStrong, fontSize: 13, color: colors.textHeading }} numberOfLines={1}>
                          {e.note || CATEGORY_LABELS[e.category]}
                        </Text>
                        <Text style={{ fontFamily: fonts.mono, fontSize: 11, color: colors.textMuted }}>
                          {CATEGORY_LABELS[e.category].toLowerCase()} · {e.paidWith}
                        </Text>
                      </View>
                      <View style={{ alignItems: 'flex-end', gap: 2 }}>
                        <Text style={{ fontFamily: fonts.mono, fontSize: 13, color: colors.textHeading }}>{money(e.homeAmount)}</Text>
                        {e.currency !== home.code ? (
                          <Text style={{ fontFamily: fonts.mono, fontSize: 11, color: colors.textMuted }}>
                            {cur.symbol}
                            {formatMoney(e.amount, cur.decimals)}
                          </Text>
                        ) : null}
                      </View>
                    </Pressable>
                  );
                })}
              </View>
            ))
          )}
        </ScrollView>

        {historyTrip ? null : <Button label="+ add expense" onPress={() => router.push('/expense')} />}
        {history}
        {historyError && !completedTrips.length ? <Text accessibilityRole="alert" style={{ color: colors.sysYellow }}>{historyError}</Text> : null}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  column: { flex: 1, width: '100%', maxWidth: 560, alignSelf: 'center', paddingHorizontal: 16, paddingBottom: 10, gap: 12 },
  empty: { justifyContent: 'center', alignItems: 'center', gap: 16, paddingHorizontal: 28 },
  header: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', gap: 12, paddingTop: 12 },
  small: { minHeight: 44, paddingHorizontal: 16, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  card: { borderWidth: 1, paddingHorizontal: 20, paddingVertical: 16, gap: 12 },
  spread: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  track: { height: 6, overflow: 'hidden' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  cell: { flexBasis: '47%', flexGrow: 1, borderWidth: 1, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 12, gap: 6 },
  chip: { minHeight: 36, paddingHorizontal: 14, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 56, paddingHorizontal: 14, borderWidth: 1, borderRadius: 14 },
});
