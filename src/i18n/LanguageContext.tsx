import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { LANGS, type L10n, type Lang } from './types';
import { safeLocalStorage } from '../storage';

const STORAGE_KEY = 'uws.lang';

interface LangContextValue {
  lang: Lang;
  setLang(l: Lang): void;
}

const LangContext = createContext<LangContextValue>({ lang: 'en', setLang: () => {} });

function readLang(storage: Storage | undefined): Lang {
  try {
    const v = storage?.getItem(STORAGE_KEY);
    return LANGS.includes(v as Lang) ? (v as Lang) : 'en';
  } catch {
    return 'en';
  }
}

export function LanguageProvider({ children, storage }: { children: ReactNode; storage?: Storage }) {
  const store = storage ?? safeLocalStorage();
  const [lang, setLangState] = useState<Lang>(() => readLang(store));

  const setLang = useCallback(
    (l: Lang) => {
      setLangState(l);
      try {
        store?.setItem(STORAGE_KEY, l);
      } catch {
        /* storage unavailable: keep in memory only */
      }
    },
    [store],
  );

  const value = useMemo(() => ({ lang, setLang }), [lang, setLang]);
  return <LangContext.Provider value={value}>{children}</LangContext.Provider>;
}

export function useLang(): LangContextValue {
  return useContext(LangContext);
}

export function translate(lang: Lang, text: L10n, vars?: Record<string, string | number>): string {
  let s = text[lang];
  if (vars) {
    for (const [k, v] of Object.entries(vars)) s = s.split(`{${k}}`).join(String(v));
  }
  return s;
}

export function useT(): (text: L10n, vars?: Record<string, string | number>) => string {
  const { lang } = useLang();
  return useCallback((text, vars) => translate(lang, text, vars), [lang]);
}
