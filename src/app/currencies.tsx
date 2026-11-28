import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Icon } from '../components/Icon';
import { searchCurrencies } from '../lib/currencies';
import { useSettings } from '../state/settings';
import { useTheme } from '../theme/useTheme';

export default function CurrencyPicker() {
  const { colors, fonts, radius } = useTheme();
  const { side } = useLocalSearchParams<{ side?: 'local' | 'home' }>();
  const { localCurrency, homeCurrency, setLocalCurrency, setHomeCurrency } = useSettings();
  const [query, setQuery] = useState('');

  const isHome = side === 'home';
  const selected = isHome ? homeCurrency : localCurrency;
  const choose = (code: string) => {
    (isHome ? setHomeCurrency : setLocalCurrency)(code);
    router.back();
  };

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: colors.bgDeep }]} edges={['top', 'bottom']}>
      <View style={styles.column}>
        <Pressable onPress={() => router.back()} accessibilityRole="button" accessibilityLabel="Back" style={styles.back} hitSlop={8}>
          <Icon name="back" size={16} color={colors.accentBlue} />
          <Text style={{ fontFamily: fonts.mono, fontSize: 12, color: colors.accentBlue }}>back</Text>
        </Pressable>

        <Text style={{ fontFamily: fonts.display, fontSize: 28, color: colors.textHeading }} accessibilityRole="header">
          {isHome ? 'Home currency' : 'Local currency'}
        </Text>
        <Text style={{ fontFamily: fonts.body, fontSize: 14, color: colors.textMuted }}>
          {isHome ? 'Every price is converted into this.' : 'The currency prices are in where you are.'}
        </Text>

        <View style={[styles.search, { borderColor: colors.borderStrong, backgroundColor: colors.surfacePanel, borderRadius: radius.pill }]}>
          <Icon name="search" size={16} color={colors.textMuted} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Code, name or country"
            placeholderTextColor={colors.textFaint}
            accessibilityLabel="Search currencies"
            autoCorrect={false}
            style={{ flex: 1, height: 44, fontFamily: fonts.mono, fontSize: 13, color: colors.textHeading }}
          />
        </View>

        <FlatList
          data={searchCurrencies(query)}
          keyExtractor={(c) => c.code}
          contentContainerStyle={{ gap: 6, paddingBottom: 24 }}
          keyboardShouldPersistTaps="handled"
          ListEmptyComponent={<Text style={{ fontFamily: fonts.mono, fontSize: 12, color: colors.textMuted, padding: 16 }}>no match — try a country name</Text>}
          renderItem={({ item }) => {
            const on = item.code === selected;
            return (
              <Pressable
                onPress={() => choose(item.code)}
                accessibilityRole="button"
                accessibilityState={{ selected: on }}
                accessibilityLabel={`${item.name}, ${item.code}`}
                style={[
                  styles.row,
                  {
                    borderRadius: 14,
                    borderColor: on ? colors.navActiveBorder : colors.borderPanel,
                    backgroundColor: on ? colors.selectedFill : colors.surfaceSoft,
                  },
                ]}
              >
                <Text style={{ width: 48, fontFamily: fonts.monoMedium, fontSize: 13, color: colors.textHeading }}>{item.code}</Text>
                <Text style={{ flex: 1, fontFamily: fonts.body, fontSize: 14, color: colors.textPrimary }}>{item.name}</Text>
                <Text style={{ fontFamily: fonts.mono, fontSize: 12, color: colors.textMuted }}>{item.symbol.trim()}</Text>
              </Pressable>
            );
          }}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  column: { flex: 1, width: '100%', maxWidth: 560, alignSelf: 'center', paddingHorizontal: 16, gap: 12 },
  back: { flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 44, alignSelf: 'flex-start' },
  search: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 16, borderWidth: 1 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 52, paddingHorizontal: 16, borderWidth: 1 },
});
