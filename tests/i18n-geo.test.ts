import { describe, expect, it, vi } from 'vitest';
import { onRequestGet } from '../functions/api/geo.js';
import {
  LOCALE_ORDER,
  mapCountryToLocale,
  normalizeStoredLocale,
} from '../src/config/locales';
import {
  ensureLocaleLoaded,
  isLocaleLoaded,
  resolveLocalizedNote,
  t,
} from '../src/data/i18n';
import { EN } from '../src/data/locales/en';
import { JA } from '../src/data/locales/ja';
import { KO } from '../src/data/locales/ko';
import { YUE_HK, type TranslationDict } from '../src/data/locales/yue-HK';
import { ZH_CN } from '../src/data/locales/zh-CN';
import { ZH_HK } from '../src/data/locales/zh-HK';
import { ZH_TW } from '../src/data/locales/zh-TW';
import type { Locale, LocalizedNote } from '../src/types';
import { detectVisitorGeo } from '../src/utils/geo';

const LOCALE_DICTS: Record<Locale, TranslationDict> = {
  'yue-HK': YUE_HK,
  'zh-HK': ZH_HK,
  'zh-TW': ZH_TW,
  'zh-CN': ZH_CN,
  en: EN,
  ja: JA,
  ko: KO,
};

function extractPlaceholders(value: string): string[] {
  const matches = value.match(/\{[a-zA-Z0-9_]+\}/g) ?? [];
  return [...new Set(matches)].sort();
}

function makeJsonResponse(
  body: unknown,
  init?: { status?: number; contentType?: string }
): Response {
  const status = init?.status ?? 200;
  const contentType = init?.contentType ?? 'application/json; charset=utf-8';
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': contentType },
  });
}

describe('locale dictionaries', () => {
  const baselineKeys = Object.keys(YUE_HK).sort();
  const requiredNewKeys: Array<keyof TranslationDict> = [
    'redeemInGame',
    'redeemInGameShort',
    'toastCopiedOpenPortal',
    'openOfficialSite',
    'guideOpenOfficialSite',
    'comingSoonBadge',
    'comingSoonShort',
    'comingSoonLaunchTag',
    'comingSoonEmptyTitle',
    'comingSoonEmptyDesc',
    'comingSoonCta',
    'navQuests',
    'apiSourceQuestsTitle',
    'apiQuestsActiveSummary',
    'questBannerSingle',
    'questBannerMulti',
    'questBannerGameMulti',
    'questsTitle',
    'questNitroBonus',
    'questTaskWatch',
    'questOpenDiscord',
    'questMarkDoneAria',
    'toastQuestCompleted',
    'backupQuestsCount',
    'bentoProgressTitle',
    'bentoClaimedProgress',
    'bentoUrgentTitle',
    'bentoQuestsTitle',
    'bentoCopyAria',
    'expiryPermanent',
    'expiryUnknown',
    'expiryUnknownShort',
    'expiryUnknownTooltip',
    'expiresShort',
    'expiredShort',
    'apiWikiExpirySummary',
    'datedOnly',
    'sortLabel',
    'sortExpirySoon',
    'sortNewest',
    'serverLabel',
    'serverFilterAll',
    'serverOptionSEA',
    'serverOptionSAR',
    'serverOptionNA',
    'serverOptionEU',
    'serverOptionCN',
    'serverBadgeGlobal',
    'serverBadgeCN',
    'serverBadgeSEA',
    'serverBadgeSAR',
    'serverBadgeNA',
    'serverBadgeEU',
    'promptBatchCopied',
    'promptBatchMarkBtn',
    'toastBatchRedeemed',
    'navQuestsShort',
    'navCollabs',
    'goCollabsLabel',
    'footerCollabsLink',
    'homeStatCollabs',
    'apiSourceCollabsTitle',
    'apiCollabsSummary',
    'collabsTitle',
    'collabsTabActive',
    'collabsTabEnded',
    'collabsSearchPlaceholder',
    'collabsSavedOnly',
    'collabsFormatOnline',
    'collabsFormatOffline',
    'collabsCatCrossover',
    'collabsCatOfflineEvent',
    'collabsCatPlatformReward',
    'collabsRegionGLOBAL',
    'collabsRegionHKTWMO',
    'collabsRegionCN',
    'collabStatusActive',
    'collabStatusUpcoming',
    'collabStatusEnded',
    'collabPeriodOngoing',
    'collabPeriodStartsOn',
    'collabOpenOfficial',
    'collabSaveAria',
    'collabUnsaveAria',
    'toastCollabSaved',
    'toastCollabUnsaved',
    'collabsEmptyTitle',
    'collabsLoadingText',
    'collabsErrorTitle',
    'backupCollabsSummary',
    'backupCollabsCount',
  ];

  it('keeps identical key sets (356 keys), non-empty trimmed strings, and matching placeholders across all 7 locales', () => {
    expect(baselineKeys).toHaveLength(356);
    for (const requiredKey of requiredNewKeys) {
      expect(baselineKeys, `missing key ${requiredKey}`).toContain(requiredKey);
    }

    for (const locale of LOCALE_ORDER) {
      const dict = LOCALE_DICTS[locale];
      expect(Object.keys(dict).sort(), `keys for ${locale}`).toEqual(baselineKeys);
      expect(dict.comingSoonShort, `${locale}.comingSoonShort`).toBe('2027');
      expect(dict.apiSourceQuestsTitle, `${locale}.apiSourceQuestsTitle`).toBe('Discord Quests');
      expect(extractPlaceholders(dict.toastCopiedOpenPortal), `${locale}.toastCopiedOpenPortal`).toEqual(['{code}']);
      expect(extractPlaceholders(dict.guideOpenOfficialSite), `${locale}.guideOpenOfficialSite`).toEqual(['{game}']);
      expect(extractPlaceholders(dict.comingSoonEmptyTitle), `${locale}.comingSoonEmptyTitle`).toEqual(['{game}']);
      expect(extractPlaceholders(dict.comingSoonCta), `${locale}.comingSoonCta`).toEqual(['{game}']);
      expect(extractPlaceholders(dict.apiQuestsActiveSummary), `${locale}.apiQuestsActiveSummary`).toEqual(['{active}', '{expired}']);
      expect(extractPlaceholders(dict.questBannerSingle), `${locale}.questBannerSingle`).toEqual(['{game}', '{title}']);
      expect(extractPlaceholders(dict.questBannerMulti), `${locale}.questBannerMulti`).toEqual(['{count}']);
      expect(extractPlaceholders(dict.questBannerGameMulti), `${locale}.questBannerGameMulti`).toEqual(['{count}', '{game}']);
      expect(extractPlaceholders(dict.questNitroBonus), `${locale}.questNitroBonus`).toEqual(['{orbs}']);
      expect(extractPlaceholders(dict.questTaskWatch), `${locale}.questTaskWatch`).toEqual(['{duration}']);
      expect(extractPlaceholders(dict.questMarkDoneAria), `${locale}.questMarkDoneAria`).toEqual(['{title}']);
      expect(extractPlaceholders(dict.toastQuestCompleted), `${locale}.toastQuestCompleted`).toEqual(['{title}']);
      expect(extractPlaceholders(dict.backupQuestsCount), `${locale}.backupQuestsCount`).toEqual(['{count}']);
      expect(extractPlaceholders(dict.bentoClaimedProgress), `${locale}.bentoClaimedProgress`).toEqual(['{claimed}', '{total}']);
      expect(extractPlaceholders(dict.bentoQuestsActiveBadge), `${locale}.bentoQuestsActiveBadge`).toEqual(['{count}']);
      expect(extractPlaceholders(dict.bentoCopyAria), `${locale}.bentoCopyAria`).toEqual(['{code}']);
      expect(extractPlaceholders(dict.expiresShort), `${locale}.expiresShort`).toEqual(['{date}']);
      expect(extractPlaceholders(dict.expiredShort), `${locale}.expiredShort`).toEqual(['{date}']);
      expect(extractPlaceholders(dict.apiWikiExpirySummary), `${locale}.apiWikiExpirySummary`).toEqual(['{count}']);
      expect(extractPlaceholders(dict.promptBatchCopied), `${locale}.promptBatchCopied`).toEqual(['{count}']);
      expect(extractPlaceholders(dict.toastBatchRedeemed), `${locale}.toastBatchRedeemed`).toEqual(['{count}']);
      expect(extractPlaceholders(dict.apiCollabsSummary), `${locale}.apiCollabsSummary`).toEqual(['{active}', '{upcoming}']);
      expect(extractPlaceholders(dict.collabPeriodOngoing), `${locale}.collabPeriodOngoing`).toEqual(['{start}']);
      expect(extractPlaceholders(dict.collabPeriodStartsOn), `${locale}.collabPeriodStartsOn`).toEqual(['{start}']);
      expect(extractPlaceholders(dict.collabSaveAria), `${locale}.collabSaveAria`).toEqual(['{title}']);
      expect(extractPlaceholders(dict.collabUnsaveAria), `${locale}.collabUnsaveAria`).toEqual(['{title}']);
      expect(extractPlaceholders(dict.toastCollabSaved), `${locale}.toastCollabSaved`).toEqual(['{title}']);
      expect(extractPlaceholders(dict.toastCollabUnsaved), `${locale}.toastCollabUnsaved`).toEqual(['{title}']);
      expect(extractPlaceholders(dict.backupCollabsCount), `${locale}.backupCollabsCount`).toEqual(['{count}']);

      for (const key of baselineKeys as Array<keyof TranslationDict>) {
        const value = dict[key];
        expect(typeof value, `${locale}.${key} type`).toBe('string');
        expect(value.trim().length, `${locale}.${key} non-empty`).toBeGreaterThan(0);
        expect(value, `${locale}.${key} trimmed`).toBe(value.trim());
        expect(
          extractPlaceholders(value),
          `${locale}.${key} placeholders`
        ).toEqual(extractPlaceholders(YUE_HK[key]));
      }
    }
  });

  it('keeps yue-HK, zh-HK, zh-TW, and zh-CN distinct with accurate regional terminology', () => {
    expect(YUE_HK).not.toEqual(ZH_HK);
    expect(ZH_HK).not.toEqual(ZH_TW);
    expect(ZH_TW).not.toEqual(ZH_CN);
    expect(YUE_HK).not.toEqual(ZH_TW);

    const yueAll = Object.values(YUE_HK).join('\n');
    expect(yueAll).toContain('嘅');
    expect(yueAll).toContain('冇');
    expect(yueAll).toContain('唔');
    expect(yueAll).toContain('睇片');

    const zhHkAll = Object.values(ZH_HK).join('\n');
    expect(zhHkAll).toContain('網絡');
    expect(zhHkAll).toContain('私隱');
    expect(zhHkAll).toContain('帳戶');
    expect(zhHkAll).toContain('影片');
    expect(zhHkAll).not.toMatch(/[嘅冇唔喺咗佢睇搵]/);

    const zhTwAll = Object.values(ZH_TW).join('\n');
    expect(zhTwAll).toContain('網路');
    expect(zhTwAll).toContain('隱私');
    expect(zhTwAll).toContain('帳號');
    expect(zhTwAll).toContain('影片');

    const zhCnAll = Object.values(ZH_CN).join('\n');
    expect(zhCnAll).toContain('兑换码');
    expect(zhCnAll).toContain('网络');
    expect(zhCnAll).toContain('隐私');
    expect(zhCnAll).toContain('账号');
    expect(zhCnAll).toContain('视频');
  });
});

describe('dynamic per-locale loading', () => {
  it('loads only yue-HK initially and lazily loads each other locale on demand', async () => {
    expect(isLocaleLoaded('yue-HK')).toBe(true);
    expect(t('yue-HK', 'brandSubtitle')).toBe(LOCALE_DICTS['yue-HK'].brandSubtitle);

    const lazyLocales = LOCALE_ORDER.filter((loc): loc is Exclude<Locale, 'yue-HK'> => loc !== 'yue-HK');
    for (const loc of lazyLocales) {
      expect(isLocaleLoaded(loc), `${loc} initially unloaded`).toBe(false);
    }

    for (const loc of lazyLocales) {
      const [first, second] = await Promise.all([
        ensureLocaleLoaded(loc),
        ensureLocaleLoaded(loc),
      ]);
      expect(first).toBe(second);
      expect(isLocaleLoaded(loc), `${loc} loaded after ensureLocaleLoaded`).toBe(true);
      expect(t(loc, 'brandSubtitle')).toBe(LOCALE_DICTS[loc].brandSubtitle);
    }
  });
});

describe('resolveLocalizedNote', () => {
  it('returns null for missing or empty notes', () => {
    expect(resolveLocalizedNote(null, 'yue-HK')).toBeNull();
    expect(resolveLocalizedNote(undefined, 'en')).toBeNull();
    expect(resolveLocalizedNote({}, 'ja')).toBeNull();
  });

  it('returns exact locale matches when present', () => {
    const note: LocalizedNote = {
      yueHK: '廣東話備註',
      zhHK: '香港書面語備註',
      zhTW: '台灣備註',
      zhCN: '简体备注',
      zh: '通用中文備註',
      en: 'English note',
      ja: '日本語メモ',
      ko: '한국어 메모',
    };

    expect(resolveLocalizedNote(note, 'yue-HK')).toBe('廣東話備註');
    expect(resolveLocalizedNote(note, 'zh-HK')).toBe('香港書面語備註');
    expect(resolveLocalizedNote(note, 'zh-TW')).toBe('台灣備註');
    expect(resolveLocalizedNote(note, 'zh-CN')).toBe('简体备注');
    expect(resolveLocalizedNote(note, 'en')).toBe('English note');
    expect(resolveLocalizedNote(note, 'ja')).toBe('日本語メモ');
    expect(resolveLocalizedNote(note, 'ko')).toBe('한국어 메모');
  });

  it('falls back in the expected priority order per locale', () => {
    expect(resolveLocalizedNote({ zhHK: 'HK', zh: 'ZH' }, 'yue-HK')).toBe('HK');
    expect(resolveLocalizedNote({ zh: 'ZH', zhTW: 'TW' }, 'yue-HK')).toBe('ZH');
    expect(resolveLocalizedNote({ zhTW: 'TW', en: 'EN' }, 'yue-HK')).toBe('TW');
    expect(resolveLocalizedNote({ en: 'EN', zhCN: 'CN' }, 'yue-HK')).toBe('EN');

    expect(resolveLocalizedNote({ zh: 'ZH', yueHK: 'YUE' }, 'zh-HK')).toBe('ZH');
    expect(resolveLocalizedNote({ yueHK: 'YUE', zhTW: 'TW' }, 'zh-HK')).toBe('YUE');

    expect(resolveLocalizedNote({ zh: 'ZH', zhHK: 'HK' }, 'zh-TW')).toBe('ZH');
    expect(resolveLocalizedNote({ zhHK: 'HK', yueHK: 'YUE' }, 'zh-TW')).toBe('HK');

    expect(resolveLocalizedNote({ zh: 'ZH', en: 'EN' }, 'zh-CN')).toBe('ZH');
    expect(resolveLocalizedNote({ en: 'EN', zhTW: 'TW' }, 'zh-CN')).toBe('EN');

    expect(resolveLocalizedNote({ zh: 'ZH', zhHK: 'HK' }, 'en')).toBe('ZH');
    expect(resolveLocalizedNote({ en: 'EN', zh: 'ZH' }, 'ja')).toBe('EN');
    expect(resolveLocalizedNote({ zh: 'ZH', ko: 'KO' }, 'ja')).toBe('ZH');
    expect(resolveLocalizedNote({ en: 'EN', zh: 'ZH' }, 'ko')).toBe('EN');
    expect(resolveLocalizedNote({ zh: 'ZH', ja: 'JA' }, 'ko')).toBe('ZH');
  });
});

describe('locale config helpers', () => {
  it('maps country codes to canonical locales with yue-HK default', () => {
    expect(mapCountryToLocale('HK')).toBe('yue-HK');
    expect(mapCountryToLocale('hk')).toBe('yue-HK');
    expect(mapCountryToLocale('MO')).toBe('yue-HK');
    expect(mapCountryToLocale('TW')).toBe('zh-TW');
    expect(mapCountryToLocale('CN')).toBe('zh-CN');
    expect(mapCountryToLocale('JP')).toBe('ja');
    expect(mapCountryToLocale('KR')).toBe('ko');

    for (const country of ['US', 'GB', 'CA', 'AU', 'SG', 'MY', 'DE']) {
      expect(mapCountryToLocale(country), country).toBe('en');
    }

    for (const invalid of [null, undefined, '', 'XX', 'T1', 'INVALID', '12']) {
      expect(mapCountryToLocale(invalid), String(invalid)).toBe('yue-HK');
    }
  });

  it('normalizes stored locales including legacy zh-Hant', () => {
    expect(normalizeStoredLocale('zh-Hant')).toBe('yue-HK');
    for (const locale of LOCALE_ORDER) {
      expect(normalizeStoredLocale(locale)).toBe(locale);
    }
    expect(normalizeStoredLocale('fr')).toBeNull();
    expect(normalizeStoredLocale('')).toBeNull();
    expect(normalizeStoredLocale(null)).toBeNull();
    expect(normalizeStoredLocale(123)).toBeNull();
  });
});

describe('detectVisitorGeo fallback chain', () => {
  it('returns cloudflare result immediately when /api/geo responds with valid JSON country', async () => {
    const fetchImpl = vi.fn<typeof fetch>().mockResolvedValueOnce(
      makeJsonResponse({ country: 'JP', source: 'cloudflare' })
    );

    const result = await detectVisitorGeo({ bypassCache: true, fetchImpl });

    expect(result).toEqual({ country: 'JP', source: 'cloudflare' });
    expect(fetchImpl).toHaveBeenCalledTimes(1);
    expect(fetchImpl.mock.calls[0]?.[0]).toBe('/api/geo');
  });

  it('falls back to api.country.is when /api/geo returns 404', async () => {
    const fetchImpl = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(new Response('Not found', { status: 404 }))
      .mockResolvedValueOnce(makeJsonResponse({ country: 'TW' }));

    const result = await detectVisitorGeo({ bypassCache: true, fetchImpl });

    expect(result).toEqual({ country: 'TW', source: 'country-is' });
    expect(fetchImpl).toHaveBeenCalledTimes(2);
    expect(fetchImpl.mock.calls[1]?.[0]).toBe('https://api.country.is/');
  });

  it('falls back to api.country.is when /api/geo returns 200 text/html', async () => {
    const fetchImpl = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(
        new Response('<html><body>SPA</body></html>', {
          status: 200,
          headers: { 'Content-Type': 'text/html; charset=utf-8' },
        })
      )
      .mockResolvedValueOnce(makeJsonResponse({ country: 'TW' }));

    const result = await detectVisitorGeo({ bypassCache: true, fetchImpl });

    expect(result).toEqual({ country: 'TW', source: 'country-is' });
    expect(fetchImpl).toHaveBeenCalledTimes(2);
    expect(fetchImpl.mock.calls[1]?.[0]).toBe('https://api.country.is/');
  });

  it('falls back to geojs when /api/geo returns null country and api.country.is rejects', async () => {
    const fetchImpl = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(
        makeJsonResponse({ country: null, source: 'cloudflare' })
      )
      .mockRejectedValueOnce(new Error('network error'))
      .mockResolvedValueOnce(makeJsonResponse({ country: 'KR' }));

    const result = await detectVisitorGeo({ bypassCache: true, fetchImpl });

    expect(result).toEqual({ country: 'KR', source: 'geojs' });
    expect(fetchImpl).toHaveBeenCalledTimes(3);
    expect(fetchImpl.mock.calls[2]?.[0]).toBe(
      'https://get.geojs.io/v1/ip/country.json'
    );
  });

  it('returns fallback when all three endpoints fail', async () => {
    const fetchImpl = vi
      .fn<typeof fetch>()
      .mockRejectedValueOnce(new Error('api geo down'))
      .mockRejectedValueOnce(new Error('country.is down'))
      .mockResolvedValueOnce(new Response('Server error', { status: 500 }));

    const result = await detectVisitorGeo({ bypassCache: true, fetchImpl });

    expect(result).toEqual({ country: null, source: 'fallback' });
    expect(fetchImpl).toHaveBeenCalledTimes(3);
  });
});

describe('Cloudflare Pages Function functions/api/geo.js', () => {
  it('returns normalized country from request.cf.country with no-store JSON headers', async () => {
    const response = onRequestGet({
      request: {
        cf: { country: 'hk' },
        headers: new Headers(),
      },
    });

    expect(response.status).toBe(200);
    expect(response.headers.get('Cache-Control')).toBe('no-store, max-age=0');
    expect(response.headers.get('Content-Type')).toContain('application/json');
    expect(await response.json()).toEqual({
      country: 'HK',
      source: 'cloudflare',
    });
  });

  it('falls back to CF-IPCountry header when request.cf is missing', async () => {
    const response = onRequestGet({
      request: {
        headers: new Headers({ 'CF-IPCountry': 'jp' }),
      },
    });

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      country: 'JP',
      source: 'cloudflare',
    });
  });

  it('filters out XX and T1 country codes', async () => {
    const xxResponse = onRequestGet({
      request: {
        cf: { country: 'XX' },
        headers: new Headers(),
      },
    });
    expect(await xxResponse.json()).toEqual({
      country: null,
      source: 'cloudflare',
    });

    const t1Response = onRequestGet({
      request: {
        headers: new Headers({ 'CF-IPCountry': 'T1' }),
      },
    });
    expect(await t1Response.json()).toEqual({
      country: null,
      source: 'cloudflare',
    });
  });
});
