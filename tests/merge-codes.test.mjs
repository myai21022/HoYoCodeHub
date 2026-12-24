import { describe, expect, it } from 'vitest';
import {
  GAME_IDS,
  hasSubstantialChanges,
  mergeGameCodes,
  normalizeRewardItem,
  parseHoyoCodesPayload,
  parseHoyoverseApiPayload,
  parseRewardString,
} from '../scripts/lib/merge-codes.mjs';

describe('merge-codes helpers', () => {
  it('exposes all 7 supported game IDs in canonical order', () => {
    expect(GAME_IDS).toEqual(['genshin', 'hsr', 'zzz', 'petit-planet', 'hi3', 'tot', 'hna']);
  });

  it('normalizes reward strings and splits comma lists without breaking thousands', () => {
    expect(normalizeRewardItem('Primogems x60')).toBe('Primogems ×60');
    expect(normalizeRewardItem('x60 Stellar Jade')).toBe('Stellar Jade ×60');
    expect(normalizeRewardItem('10,000 x Mora')).toBe('Mora ×10,000');
    expect(normalizeRewardItem('and 100 dough')).toBe('dough ×100');
    expect(normalizeRewardItem('ten curio sea whistles')).toBe('curio sea whistles ×10');
    expect(normalizeRewardItem('S-Chip 60')).toBe('S-Chip ×60');
    expect(normalizeRewardItem('Crystals 60')).toBe('Crystals ×60');
    expect(normalizeRewardItem('Stellin 10,000')).toBe('Stellin ×10,000');
    expect(normalizeRewardItem('Redeem code for free Rewards [Expires January 21st]')).toBe('');
    expect(parseRewardString('Primogem x60, Mora x10,000, Hero\'s Wit x5')).toEqual([
      'Primogem ×60',
      'Mora ×10,000',
      "Hero's Wit ×5",
    ]);
  });

  it('parses hoyo-codes payload filtering only OK codes', () => {
    const parsed = parseHoyoCodesPayload({
      game: 'genshin',
      codes: [
        { code: 'GENSHINGIFT', status: 'OK', rewards: 'Primogem x50, Hero\'s Wit x3' },
        { code: 'EXPIREDCODE', status: 'NOT_OK', rewards: 'Mora x10,000' },
      ],
    });
    expect(parsed?.active).toHaveLength(1);
    expect(parsed?.active[0].code).toBe('GENSHINGIFT');
    expect(parsed?.active[0].rewards).toEqual(['Primogem ×50', "Hero's Wit ×3"]);
  });

  it('parses hoyoverse-api active and inactive lists', () => {
    const parsed = parseHoyoverseApiPayload({
      active: [{ code: 'OMEGA', rewards: ['Stellar Jade x60', 'Fuel x1'] }],
      inactive: [{ code: 'OLDCODE', rewards: ['Credit x10,000'] }],
    });
    expect(parsed?.active[0].rewards).toEqual(['Stellar Jade ×60', 'Fuel ×1']);
    expect(parsed?.inactive[0].code).toBe('OLDCODE');
  });

  it('deduplicates case-insensitively, keeps richer rewards, and preserves firstSeenAt', () => {
    const nowIso = '2026-12-23T16:00:00.000Z';
    const existing = [
      {
        code: 'GENSHINGIFT',
        status: 'active',
        rewards: ['Primogem ×50'],
        sources: ['hoyo-codes'],
        permanent: true,
        firstSeenAt: '2024-01-01T00:00:00.000Z',
        expiresAt: null,
        expiredAt: null,
        note: null,
      },
    ];
    const merged = mergeGameCodes({
      existing,
      hoyoCodes: { active: [{ code: 'genshingift', rewards: ['Primogem ×50'] }] },
      hoyoverseApi: {
        active: [{ code: 'GENSHINGIFT', rewards: ['Primogem ×50', "Hero's Wit ×3"] }],
        inactive: [],
      },
      nowIso,
    });
    expect(merged).toHaveLength(1);
    expect(merged[0].rewards).toEqual(['Primogem ×50', "Hero's Wit ×3"]);
    expect(merged[0].firstSeenAt).toBe('2024-01-01T00:00:00.000Z');
    expect(merged[0].sources).toEqual(['hoyo-codes', 'hoyoverse-api']);
  });

  it('transitions missing non-permanent active codes to expired when upstream succeeds', () => {
    const nowIso = '2026-12-23T16:00:00.000Z';
    const existing = [
      {
        code: 'TEMP123',
        status: 'active',
        rewards: ['Primogem ×60'],
        sources: ['hoyoverse-api'],
        permanent: false,
        firstSeenAt: '2026-12-01T00:00:00.000Z',
      },
      {
        code: 'PERM001',
        status: 'active',
        rewards: ['Primogem ×50'],
        sources: ['hoyo-codes'],
        permanent: true,
        firstSeenAt: '2024-01-01T00:00:00.000Z',
      },
    ];
    const merged = mergeGameCodes({
      existing,
      hoyoCodes: { active: [{ code: 'NEWCODE', rewards: ['Primogem ×40'] }] },
      hoyoverseApi: null,
      nowIso,
    });
    const temp = merged.find((c) => c.code === 'TEMP123');
    const perm = merged.find((c) => c.code === 'PERM001');
    const fresh = merged.find((c) => c.code === 'NEWCODE');
    expect(temp?.status).toBe('expired');
    expect(temp?.expiredAt).toBe(nowIso);
    expect(perm?.status).toBe('active');
    expect(fresh?.status).toBe('active');
  });

  it('preserves existing codes untouched when all upstream sources fail', () => {
    const existing = [
      {
        code: 'SAFE1',
        status: 'active',
        rewards: ['Polychrome ×50'],
        sources: ['hoyo-codes'],
        permanent: false,
        firstSeenAt: '2026-12-20T00:00:00.000Z',
      },
    ];
    const merged = mergeGameCodes({
      existing,
      hoyoCodes: null,
      hoyoverseApi: null,
      nowIso: '2026-12-23T16:00:00.000Z',
    });
    expect(merged).toHaveLength(1);
    expect(merged[0].status).toBe('active');
  });

  it('applies manual overrides, forceExpire, and wall-clock expiresAt expiration', () => {
    const nowIso = '2026-12-23T16:00:00.000Z';
    const merged = mergeGameCodes({
      existing: [
        {
          code: 'FORCEOLD',
          status: 'active',
          rewards: ['Dough ×50'],
          sources: ['hoyo-codes'],
          firstSeenAt: '2026-12-10T00:00:00.000Z',
        },
        {
          code: 'PASTEXP',
          status: 'active',
          rewards: ['Dough ×50'],
          sources: ['hoyo-codes'],
          expiresAt: '2026-12-20T00:00:00.000Z',
          firstSeenAt: '2026-12-10T00:00:00.000Z',
        },
      ],
      hoyoCodes: { active: [{ code: 'FORCEOLD', rewards: ['Dough ×50'] }] },
      hoyoverseApi: null,
      manualAddOrOverride: [
        {
          code: 'LIVEBONUS',
          status: 'active',
          rewards: ['Lucasprout ×100'],
          expiresAt: '2027-01-03T02:00:00.000Z',
          note: { zh: '限時直播碼' },
        },
      ],
      manualForceExpire: ['forceold'],
      nowIso,
    });
    expect(merged.find((c) => c.code === 'FORCEOLD')?.status).toBe('expired');
    expect(merged.find((c) => c.code === 'PASTEXP')?.status).toBe('expired');
    expect(merged.find((c) => c.code === 'LIVEBONUS')?.status).toBe('active');
    expect(merged.find((c) => c.code === 'LIVEBONUS')?.sources).toContain('manual');
  });

  it('detects no-op dataset updates ignoring updatedAt and sourceStatus across all 7 games', () => {
    const base = {
      schemaVersion: 1,
      updatedAt: '2026-12-23T12:00:00.000Z',
      sourceStatus: { 'hoyo-codes': 'ok' },
      games: {
        genshin: [{ code: 'A', status: 'active', rewards: ['Mora ×1'], sources: ['hoyo-codes'] }],
        hsr: [],
        zzz: [],
        'petit-planet': [],
        hi3: [{ code: 'HI3A', status: 'active', rewards: ['Crystals ×60'], sources: ['hoyoverse-api'] }],
        tot: [{ code: 'TOTA', status: 'active', rewards: ['S-Chip ×60'], sources: ['hoyoverse-api'] }],
        hna: [],
      },
    };
    const sameContent = {
      ...base,
      updatedAt: '2026-12-23T15:00:00.000Z',
      sourceStatus: { 'hoyo-codes': 'unavailable' },
    };
    const changedContent = {
      ...base,
      games: {
        ...base.games,
        genshin: [{ code: 'B', status: 'active', rewards: ['Mora ×1'], sources: ['hoyo-codes'] }],
      },
    };
    const changedHi3 = {
      ...base,
      games: {
        ...base.games,
        hi3: [{ code: 'HI3B', status: 'active', rewards: ['Crystals ×60'], sources: ['hoyoverse-api'] }],
      },
    };
    const changedTot = {
      ...base,
      games: {
        ...base.games,
        tot: [{ code: 'TOTB', status: 'active', rewards: ['S-Chip ×240'], sources: ['hoyoverse-api'] }],
      },
    };
    const changedHna = {
      ...base,
      games: {
        ...base.games,
        hna: [{ code: 'HNAA', status: 'active', rewards: ['Test ×1'], sources: ['manual'] }],
      },
    };
    expect(hasSubstantialChanges(base, sameContent)).toBe(false);
    expect(hasSubstantialChanges(base, changedContent)).toBe(true);
    expect(hasSubstantialChanges(base, changedHi3)).toBe(true);
    expect(hasSubstantialChanges(base, changedTot)).toBe(true);
    expect(hasSubstantialChanges(base, changedHna)).toBe(true);
    expect(
      hasSubstantialChanges(base, {
        ...base,
        sourceDetails: {
          'hoyo-codes': { status: 'ok', endpoint: 'https://hoyo-codes.seria.moe', okGames: 4, totalGames: 4, avgLatencyMs: 200 },
        },
      })
    ).toBe(true);
  });
});
