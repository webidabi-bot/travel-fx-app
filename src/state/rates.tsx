import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { AppState } from 'react-native';

import { BUNDLED_RATES, parseRatesFile, RATES_URL, type RatesFile } from '../lib/rates';

const STORAGE_KEY = 'travelfx.rates.v1';
/** How often to look for new rates when the app comes back to the front. */
const CHECK_EVERY_MS = 6 * 60 * 60 * 1000;

type RatesContextValue = {
  file: RatesFile;
  /** Where the rates in use came from. */
  origin: 'downloaded' | 'saved' | 'bundled';
  refreshing: boolean;
  /** The last download failed (offline, or a bad file); the rates in use are still valid. */
  lastError: string | null;
  refresh: () => Promise<void>;
};

const RatesContext = createContext<RatesContextValue | null>(null);

/** Newer publication wins; on the same date, keep what we have. */
function isNewer(candidate: RatesFile, current: RatesFile): boolean {
  return candidate.date > current.date || (candidate.date === current.date && candidate.fetchedAt > current.fetchedAt);
}

export function RatesProvider({ children }: { children: ReactNode }) {
  const [file, setFile] = useState<RatesFile>(BUNDLED_RATES);
  const [origin, setOrigin] = useState<RatesContextValue['origin']>('bundled');
  const [refreshing, setRefreshing] = useState(false);
  const [lastError, setLastError] = useState<string | null>(null);
  // The rates in use, readable from the async loaders without re-creating them.
  const current = useRef(file);
  useEffect(() => {
    current.current = file;
  }, [file]);

  const lastCheck = useRef(0);

  const refresh = useCallback(async () => {
    lastCheck.current = Date.now();
    setRefreshing(true);
    try {
      const response = await fetch(RATES_URL, { headers: { accept: 'application/json' } });
      if (!response.ok) throw new Error(`Rates server answered ${response.status}`);
      const downloaded = parseRatesFile(await response.json());
      if (isNewer(downloaded, current.current) || downloaded.date === current.current.date) {
        current.current = downloaded;
        setFile(downloaded);
        setOrigin('downloaded');
        await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(downloaded));
      }
      setLastError(null);
    } catch (error) {
      setLastError(error instanceof Error ? error.message : 'Could not update rates');
    } finally {
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw && !cancelled) {
          const saved = parseRatesFile(JSON.parse(raw));
          if (isNewer(saved, current.current)) {
            current.current = saved;
            setFile(saved);
            setOrigin('saved');
          }
        }
      } catch {
        // A damaged saved copy is ignored; the bundled rates stay in use.
      }
      if (!cancelled) await refresh();
    })();
    return () => {
      cancelled = true;
    };
  }, [refresh]);

  // Look again when the app returns to the front, so rates stay current on long trips.
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active' && Date.now() - lastCheck.current > CHECK_EVERY_MS) refresh();
    });
    return () => subscription.remove();
  }, [refresh]);

  const value = useMemo(() => ({ file, origin, refreshing, lastError, refresh }), [file, origin, refreshing, lastError, refresh]);
  return <RatesContext.Provider value={value}>{children}</RatesContext.Provider>;
}

export function useRates(): RatesContextValue {
  const value = useContext(RatesContext);
  if (!value) throw new Error('useRates must be used inside RatesProvider');
  return value;
}
