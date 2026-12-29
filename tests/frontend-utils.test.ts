import { describe, expect, it } from 'vitest';
import { GAME_GUIDE_STEPS } from '../src/config/gameGuides';
import { buildRedeemUrl, GAME_ORDER, makeCodeKey } from '../src/config/games';
import { ensureLocaleLoaded } from '../src/data/i18n';
import { extractPremiumAmount, isPremiumReward, localizeReward } from '../src/data/rewards';
import { validateBackupJson } from '../src/hooks/useRedeemed';
import type { CollabsDataset, FlattenedCodeEntry, Locale, QuestsDataset } from '../src/types';
import { getCollabsApiStatus, getQuestsApiStatus } from '../src/utils/apiStatus';
import {
  hydrateCodesDataset,
  hydrateCollabsDataset,
  hydrateQuestsDataset,
} from '../src/utils/compactData';
import { formatMonthDay, getExpiryInfo, isCodeExpiredByClock } from '../src/utils/date';
import { buildRouteHash, parseRouteHash } from '../src/utils/routing';
import {
  getRestrictedServerBadgeLabel,
  isCodeCompatibleWithServer,
  normalizeServerFilter,
  sortVisibleCodes,
} from '../src/utils/server';

const ALL_LOCALES: readonly Locale[] = [
  'yue-HK',
  'zh-HK',
  'zh-TW',
  'zh-CN',
  'en',
  'ja',
  'ko',
];

describe('frontend utility helpers', () => {
  it('builds verified official redeem URLs with locale and URL encoding for all 7 games', () => {
    for (const locale of ['yue-HK', 'zh-HK', 'zh-TW', 'zh-CN'] as const) {
      expect(buildRedeemUrl('genshin', 'GENSHINGIFT', locale)).toBe(
        'https://genshin.hoyoverse.com/zh-tw/gift?code=GENSHINGIFT'
      );
    }
    expect(buildRedeemUrl('genshin', 'GENSHINGIFT', 'en')).toBe(
      'https://genshin.hoyoverse.com/en/gift?code=GENSHINGIFT'
    );
    expect(buildRedeemUrl('genshin', 'GENSHINGIFT', 'ja')).toBe(
      'https://genshin.hoyoverse.com/ja/gift?code=GENSHINGIFT'
    );
    expect(buildRedeemUrl('genshin', 'GENSHINGIFT', 'ko')).toBe(
      'https://genshin.hoyoverse.com/ko/gift?code=GENSHINGIFT'
    );

    for (const locale of ALL_LOCALES) {
      expect(buildRedeemUrl('hsr', 'STARRAILGIFT', locale)).toBe(
        'https://hsr.hoyoverse.com/gift?code=STARRAILGIFT'
      );
    }

    for (const locale of ['yue-HK', 'zh-HK', 'zh-TW'] as const) {
      expect(buildRedeemUrl('zzz', 'ZENLESSGIFT', locale)).toBe(
        'https://zenless.hoyoverse.com/redemption/gift?lang=zh-tw&code=ZENLESSGIFT'
      );
    }
    expect(buildRedeemUrl('zzz', 'ZENLESSGIFT', 'zh-CN')).toBe(
      'https://zenless.hoyoverse.com/redemption/gift?lang=zh-cn&code=ZENLESSGIFT'
    );
    expect(buildRedeemUrl('zzz', 'ZENLESSGIFT', 'en')).toBe(
      'https://zenless.hoyoverse.com/redemption/gift?lang=en-us&code=ZENLESSGIFT'
    );
    expect(buildRedeemUrl('zzz', 'ZENLESSGIFT', 'ja')).toBe(
      'https://zenless.hoyoverse.com/redemption/gift?lang=ja-jp&code=ZENLESSGIFT'
    );
    expect(buildRedeemUrl('zzz', 'ZENLESSGIFT', 'ko')).toBe(
      'https://zenless.hoyoverse.com/redemption/gift?lang=ko-kr&code=ZENLESSGIFT'
    );

    for (const locale of ['yue-HK', 'zh-HK', 'zh-TW'] as const) {
      expect(buildRedeemUrl('petit-planet', 'PTPL COZY&1', locale)).toBe(
        'https://planet.hoyoverse.com/zh-tw/redeem?code=PTPL%20COZY%261'
      );
    }
    expect(buildRedeemUrl('petit-planet', 'PTPL COZY&1', 'zh-CN')).toBe(
      'https://planet.hoyoverse.com/zh-cn/redeem?code=PTPL%20COZY%261'
    );
    expect(buildRedeemUrl('petit-planet', 'XBGD1204', 'en')).toBe(
      'https://planet.hoyoverse.com/en-us/redeem?code=XBGD1204'
    );
    expect(buildRedeemUrl('petit-planet', 'XBGD1204', 'ja')).toBe(
      'https://planet.hoyoverse.com/ja-jp/redeem?code=XBGD1204'
    );
    expect(buildRedeemUrl('petit-planet', 'XBGD1204', 'ko')).toBe(
      'https://planet.hoyoverse.com/ko-kr/redeem?code=XBGD1204'
    );

    // Honkai Impact 3rd (in-game redemption only, no ?code=)
    for (const locale of ['yue-HK', 'zh-HK', 'zh-TW'] as const) {
      const url = buildRedeemUrl('hi3', 'HI3TESTCODE', locale);
      expect(url).toBe('https://honkaiimpact3.hoyoverse.com/tw/zh-tw/home');
      expect(url).not.toContain('?code=');
    }
    expect(buildRedeemUrl('hi3', 'HI3TESTCODE', 'zh-CN')).toBe(
      'https://honkaiimpact3.hoyoverse.com/global/zh-cn/home'
    );
    expect(buildRedeemUrl('hi3', 'HI3TESTCODE', 'en')).toBe(
      'https://honkaiimpact3.hoyoverse.com/global/en-us/home'
    );
    expect(buildRedeemUrl('hi3', 'HI3TESTCODE', 'ja')).toBe(
      'https://honkaiimpact3.hoyoverse.com/jp/ja-jp/home'
    );
    expect(buildRedeemUrl('hi3', 'HI3TESTCODE', 'ko')).toBe(
      'https://honkaiimpact3.hoyoverse.com/kr/ko-kr/home'
    );

    // Tears of Themis (web-paste portal, no ?code=)
    for (const locale of ALL_LOCALES) {
      const url = buildRedeemUrl('tot', 'TOTTESTCODE', locale);
      expect(url).toBe('https://tot.hoyoverse.com/gift/');
      expect(url).not.toContain('?code=');
    }

    // Honkai: Nexus Anima (coming soon official site, no ?code=)
    for (const locale of ['yue-HK', 'zh-HK', 'zh-TW'] as const) {
      const url = buildRedeemUrl('hna', 'HNATESTCODE', locale);
      expect(url).toBe('https://hna.hoyoverse.com/zh-tw');
      expect(url).not.toContain('?code=');
    }
    expect(buildRedeemUrl('hna', 'HNATESTCODE', 'zh-CN')).toBe(
      'https://hna.hoyoverse.com/zh-cn'
    );
    expect(buildRedeemUrl('hna', 'HNATESTCODE', 'en')).toBe(
      'https://hna.hoyoverse.com/en-us'
    );
    expect(buildRedeemUrl('hna', 'HNATESTCODE', 'ja')).toBe(
      'https://hna.hoyoverse.com/ja-jp'
    );
    expect(buildRedeemUrl('hna', 'HNATESTCODE', 'ko')).toBe(
      'https://hna.hoyoverse.com/ko-kr'
    );
  });

  it('normalizes canonical redeemed keys across games', () => {
    expect(makeCodeKey('genshin', ' genshingift ')).toBe('genshin:GENSHINGIFT');
    expect(makeCodeKey('petit-planet', 'xbgd1204')).toBe('petit-planet:XBGD1204');
    expect(makeCodeKey('hi3', ' hi3gift ')).toBe('hi3:HI3GIFT');
    expect(makeCodeKey('tot', 'totgift')).toBe('tot:TOTGIFT');
    expect(makeCodeKey('hna', ' hnagift ')).toBe('hna:HNAGIFT');
  });

  it('localizes rewards across all 7 locales for all games with reward codes', () => {
    for (const locale of ['yue-HK', 'zh-HK', 'zh-TW'] as const) {
      expect(localizeReward('Primogem ×60', locale)).toBe('原石 ×60');
      expect(localizeReward('Stellar Jade ×50', locale)).toBe('星瓊 ×50');
      expect(localizeReward('Polychrome ×60', locale)).toBe('菲林 ×60');
      expect(localizeReward('Curio Sea Whistle ×5', locale)).toBe('奇物海哨 ×5');
      expect(localizeReward('Lucasprout ×100', locale)).toBe('露芽 ×100');
      expect(localizeReward('Dough ×50', locale)).toBe('麵團 ×50');
      expect(localizeReward('Crystals ×60', locale)).toBe('水晶 ×60');
      expect(localizeReward('Asterite ×500', locale)).toBe('星石 ×500');
      expect(localizeReward('Stamina Potion ×1', locale)).toBe('體力藥水 ×1');
      expect(localizeReward('HOHO Vacation Tickets ×4', locale)).toBe('吼吼休假券 ×4');
      expect(localizeReward('S-Chip ×240', locale)).toBe('未名晶片 ×240');
      expect(localizeReward('S-Chip 60', locale)).toBe('未名晶片 ×60');
      expect(localizeReward('Stellin ×10,000', locale)).toBe('未名幣 ×10,000');
      expect(localizeReward('Tears of Themis - Limited ×1', locale)).toBe('女神之淚·限時 ×1');
    }

    expect(localizeReward('Primogem ×60', 'zh-CN')).toBe('原石 ×60');
    expect(localizeReward('Stellar Jade ×50', 'zh-CN')).toBe('星琼 ×50');
    expect(localizeReward('Polychrome ×60', 'zh-CN')).toBe('菲林 ×60');
    expect(localizeReward('Curio Sea Whistle ×5', 'zh-CN')).toBe('奇物海哨 ×5');
    expect(localizeReward('Lucasprout ×100', 'zh-CN')).toBe('露芽 ×100');
    expect(localizeReward('Dough ×50', 'zh-CN')).toBe('面团 ×50');
    expect(localizeReward('Crystals ×60', 'zh-CN')).toBe('水晶 ×60');
    expect(localizeReward('Asterite ×500', 'zh-CN')).toBe('星石 ×500');
    expect(localizeReward('Stamina Potion ×1', 'zh-CN')).toBe('体力药水 ×1');
    expect(localizeReward('HOHO Vacation Tickets ×4', 'zh-CN')).toBe('吼吼休假券 ×4');
    expect(localizeReward('S-Chip ×240', 'zh-CN')).toBe('未名晶片 ×240');
    expect(localizeReward('S-Chip 60', 'zh-CN')).toBe('未名晶片 ×60');
    expect(localizeReward('Stellin ×10,000', 'zh-CN')).toBe('未名币 ×10,000');
    expect(localizeReward('Tears of Themis - Limited ×1', 'zh-CN')).toBe('女神之泪·限时 ×1');

    expect(localizeReward('Primogem ×60', 'en')).toBe('Primogem ×60');
    expect(localizeReward('Stellar Jade ×50', 'en')).toBe('Stellar Jade ×50');
    expect(localizeReward('Polychrome ×60', 'en')).toBe('Polychrome ×60');
    expect(localizeReward('Lucasprout ×100', 'en')).toBe('Lucasprout ×100');
    expect(localizeReward('Curio Sea Whistle ×5', 'en')).toBe('Curio Sea Whistle ×5');
    expect(localizeReward('Dough ×50', 'en')).toBe('Dough ×50');
    expect(localizeReward('Crystals ×60', 'en')).toBe('Crystals ×60');
    expect(localizeReward('Asterite ×500', 'en')).toBe('Asterite ×500');
    expect(localizeReward('Stamina Potion ×1', 'en')).toBe('Stamina Potion ×1');
    expect(localizeReward('HOHO Vacation Tickets ×4', 'en')).toBe('HOHO Vacation Tickets ×4');
    expect(localizeReward('S-Chip ×240', 'en')).toBe('S-Chip ×240');
    expect(localizeReward('S-Chip 60', 'en')).toBe('S-Chip ×60');
    expect(localizeReward('Stellin ×10,000', 'en')).toBe('Stellin ×10,000');
    expect(localizeReward('Tears of Themis - Limited ×1', 'en')).toBe('Tears of Themis - Limited ×1');

    expect(localizeReward('Primogem ×60', 'ja')).toBe('原石 ×60');
    expect(localizeReward('Stellar Jade ×50', 'ja')).toBe('星玉 ×50');
    expect(localizeReward('Polychrome ×60', 'ja')).toBe('ポリクローム ×60');
    expect(localizeReward('Lucasprout ×100', 'ja')).toBe('ルカの芽 ×100');
    expect(localizeReward('Curio Sea Whistle ×5', 'ja')).toBe('キュリオの海笛 ×5');
    expect(localizeReward('Dough ×50', 'ja')).toBe('コイン ×50');
    expect(localizeReward('Crystals ×60', 'ja')).toBe('水晶 ×60');
    expect(localizeReward('Asterite ×500', 'ja')).toBe('星石 ×500');
    expect(localizeReward('Stamina Potion ×1', 'ja')).toBe('スタミナ回復薬 ×1');
    expect(localizeReward('HOHO Vacation Tickets ×4', 'ja')).toBe('ホホバカンスチケット ×4');
    expect(localizeReward('S-Chip ×240', 'ja')).toBe('ステラウェハ ×240');
    expect(localizeReward('S-Chip 60', 'ja')).toBe('ステラウェハ ×60');
    expect(localizeReward('Stellin ×10,000', 'ja')).toBe('ステラコイン ×10,000');
    expect(localizeReward('Tears of Themis - Limited ×1', 'ja')).toBe('女神の涙・限定 ×1');

    expect(localizeReward('Primogem ×60', 'ko')).toBe('원석 ×60');
    expect(localizeReward('Stellar Jade ×50', 'ko')).toBe('성옥 ×50');
    expect(localizeReward('Polychrome ×60', 'ko')).toBe('폴리크롬 ×60');
    expect(localizeReward('Lucasprout ×100', 'ko')).toBe('루아 ×100');
    expect(localizeReward('Curio Sea Whistle ×5', 'ko')).toBe('큐리오 바다 휘슬 ×5');
    expect(localizeReward('Dough ×50', 'ko')).toBe('코인 ×50');
    expect(localizeReward('Crystals ×60', 'ko')).toBe('수정 ×60');
    expect(localizeReward('Asterite ×500', 'ko')).toBe('성석 ×500');
    expect(localizeReward('Stamina Potion ×1', 'ko')).toBe('체력 물약 ×1');
    expect(localizeReward('HOHO Vacation Tickets ×4', 'ko')).toBe('호호 휴가 티켓 ×4');
    expect(localizeReward('S-Chip ×240', 'ko')).toBe('미림 칩 ×240');
    expect(localizeReward('S-Chip 60', 'ko')).toBe('미림 칩 ×60');
    expect(localizeReward('Stellin ×10,000', 'ko')).toBe('미림 달러 ×10,000');
    expect(localizeReward('Tears of Themis - Limited ×1', 'ko')).toBe('여신의 눈물·한정 ×1');
  });

  it('identifies premium gacha currencies accurately across all games and scripts', () => {
    expect(isPremiumReward('Primogem ×60')).toBe(true);
    expect(isPremiumReward('Stellar Jade ×50')).toBe(true);
    expect(isPremiumReward('Polychrome ×20')).toBe(true);
    expect(isPremiumReward('Lucasprout ×100')).toBe(true);
    expect(isPremiumReward('Curio Sea Whistle ×5')).toBe(true);
    expect(isPremiumReward('Crystals ×60')).toBe(true);
    expect(isPremiumReward('S-Chip ×240')).toBe(true);
    expect(isPremiumReward('Tears of Themis - Limited ×1')).toBe(true);

    // Traditional & Simplified Chinese
    expect(isPremiumReward('星琼 ×50')).toBe(true);
    expect(isPremiumReward('纠缠之缘 ×1')).toBe(true);
    expect(isPremiumReward('星轨专票 ×1')).toBe(true);
    expect(isPremiumReward('加密母带 ×1')).toBe(true);
    expect(isPremiumReward('未名晶片 ×240')).toBe(true);

    // Japanese
    expect(isPremiumReward('原石 ×60')).toBe(true);
    expect(isPremiumReward('星玉 ×50')).toBe(true);
    expect(isPremiumReward('ポリクローム ×60')).toBe(true);
    expect(isPremiumReward('ルカの芽 ×100')).toBe(true);
    expect(isPremiumReward('キュリオの海笛 ×5')).toBe(true);
    expect(isPremiumReward('紡がれた運命 ×1')).toBe(true);
    expect(isPremiumReward('星軌専用チケット ×1')).toBe(true);
    expect(isPremiumReward('暗号化マスターテープ ×1')).toBe(true);
    expect(isPremiumReward('ステラウェハ ×120')).toBe(true);

    // Korean
    expect(isPremiumReward('원석 ×60')).toBe(true);
    expect(isPremiumReward('성옥 ×50')).toBe(true);
    expect(isPremiumReward('폴리크롬 ×60')).toBe(true);
    expect(isPremiumReward('루아 ×100')).toBe(true);
    expect(isPremiumReward('큐리오 바다 휘슬 ×5')).toBe(true);
    expect(isPremiumReward('뒤얽힌 인연 ×1')).toBe(true);
    expect(isPremiumReward('별의 궤도 전용티켓 ×1')).toBe(true);
    expect(isPremiumReward('암호화된 마스터 테이프 ×1')).toBe(true);
    expect(isPremiumReward('미림 칩 ×240')).toBe(true);
    expect(isPremiumReward('수정 ×60')).toBe(true);

    // Non-premium & HSR Lost Crystal exclusion guards
    expect(isPremiumReward('Mora ×20,000')).toBe(false);
    expect(isPremiumReward('Denny ×2,222')).toBe(false);
    expect(isPremiumReward('コイン ×50')).toBe(false);
    expect(isPremiumReward('코인 ×50')).toBe(false);
    expect(isPremiumReward('Lost Crystal ×3')).toBe(false);
    expect(isPremiumReward('유실된 수정 ×3')).toBe(false);

    expect(extractPremiumAmount('Primogem ×60')).toBe(60);
    expect(extractPremiumAmount('星琼 ×50')).toBe(50);
    expect(extractPremiumAmount('星玉 ×50')).toBe(50);
    expect(extractPremiumAmount('성옥 ×50')).toBe(50);
    expect(extractPremiumAmount('Crystals ×60')).toBe(60);
    expect(extractPremiumAmount('S-Chip ×240')).toBe(240);
    expect(extractPremiumAmount('Lost Crystal ×3')).toBe(0);
    expect(extractPremiumAmount('유실된 수정 ×3')).toBe(0);
    expect(extractPremiumAmount('Mora ×10,000')).toBe(0);
  });

  it('validates wrapped and raw backup JSON payloads cleanly', () => {
    const wrapped = validateBackupJson(
      JSON.stringify({
        app: 'HoYoCodeHub',
        version: 1,
        exportedAt: '2026-12-23T00:00:00.000Z',
        redeemed: {
          'genshin:genshingift': '2026-12-23T01:00:00.000Z',
          'petit-planet:XBGD1204': '2026-12-23T02:00:00.000Z',
          'hi3:hi3gift': '2026-12-23T02:10:00.000Z',
          'tot:totgift': '2026-12-23T02:20:00.000Z',
          'hna:hnagift': '2026-12-23T02:30:00.000Z',
          'unknown:BAD': '2026-12-23T03:00:00.000Z',
        },
      })
    );
    expect(wrapped?.redeemed).toEqual({
      'genshin:GENSHINGIFT': '2026-12-23T01:00:00.000Z',
      'petit-planet:XBGD1204': '2026-12-23T02:00:00.000Z',
      'hi3:HI3GIFT': '2026-12-23T02:10:00.000Z',
      'tot:TOTGIFT': '2026-12-23T02:20:00.000Z',
      'hna:HNAGIFT': '2026-12-23T02:30:00.000Z',
    });
    expect(wrapped && 'completedQuests' in wrapped).toBe(false);

    const withQuests = validateBackupJson(
      JSON.stringify({
        app: 'HoYoCodeHub',
        version: 1,
        exportedAt: '2026-12-24T00:00:00.000Z',
        redeemed: {
          'genshin:GENSHINGIFT': '2026-12-24T01:00:00.000Z',
        },
        completedQuests: {
          ' 13579 ': '2026-12-24T02:00:00.000Z',
          '': '2026-12-24T03:00:00.000Z',
          '   ': '2026-12-24T04:00:00.000Z',
          '24680': 12345,
          '99999': '2026-12-24T05:00:00.000Z',
        },
      })
    );
    expect(withQuests?.completedQuests).toEqual({
      '13579': '2026-12-24T02:00:00.000Z',
      '99999': '2026-12-24T05:00:00.000Z',
    });

    const withInvalidQuestsOnly = validateBackupJson(
      JSON.stringify({
        app: 'HoYoCodeHub',
        version: 1,
        redeemed: {},
        completedQuests: {
          '   ': 'bad',
          '123': null,
        },
      })
    );
    expect(withInvalidQuestsOnly && 'completedQuests' in withInvalidQuestsOnly).toBe(false);

    expect(wrapped && 'savedCollabs' in wrapped).toBe(false);

    const withCollabs = validateBackupJson(
      JSON.stringify({
        app: 'HoYoCodeHub',
        version: 1,
        exportedAt: '2026-12-25T00:00:00.000Z',
        redeemed: {
          'hsr:STARRAILGIFT': '2026-12-25T01:00:00.000Z',
        },
        savedCollabs: {
          ' collab-1 ': '2026-12-25T02:00:00.000Z',
          '': '2026-12-25T03:00:00.000Z',
          '   ': '2026-12-25T04:00:00.000Z',
          'collab-bad': 123,
          'collab-2': '2026-12-25T05:00:00.000Z',
        },
      })
    );
    expect(withCollabs?.savedCollabs).toEqual({
      'collab-1': '2026-12-25T02:00:00.000Z',
      'collab-2': '2026-12-25T05:00:00.000Z',
    });

    const withInvalidCollabsOnly = validateBackupJson(
      JSON.stringify({
        app: 'HoYoCodeHub',
        version: 1,
        redeemed: {},
        savedCollabs: {
          '  ': 'bad',
          badVal: false,
        },
      })
    );
    expect(withInvalidCollabsOnly && 'savedCollabs' in withInvalidCollabsOnly).toBe(false);

    expect(validateBackupJson('not json')).toBeNull();
  });

  it('parses and builds hash routes with desktop home / mobile codes defaults', () => {
    expect(parseRouteHash('', true)).toEqual({ page: 'home', game: 'all' });
    expect(parseRouteHash('#/', false)).toEqual({ page: 'codes', game: 'all' });
    expect(parseRouteHash('#/home', false)).toEqual({ page: 'home', game: 'all' });
    expect(parseRouteHash('#/codes', true)).toEqual({ page: 'codes', game: 'all' });
    expect(parseRouteHash('#/codes/petit-planet', true)).toEqual({
      page: 'codes',
      game: 'petit-planet',
    });
    expect(parseRouteHash('#/codes/hi3', true)).toEqual({ page: 'codes', game: 'hi3' });
    expect(parseRouteHash('#/codes/tot', true)).toEqual({ page: 'codes', game: 'tot' });
    expect(parseRouteHash('#/codes/hna', true)).toEqual({ page: 'codes', game: 'hna' });
    expect(parseRouteHash('#/codes/unknown', true)).toEqual({ page: 'codes', game: 'all' });
    expect(parseRouteHash('#/quests', true)).toEqual({ page: 'quests', game: 'all' });
    expect(parseRouteHash('#/quests/genshin', false)).toEqual({ page: 'quests', game: 'genshin' });
    expect(parseRouteHash('#/quests/unknown', true)).toEqual({ page: 'quests', game: 'all' });
    expect(parseRouteHash('#/collabs', true)).toEqual({ page: 'collabs', game: 'all' });
    expect(parseRouteHash('#/collabs/hsr', false)).toEqual({ page: 'collabs', game: 'hsr' });
    expect(parseRouteHash('#/collabs/unknown', true)).toEqual({ page: 'collabs', game: 'all' });
    expect(buildRouteHash('home', 'all')).toBe('#/home');
    expect(buildRouteHash('codes', 'all')).toBe('#/codes');
    expect(buildRouteHash('codes', 'hsr')).toBe('#/codes/hsr');
    expect(buildRouteHash('codes', 'hi3')).toBe('#/codes/hi3');
    expect(buildRouteHash('codes', 'tot')).toBe('#/codes/tot');
    expect(buildRouteHash('codes', 'hna')).toBe('#/codes/hna');
    expect(buildRouteHash('quests', 'all')).toBe('#/quests');
    expect(buildRouteHash('quests', 'genshin')).toBe('#/quests/genshin');
    expect(buildRouteHash('collabs', 'all')).toBe('#/collabs');
    expect(buildRouteHash('collabs', 'hsr')).toBe('#/collabs/hsr');
  });

  it('derives overall quests API status from sourceDetails with sourceStatus fallback', () => {
    const makeDataset = (
      sourceStatus: Record<string, string>,
      discordquest?: 'ok' | 'partial' | 'unavailable' | 'seed',
      aamiaa?: 'ok' | 'partial' | 'unavailable' | 'seed'
    ): QuestsDataset => ({
      schemaVersion: 1,
      updatedAt: '2026-12-24T00:00:00.000Z',
      sourceStatus,
      ...(discordquest && aamiaa
        ? {
            sourceDetails: {
              discordquest: {
                status: discordquest,
                endpoint: 'https://example.invalid/dq',
                totalCatalogCount: 10,
                hoyoMatchedCount: 2,
                latencyMs: 120,
              },
              aamiaa: {
                status: aamiaa,
                endpoint: 'https://example.invalid/aamiaa',
                totalCatalogCount: 8,
                hoyoMatchedCount: 2,
                latencyMs: 90,
              },
              manual: { overrideCount: 0, forceExpireCount: 0 },
            },
          }
        : {}),
      quests: [],
    });

    expect(getQuestsApiStatus(null)).toBe('seed');
    expect(getQuestsApiStatus(makeDataset({}))).toBe('seed');
    expect(getQuestsApiStatus(makeDataset({}, 'seed', 'seed'))).toBe('seed');
    expect(getQuestsApiStatus(makeDataset({}, 'ok', 'ok'))).toBe('ok');
    expect(getQuestsApiStatus(makeDataset({}, 'ok', 'unavailable'))).toBe('partial');
    expect(getQuestsApiStatus(makeDataset({}, 'partial', 'unavailable'))).toBe('partial');
    expect(getQuestsApiStatus(makeDataset({}, 'unavailable', 'unavailable'))).toBe('unavailable');
    expect(getQuestsApiStatus(makeDataset({ discordquest: 'ok', aamiaa: 'ok' }))).toBe('ok');
    expect(getQuestsApiStatus(makeDataset({ discordquest: 'ok', aamiaa: 'unavailable' }))).toBe(
      'partial'
    );
  });

  it('derives overall collabs API status from sourceDetails with sourceStatus fallback', () => {
    const makeCollabsDataset = (
      sourceStatus: Record<string, string>,
      newsStatus?: 'ok' | 'partial' | 'unavailable' | 'seed'
    ): CollabsDataset => ({
      schemaVersion: 1,
      updatedAt: '2026-12-25T00:00:00.000Z',
      sourceStatus,
      ...(newsStatus
        ? {
            sourceDetails: {
              'hoyoverse-news': {
                status: newsStatus,
                endpoint: 'https://example.invalid/news',
                okGames: 6,
                totalGames: 7,
                scannedPosts: 40,
                matchedCollabs: 4,
                avgLatencyMs: 140,
              },
              manual: { overrideCount: 0, forceExpireCount: 0 },
            },
          }
        : {}),
      collabs: [],
    });

    expect(getCollabsApiStatus(null)).toBe('seed');
    expect(getCollabsApiStatus(makeCollabsDataset({}))).toBe('seed');
    expect(getCollabsApiStatus(makeCollabsDataset({}, 'seed'))).toBe('seed');
    expect(getCollabsApiStatus(makeCollabsDataset({}, 'ok'))).toBe('ok');
    expect(getCollabsApiStatus(makeCollabsDataset({}, 'partial'))).toBe('partial');
    expect(getCollabsApiStatus(makeCollabsDataset({}, 'unavailable'))).toBe('unavailable');
    expect(getCollabsApiStatus(makeCollabsDataset({ 'hoyoverse-news': 'ok' }))).toBe('ok');
    expect(getCollabsApiStatus(makeCollabsDataset({ 'hoyoverse-news': 'partial' }))).toBe(
      'partial'
    );
  });

  it('formats month/day labels safely across locales and handles invalid inputs', () => {
    expect(formatMonthDay(null, 'en')).toBe('');
    expect(formatMonthDay('invalid-date', 'en')).toBe('');
    expect(formatMonthDay('2026-12-31T12:00:00.000Z', 'en')).toBe('12/31');
    expect(formatMonthDay('2026-12-31T12:00:00.000Z', 'zh-HK')).toBe('31/12');
    expect(formatMonthDay('2026-12-31T12:00:00.000Z', 'zh-TW')).toBe('12/31');
    expect(formatMonthDay('2026-12-31T12:00:00.000Z', 'ja')).toBe('12/31');
  });

  it('computes expiry urgency and clock-based expiration accurately', () => {
    const nowMs = Date.parse('2026-12-24T12:00:00.000Z');

    expect(getExpiryInfo(null, nowMs)).toEqual({ isSoon: false, hoursLeft: null, daysLeft: null });
    expect(getExpiryInfo('not-a-date', nowMs)).toEqual({
      isSoon: false,
      hoursLeft: null,
      daysLeft: null,
    });
    expect(getExpiryInfo('2026-12-24T12:00:00.000Z', nowMs)).toEqual({
      isSoon: true,
      hoursLeft: 0,
      daysLeft: 0,
    });
    expect(getExpiryInfo('2026-12-24T11:00:00.000Z', nowMs)).toEqual({
      isSoon: true,
      hoursLeft: 0,
      daysLeft: 0,
    });
    expect(getExpiryInfo('2026-12-25T00:00:00.000Z', nowMs)).toEqual({
      isSoon: true,
      hoursLeft: 12,
      daysLeft: 1,
    });
    expect(getExpiryInfo('2026-12-26T12:00:00.000Z', nowMs)).toEqual({
      isSoon: true,
      hoursLeft: 48,
      daysLeft: 2,
    });
    expect(getExpiryInfo('2026-12-27T12:00:00.000Z', nowMs)).toEqual({
      isSoon: false,
      hoursLeft: 72,
      daysLeft: 3,
    });

    expect(
      isCodeExpiredByClock({ status: 'expired', permanent: false, expiresAt: null }, nowMs)
    ).toBe(true);
    expect(
      isCodeExpiredByClock(
        { status: 'active', permanent: true, expiresAt: '2026-01-01T00:00:00.000Z' },
        nowMs
      )
    ).toBe(false);
    expect(
      isCodeExpiredByClock({ status: 'active', permanent: false, expiresAt: null }, nowMs)
    ).toBe(false);
    expect(
      isCodeExpiredByClock({ status: 'active', permanent: false, expiresAt: 'invalid' }, nowMs)
    ).toBe(false);
    expect(
      isCodeExpiredByClock(
        { status: 'active', permanent: false, expiresAt: '2026-12-24T12:00:00.000Z' },
        nowMs
      )
    ).toBe(true);
    expect(
      isCodeExpiredByClock(
        { status: 'active', permanent: false, expiresAt: '2026-12-24T11:59:59.000Z' },
        nowMs
      )
    ).toBe(true);
    expect(
      isCodeExpiredByClock(
        { status: 'active', permanent: false, expiresAt: '2026-12-24T12:00:01.000Z' },
        nowMs
      )
    ).toBe(false);
  });

  it('normalizes stored server filter values safely with fallback to all', () => {
    expect(normalizeServerFilter('all')).toBe('all');
    expect(normalizeServerFilter('SEA')).toBe('SEA');
    expect(normalizeServerFilter('SAR')).toBe('SAR');
    expect(normalizeServerFilter('NA')).toBe('NA');
    expect(normalizeServerFilter('EU')).toBe('EU');
    expect(normalizeServerFilter('CN')).toBe('CN');
    expect(normalizeServerFilter('GLOBAL')).toBe('all');
    expect(normalizeServerFilter('ALL')).toBe('all');
    expect(normalizeServerFilter('jp')).toBe('all');
    expect(normalizeServerFilter(undefined)).toBe('all');
    expect(normalizeServerFilter(null)).toBe('all');
    expect(normalizeServerFilter(123)).toBe('all');
  });

  it('matches code compatibility with server filters without hiding unlisted entries', () => {
    expect(isCodeCompatibleWithServer({}, 'SEA')).toBe(true);
    expect(isCodeCompatibleWithServer({ servers: [] }, 'CN')).toBe(true);
    expect(isCodeCompatibleWithServer({ servers: ['ALL'] }, 'CN')).toBe(true);
    expect(isCodeCompatibleWithServer({ servers: ['ALL'] }, 'NA')).toBe(true);
    expect(isCodeCompatibleWithServer({ servers: ['GLOBAL'] }, 'SEA')).toBe(true);
    expect(isCodeCompatibleWithServer({ servers: ['GLOBAL'] }, 'SAR')).toBe(true);
    expect(isCodeCompatibleWithServer({ servers: ['GLOBAL'] }, 'NA')).toBe(true);
    expect(isCodeCompatibleWithServer({ servers: ['GLOBAL'] }, 'EU')).toBe(true);
    expect(isCodeCompatibleWithServer({ servers: ['GLOBAL'] }, 'CN')).toBe(false);
    expect(isCodeCompatibleWithServer({ servers: ['CN'] }, 'CN')).toBe(true);
    expect(isCodeCompatibleWithServer({ servers: ['CN'] }, 'SEA')).toBe(false);
    expect(isCodeCompatibleWithServer({ servers: ['NA', 'EU'] }, 'NA')).toBe(true);
    expect(isCodeCompatibleWithServer({ servers: ['NA', 'EU'] }, 'EU')).toBe(true);
    expect(isCodeCompatibleWithServer({ servers: ['NA', 'EU'] }, 'SEA')).toBe(false);
    expect(isCodeCompatibleWithServer({ servers: ['CN'] }, 'all')).toBe(true);
  });

  it('formats restricted server badge labels and suppresses ALL/GLOBAL badges', async () => {
    await Promise.all([ensureLocaleLoaded('zh-HK'), ensureLocaleLoaded('en')]);
    expect(getRestrictedServerBadgeLabel({ servers: ['ALL'], regional: true }, 'en')).toBeNull();
    expect(getRestrictedServerBadgeLabel({ servers: ['GLOBAL'], regional: true }, 'zh-HK')).toBeNull();
    expect(getRestrictedServerBadgeLabel({ servers: ['CN'], regional: true }, 'zh-HK')).toBe('國服限定');
    expect(getRestrictedServerBadgeLabel({ servers: ['CN'], regional: true }, 'en')).toBe('CN only');
    expect(getRestrictedServerBadgeLabel({ servers: ['SEA'], regional: true }, 'en')).toBe('SEA only');
    expect(getRestrictedServerBadgeLabel({ servers: ['SAR'], regional: true }, 'en')).toBe('TW/HK/MO');
    expect(getRestrictedServerBadgeLabel({ servers: ['NA'], regional: true }, 'en')).toBe('NA only');
    expect(getRestrictedServerBadgeLabel({ servers: ['EU'], regional: true }, 'en')).toBe('EU only');
    expect(getRestrictedServerBadgeLabel({ servers: ['NA', 'EU'], regional: true }, 'en')).toBe('NA / EU');
    expect(getRestrictedServerBadgeLabel({ regional: true }, 'en')).toBe('Regional');
    expect(getRestrictedServerBadgeLabel({ regional: false }, 'en')).toBeNull();
  });

  it('sorts visible codes by expiry-soon and newest without mutating the input array', () => {
    const makeCode = (
      code: string,
      overrides: Partial<FlattenedCodeEntry> = {}
    ): FlattenedCodeEntry => ({
      gameId: 'genshin',
      key: `genshin:${code}`,
      code,
      status: 'active',
      rewards: [],
      sources: ['test'],
      permanent: false,
      regional: false,
      firstSeenAt: '2026-12-20T00:00:00.000Z',
      expiresAt: null,
      expiredAt: null,
      note: null,
      ...overrides,
    });

    const input: FlattenedCodeEntry[] = [
      makeCode('PERM_OLD', { permanent: true, firstSeenAt: '2026-12-01T00:00:00.000Z' }),
      makeCode('UNDATED_NEW', { firstSeenAt: '2026-12-24T00:00:00.000Z' }),
      makeCode('UNDATED_TIE_B', { firstSeenAt: '2026-12-22T00:00:00.000Z' }),
      makeCode('UNDATED_TIE_A', { firstSeenAt: '2026-12-22T00:00:00.000Z' }),
      makeCode('EXP_LATER', {
        expiresAt: '2026-12-30T00:00:00.000Z',
        firstSeenAt: '2026-12-23T00:00:00.000Z',
      }),
      makeCode('EXP_SOON', {
        expiresAt: '2026-12-26T00:00:00.000Z',
        firstSeenAt: '2026-12-21T00:00:00.000Z',
      }),
      makeCode('PERM_NEW', { permanent: true, firstSeenAt: '2026-12-25T00:00:00.000Z' }),
    ];
    const snapshot = input.map((c) => c.code);

    const byExpiry = sortVisibleCodes(input, 'expiry-soon').map((c) => c.code);
    expect(byExpiry).toEqual([
      'EXP_SOON',
      'EXP_LATER',
      'UNDATED_NEW',
      'UNDATED_TIE_A',
      'UNDATED_TIE_B',
      'PERM_NEW',
      'PERM_OLD',
    ]);

    const byNewest = sortVisibleCodes(input, 'newest').map((c) => c.code);
    expect(byNewest).toEqual([
      'PERM_NEW',
      'UNDATED_NEW',
      'EXP_LATER',
      'UNDATED_TIE_A',
      'UNDATED_TIE_B',
      'EXP_SOON',
      'PERM_OLD',
    ]);

    // Tie-breaker on newest with same firstSeenAt: valid expiry ascending before undated
    const tieInput: FlattenedCodeEntry[] = [
      makeCode('SAME_UNDATED', { firstSeenAt: '2026-12-24T00:00:00.000Z' }),
      makeCode('SAME_LATER', {
        firstSeenAt: '2026-12-24T00:00:00.000Z',
        expiresAt: '2026-12-31T00:00:00.000Z',
      }),
      makeCode('SAME_SOONER', {
        firstSeenAt: '2026-12-24T00:00:00.000Z',
        expiresAt: '2026-12-27T00:00:00.000Z',
      }),
    ];
    expect(sortVisibleCodes(tieInput, 'newest').map((c) => c.code)).toEqual([
      'SAME_SOONER',
      'SAME_LATER',
      'SAME_UNDATED',
    ]);

    // Original input must remain unmutated
    expect(input.map((c) => c.code)).toEqual(snapshot);
  });

  it('provides clean GAME_GUIDE_STEPS coverage for all 7 games across all 7 locales', () => {
    expect(GAME_ORDER).toHaveLength(7);
    expect(Object.keys(GAME_GUIDE_STEPS).sort()).toEqual([...GAME_ORDER].sort());

    for (const gameId of GAME_ORDER) {
      const byLocale = GAME_GUIDE_STEPS[gameId];
      expect(Object.keys(byLocale).sort()).toEqual([...ALL_LOCALES].sort());

      for (const locale of ALL_LOCALES) {
        const steps = byLocale[locale];
        expect(Array.isArray(steps.web)).toBe(true);
        expect(Array.isArray(steps.inGame)).toBe(true);
        expect(steps.web.length + steps.inGame.length).toBeGreaterThan(0);

        for (const step of [...steps.web, ...steps.inGame]) {
          expect(typeof step).toBe('string');
          expect(step.trim().length).toBeGreaterThan(0);
        }

        if (gameId === 'hi3') {
          expect(steps.web).toEqual([]);
          expect(steps.inGame.length).toBeGreaterThan(0);
        } else if (gameId === 'tot' || gameId === 'hna') {
          expect(steps.web.length).toBeGreaterThan(0);
          expect(steps.inGame).toEqual([]);
        } else {
          expect(steps.web.length).toBeGreaterThan(0);
          expect(steps.inGame.length).toBeGreaterThan(0);
        }
      }
    }
  });

  it('hydrates compact codes, quests, and collabs datasets while preserving explicit values', () => {
    const hydratedCodes = hydrateCodesDataset({
      schemaVersion: 1,
      updatedAt: '2026-12-29T00:00:00.000Z',
      sourceStatus: { 'hoyoverse-api': 'ok' },
      games: {
        genshin: [
          {
            code: 'COMPACT1',
            status: 'expired',
            firstSeenAt: '1970-01-01T00:00:00.000Z',
          },
          {
            code: 'EXPLICIT1',
            status: 'active',
            rewards: ['Primogem ×60'],
            sources: ['manual', 'hoyo-codes'],
            permanent: true,
            regional: true,
            servers: ['CN'],
            firstSeenAt: '2026-12-20T00:00:00.000Z',
            expiresAt: '2027-01-01T00:00:00.000Z',
            expiredAt: null,
            note: { en: 'CN livestream bonus' },
          },
        ],
      },
    });

    expect(hydratedCodes.games.genshin).toEqual([
      {
        code: 'COMPACT1',
        status: 'expired',
        rewards: [],
        sources: [],
        permanent: false,
        regional: false,
        servers: [],
        firstSeenAt: '1970-01-01T00:00:00.000Z',
        expiresAt: null,
        expiredAt: null,
        note: null,
      },
      {
        code: 'EXPLICIT1',
        status: 'active',
        rewards: ['Primogem ×60'],
        sources: ['manual', 'hoyo-codes'],
        permanent: true,
        regional: true,
        servers: ['CN'],
        firstSeenAt: '2026-12-20T00:00:00.000Z',
        expiresAt: '2027-01-01T00:00:00.000Z',
        expiredAt: null,
        note: { en: 'CN livestream bonus' },
      },
    ]);
    for (const gameId of GAME_ORDER.filter((id) => id !== 'genshin')) {
      expect(hydratedCodes.games[gameId]).toEqual([]);
    }

    const hydratedQuests = hydrateQuestsDataset({
      schemaVersion: 1,
      updatedAt: '2026-12-29T00:00:00.000Z',
      sourceStatus: { discordquest: 'ok' },
      quests: [
        {
          id: 'quest-compact',
          gameId: 'hsr',
          title: 'Compact Quest',
          gameTitle: 'Honkai: Star Rail',
          publisher: 'HoYoverse',
          status: 'active',
          startsAt: '2026-12-20T00:00:00.000Z',
          expiresAt: '2027-01-05T00:00:00.000Z',
          discordUrl: 'https://discord.com/quests/quest-compact',
          firstSeenAt: '2026-12-20T01:00:00.000Z',
          rewards: [
            { kind: 'orbs', name: 'Discord Orbs' },
            {
              kind: 'in-game-code',
              name: 'Bundle',
              orbQuantity: 700,
              premiumOrbQuantity: 100,
              assetUrl: 'https://example.invalid/reward.mp4',
              isVideoAsset: true,
              redemptionLink: 'https://example.invalid/redeem',
              redemptionInstructions: 'Paste in-game',
              expiresAt: '2027-02-01T00:00:00.000Z',
              inGameItems: ['Stellar Jade ×30'],
            },
          ],
        },
        {
          id: 'quest-minimal',
          gameId: 'zzz',
          title: 'Minimal Quest',
          gameTitle: 'Zenless Zone Zero',
          publisher: 'HoYoverse',
          status: 'expired',
          startsAt: '2026-11-01T00:00:00.000Z',
          expiresAt: '2026-11-15T00:00:00.000Z',
          rewardsExpireAt: '2026-12-01T00:00:00.000Z',
          discordUrl: 'https://discord.com/quests/quest-minimal',
          ctaUrl: 'https://example.invalid/cta',
          heroImageUrl: 'https://example.invalid/hero.jpg',
          tasks: [{ type: 'PLAY_ON_DESKTOP', targetSeconds: 900 }],
          sources: ['discordquest'],
          firstSeenAt: '2026-11-01T01:00:00.000Z',
          note: { en: 'Archived quest' },
        },
      ],
    });

    expect(hydratedQuests.quests[0]).toEqual({
      id: 'quest-compact',
      gameId: 'hsr',
      title: 'Compact Quest',
      gameTitle: 'Honkai: Star Rail',
      publisher: 'HoYoverse',
      status: 'active',
      startsAt: '2026-12-20T00:00:00.000Z',
      expiresAt: '2027-01-05T00:00:00.000Z',
      rewardsExpireAt: null,
      discordUrl: 'https://discord.com/quests/quest-compact',
      ctaUrl: null,
      heroImageUrl: null,
      tasks: [],
      rewards: [
        {
          kind: 'orbs',
          name: 'Discord Orbs',
          orbQuantity: null,
          premiumOrbQuantity: null,
          assetUrl: null,
          isVideoAsset: false,
          redemptionLink: null,
          redemptionInstructions: null,
          expiresAt: null,
          inGameItems: [],
        },
        {
          kind: 'in-game-code',
          name: 'Bundle',
          orbQuantity: 700,
          premiumOrbQuantity: 100,
          assetUrl: 'https://example.invalid/reward.mp4',
          isVideoAsset: true,
          redemptionLink: 'https://example.invalid/redeem',
          redemptionInstructions: 'Paste in-game',
          expiresAt: '2027-02-01T00:00:00.000Z',
          inGameItems: ['Stellar Jade ×30'],
        },
      ],
      sources: [],
      firstSeenAt: '2026-12-20T01:00:00.000Z',
      note: null,
    });
    expect(hydratedQuests.quests[1]).toMatchObject({
      rewardsExpireAt: '2026-12-01T00:00:00.000Z',
      ctaUrl: 'https://example.invalid/cta',
      heroImageUrl: 'https://example.invalid/hero.jpg',
      tasks: [{ type: 'PLAY_ON_DESKTOP', targetSeconds: 900 }],
      rewards: [],
      sources: ['discordquest'],
      note: { en: 'Archived quest' },
    });

    const hydratedCollabs = hydrateCollabsDataset({
      schemaVersion: 1,
      updatedAt: '2026-12-29T00:00:00.000Z',
      sourceStatus: { 'hoyoverse-news': 'ok' },
      collabs: [
        {
          id: 'collab-compact',
          gameId: 'genshin',
          title: { en: 'Compact Collab' },
          format: 'online',
          category: 'crossover',
          region: 'GLOBAL',
          status: 'active',
          officialUrl: 'https://example.invalid/collab-compact',
          firstSeenAt: '2026-12-20T00:00:00.000Z',
        },
        {
          id: 'collab-empty-secondary',
          gameId: 'hsr',
          secondaryGameIds: [],
          title: { en: 'Empty Secondary' },
          format: 'offline',
          category: 'offline-event',
          region: 'JP',
          status: 'upcoming',
          officialUrl: 'https://example.invalid/collab-empty',
          firstSeenAt: '2026-12-21T00:00:00.000Z',
        },
        {
          id: 'collab-full',
          gameId: 'zzz',
          secondaryGameIds: ['genshin', 'hsr'],
          title: { en: 'Full Collab' },
          description: { en: 'Full description' },
          partner: 'Partner Brand',
          format: 'offline',
          category: 'offline-event',
          region: 'HK-TW-MO',
          status: 'active',
          venue: { en: 'Hong Kong' },
          startsAt: '2026-12-10T00:00:00.000Z',
          endsAt: '2027-01-10T00:00:00.000Z',
          bannerUrl: 'https://example.invalid/banner.jpg',
          officialUrl: 'https://example.invalid/collab-full',
          highlights: ['Limited merch'],
          howToJoin: { en: 'Visit the booth' },
          sources: ['manual'],
          firstSeenAt: '2026-12-10T00:00:00.000Z',
        },
      ],
    });

    expect(hydratedCollabs.collabs[0]).toEqual({
      id: 'collab-compact',
      gameId: 'genshin',
      title: { en: 'Compact Collab' },
      description: null,
      partner: null,
      format: 'online',
      category: 'crossover',
      region: 'GLOBAL',
      status: 'active',
      venue: null,
      startsAt: null,
      endsAt: null,
      bannerUrl: null,
      officialUrl: 'https://example.invalid/collab-compact',
      highlights: [],
      howToJoin: null,
      sources: [],
      firstSeenAt: '2026-12-20T00:00:00.000Z',
    });
    expect('secondaryGameIds' in hydratedCollabs.collabs[0]).toBe(false);
    expect('secondaryGameIds' in hydratedCollabs.collabs[1]).toBe(false);
    expect(hydratedCollabs.collabs[2]).toEqual({
      id: 'collab-full',
      gameId: 'zzz',
      secondaryGameIds: ['genshin', 'hsr'],
      title: { en: 'Full Collab' },
      description: { en: 'Full description' },
      partner: 'Partner Brand',
      format: 'offline',
      category: 'offline-event',
      region: 'HK-TW-MO',
      status: 'active',
      venue: { en: 'Hong Kong' },
      startsAt: '2026-12-10T00:00:00.000Z',
      endsAt: '2027-01-10T00:00:00.000Z',
      bannerUrl: 'https://example.invalid/banner.jpg',
      officialUrl: 'https://example.invalid/collab-full',
      highlights: ['Limited merch'],
      howToJoin: { en: 'Visit the booth' },
      sources: ['manual'],
      firstSeenAt: '2026-12-10T00:00:00.000Z',
    });
  });
});
