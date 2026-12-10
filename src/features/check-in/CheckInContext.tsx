import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';

export type Mode = 'vent' | 'therapy';

export type CheckIn = {
  situations: string[];
  /** 1 (light) to 5 (a lot). Only used to order suggestions, never as a diagnosis. */
  heaviness: number;
  mode: Mode | null;
};

const initial: CheckIn = { situations: [], heaviness: 3, mode: null };

type Ctx = CheckIn & {
  toggleSituation: (id: string) => void;
  setHeaviness: (n: number) => void;
  setMode: (m: Mode) => void;
  reset: () => void;
};

const CheckInContext = createContext<Ctx | null>(null);

/** The current check-in. Held in memory only, never saved. */
export function CheckInProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<CheckIn>(initial);

  const toggleSituation = useCallback(
    (id: string) =>
      setState((s) => ({
        ...s,
        situations: s.situations.includes(id) ? s.situations.filter((x) => x !== id) : [...s.situations, id],
      })),
    [],
  );
  const setHeaviness = useCallback((heaviness: number) => setState((s) => ({ ...s, heaviness })), []);
  const setMode = useCallback((mode: Mode) => setState((s) => ({ ...s, mode })), []);
  const reset = useCallback(() => setState(initial), []);

  const value = useMemo(
    () => ({ ...state, toggleSituation, setHeaviness, setMode, reset }),
    [state, toggleSituation, setHeaviness, setMode, reset],
  );
  return <CheckInContext.Provider value={value}>{children}</CheckInContext.Provider>;
}

export function useCheckIn() {
  const ctx = useContext(CheckInContext);
  if (!ctx) throw new Error('useCheckIn must be used inside <CheckInProvider>');
  return ctx;
}
