'use client';

import { createContext, useContext, useSyncExternalStore, type ReactNode } from 'react';
import { messages, type Locale } from '@/config/i18n';

interface I18nContextValue {
  locale: Locale;
  setLocale: (next: Locale) => void;
  t: (typeof messages)[Locale];
}

const STORAGE_KEY = 'settlenova-locale';
const listeners = new Set<() => void>();

function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

function getSnapshot(): Locale {
  if (typeof window === 'undefined') return 'id';
  const saved = window.localStorage.getItem(STORAGE_KEY);
  return saved === 'en' ? 'en' : 'id';
}

function getServerSnapshot(): Locale {
  return 'id';
}

const I18nContext = createContext<I18nContextValue>({
  locale: 'id',
  setLocale: () => {},
  t: messages.id,
});

export function I18nProvider({ children }: { children: ReactNode }) {
  const locale = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const setLocale = (next: Locale) => {
    window.localStorage.setItem(STORAGE_KEY, next);
    listeners.forEach((cb) => cb());
  };

  return (
    <I18nContext.Provider value={{ locale, setLocale, t: messages[locale] }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n() {
  return useContext(I18nContext);
}
