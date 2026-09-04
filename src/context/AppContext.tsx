import AsyncStorage from '@react-native-async-storage/async-storage';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

import { fetchLiveSnapshot } from '../api/live';
import { fetchMarket } from '../api/rates';
import { ensureAlarmPermission, notifyAlarmHit } from '../notifications/alarms';
import type { Instrument, MarketSnapshot, PortfolioItem, PriceAlarm } from '../types';

const FAVORITES_KEY = 'yunus.favorites';
const PORTFOLIO_KEY = 'yunus.portfolio';
const ALARMS_KEY = 'yunus.alarms';
const DEFAULT_FAVORITES = ['USDTRY', 'EURTRY', 'JPYTRY', 'GBPTRY'];

type AppContextValue = {
  snapshot: MarketSnapshot | null;
  instruments: Instrument[];
  loading: boolean;
  error: string | null;
  lastUpdated: string | null;
  favorites: string[];
  portfolio: PortfolioItem[];
  alarms: PriceAlarm[];
  triggeredAlarms: PriceAlarm[];
  refresh: () => Promise<void>;
  toggleFavorite: (id: string) => void;
  addHolding: (item: Omit<PortfolioItem, 'id' | 'createdAt'>) => void;
  removeHolding: (id: string) => void;
  addAlarm: (item: Omit<PriceAlarm, 'id' | 'triggered'>) => void;
  removeAlarm: (id: string) => void;
  clearTriggered: () => void;
};

const AppContext = createContext<AppContextValue | null>(null);

function uid(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [snapshot, setSnapshot] = useState<MarketSnapshot | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [favorites, setFavorites] = useState<string[]>(DEFAULT_FAVORITES);
  const [portfolio, setPortfolio] = useState<PortfolioItem[]>([]);
  const [alarms, setAlarms] = useState<PriceAlarm[]>([]);

  useEffect(() => {
    void (async () => {
      try {
        const [favRaw, portRaw, alarmRaw] = await Promise.all([
          AsyncStorage.getItem(FAVORITES_KEY),
          AsyncStorage.getItem(PORTFOLIO_KEY),
          AsyncStorage.getItem(ALARMS_KEY),
        ]);
        if (favRaw) setFavorites(JSON.parse(favRaw) as string[]);
        if (portRaw) setPortfolio(JSON.parse(portRaw) as PortfolioItem[]);
        if (alarmRaw) setAlarms(JSON.parse(alarmRaw) as PriceAlarm[]);
      } catch {
        // keep defaults
      }
    })();
  }, []);

  const persist = useCallback(async (key: string, value: unknown) => {
    await AsyncStorage.setItem(key, JSON.stringify(value));
  }, []);

  const applySnapshot = useCallback(
    (data: MarketSnapshot) => {
      setSnapshot(data);
      setError(null);
      setLoading(false);
      setAlarms((prev) => {
        let changed = false;
        const next = prev.map((alarm) => {
          if (!alarm.enabled || alarm.triggered) return alarm;
          const inst = data.instruments.find((i) => i.id === alarm.instrumentId);
          if (!inst) return alarm;
          const hit =
            alarm.direction === 'above' ? inst.sell >= alarm.price : inst.sell <= alarm.price;
          if (!hit) return alarm;
          changed = true;
          void notifyAlarmHit({
            id: alarm.id,
            code: inst.code,
            direction: alarm.direction,
            target: alarm.price,
            sell: inst.sell,
          });
          return { ...alarm, triggered: true };
        });
        if (!changed) return prev;
        void persist(ALARMS_KEY, next);
        return next;
      });
    },
    [persist],
  );

  const refresh = useCallback(async () => {
    try {
      setError(null);
      const live = await fetchLiveSnapshot();
      if (live) {
        applySnapshot(live);
        return;
      }
      const data = await fetchMarket();
      applySnapshot(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Kurlar alınamadı');
    } finally {
      setLoading(false);
    }
  }, [applySnapshot]);

  useEffect(() => {
    void refresh();
    const timer = setInterval(() => {
      void refresh();
    }, 2000);
    return () => clearInterval(timer);
  }, [refresh]);

  const toggleFavorite = useCallback(
    (id: string) => {
      setFavorites((prev) => {
        const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
        void persist(FAVORITES_KEY, next);
        return next;
      });
    },
    [persist],
  );

  const addHolding = useCallback(
    (item: Omit<PortfolioItem, 'id' | 'createdAt'>) => {
      setPortfolio((prev) => {
        const next = [
          ...prev,
          { ...item, id: uid(), createdAt: new Date().toISOString() },
        ];
        void persist(PORTFOLIO_KEY, next);
        return next;
      });
    },
    [persist],
  );

  const removeHolding = useCallback(
    (id: string) => {
      setPortfolio((prev) => {
        const next = prev.filter((x) => x.id !== id);
        void persist(PORTFOLIO_KEY, next);
        return next;
      });
    },
    [persist],
  );

  const addAlarm = useCallback(
    (item: Omit<PriceAlarm, 'id' | 'triggered'>) => {
      void ensureAlarmPermission();
      setAlarms((prev) => {
        const next = [...prev, { ...item, id: uid(), triggered: false }];
        void persist(ALARMS_KEY, next);
        return next;
      });
    },
    [persist],
  );

  const removeAlarm = useCallback(
    (id: string) => {
      setAlarms((prev) => {
        const next = prev.filter((x) => x.id !== id);
        void persist(ALARMS_KEY, next);
        return next;
      });
    },
    [persist],
  );

  const clearTriggered = useCallback(() => {
    setAlarms((prev) => {
      const next = prev.map((a) => ({ ...a, triggered: false }));
      void persist(ALARMS_KEY, next);
      return next;
    });
  }, [persist]);

  const instruments = snapshot?.instruments ?? [];
  const triggeredAlarms = useMemo(
    () => alarms.filter((a) => a.triggered && a.enabled),
    [alarms],
  );

  const value = useMemo<AppContextValue>(
    () => ({
      snapshot,
      instruments,
      loading,
      error,
      lastUpdated: snapshot?.updatedAt ?? null,
      favorites,
      portfolio,
      alarms,
      triggeredAlarms,
      refresh,
      toggleFavorite,
      addHolding,
      removeHolding,
      addAlarm,
      removeAlarm,
      clearTriggered,
    }),
    [
      snapshot,
      instruments,
      loading,
      error,
      favorites,
      portfolio,
      alarms,
      triggeredAlarms,
      refresh,
      toggleFavorite,
      addHolding,
      removeHolding,
      addAlarm,
      removeAlarm,
      clearTriggered,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
