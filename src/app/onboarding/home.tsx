import { router } from 'expo-router';
import { useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '../../components/Button';
import { Icon } from '../../components/Icon';
import { StepHeader } from '../../components/StepHeader';
import { searchCurrencies } from '../../lib/currencies';
import { suggestHomeCurrency } from '../../lib/region';
import { useSettings } from '../../state/settings';
import { useTheme } from '../../theme/useTheme';

export default function ChooseHomeCurrency() {
  const { colors, fonts, radius } = useTheme();
  const { homeCurrency, setHomeCurrency } = useSettings();
  const [suggested] = useState(suggestHomeCurrency);
  const [selected, setSelected] = useState(suggested ?? homeCurrency);
  const [query, setQuery] = useState('');

  const next = () => {
    setHomeCurrency(selected);
    router.push('/onboarding/location');
  };

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: colors.bgDeep }]} edges={['top', 'bottom']}>
      <View style={styles.column}>
        <StepHeader step={1} total={3} />

        <View style={{ gap: 8 }}>
          <Text style={{ fontFamily: fonts.display, fontSize: 30, lineHeight: 34, color: colors.textHeading }} accessibilityRole="header">
            What’s your home currency?
          </Text>
          <Text style={{ fontFamily: fonts.body, fontSize: 14, color: colors.textMuted }}>Every price you see abroad will be shown in this.</Text>
        </View>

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
          style={{ flex: 1 }}
          data={searchCurrencies(query)}
          keyExtractor={(c) => c.code}
          contentContainerStyle={{ gap: 6, paddingBottom: 8 }}
          keyboardShouldPersistTaps="handled"
          renderItem={({ item }) => {
            const on = item.code === selected;
            return (
              <Pressable
                onPress={() => setSelected(item.code)}
                accessibilityRole="radio"
                accessibilityState={{ checked: on }}
                accessibilityLabel={`${item.name}, ${item.code}${item.code === suggested ? ', from your phone’s region' : ''}`}
                style={[styles.row, { borderRadius: radius.pill, borderColor: on ? colors.navActiveBorder : colors.borderPanel, backgroundColor: on ? colors.selectedFill : colors.surfaceSoft }]}
              >
                <Text style={{ width: 48, fontFamily: fonts.monoMedium, fontSize: 13, color: colors.textHeading }}>{item.code}</Text>
                <View style={{ flex: 1, gap: 2 }}>
                  <Text style={{ fontFamily: fonts.body, fontSize: 14, color: colors.textPrimary }}>{item.name}</Text>
                  {item.code === suggested ? <Text style={{ fontFamily: fonts.mono, fontSize: 11, color: colors.accentCyan }}>from your phone’s region</Text> : null}
                </View>
                <View style={[styles.radio, { borderColor: on ? colors.accentBlue : colors.borderStrong, borderWidth: on ? 2 : 1 }]}>
                  {on ? <View style={[styles.dot, { backgroundColor: colors.accentBlue }]} /> : null}
                </View>
              </Pressable>
            );
          }}
        />

        <Button label={`continue with ${selected}`} onPress={next} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  column: { flex: 1, width: '100%', maxWidth: 560, alignSelf: 'center', paddingHorizontal: 16, paddingBottom: 12, gap: 14 },
  search: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 16, borderWidth: 1 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 56, paddingHorizontal: 18, borderWidth: 1 },
  radio: { width: 18, height: 18, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  dot: { width: 8, height: 8, borderRadius: 4 },
});
