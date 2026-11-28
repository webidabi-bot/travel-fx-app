import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

const STORAGE_KEY = 'travelfx.settings.v1';

type Settings = {
  /** The currency prices are in where the traveller is. */
  localCurrency: string;
  /** The traveller's own currency, which every price is converted into. */
  homeCurrency: string;
  /** Switch the local currency automatically when the phone's time zone changes. */
  autoDetect: boolean;
  /** First-run setup is done. */
  onboarded: boolean;
  /** The currency last detected from the time zone; a change means the traveller has arrived somewhere new. */
  lastDetected: string | null;
};

const DEFAULTS: Settings = { localCurrency: 'JPY', homeCurrency: 'USD', autoDetect: false, onboarded: false, lastDetected: null };

type SettingsContextValue = Settings & {
  loaded: boolean;
  setLocalCurrency: (code: string) => void;
  setHomeCurrency: (code: string) => void;
  setAutoDetect: (on: boolean) => void;
  completeOnboarding: () => void;
  /** Records a newly detected currency and makes it the local currency. */
  arriveIn: (code: string) => void;
};

const SettingsContext = createContext<SettingsContextValue | null>(null);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<Settings>(DEFAULTS);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (raw) setSettings({ ...DEFAULTS, ...(JSON.parse(raw) as Partial<Settings>) });
      })
      .catch(() => {
        // Unreadable storage falls back to the defaults.
      })
      .finally(() => setLoaded(true));
  }, []);

  const update = useCallback((patch: Partial<Settings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next)).catch(() => {});
      return next;
    });
  }, []);

  const value = useMemo<SettingsContextValue>(
    () => ({
      ...settings,
      loaded,
      setLocalCurrency: (code) => update({ localCurrency: code }),
      setHomeCurrency: (code) => update({ homeCurrency: code }),
      setAutoDetect: (on) => update({ autoDetect: on }),
      completeOnboarding: () => update({ onboarded: true }),
      arriveIn: (code) => update({ localCurrency: code, lastDetected: code }),
    }),
    [settings, loaded, update],
  );

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings(): SettingsContextValue {
  const value = useContext(SettingsContext);
  if (!value) throw new Error('useSettings must be used inside SettingsProvider');
  return value;
}
