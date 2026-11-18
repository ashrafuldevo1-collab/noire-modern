"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ThemeProvider } from "next-themes";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { translate, type Lang } from "@/lib/i18n";

// ---------------- Language (EN / BN) ----------------

interface I18nContextValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: (key: string) => string;
}

// Language lives in an external store (localStorage) so React 19 lint rules
// about setState-in-effect are satisfied and SSR renders "en" consistently.
const LANG_KEY = "noire-lang";
const langListeners = new Set<() => void>();
let cachedLang: Lang | null = null;

function subscribeLang(onChange: () => void) {
  langListeners.add(onChange);
  return () => langListeners.delete(onChange);
}

function getLangSnapshot(): Lang {
  if (cachedLang === null) {
    try {
      const stored = window.localStorage.getItem(LANG_KEY);
      cachedLang = stored === "bn" ? "bn" : "en";
    } catch {
      cachedLang = "en";
    }
  }
  return cachedLang;
}

function setLangSnapshot(next: Lang) {
  cachedLang = next;
  try {
    window.localStorage.setItem(LANG_KEY, next);
  } catch {
    // storage unavailable
  }
  for (const listener of langListeners) listener();
}

const I18nContext = createContext<I18nContextValue>({
  lang: "en",
  setLang: () => {},
  t: (key) => key,
});

export function LanguageProvider({ children }: { children: ReactNode }) {
  const lang = useSyncExternalStore(subscribeLang, getLangSnapshot, () => "en" as Lang);

  const setLang = useCallback((next: Lang) => {
    setLangSnapshot(next);
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const value = useMemo<I18nContextValue>(
    () => ({
      lang,
      setLang,
      t: (key: string) => translate(lang, key),
    }),
    [lang, setLang]
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  return useContext(I18nContext);
}

// ---------------- Combined providers ----------------

function makeQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        retry: 1,
        refetchOnWindowFocus: false,
      },
    },
  });
}

let clientQueryClient: QueryClient | undefined;

function getQueryClient() {
  if (typeof window === "undefined") return makeQueryClient();
  if (!clientQueryClient) clientQueryClient = makeQueryClient();
  return clientQueryClient;
}

export function AppProviders({ children }: { children: ReactNode }) {
  const queryClient = getQueryClient();
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider
        attribute="class"
        defaultTheme="dark"
        enableSystem={false}
        storageKey="noire-theme"
        disableTransitionOnChange
      >
        <LanguageProvider>{children}</LanguageProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}
