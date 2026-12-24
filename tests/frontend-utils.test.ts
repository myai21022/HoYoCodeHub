import { describe, expect, it } from 'vitest';
import { buildRedeemUrl, makeCodeKey } from '../src/config/games';
import { extractPremiumAmount, isPremiumReward, localizeReward } from '../src/data/rewards';
import { validateBackupJson } from '../src/hooks/useRedeemed';
import type { Locale, QuestsDataset } from '../src/types';
import { getQuestsApiStatus } from '../src/utils/apiStatus';
import { formatMonthDay, getExpiryInfo, isCodeExpiredByClock } from '../src/utils/date';
import { buildRouteHash, parseRouteHash } from '../src/utils/routing';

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
    expect(buildRouteHash('home', 'all')).toBe('#/home');
    expect(buildRouteHash('codes', 'all')).toBe('#/codes');
    expect(buildRouteHash('codes', 'hsr')).toBe('#/codes/hsr');
    expect(buildRouteHash('codes', 'hi3')).toBe('#/codes/hi3');
    expect(buildRouteHash('codes', 'tot')).toBe('#/codes/tot');
    expect(buildRouteHash('codes', 'hna')).toBe('#/codes/hna');
    expect(buildRouteHash('quests', 'all')).toBe('#/quests');
    expect(buildRouteHash('quests', 'genshin')).toBe('#/quests/genshin');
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
});
