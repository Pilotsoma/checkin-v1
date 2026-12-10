import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * Everything Check-In remembers lives here, on the device, in AsyncStorage.
 * There is no backend, no account, and nothing is ever sent anywhere.
 */

export type ThemePreference = 'system' | 'light' | 'dark';

export type Settings = {
  /** first name, only used for the home greeting */
  name: string;
  voice: boolean;
  haptics: boolean;
  theme: ThemePreference;
  onboarded: boolean;
};

export const defaultSettings: Settings = {
  name: '',
  voice: true,
  haptics: true,
  theme: 'system',
  onboarded: false,
};

export type Feeling = 'better' | 'same' | 'worse';

export type SavedVent = {
  id: string;
  kind: 'vent';
  createdAt: number;
  situations: string[];
  /** only what the user wrote; replies are not stored */
  entries: string[];
};

export type FinishedExercise = {
  id: string;
  kind: 'exercise';
  createdAt: number;
  exerciseId: string;
  title: string;
  feeling?: Feeling;
};

export type HistoryItem = SavedVent | FinishedExercise;

export type PersistedState = {
  settings: Settings;
  history: HistoryItem[];
  favorites: string[];
};

const KEYS = {
  settings: 'checkin.settings.v1',
  history: 'checkin.history.v1',
  favorites: 'checkin.favorites.v1',
} as const;

async function readJson<T>(key: string, fallback: T): Promise<T> {
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export async function loadState(): Promise<PersistedState> {
  const [settings, history, favorites] = await Promise.all([
    readJson<Partial<Settings>>(KEYS.settings, {}),
    readJson<HistoryItem[]>(KEYS.history, []),
    readJson<string[]>(KEYS.favorites, []),
  ]);
  return {
    settings: { ...defaultSettings, ...settings },
    history: Array.isArray(history) ? history : [],
    favorites: Array.isArray(favorites) ? favorites : [],
  };
}

export const saveSettings = (s: Settings) => AsyncStorage.setItem(KEYS.settings, JSON.stringify(s));
export const saveHistory = (h: HistoryItem[]) => AsyncStorage.setItem(KEYS.history, JSON.stringify(h));
export const saveFavorites = (f: string[]) => AsyncStorage.setItem(KEYS.favorites, JSON.stringify(f));

/** "Delete everything": removes every key Check-In has written. */
export async function deleteEverything() {
  await AsyncStorage.multiRemove(Object.values(KEYS));
}

export function newId() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}
