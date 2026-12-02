import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import {
  emptyProgress,
  loadProgress,
  markCompleted,
  markSkipped,
  saveProgress,
  skipAll,
  type ProgressState,
} from './progress';
import { safeLocalStorage } from '../storage';

interface ProgressContextValue {
  progress: ProgressState;
  complete(id: number): void;
  skip(id: number): void;
  skipAllLessons(): void;
}

const ProgressContext = createContext<ProgressContextValue | null>(null);

export function ProgressProvider({ children, storage }: { children: ReactNode; storage?: Storage }) {
  const store = storage ?? safeLocalStorage();
  const [progress, setProgress] = useState<ProgressState>(() => (store ? loadProgress(store) : emptyProgress()));

  const update = useCallback(
    (fn: (s: ProgressState) => ProgressState) => {
      setProgress((prev) => {
        const next = fn(prev);
        if (store) saveProgress(store, next);
        return next;
      });
    },
    [store],
  );

  const value = useMemo<ProgressContextValue>(
    () => ({
      progress,
      complete: (id) => update((s) => markCompleted(s, id)),
      skip: (id) => update((s) => markSkipped(s, id)),
      skipAllLessons: () => update(skipAll),
    }),
    [progress, update],
  );

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
}

export function useProgress(): ProgressContextValue {
  const ctx = useContext(ProgressContext);
  if (!ctx) throw new Error('useProgress must be used inside ProgressProvider');
  return ctx;
}
