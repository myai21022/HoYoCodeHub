import type { Locale, LocalizedNote } from '../types';
import { YUE_HK, type TranslationDict, type TranslationKey } from './locales/yue-HK';
import { ZH_HK } from './locales/zh-HK';
import { ZH_TW } from './locales/zh-TW';
import { ZH_CN } from './locales/zh-CN';
import { EN } from './locales/en';
import { JA } from './locales/ja';
import { KO } from './locales/ko';

const DICTS: Record<Locale, TranslationDict> = {
  'yue-HK': YUE_HK,
  'zh-HK': ZH_HK,
  'zh-TW': ZH_TW,
  'zh-CN': ZH_CN,
  en: EN,
  ja: JA,
  ko: KO,
};

export type { TranslationKey, TranslationDict };

export function t(
  locale: Locale,
  key: TranslationKey,
  params?: Record<string, string | number>
): string {
  const dict = DICTS[locale] ?? YUE_HK;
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
