import { IBMPlexMono_400Regular, IBMPlexMono_500Medium } from '@expo-google-fonts/ibm-plex-mono';
import { IBMPlexSans_400Regular, IBMPlexSans_600SemiBold } from '@expo-google-fonts/ibm-plex-sans';
import { SpaceGrotesk_500Medium, SpaceGrotesk_700Bold, useFonts } from '@expo-google-fonts/space-grotesk';
import { Stack } from 'expo-router';
import { SQLiteProvider } from 'expo-sqlite';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef } from 'react';
import { AppState } from 'react-native';

import { DATABASE_NAME, migrate } from '../db/schema';
import { detectLocalCurrency } from '../lib/region';
import { RatesProvider } from '../state/rates';
import { SettingsProvider, useSettings } from '../state/settings';
import { TripProvider } from '../state/trip';
import { useTheme } from '../theme/useTheme';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    SpaceGrotesk_500Medium,
    SpaceGrotesk_700Bold,
    IBMPlexSans_400Regular,
    IBMPlexSans_600SemiBold,
    IBMPlexMono_400Regular,
    IBMPlexMono_500Medium,
  });

  if (!fontsLoaded && !fontError) return null;

  return (
    <SettingsProvider>
      <RatesProvider>
        <SQLiteProvider databaseName={DATABASE_NAME} onInit={migrate}>
          <TripProvider>
            <AppStack />
          </TripProvider>
        </SQLiteProvider>
      </RatesProvider>
    </SettingsProvider>
  );
}

function AppStack() {
  const { name, colors } = useTheme();
  const { loaded, onboarded, autoDetect, lastDetected, arriveIn } = useSettings();

  useEffect(() => {
    if (loaded) SplashScreen.hideAsync();
  }, [loaded]);

  // "Switch currency when you land": when the phone's time zone moves to another currency's country,
  // make that the local currency. Checked at launch and on return to the app; a currency picked by
  // hand stays until the traveller actually arrives somewhere new.
  const latest = useRef({ lastDetected, arriveIn });
  useEffect(() => {
    latest.current = { lastDetected, arriveIn };
  }, [lastDetected, arriveIn]);

  useEffect(() => {
    if (!loaded || !onboarded || !autoDetect) return;
    const follow = () => {
      const here = detectLocalCurrency();
      if (here && here !== latest.current.lastDetected) latest.current.arriveIn(here);
    };
    follow();
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') follow();
    });
    return () => subscription.remove();
  }, [loaded, onboarded, autoDetect]);

  if (!loaded) return null;

  return (
    <>
      <StatusBar style={name === 'dark' ? 'light' : 'dark'} />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bgDeep } }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="currencies" options={{ presentation: 'modal' }} />
        <Stack.Screen name="expense" options={{ presentation: 'modal' }} />
        <Stack.Screen name="new-trip" options={{ presentation: 'modal' }} />
        <Stack.Screen name="onboarding" options={{ gestureEnabled: false }} />
      </Stack>
    </>
  );
}
