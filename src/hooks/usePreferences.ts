import { useCallback, useEffect, useRef, useState } from 'react';
import {
  DEFAULT_LOCALE,
  LOCALE_META,
  mapCountryToLocale,
  normalizeStoredLocale,
} from '../config/locales';
import { t } from '../data/i18n';
import type { Locale, LocaleMode, ServerFilter, Theme } from '../types';
import { detectVisitorGeo, getCachedGeoCountry } from '../utils/geo';
import { normalizeServerFilter } from '../utils/server';

const STORAGE_KEY = 'hoyocodehub:prefs:v1';

interface Preferences {
  locale: Locale;
  localeMode: LocaleMode;
  theme: Theme;
  serverFilter: ServerFilter;
}

function getDefaultPreferences(): Preferences {
  const cachedCountry = getCachedGeoCountry();
  const autoLocale = cachedCountry
    ? mapCountryToLocale(cachedCountry)
    : DEFAULT_LOCALE;
  let theme: Theme = 'light';
  let locale: Locale = autoLocale;
  let localeMode: LocaleMode = 'auto';
  let serverFilter: ServerFilter = 'all';

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as unknown;
      if (parsed && typeof parsed === 'object') {
        const record = parsed as Partial<{
          locale: unknown;
          localeMode: unknown;
          theme: unknown;
          serverFilter: unknown;
        }>;
        if (record.theme === 'light' || record.theme === 'dark') {
          theme = record.theme;
        }
        serverFilter = normalizeServerFilter(record.serverFilter);
        if (record.localeMode === 'manual') {
          localeMode = 'manual';
          locale = normalizeStoredLocale(record.locale) ?? DEFAULT_LOCALE;
        } else if (record.localeMode === 'auto') {
          localeMode = 'auto';
          locale = cachedCountry
            ? autoLocale
            : (normalizeStoredLocale(record.locale) ?? DEFAULT_LOCALE);
        } else if (record.locale === 'en') {
          localeMode = 'manual';
          locale = 'en';
        } else if (record.locale === 'zh-Hant') {
          localeMode = 'auto';
          locale = autoLocale;
        } else {
          const normalized = normalizeStoredLocale(record.locale);
          if (normalized) {
            localeMode = 'manual';
            locale = normalized;
          } else {
            localeMode = 'auto';
            locale = autoLocale;
          }
        }
      }
      return { locale, localeMode, theme, serverFilter };
    }
    if (window.matchMedia?.('(prefers-color-scheme: dark)').matches) {
      theme = 'dark';
    }
  } catch {
    // ignore storage errors
  }

  return { locale, localeMode, theme, serverFilter };
}

export function usePreferences() {
  const [prefs, setPrefs] = useState<Preferences>(getDefaultPreferences);
  const [detectedCountry, setDetectedCountry] = useState<string | null>(() =>
    getCachedGeoCountry()
  );
  const [detectingGeo, setDetectingGeo] = useState<boolean>(
    () => prefs.localeMode === 'auto' && getCachedGeoCountry() === null
  );

  const localeModeRef = useRef<LocaleMode>(prefs.localeMode);
  const geoRequestSeqRef = useRef(0);
  const skipNextAutoDetectRef = useRef(false);

  useEffect(() => {
    document.documentElement.dataset.theme = prefs.theme;
    document.documentElement.lang = LOCALE_META[prefs.locale].htmlLang;
    document.title = `${t(prefs.locale, 'brandTitle')} — ${t(prefs.locale, 'brandSubtitle')}`;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
    } catch {
      // ignore quota errors
    }
  }, [prefs]);

  useEffect(() => {
    if (prefs.localeMode !== 'auto') return;
    if (skipNextAutoDetectRef.current) {
      skipNextAutoDetectRef.current = false;
      return;
    }

    let cancelled = false;
    const reqId = ++geoRequestSeqRef.current;

    void detectVisitorGeo()
      .then((res) => {
        if (cancelled || reqId !== geoRequestSeqRef.current) return;
        setDetectedCountry(res.country);
        const resolvedLocale = mapCountryToLocale(res.country);
        setPrefs((prev) => {
          if (prev.localeMode !== 'auto') return prev;
          return prev.locale === resolvedLocale
            ? prev
            : { ...prev, locale: resolvedLocale };
        });
      })
      .finally(() => {
        if (!cancelled && reqId === geoRequestSeqRef.current) {
          setDetectingGeo(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [prefs.localeMode]);

  const setLocale = useCallback((next: Locale) => {
    geoRequestSeqRef.current += 1;
    skipNextAutoDetectRef.current = false;
    localeModeRef.current = 'manual';
    setDetectingGeo(false);
    setPrefs((prev) =>
      prev.locale === next && prev.localeMode === 'manual'
        ? prev
        : { ...prev, locale: next, localeMode: 'manual' }
    );
  }, []);

  const setAutoLocale = useCallback(async (): Promise<Locale> => {
    const reqId = ++geoRequestSeqRef.current;
    const wasManual = localeModeRef.current !== 'auto';
    if (wasManual) {
      skipNextAutoDetectRef.current = true;
    }
    localeModeRef.current = 'auto';
    const cached = getCachedGeoCountry();
    setDetectingGeo(true);
    setPrefs((prev) => {
      if (prev.localeMode === 'auto') return prev;
      return {
        ...prev,
        localeMode: 'auto',
        locale: cached ? mapCountryToLocale(cached) : prev.locale,
      };
    });

    try {
      const res = await detectVisitorGeo({ bypassCache: true });
      const resolvedLocale = mapCountryToLocale(res.country);
      if (
        reqId === geoRequestSeqRef.current &&
        localeModeRef.current === 'auto'
      ) {
        setDetectedCountry(res.country);
        setPrefs((prev) => {
          if (prev.localeMode !== 'auto') return prev;
          return prev.locale === resolvedLocale
            ? prev
            : { ...prev, locale: resolvedLocale };
        });
      }
      return resolvedLocale;
    } finally {
      if (reqId === geoRequestSeqRef.current) {
        setDetectingGeo(false);
      }
    }
  }, []);

  const toggleTheme = useCallback(() => {
    setPrefs((prev) => ({
      ...prev,
      theme: prev.theme === 'light' ? 'dark' : 'light',
    }));
  }, []);

  const setServerFilter = useCallback((next: ServerFilter) => {
    setPrefs((prev) => (prev.serverFilter === next ? prev : { ...prev, serverFilter: next }));
  }, []);

  return {
    locale: prefs.locale,
    localeMode: prefs.localeMode,
    detectedCountry,
    detectingGeo,
    theme: prefs.theme,
    serverFilter: prefs.serverFilter,
    setLocale,
    setAutoLocale,
    toggleTheme,
    setServerFilter,
  };
}
