import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import {
  defaultSettings,
  deleteEverything as wipeStorage,
  loadState,
  newId,
  saveFavorites,
  saveHistory,
  saveSettings,
  type FinishedExercise,
  type HistoryItem,
  type PersistedState,
  type SavedVent,
  type Settings,
} from './storage';

type Store = PersistedState & {
  ready: boolean;
  updateSettings: (patch: Partial<Settings>) => void;
  saveVent: (v: Omit<SavedVent, 'id' | 'kind' | 'createdAt'>) => void;
  logExercise: (e: Omit<FinishedExercise, 'id' | 'kind' | 'createdAt'>) => string;
  updateHistoryItem: (id: string, patch: Partial<FinishedExercise>) => void;
  removeHistoryItem: (id: string) => void;
  toggleFavorite: (exerciseId: string) => void;
  deleteEverything: () => Promise<void>;
};

const StoreContext = createContext<Store | null>(null);

export function AppStoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<PersistedState>({
    settings: defaultSettings,
    history: [],
    favorites: [],
  });
  const [ready, setReady] = useState(false);
  useEffect(() => {
    loadState().then((s) => {
      setState(s);
      setReady(true);
    });
  }, []);

  const updateSettings = useCallback((patch: Partial<Settings>) => {
    setState((prev) => {
      const settings = { ...prev.settings, ...patch };
      saveSettings(settings);
      return { ...prev, settings };
    });
  }, []);

  const setHistory = useCallback((fn: (h: HistoryItem[]) => HistoryItem[]) => {
    setState((prev) => {
      const history = fn(prev.history);
      saveHistory(history);
      return { ...prev, history };
    });
  }, []);

  const saveVent = useCallback(
    (v: Omit<SavedVent, 'id' | 'kind' | 'createdAt'>) => {
      setHistory((h) => [{ ...v, id: newId(), kind: 'vent', createdAt: Date.now() }, ...h]);
    },
    [setHistory],
  );

  const logExercise = useCallback(
    (e: Omit<FinishedExercise, 'id' | 'kind' | 'createdAt'>) => {
      const id = newId();
      setHistory((h) => [{ ...e, id, kind: 'exercise', createdAt: Date.now() }, ...h]);
      return id;
    },
    [setHistory],
  );

  const updateHistoryItem = useCallback(
    (id: string, patch: Partial<FinishedExercise>) => {
      setHistory((h) => h.map((item) => (item.id === id && item.kind === 'exercise' ? { ...item, ...patch } : item)));
    },
    [setHistory],
  );

  const removeHistoryItem = useCallback(
    (id: string) => setHistory((h) => h.filter((item) => item.id !== id)),
    [setHistory],
  );

  const toggleFavorite = useCallback((exerciseId: string) => {
    setState((prev) => {
      const favorites = prev.favorites.includes(exerciseId)
        ? prev.favorites.filter((f) => f !== exerciseId)
        : [exerciseId, ...prev.favorites];
      saveFavorites(favorites);
      return { ...prev, favorites };
    });
  }, []);

  const deleteEverything = useCallback(async () => {
    await wipeStorage();
    setState({ settings: defaultSettings, history: [], favorites: [] });
  }, []);

  const value = useMemo<Store>(
    () => ({
      ...state,
      ready,
      updateSettings,
      saveVent,
      logExercise,
      updateHistoryItem,
      removeHistoryItem,
      toggleFavorite,
      deleteEverything,
    }),
    [
      state,
      ready,
      updateSettings,
      saveVent,
      logExercise,
      updateHistoryItem,
      removeHistoryItem,
      toggleFavorite,
      deleteEverything,
    ],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside <AppStoreProvider>');
  return ctx;
}
