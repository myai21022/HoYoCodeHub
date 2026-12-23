import { describe, expect, it } from 'vitest';
import { buildRedeemUrl, makeCodeKey } from '../src/config/games';
import { extractPremiumAmount, isPremiumReward, localizeReward } from '../src/data/rewards';
import { validateBackupJson } from '../src/hooks/useRedeemed';
import { buildRouteHash, parseRouteHash } from '../src/utils/routing';

describe('frontend utility helpers', () => {
  it('builds verified official redeem URLs with locale and URL encoding for all 4 games', () => {
    expect(buildRedeemUrl('genshin', 'GENSHINGIFT', 'zh-Hant')).toBe(
      'https://genshin.hoyoverse.com/zh-tw/gift?code=GENSHINGIFT'
    );
    expect(buildRedeemUrl('genshin', 'GENSHINGIFT', 'en')).toBe(
      'https://genshin.hoyoverse.com/en/gift?code=GENSHINGIFT'
    );
    expect(buildRedeemUrl('hsr', 'STARRAILGIFT', 'zh-Hant')).toBe(
      'https://hsr.hoyoverse.com/gift?code=STARRAILGIFT'
    );
    expect(buildRedeemUrl('zzz', 'ZENLESSGIFT', 'zh-Hant')).toBe(
      'https://zenless.hoyoverse.com/redemption/gift?code=ZENLESSGIFT&lang=zh-tw'
    );
    expect(buildRedeemUrl('zzz', 'ZENLESSGIFT', 'en')).toBe(
      'https://zenless.hoyoverse.com/redemption/gift?code=ZENLESSGIFT&lang=en-us'
    );
    expect(buildRedeemUrl('petit-planet', 'PTPL COZY&1', 'zh-Hant')).toBe(
      'https://planet.hoyoverse.com/zh-tw/redeem?code=PTPL%20COZY%261'
    );
    expect(buildRedeemUrl('petit-planet', 'XBGD1204', 'en')).toBe(
      'https://planet.hoyoverse.com/en-us/redeem?code=XBGD1204'
    );
  });

  it('normalizes canonical redeemed keys across games', () => {
    expect(makeCodeKey('genshin', ' genshingift ')).toBe('genshin:GENSHINGIFT');
    expect(makeCodeKey('petit-planet', 'xbgd1204')).toBe('petit-planet:XBGD1204');
  });

  it('localizes rewards to Traditional Chinese and preserves English', () => {
    expect(localizeReward('Primogem ×60', 'zh-Hant')).toBe('原石 ×60');
    expect(localizeReward('Stellar Jade ×50', 'zh-Hant')).toBe('星瓊 ×50');
    expect(localizeReward('Polychrome ×60', 'zh-Hant')).toBe('菲林 ×60');
    expect(localizeReward('Curio Sea Whistle ×5', 'zh-Hant')).toBe('奇物海哨 ×5');
    expect(localizeReward('Lucasprout ×100', 'zh-Hant')).toBe('露芽 ×100');
    expect(localizeReward('Dough ×50', 'zh-Hant')).toBe('麵團 ×50');
    expect(localizeReward('Primogem ×60', 'en')).toBe('Primogem ×60');
  });

  it('identifies premium gacha currencies accurately across all 4 games', () => {
    expect(isPremiumReward('Primogem ×60')).toBe(true);
    expect(isPremiumReward('Stellar Jade ×50')).toBe(true);
    expect(isPremiumReward('Polychrome ×20')).toBe(true);
    expect(isPremiumReward('Lucasprout ×100')).toBe(true);
    expect(isPremiumReward('Curio Sea Whistle ×5')).toBe(true);
    expect(isPremiumReward('Mora ×20,000')).toBe(false);
    expect(isPremiumReward('Denny ×2,222')).toBe(false);
    expect(extractPremiumAmount('Primogem ×60')).toBe(60);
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
