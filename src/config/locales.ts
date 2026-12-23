import type { Locale } from '../types';

export interface LocaleMeta {
  nativeName: string;
  subLabel: string;
  shortBadge: string;
  intlTag: string;
  htmlLang: string;
}

export const DEFAULT_LOCALE: Locale = 'yue-HK';

export const LOCALE_ORDER: readonly Locale[] = [
  'yue-HK',
  'zh-HK',
  'zh-TW',
  'zh-CN',
  'en',
  'ja',
  'ko',
];

export const LOCALE_META: Record<Locale, LocaleMeta> = {
  'yue-HK': {
    nativeName: '繁體中文（香港 - 廣東話）',
    subLabel: '廣東話口語',
    shortBadge: '粵語',
    intlTag: 'zh-HK',
    htmlLang: 'yue-Hant-HK',
  },
  'zh-HK': {
    nativeName: '繁體中文（香港 - 書面語）',
    subLabel: '香港正體書面語',
    shortBadge: '港繁',
    intlTag: 'zh-HK',
    htmlLang: 'zh-Hant-HK',
  },
  'zh-TW': {
    nativeName: '繁體中文（台灣）',
    subLabel: '台灣正體',
    shortBadge: '台繁',
    intlTag: 'zh-TW',
    htmlLang: 'zh-Hant-TW',
  },
  'zh-CN': {
    nativeName: '简体中文',
    subLabel: '中国大陆',
    shortBadge: '简中',
    intlTag: 'zh-CN',
    htmlLang: 'zh-Hans-CN',
  },
  en: {
    nativeName: 'English',
    subLabel: 'International',
    shortBadge: 'EN',
    intlTag: 'en-US',
    htmlLang: 'en',
  },
  ja: {
    nativeName: '日本語',
    subLabel: '日本',
    shortBadge: '日本語',
    intlTag: 'ja-JP',
    htmlLang: 'ja',
  },
  ko: {
    nativeName: '한국어',
    subLabel: '대한민국',
    shortBadge: '한국어',
    intlTag: 'ko-KR',
    htmlLang: 'ko',
  },
};

const VALID_LOCALE_SET: ReadonlySet<string> = new Set(LOCALE_ORDER);
const COUNTRY_CODE_PATTERN = /^[A-Z]{2}$/;

export function isValidLocale(value: unknown): value is Locale {
  return typeof value === 'string' && VALID_LOCALE_SET.has(value);
}

export function normalizeStoredLocale(raw: unknown): Locale | null {
  if (raw === 'zh-Hant') return DEFAULT_LOCALE;
  if (isValidLocale(raw)) return raw;
  return null;
}

export function mapCountryToLocale(countryCode: string | null | undefined): Locale {
  if (typeof countryCode !== 'string') return DEFAULT_LOCALE;
  const code = countryCode.trim().toUpperCase();
  if (
    code.length !== 2 ||
    !COUNTRY_CODE_PATTERN.test(code) ||
    code === 'XX' ||
    code === 'T1'
  ) {
    return DEFAULT_LOCALE;
  }

  switch (code) {
    case 'HK':
    case 'MO':
      return 'yue-HK';
    case 'TW':
      return 'zh-TW';
    case 'CN':
      return 'zh-CN';
    case 'JP':
      return 'ja';
    case 'KR':
      return 'ko';
    default:
      return 'en';
  }
}
