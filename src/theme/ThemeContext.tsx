import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { flushSync } from 'react-dom';
import { safeLocalStorage } from '../storage';

export type Theme = 'light' | 'dark';
const STORAGE_KEY = 'uws.theme';
const REVEAL_MS = 550;

export interface Point {
  x: number;
  y: number;
}

interface ThemeContextValue {
  theme: Theme;
  /** `from` is where the user clicked; the new theme grows out of it as a circle. */
  setTheme(t: Theme, from?: Point): void;
}

const ThemeContext = createContext<ThemeContextValue>({ theme: 'light', setTheme: () => {} });

function initialTheme(storage: Storage | undefined): Theme {
  try {
    const saved = storage?.getItem(STORAGE_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    /* storage unavailable */
  }
  return typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

const reducedMotion = () => typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

type ViewTransitionDoc = Document & { startViewTransition?(cb: () => void): { ready: Promise<void>; finished: Promise<void> } };

export function ThemeProvider({ children, storage }: { children: ReactNode; storage?: Storage }) {
  const store = storage ?? safeLocalStorage();
  const [theme, setThemeState] = useState<Theme>(() => initialTheme(store));

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  const setTheme = useCallback(
    (t: Theme, from?: Point) => {
      try {
        store?.setItem(STORAGE_KEY, t);
      } catch {
        /* keep in memory only */
      }
      const root = document.documentElement;
      const doc = document as ViewTransitionDoc;
      // No animation when nothing changes, the browser can't do it, or the user asked for less motion.
      if (t === root.dataset.theme || !doc.startViewTransition || reducedMotion()) {
        setThemeState(t);
        return;
      }

      // Circle reveal: snapshot the old page, switch the theme, then grow the new page from the click point.
      root.dataset.themeFx = 'circle';
      const vt = doc.startViewTransition(() => {
        flushSync(() => setThemeState(t));
        root.dataset.theme = t;
      });
      vt.finished.finally(() => delete root.dataset.themeFx);
      // If the browser skips the transition (e.g. the tab is hidden), the theme still changes, just without the circle.
      vt.ready.catch(() => {}).then(() => {
        if (root.dataset.themeFx !== 'circle') return;
        const w = window.innerWidth;
        const h = window.innerHeight;
        const x = from?.x ?? w - 40;
        const y = from?.y ?? 40;
        const r = Math.hypot(Math.max(x, w - x), Math.max(y, h - y));
        root.animate(
          { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
          { duration: REVEAL_MS, easing: 'cubic-bezier(0.4, 0, 0.2, 1)', pseudoElement: '::view-transition-new(root)' },
        );
      });
    },
    [store],
  );

  const value = useMemo(() => ({ theme, setTheme }), [theme, setTheme]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  return useContext(ThemeContext);
}
