import { useEffect, useState } from 'react';
import type { Locale, Theme } from '../types';

const STORAGE_KEY = 'hoyocodehub:prefs:v1';

interface Preferences {
  locale: Locale;
  theme: Theme;
}

function getDefaultPreferences(): Preferences {
  let theme: Theme = 'light';
  let locale: Locale = 'zh-Hant';
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<Preferences>;
      if (parsed.locale === 'zh-Hant' || parsed.locale === 'en') {
        locale = parsed.locale;
      }
      if (parsed.theme === 'light' || parsed.theme === 'dark') {
        theme = parsed.theme;
      }
      return { locale, theme };
    }
    if (window.matchMedia?.('(prefers-color-scheme: dark)').matches) {
      theme = 'dark';
    }
  } catch {
    // ignore storage errors
  }
  return { locale, theme };
}

export function usePreferences() {
  const [prefs, setPrefs] = useState<Preferences>(getDefaultPreferences);

  useEffect(() => {
    document.documentElement.dataset.theme = prefs.theme;
    document.documentElement.lang = prefs.locale;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
    } catch {
      // ignore quota errors
    }
  }, [prefs]);

  const toggleLocale = () => {
    setPrefs((prev) => ({
      ...prev,
      locale: prev.locale === 'zh-Hant' ? 'en' : 'zh-Hant',
    }));
  };

  const toggleTheme = () => {
    setPrefs((prev) => ({
      ...prev,
      theme: prev.theme === 'light' ? 'dark' : 'light',
    }));
  };

  return {
    locale: prefs.locale,
    theme: prefs.theme,
    toggleLocale,
    toggleTheme,
  };
}
