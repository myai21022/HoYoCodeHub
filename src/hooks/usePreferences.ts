import { useCallback, useEffect, useRef, useState } from 'react';
import {
  DEFAULT_LOCALE,
  LOCALE_META,
  mapCountryToLocale,
  normalizeStoredLocale,
} from '../config/locales';
import { ensureLocaleLoaded, isLocaleLoaded, t } from '../data/i18n';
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

export function peekInitialLocale(): Locale {
  return getDefaultPreferences().locale;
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
  const localeRef = useRef<Locale>(prefs.locale);
  const geoRequestSeqRef = useRef(0);
  const skipNextAutoDetectRef = useRef(false);

  useEffect(() => {
    localeRef.current = prefs.locale;
    document.documentElement.dataset.theme = prefs.theme;
    document.documentElement.lang = LOCALE_META[prefs.locale].htmlLang;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
    } catch {
      // ignore quota errors
    }
    if (isLocaleLoaded(prefs.locale)) {
      document.title = `${t(prefs.locale, 'brandTitle')} — ${t(prefs.locale, 'brandSubtitle')}`;
      return undefined;
    }
    let cancelled = false;
    void ensureLocaleLoaded(prefs.locale)
      .catch(() => undefined)
      .then(() => {
        if (!cancelled) {
          document.title = `${t(prefs.locale, 'brandTitle')} — ${t(prefs.locale, 'brandSubtitle')}`;
        }
      });
    return () => {
      cancelled = true;
    };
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
      .then(async (res) => {
        if (cancelled || reqId !== geoRequestSeqRef.current) return;
        setDetectedCountry(res.country);
        const resolvedLocale = mapCountryToLocale(res.country);
        await ensureLocaleLoaded(resolvedLocale).catch(() => undefined);
        if (cancelled || reqId !== geoRequestSeqRef.current || !isLocaleLoaded(resolvedLocale)) {
          return;
        }
        localeRef.current = resolvedLocale;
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

  const setLocale = useCallback(async (next: Locale): Promise<Locale> => {
    const reqId = ++geoRequestSeqRef.current;
    skipNextAutoDetectRef.current = false;
    localeModeRef.current = 'manual';
    setDetectingGeo(false);
    try {
      await ensureLocaleLoaded(next);
    } catch {
      return localeRef.current;
    }
    if (reqId !== geoRequestSeqRef.current) {
      return localeRef.current;
    }
    localeRef.current = next;
    setPrefs((prev) =>
      prev.locale === next && prev.localeMode === 'manual'
        ? prev
        : { ...prev, locale: next, localeMode: 'manual' }
    );
    return next;
  }, []);

  const setAutoLocale = useCallback(async (): Promise<Locale> => {
    const reqId = ++geoRequestSeqRef.current;
    const wasManual = localeModeRef.current !== 'auto';
    if (wasManual) {
      skipNextAutoDetectRef.current = true;
    }
    localeModeRef.current = 'auto';
    const cached = getCachedGeoCountry();
    const cachedLocale = cached ? mapCountryToLocale(cached) : null;
    setDetectingGeo(true);
    if (cachedLocale && isLocaleLoaded(cachedLocale)) {
      setPrefs((prev) => {
        if (prev.localeMode === 'auto') return prev;
        return {
          ...prev,
          localeMode: 'auto',
          locale: cachedLocale,
        };
      });
    } else if (cachedLocale) {
      void ensureLocaleLoaded(cachedLocale)
        .then(() => {
          if (reqId === geoRequestSeqRef.current && localeModeRef.current === 'auto') {
            localeRef.current = cachedLocale;
            setPrefs((prev) => {
              if (prev.localeMode === 'auto') return prev;
              return {
                ...prev,
                localeMode: 'auto',
                locale: cachedLocale,
              };
            });
          }
        })
        .catch(() => undefined);
    } else {
      setPrefs((prev) =>
        prev.localeMode === 'auto' ? prev : { ...prev, localeMode: 'auto' }
      );
    }

    try {
      const res = await detectVisitorGeo({ bypassCache: true });
      const resolvedLocale = mapCountryToLocale(res.country);
      await ensureLocaleLoaded(resolvedLocale).catch(() => undefined);
      if (
        reqId === geoRequestSeqRef.current &&
        localeModeRef.current === 'auto'
      ) {
        setDetectedCountry(res.country);
        if (!isLocaleLoaded(resolvedLocale)) {
          return localeRef.current;
        }
        localeRef.current = resolvedLocale;
        setPrefs((prev) =>
          prev.localeMode === 'auto' && prev.locale === resolvedLocale
            ? prev
            : { ...prev, localeMode: 'auto', locale: resolvedLocale }
        );
      }
      return isLocaleLoaded(resolvedLocale) ? resolvedLocale : localeRef.current;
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
