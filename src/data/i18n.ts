import type { Locale, LocalizedNote } from '../types';
import { YUE_HK, type TranslationDict, type TranslationKey } from './locales/yue-HK';

const LOADED_DICTS: Partial<Record<Locale, TranslationDict>> = {
  'yue-HK': YUE_HK,
};

const IN_FLIGHT_LOADS = new Map<Locale, Promise<TranslationDict>>();

function loadLocaleDict(locale: Locale): Promise<TranslationDict> {
  switch (locale) {
    case 'yue-HK':
      return Promise.resolve(YUE_HK);
    case 'zh-HK':
      return import('./locales/zh-HK').then((mod) => mod.ZH_HK);
    case 'zh-TW':
      return import('./locales/zh-TW').then((mod) => mod.ZH_TW);
    case 'zh-CN':
      return import('./locales/zh-CN').then((mod) => mod.ZH_CN);
    case 'en':
      return import('./locales/en').then((mod) => mod.EN);
    case 'ja':
      return import('./locales/ja').then((mod) => mod.JA);
    case 'ko':
      return import('./locales/ko').then((mod) => mod.KO);
  }
}

export function isLocaleLoaded(locale: Locale): boolean {
  return LOADED_DICTS[locale] !== undefined;
}

export function ensureLocaleLoaded(locale: Locale): Promise<TranslationDict> {
  const existing = LOADED_DICTS[locale];
  if (existing) {
    return Promise.resolve(existing);
  }
  const inflight = IN_FLIGHT_LOADS.get(locale);
  if (inflight) {
    return inflight;
  }
  const promise = loadLocaleDict(locale)
    .then((dict) => {
      LOADED_DICTS[locale] = dict;
      IN_FLIGHT_LOADS.delete(locale);
      return dict;
    })
    .catch((err) => {
      IN_FLIGHT_LOADS.delete(locale);
      throw err;
    });
  IN_FLIGHT_LOADS.set(locale, promise);
  return promise;
}

export type { TranslationKey, TranslationDict };

export function t(
  locale: Locale,
  key: TranslationKey,
  params?: Record<string, string | number>
): string {
  const dict = LOADED_DICTS[locale] ?? YUE_HK;
  let template: string = dict[key] ?? YUE_HK[key];
  if (params) {
    for (const [k, v] of Object.entries(params)) {
      template = template.replaceAll(`{${k}}`, String(v));
    }
  }
  return template;
}

export function resolveLocalizedNote(
  note: LocalizedNote | null | undefined,
  locale: Locale
): string | null {
  if (!note) return null;
  switch (locale) {
    case 'yue-HK':
      return (
        note.yueHK ??
        note.zhHK ??
        note.zh ??
        note.zhTW ??
        note.en ??
        note.zhCN ??
        note.ja ??
        note.ko ??
        null
      );
    case 'zh-HK':
      return (
        note.zhHK ??
        note.zh ??
        note.yueHK ??
        note.zhTW ??
        note.en ??
        note.zhCN ??
        note.ja ??
        note.ko ??
        null
      );
    case 'zh-TW':
      return (
        note.zhTW ??
        note.zh ??
        note.zhHK ??
        note.yueHK ??
        note.en ??
        note.zhCN ??
        note.ja ??
        note.ko ??
        null
      );
    case 'zh-CN':
      return (
        note.zhCN ??
        note.zh ??
        note.en ??
        note.zhTW ??
        note.zhHK ??
        note.yueHK ??
        note.ja ??
        note.ko ??
        null
      );
    case 'en':
      return (
        note.en ??
        note.zh ??
        note.zhHK ??
        note.zhTW ??
        note.yueHK ??
        note.zhCN ??
        note.ja ??
        note.ko ??
        null
      );
    case 'ja':
      return (
        note.ja ??
        note.en ??
        note.zh ??
        note.zhHK ??
        note.zhTW ??
        note.yueHK ??
        note.zhCN ??
        note.ko ??
        null
      );
    case 'ko':
      return (
        note.ko ??
        note.en ??
        note.zh ??
        note.zhHK ??
        note.zhTW ??
        note.yueHK ??
        note.zhCN ??
        note.ja ??
        null
      );
  }
}
