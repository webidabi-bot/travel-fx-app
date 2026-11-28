import { Tabs } from 'expo-router';
import type { ComponentProps } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '../../components/Icon';
import { useTheme } from '../../theme/useTheme';

type TabBarProps = Parameters<NonNullable<ComponentProps<typeof Tabs>['tabBar']>>[0];

const TABS: Record<string, { label: string; icon: 'swapVertical' | 'trip' }> = {
  index: { label: 'Convert', icon: 'swapVertical' },
  trip: { label: 'Trip', icon: 'trip' },
};

/** Pill tab bar for converter and trip views. */
function TabBar({ state, emitter, navigateToTab }: TabBarProps) {
  const { colors, fonts, radius } = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.bar, { borderTopColor: colors.borderPanel, backgroundColor: colors.surfacePanel, paddingBottom: Math.max(insets.bottom, 12) }]}>
      <View style={styles.row}>
        {state.routes.map((route, index) => {
          const tab = TABS[route.name];
          if (!tab) return null;
          const focused = state.index === index;
          return (
            <Pressable
              key={route.key}
              onPress={() => {
                const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
                if (!focused && !event.defaultPrevented) navigateToTab(route.key);
              }}
              accessibilityRole="tab"
              accessibilityState={{ selected: focused }}
              accessibilityLabel={tab.label}
              style={[
                styles.tab,
                { borderRadius: radius.pill, borderColor: focused ? colors.navActiveBorder : 'transparent', backgroundColor: focused ? colors.navActiveFill : 'transparent' },
              ]}
            >
              <Icon name={tab.icon} size={18} strokeWidth={1.8} color={focused ? colors.textHeading : colors.textMuted} />
              <Text style={{ fontFamily: fonts.body, fontSize: 11, color: focused ? colors.textHeading : colors.textMuted }}>{tab.label}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

export default function TabsLayout() {
  return (
    <Tabs tabBar={(props) => <TabBar {...props} />} screenOptions={{ headerShown: false }}>
      <Tabs.Screen name="index" />
      <Tabs.Screen name="trip" />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  bar: { borderTopWidth: 1, paddingTop: 8, paddingHorizontal: 16 },
  row: { flexDirection: 'row', gap: 6, width: '100%', maxWidth: 560, alignSelf: 'center' },
  tab: { flex: 1, minHeight: 50, borderWidth: 1, alignItems: 'center', justifyContent: 'center', gap: 3 },
});
