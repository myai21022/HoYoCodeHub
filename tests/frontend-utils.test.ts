import { describe, expect, it } from 'vitest';
import { buildRedeemUrl, makeCodeKey } from '../src/config/games';
import { extractPremiumAmount, isPremiumReward, localizeReward } from '../src/data/rewards';
import { validateBackupJson } from '../src/hooks/useRedeemed';
import type { Locale } from '../src/types';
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
  it('builds verified official redeem URLs with locale and URL encoding for all 4 games', () => {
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
  });

  it('normalizes canonical redeemed keys across games', () => {
    expect(makeCodeKey('genshin', ' genshingift ')).toBe('genshin:GENSHINGIFT');
    expect(makeCodeKey('petit-planet', 'xbgd1204')).toBe('petit-planet:XBGD1204');
  });

  it('localizes rewards across all 7 locales for all 4 games', () => {
    for (const locale of ['yue-HK', 'zh-HK', 'zh-TW'] as const) {
      expect(localizeReward('Primogem ×60', locale)).toBe('原石 ×60');
      expect(localizeReward('Stellar Jade ×50', locale)).toBe('星瓊 ×50');
      expect(localizeReward('Polychrome ×60', locale)).toBe('菲林 ×60');
      expect(localizeReward('Curio Sea Whistle ×5', locale)).toBe('奇物海哨 ×5');
      expect(localizeReward('Lucasprout ×100', locale)).toBe('露芽 ×100');
      expect(localizeReward('Dough ×50', locale)).toBe('麵團 ×50');
    }

    expect(localizeReward('Primogem ×60', 'zh-CN')).toBe('原石 ×60');
    expect(localizeReward('Stellar Jade ×50', 'zh-CN')).toBe('星琼 ×50');
    expect(localizeReward('Polychrome ×60', 'zh-CN')).toBe('菲林 ×60');
    expect(localizeReward('Curio Sea Whistle ×5', 'zh-CN')).toBe('奇物海哨 ×5');
    expect(localizeReward('Lucasprout ×100', 'zh-CN')).toBe('露芽 ×100');
    expect(localizeReward('Dough ×50', 'zh-CN')).toBe('面团 ×50');

    expect(localizeReward('Primogem ×60', 'en')).toBe('Primogem ×60');
    expect(localizeReward('Stellar Jade ×50', 'en')).toBe('Stellar Jade ×50');
    expect(localizeReward('Polychrome ×60', 'en')).toBe('Polychrome ×60');
    expect(localizeReward('Lucasprout ×100', 'en')).toBe('Lucasprout ×100');
    expect(localizeReward('Curio Sea Whistle ×5', 'en')).toBe('Curio Sea Whistle ×5');
    expect(localizeReward('Dough ×50', 'en')).toBe('Dough ×50');

    expect(localizeReward('Primogem ×60', 'ja')).toBe('原石 ×60');
    expect(localizeReward('Stellar Jade ×50', 'ja')).toBe('星玉 ×50');
    expect(localizeReward('Polychrome ×60', 'ja')).toBe('ポリクローム ×60');
    expect(localizeReward('Lucasprout ×100', 'ja')).toBe('ルカの芽 ×100');
    expect(localizeReward('Curio Sea Whistle ×5', 'ja')).toBe('キュリオの海笛 ×5');
    expect(localizeReward('Dough ×50', 'ja')).toBe('コイン ×50');

    expect(localizeReward('Primogem ×60', 'ko')).toBe('원석 ×60');
    expect(localizeReward('Stellar Jade ×50', 'ko')).toBe('성옥 ×50');
    expect(localizeReward('Polychrome ×60', 'ko')).toBe('폴리크롬 ×60');
    expect(localizeReward('Lucasprout ×100', 'ko')).toBe('루아 ×100');
    expect(localizeReward('Curio Sea Whistle ×5', 'ko')).toBe('큐리오 바다 휘슬 ×5');
    expect(localizeReward('Dough ×50', 'ko')).toBe('코인 ×50');
  });

  it('identifies premium gacha currencies accurately across all 4 games and scripts', () => {
    expect(isPremiumReward('Primogem ×60')).toBe(true);
    expect(isPremiumReward('Stellar Jade ×50')).toBe(true);
    expect(isPremiumReward('Polychrome ×20')).toBe(true);
    expect(isPremiumReward('Lucasprout ×100')).toBe(true);
    expect(isPremiumReward('Curio Sea Whistle ×5')).toBe(true);

    // Simplified Chinese
    expect(isPremiumReward('星琼 ×50')).toBe(true);
    expect(isPremiumReward('纠缠之缘 ×1')).toBe(true);
    expect(isPremiumReward('星轨专票 ×1')).toBe(true);
    expect(isPremiumReward('加密母带 ×1')).toBe(true);

    // Japanese
    expect(isPremiumReward('原石 ×60')).toBe(true);
    expect(isPremiumReward('星玉 ×50')).toBe(true);
    expect(isPremiumReward('ポリクローム ×60')).toBe(true);
    expect(isPremiumReward('ルカの芽 ×100')).toBe(true);
    expect(isPremiumReward('キュリオの海笛 ×5')).toBe(true);
    expect(isPremiumReward('紡がれた運命 ×1')).toBe(true);
    expect(isPremiumReward('星軌専用チケット ×1')).toBe(true);
    expect(isPremiumReward('暗号化マスターテープ ×1')).toBe(true);

    // Korean
    expect(isPremiumReward('원석 ×60')).toBe(true);
    expect(isPremiumReward('성옥 ×50')).toBe(true);
    expect(isPremiumReward('폴리크롬 ×60')).toBe(true);
    expect(isPremiumReward('루아 ×100')).toBe(true);
    expect(isPremiumReward('큐리오 바다 휘슬 ×5')).toBe(true);
    expect(isPremiumReward('뒤얽힌 인연 ×1')).toBe(true);
    expect(isPremiumReward('별의 궤도 전용티켓 ×1')).toBe(true);
    expect(isPremiumReward('암호화된 마스터 테이프 ×1')).toBe(true);

    expect(isPremiumReward('Mora ×20,000')).toBe(false);
    expect(isPremiumReward('Denny ×2,222')).toBe(false);
    expect(isPremiumReward('コイン ×50')).toBe(false);
    expect(isPremiumReward('코인 ×50')).toBe(false);
    expect(extractPremiumAmount('Primogem ×60')).toBe(60);
    expect(extractPremiumAmount('星琼 ×50')).toBe(50);
    expect(extractPremiumAmount('星玉 ×50')).toBe(50);
    expect(extractPremiumAmount('성옥 ×50')).toBe(50);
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
          'unknown:BAD': '2026-12-23T03:00:00.000Z',
        },
      })
    );
    expect(wrapped?.redeemed).toEqual({
      'genshin:GENSHINGIFT': '2026-12-23T01:00:00.000Z',
      'petit-planet:XBGD1204': '2026-12-23T02:00:00.000Z',
    });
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
    expect(parseRouteHash('#/codes/unknown', true)).toEqual({ page: 'codes', game: 'all' });
    expect(buildRouteHash('home', 'all')).toBe('#/home');
    expect(buildRouteHash('codes', 'all')).toBe('#/codes');
    expect(buildRouteHash('codes', 'hsr')).toBe('#/codes/hsr');
  });
});
