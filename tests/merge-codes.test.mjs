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
import {
  isRestrictedServerList,
  mergeWikiExpiryMaps,
  parseFandomCodeWikitext,
  parseWikiExpiryDate,
  parseWikiServerCell,
} from '../scripts/lib/parse-wiki-expiry.mjs';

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

    const withSourceDetails = {
      ...base,
      sourceDetails: {
        'hoyo-codes': { status: 'ok', endpoint: 'https://hoyo-codes.seria.moe', okGames: 4, totalGames: 4, avgLatencyMs: 200 },
      },
    };
    const withLatencyJitterOnly = {
      ...withSourceDetails,
      sourceDetails: {
        'hoyo-codes': { ...withSourceDetails.sourceDetails['hoyo-codes'], avgLatencyMs: 350 },
      },
    };
    const withWikiDetailKey = {
      ...withSourceDetails,
      sourceDetails: {
        ...withSourceDetails.sourceDetails,
        'wiki-expiry': { status: 'ok', endpoint: 'https://fandom.com/api.php', okGames: 3, totalGames: 3, avgLatencyMs: 220, enrichedCount: 42 },
      },
    };
    expect(hasSubstantialChanges(withSourceDetails, withLatencyJitterOnly)).toBe(false);
    expect(hasSubstantialChanges(withSourceDetails, withWikiDetailKey)).toBe(true);
  });
});

describe('parseWikiExpiryDate', () => {
  it('parses permanent, unknown, and empty strings after stripping markup', () => {
    expect(parseWikiExpiryDate('indef')).toEqual({ permanent: true, expiresAt: null, kind: 'permanent' });
    expect(parseWikiExpiryDate('<b>Indefinite</b><!-- note -->')).toEqual({
      permanent: true,
      expiresAt: null,
      kind: 'permanent',
    });
    expect(parseWikiExpiryDate('permanent<ref>official</ref>')).toEqual({
      permanent: true,
      expiresAt: null,
      kind: 'permanent',
    });
    for (const raw of ['', '   ', 'unknown', 'exp', 'Expired', 'TBA', 'tbd', 'N/A', '?', '--', '<ref name="a" />']) {
      expect(parseWikiExpiryDate(raw)).toEqual({ permanent: false, expiresAt: null, kind: 'unknown' });
    }
  });

  it('parses date-only, slash dates, and single-digit month/day as end-of-day UTC', () => {
    expect(parseWikiExpiryDate('2026-12-07')).toEqual({
      permanent: false,
      expiresAt: '2026-12-07T23:59:59.000Z',
      kind: 'exact',
    });
    expect(parseWikiExpiryDate('2026/01/05')).toEqual({
      permanent: false,
      expiresAt: '2026-01-05T23:59:59.000Z',
      kind: 'exact',
    });
    expect(parseWikiExpiryDate('2025-04-8')).toEqual({
      permanent: false,
      expiresAt: '2025-04-08T23:59:59.000Z',
      kind: 'exact',
    });
  });

  it('parses timezones (UTC±H, GMT±H, JST, KST, CST, HKT, SGT, EST, EDT, PST, PDT) and parens', () => {
    expect(parseWikiExpiryDate('2026-11-22 23:59:59 UTC+8').expiresAt).toBe('2026-11-22T15:59:59.000Z');
    expect(parseWikiExpiryDate('2026-03-16 23:59:59 GMT+8').expiresAt).toBe('2026-03-16T15:59:59.000Z');
    expect(parseWikiExpiryDate('2026-11-22 23:59 UTC-5').expiresAt).toBe('2026-11-23T04:59:00.000Z');
    expect(parseWikiExpiryDate('2026-11-22 23:59 (UTC+9)').expiresAt).toBe('2026-11-22T14:59:00.000Z');
    expect(parseWikiExpiryDate('2026-11-22 23:59 UTC+5:30').expiresAt).toBe('2026-11-22T18:29:00.000Z');
    expect(parseWikiExpiryDate('2026-09-08 23:59:59 JST').expiresAt).toBe('2026-09-08T14:59:59.000Z');
    expect(parseWikiExpiryDate('2026-09-08 23:59 KST').expiresAt).toBe('2026-09-08T14:59:00.000Z');
    expect(parseWikiExpiryDate('2026-09-08 23:59 CST').expiresAt).toBe('2026-09-08T15:59:00.000Z');
    expect(parseWikiExpiryDate('2026-09-08 23:59 HKT').expiresAt).toBe('2026-09-08T15:59:00.000Z');
    expect(parseWikiExpiryDate('2026-09-08 23:59 SGT').expiresAt).toBe('2026-09-08T15:59:00.000Z');
    expect(parseWikiExpiryDate('2026-01-10 12:00 EST').expiresAt).toBe('2026-01-10T17:00:00.000Z');
    expect(parseWikiExpiryDate('2026-07-10 12:00 EDT').expiresAt).toBe('2026-07-10T16:00:00.000Z');
    expect(parseWikiExpiryDate('2026-01-10 12:00 PST').expiresAt).toBe('2026-01-10T20:00:00.000Z');
    expect(parseWikiExpiryDate('2026-07-10 12:00 PDT').expiresAt).toBe('2026-07-10T19:00:00.000Z');
    expect(parseWikiExpiryDate('2026-2-1 23:59:59 UTC+8').expiresAt).toBe('2026-02-01T15:59:59.000Z');
  });

  it('rolls 24:MM(:SS) forward one calendar day before applying timezone offset', () => {
    expect(parseWikiExpiryDate('2026-12-02 24:59:59 JST')).toEqual({
      permanent: false,
      expiresAt: '2026-12-02T15:59:59.000Z',
      kind: 'exact',
    });
    expect(parseWikiExpiryDate('2026-12-31 24:00 UTC')).toEqual({
      permanent: false,
      expiresAt: '2027-01-01T00:00:00.000Z',
      kind: 'exact',
    });
  });

  it('parses English month dates with optional time and timezone', () => {
    expect(parseWikiExpiryDate('January 3, 2027')).toEqual({
      permanent: false,
      expiresAt: '2027-01-03T23:59:59.000Z',
      kind: 'exact',
    });
    expect(parseWikiExpiryDate('Feb 24, 2027 23:59 UTC+8')).toEqual({
      permanent: false,
      expiresAt: '2027-02-24T15:59:00.000Z',
      kind: 'exact',
    });
    expect(parseWikiExpiryDate('Dec 29th, 2026 23:59:59 (UTC+8)')).toEqual({
      permanent: false,
      expiresAt: '2026-12-29T15:59:59.000Z',
      kind: 'exact',
    });
  });

  it('rejects out-of-range years, invalid calendar dates, and garbage tokens', () => {
    for (const raw of [
      '2018-12-31',
      '2036-01-01',
      '2026-02-29',
      '2026-04-31',
      '2026-13-01',
      '2026-12-02 25:00 UTC',
      '2026-12-02 12:60 UTC',
      '2026-12-02 12:00 XYZ',
      '2026-12-02 foo',
    ]) {
      expect(parseWikiExpiryDate(raw)).toEqual({ permanent: false, expiresAt: null, kind: 'unknown' });
    }
  });
});

describe('parseFandomCodeWikitext', () => {
  it('parses Genshin semicolon groups, strips HTML comments, and skips notacode rows', () => {
    const wt = `
      <!--
      {{Code Row|EXAMPLECODE|G|Primogem*60|2026-01-01|2026-01-02}}
      -->
      {{Code Row/Header}}
      {{Code Row<!--
        -->|GS73XIABBB;<code>GS73XOQOTQ</code>;'''GS73XANLRT'''|G|Mora*30000;Hero's Wit*3|2026-12-09|2026-12-31|ref=<ref>X: [https://example.com|title]</ref>}}
      {{Code Row|[https://example.com Event]|G|Primogem*20|2026-10-01|2026-10-10|notacode=yes}}
      {{Code Row|not a code;https://example.com/x|G|Mora*1|2026-10-01|2026-10-10}}
      {{Code Row|YuanShen|CN|Primogem*50|2020-11-10|indef}}
      {{Code Row/Footer}}
    `;
    const parsed = parseFandomCodeWikitext(wt, 'genshin');
    expect(parsed.has('EXAMPLECODE')).toBe(false);
    expect(parsed.size).toBe(4);
    expect(parsed.get('GS73XIABBB')).toMatchObject({
      code: 'GS73XIABBB',
      expiresAt: '2026-12-31T23:59:59.000Z',
      permanent: false,
      discoveredAt: '2026-12-09',
      kind: 'exact',
    });
    expect(parsed.get('GS73XOQOTQ')?.expiresAt).toBe('2026-12-31T23:59:59.000Z');
    expect(parsed.get('GS73XANLRT')?.expiresAt).toBe('2026-12-31T23:59:59.000Z');
    expect(parsed.get('YUANSHEN')).toMatchObject({
      code: 'YuanShen',
      expiresAt: null,
      permanent: true,
      kind: 'permanent',
    });
  });

  it('parses HSR indef rows with nested Item List templates and skips notacode=1', () => {
    const wt = `
      {{Redemption Code Row|OMEGA|ref=<ref>[[Garden|Link]]</ref>|A|{{Item List|Stellar Jade*60;Fuel*1|mode=br}}|2025-11-07|indef}}
      {{Redemption Code Row|[https://act.hoyoverse.com/sr/event Event]|ref=|A|{{Item List|Stellar Jade*30|mode=br}}|2024-10-01|2024-11-02|notacode=1}}
      {{Redemption Code Row|OLDHSR|ref=|A|{{Item List|Credit*10000|mode=br}}|2026-10-01|2026-10-31}}
    `;
    const parsed = parseFandomCodeWikitext(wt, 'hsr');
    expect(parsed.size).toBe(2);
    expect(parsed.get('OMEGA')).toMatchObject({
      code: 'OMEGA',
      permanent: true,
      expiresAt: null,
      discoveredAt: '2025-11-07',
      kind: 'permanent',
    });
    expect(parsed.get('OLDHSR')).toMatchObject({
      code: 'OLDHSR',
      permanent: false,
      expiresAt: '2026-10-31T23:59:59.000Z',
      kind: 'exact',
    });
  });

  it('parses ZZZ rows nested inside container templates including 24:59:59 JST', () => {
    const wt = `
      {{Redemption Code Container|1=
      {{Redemption Code Row|3BRINGER1202|ref=<ref>{{Ref/YouTube|special_program=3.4}}</ref>|SEA|{{Item List|Polychrome*120|mode=br}}|2026-12-01 20:00 JST|2026-12-02 24:59:59 JST}}
      {{Redemption Code Row|ZENLESSGIFT|ref=|A|{{Item List|Polychrome*50|mode=br}}|2024-07-04|indef}}
      }}
    `;
    const parsed = parseFandomCodeWikitext(wt, 'zzz');
    expect(parsed.get('3BRINGER1202')).toMatchObject({
      code: '3BRINGER1202',
      expiresAt: '2026-12-02T15:59:59.000Z',
      permanent: false,
      discoveredAt: '2026-12-01 20:00 JST',
      kind: 'exact',
    });
    expect(parsed.get('ZENLESSGIFT')?.permanent).toBe(true);
  });

  it('prefers permanent > exact expiresAt > unknown when merging overview and history pages', () => {
    const overview = parseFandomCodeWikitext(`
      {{Code Row|HISTCODE|G|Primogem*60|2026-12-01|unknown}}
      {{Code Row|PERMCODE|G|Primogem*50||indef}}
    `, 'genshin');
    const history = parseFandomCodeWikitext(`
      {{Code Row|HISTCODE|G|Primogem*60||2026-12-07}}
      {{Code Row|PERMCODE|G|Primogem*50|2024-01-01|2025-01-01}}
    `, 'genshin');
    const merged = mergeWikiExpiryMaps(overview, history);
    expect(merged.get('HISTCODE')).toMatchObject({
      expiresAt: '2026-12-07T23:59:59.000Z',
      discoveredAt: '2026-12-01',
      kind: 'exact',
    });
    expect(merged.get('PERMCODE')).toMatchObject({
      permanent: true,
      expiresAt: null,
      discoveredAt: '2024-01-01',
      kind: 'permanent',
    });
  });
});

describe('mergeGameCodes wiki expiry integration', () => {
  it('enriches active and expired codes, never injects unverified codes, and honors manual precedence', () => {
    const nowIso = '2026-12-24T12:00:00.000Z';
    const wikiExpiry = new Map([
      ['ACTIVEWIKI', { code: 'ACTIVEWIKI', expiresAt: '2027-01-10T23:59:59.000Z', permanent: false, kind: 'exact' }],
      ['PERMWIKI', { code: 'PERMWIKI', expiresAt: null, permanent: true, kind: 'permanent' }],
      ['OLDEXPIRED', { code: 'OLDEXPIRED', expiresAt: '2026-11-30T15:59:59.000Z', permanent: false, kind: 'exact' }],
      ['MANUALWIN', { code: 'MANUALWIN', expiresAt: '2026-12-26T23:59:59.000Z', permanent: false, kind: 'exact' }],
      ['UNVERIFIED', { code: 'UNVERIFIED', expiresAt: '2027-01-01T23:59:59.000Z', permanent: false, kind: 'exact' }],
    ]);

    const merged = mergeGameCodes({
      existing: [
        { code: 'ACTIVEWIKI', status: 'active', rewards: ['Primogem ×60'], sources: ['hoyoverse-api'], firstSeenAt: '2026-12-01T00:00:00.000Z' },
        { code: 'PERMWIKI', status: 'active', rewards: ['Primogem ×50'], sources: ['hoyo-codes'], permanent: false, firstSeenAt: '2024-01-01T00:00:00.000Z' },
        { code: 'OLDEXPIRED', status: 'expired', rewards: ['Mora ×10000'], sources: ['hoyoverse-api'], expiredAt: '2026-12-23T00:00:00.000Z', firstSeenAt: '2026-11-01T00:00:00.000Z' },
        { code: 'MANUALWIN', status: 'active', rewards: ['Primogem ×40'], sources: ['hoyo-codes'], firstSeenAt: '2026-12-16T00:00:00.000Z' },
      ],
      hoyoCodes: {
        active: [
          { code: 'PERMWIKI', rewards: ['Primogem ×50'] },
          { code: 'MANUALWIN', rewards: ['Primogem ×40'] },
        ],
      },
      hoyoverseApi: {
        active: [{ code: 'ACTIVEWIKI', rewards: ['Primogem ×60'] }],
        inactive: [{ code: 'OLDEXPIRED', rewards: ['Mora ×10000'] }],
      },
      wikiExpiry,
      manualAddOrOverride: [
        { code: 'MANUALWIN', status: 'active', expiresAt: '2027-01-15T15:59:00.000Z' },
      ],
      nowIso,
    });

    expect(merged.find((c) => c.code === 'UNVERIFIED')).toBeUndefined();

    const activeWiki = merged.find((c) => c.code === 'ACTIVEWIKI');
    expect(activeWiki?.expiresAt).toBe('2027-01-10T23:59:59.000Z');
    expect(activeWiki?.sources).toEqual(['fandom-wiki', 'hoyoverse-api']);

    const permWiki = merged.find((c) => c.code === 'PERMWIKI');
    expect(permWiki?.permanent).toBe(true);
    expect(permWiki?.expiresAt).toBeNull();
    expect(permWiki?.sources).toEqual(['fandom-wiki', 'hoyo-codes']);

    const oldExpired = merged.find((c) => c.code === 'OLDEXPIRED');
    expect(oldExpired?.status).toBe('expired');
    expect(oldExpired?.expiresAt).toBe('2026-11-30T15:59:59.000Z');
    expect(oldExpired?.expiredAt).toBe('2026-11-30T15:59:59.000Z');
    expect(oldExpired?.sources).toEqual(['fandom-wiki', 'hoyoverse-api']);

    const manualWin = merged.find((c) => c.code === 'MANUALWIN');
    expect(manualWin?.expiresAt).toBe('2027-01-15T15:59:00.000Z');
    expect(manualWin?.sources).toEqual(['fandom-wiki', 'hoyo-codes', 'manual']);
  });

  it('does not prematurely expire a code verified OK by hoyo-codes using a wiki-only expiresAt', () => {
    const nowIso = '2026-12-24T12:00:00.000Z';
    const merged = mergeGameCodes({
      existing: [
        { code: 'STILLLIVE', status: 'active', rewards: ['Polychrome ×60'], sources: ['hoyo-codes'] },
        { code: 'NOHOYO', status: 'active', rewards: ['Polychrome ×60'], sources: ['hoyoverse-api'] },
        { code: 'MANUALEXP', status: 'active', rewards: ['Polychrome ×60'], sources: ['hoyo-codes'] },
      ],
      hoyoCodes: {
        active: [
          { code: 'STILLLIVE', rewards: ['Polychrome ×60'] },
          { code: 'MANUALEXP', rewards: ['Polychrome ×60'] },
        ],
      },
      hoyoverseApi: {
        active: [{ code: 'NOHOYO', rewards: ['Polychrome ×60'] }],
        inactive: [],
      },
      wikiExpiry: {
        STILLLIVE: { expiresAt: '2026-12-20T23:59:59.000Z', permanent: false, kind: 'exact' },
        NOHOYO: { expiresAt: '2026-12-20T23:59:59.000Z', permanent: false, kind: 'exact' },
      },
      manualAddOrOverride: [
        { code: 'MANUALEXP', status: 'active', expiresAt: '2026-12-20T23:59:59.000Z' },
      ],
      nowIso,
    });

    expect(merged.find((c) => c.code === 'STILLLIVE')?.status).toBe('active');
    expect(merged.find((c) => c.code === 'NOHOYO')?.status).toBe('expired');
    expect(merged.find((c) => c.code === 'MANUALEXP')?.status).toBe('expired');
  });

  it('sorts active codes soonest-expiring first, then undated newest-first, then permanent last', () => {
    const merged = mergeGameCodes({
      existing: [
        { code: 'PERM_NEW', status: 'active', permanent: true, firstSeenAt: '2026-12-20T00:00:00.000Z' },
        { code: 'UNDATED_OLD', status: 'active', permanent: false, expiresAt: null, firstSeenAt: '2026-12-01T00:00:00.000Z' },
        { code: 'UNDATED_NEW', status: 'active', permanent: false, expiresAt: null, firstSeenAt: '2026-12-15T00:00:00.000Z' },
        { code: 'EXP_LATER', status: 'active', permanent: false, expiresAt: '2027-02-01T00:00:00.000Z', firstSeenAt: '2026-12-22T00:00:00.000Z' },
        { code: 'EXP_SOON', status: 'active', permanent: false, expiresAt: '2026-12-29T00:00:00.000Z', firstSeenAt: '2026-12-05T00:00:00.000Z' },
        { code: 'PERM_OLD', status: 'active', permanent: true, firstSeenAt: '2024-01-01T00:00:00.000Z' },
      ],
      nowIso: '2026-12-24T12:00:00.000Z',
    });

    expect(merged.map((c) => c.code)).toEqual([
      'EXP_SOON',
      'EXP_LATER',
      'UNDATED_NEW',
      'UNDATED_OLD',
      'PERM_NEW',
      'PERM_OLD',
    ]);
  });

  it('retains wiki-dated expired codes ahead of bulk undated nowIso inactive codes under maxExpired', () => {
    const merged = mergeGameCodes({
      hoyoverseApi: {
        active: [],
        inactive: [
          { code: 'BULK_UNDATED_A', rewards: ['Mora ×1000'] },
          { code: 'BULK_UNDATED_B', rewards: ['Mora ×1000'] },
          { code: 'DATED_OLDER', rewards: ['Primogem ×100'] },
          { code: 'DATED_NEWER', rewards: ['Primogem ×100'] },
        ],
      },
      wikiExpiry: new Map([
        ['DATED_OLDER', { expiresAt: '2026-11-23T23:59:59.000Z', permanent: false, kind: 'exact' }],
        ['DATED_NEWER', { expiresAt: '2026-12-07T23:59:59.000Z', permanent: false, kind: 'exact' }],
      ]),
      nowIso: '2026-12-24T14:00:00.000Z',
      maxExpired: 2,
    });

    expect(merged.map((c) => c.code)).toEqual(['DATED_NEWER', 'DATED_OLDER']);
    expect(merged[0].expiredAt).toBe('2026-12-07T23:59:59.000Z');
    expect(merged[1].expiredAt).toBe('2026-11-23T23:59:59.000Z');
  });

  it('stays idempotent across repeated runs with 80 undated hoyoverseApi.inactive codes under maxExpired=60', () => {
    const inactive = Array.from({ length: 80 }, (_, idx) => ({
      code: `BULK_${String(idx + 1).padStart(3, '0')}`,
      rewards: ['Crystals ×10'],
    }));
    const t1 = '2026-12-29T12:00:00.000Z';
    const t2 = '2026-12-29T15:00:00.000Z';

    const run1List = mergeGameCodes({
      existing: [],
      hoyoverseApi: { active: [], inactive },
      nowIso: t1,
      maxExpired: 60,
    });
    const run2List = mergeGameCodes({
      existing: run1List,
      hoyoverseApi: { active: [], inactive },
      nowIso: t2,
      maxExpired: 60,
    });

    expect(run1List).toHaveLength(60);
    expect(run2List).toHaveLength(60);
    expect(run1List.map((c) => c.code)).toEqual(inactive.slice(0, 60).map((c) => c.code));
    expect(run1List[0].firstSeenAt).toBe('1970-01-01T00:00:00.000Z');
    expect(run1List[0].expiredAt).toBeNull();

    const makeDataset = (updatedAt, list) => ({
      schemaVersion: 1,
      updatedAt,
      sourceStatus: { 'hoyoverse-api': 'ok' },
      sourceDetails: { 'hoyoverse-api': { status: 'ok' } },
      games: { genshin: [], hsr: [], zzz: [], 'petit-planet': [], hi3: list, tot: [], hna: [] },
    });

    expect(hasSubstantialChanges(makeDataset(t1, run1List), makeDataset(t2, run2List))).toBe(false);
  });

  it('normalizes legacy bulk hoyoverse-api expired entries while preserving real dates and active transitions', () => {
    const t1 = '2026-12-29T12:00:00.000Z';
    const merged = mergeGameCodes({
      existing: [
        {
          code: 'LEGACY_BULK',
          status: 'expired',
          sources: ['hoyoverse-api'],
          firstSeenAt: '2026-12-25T13:00:00.000Z',
          expiredAt: '2026-12-25T13:00:00.000Z',
        },
        {
          code: 'REAL_DIFF',
          status: 'expired',
          sources: ['hoyoverse-api'],
          firstSeenAt: '2026-12-20T00:00:00.000Z',
          expiredAt: '2026-12-25T13:00:00.000Z',
        },
        {
          code: 'FROM_HOYO',
          status: 'expired',
          sources: ['hoyo-codes', 'hoyoverse-api'],
          firstSeenAt: '2026-12-25T13:00:00.000Z',
          expiredAt: '2026-12-25T13:00:00.000Z',
        },
        {
          code: 'JUST_DIED',
          status: 'active',
          sources: ['hoyoverse-api'],
          firstSeenAt: '2026-12-20T00:00:00.000Z',
        },
      ],
      hoyoverseApi: {
        active: [],
        inactive: [
          { code: 'LEGACY_BULK', rewards: [] },
          { code: 'JUST_DIED', rewards: [] },
        ],
      },
      nowIso: t1,
    });

    const byCode = Object.fromEntries(merged.map((c) => [c.code, c]));
    expect(byCode.LEGACY_BULK.firstSeenAt).toBe('1970-01-01T00:00:00.000Z');
    expect(byCode.LEGACY_BULK.expiredAt).toBeNull();
    expect(byCode.REAL_DIFF.expiredAt).toBe('2026-12-25T13:00:00.000Z');
    expect(byCode.FROM_HOYO.expiredAt).toBe('2026-12-25T13:00:00.000Z');
    expect(byCode.JUST_DIED.expiredAt).toBe(t1);
    expect(merged.slice(0, 3).map((c) => c.code)).toContain('JUST_DIED');
    expect(merged[merged.length - 1].code).toBe('LEGACY_BULK');
  });

  it('treats compact and hydrated code entries as identical in hasSubstantialChanges', () => {
    const compact = {
      schemaVersion: 1,
      updatedAt: '2026-12-29T12:00:00.000Z',
      sourceDetails: { 'hoyoverse-api': { status: 'ok' } },
      games: {
        genshin: [{ code: 'COMPACT1', status: 'active', firstSeenAt: '2026-12-20T00:00:00.000Z' }],
      },
    };
    const hydrated = {
      ...compact,
      updatedAt: '2026-12-29T15:00:00.000Z',
      games: {
        genshin: [
          {
            code: 'COMPACT1',
            status: 'active',
            rewards: [],
            sources: [],
            permanent: false,
            regional: false,
            servers: [],
            firstSeenAt: '2026-12-20T00:00:00.000Z',
            expiresAt: null,
            expiredAt: null,
            note: null,
          },
        ],
      },
    };
    expect(hasSubstantialChanges(compact, hydrated)).toBe(false);
  });
});

describe('parseWikiServerCell & isRestrictedServerList', () => {
  it('parses canonical single and multi-server wiki tokens in SERVER_ORDER', () => {
    expect(parseWikiServerCell('A')).toEqual(['ALL']);
    expect(parseWikiServerCell('G')).toEqual(['GLOBAL']);
    expect(parseWikiServerCell('AE')).toEqual(['NA', 'EU']);
    expect(parseWikiServerCell('NA, EU')).toEqual(['NA', 'EU']);
    expect(parseWikiServerCell('EU / NA')).toEqual(['NA', 'EU']);
    expect(parseWikiServerCell('SEA')).toEqual(['SEA']);
    expect(parseWikiServerCell('SAR')).toEqual(['SAR']);
    expect(parseWikiServerCell('TW/HK/Macao')).toEqual(['SAR']);
    expect(parseWikiServerCell('tw/hk/mo')).toEqual(['SAR']);
    expect(parseWikiServerCell('CN')).toEqual(['CN']);
    expect(parseWikiServerCell('A, SEA')).toEqual(['ALL']);
    expect(parseWikiServerCell('<b>CN</b><!-- note --><ref>src</ref>')).toEqual(['CN']);
    expect(parseWikiServerCell('NA, EU (beta)')).toEqual(['NA', 'EU']);
  });

  it('returns empty array for empty, unknown, CJK, exception, or prose strings', () => {
    for (const raw of [
      '',
      '   ',
      null,
      undefined,
      'unknown',
      '国服专用',
      'CN（仅限国服）',
      'This code is a reward from a web event',
      'All except CN',
      'A'.repeat(45),
    ]) {
      expect(parseWikiServerCell(raw)).toEqual([]);
    }
  });

  it('flags restricted server lists while keeping ALL, GLOBAL, and empty non-regional', () => {
    expect(isRestrictedServerList(['CN'])).toBe(true);
    expect(isRestrictedServerList(['NA', 'EU'])).toBe(true);
    expect(isRestrictedServerList(['SEA'])).toBe(true);
    expect(isRestrictedServerList(['SAR'])).toBe(true);
    expect(isRestrictedServerList(['ALL'])).toBe(false);
    expect(isRestrictedServerList(['GLOBAL'])).toBe(false);
    expect(isRestrictedServerList([])).toBe(false);
    expect(isRestrictedServerList(undefined)).toBe(false);
  });

  it('extracts servers in parseFandomCodeWikitext and preserves non-empty servers in mergeWikiExpiryMaps', () => {
    const overview = parseFandomCodeWikitext(
      `
      {{Code Row|REGONLY|CN|Primogem*50|2026-12-01|unknown}}
      {{Code Row|ALLCODE|G|Primogem*60||indef}}
      {{Code Row|EMPTYSRV||Primogem*40|2026-12-02|2026-12-30}}
    `,
      'genshin'
    );
    const history = parseFandomCodeWikitext(
      `
      {{Code Row|REGONLY||Primogem*50||2026-12-20}}
      {{Code Row|ALLCODE|SEA|Primogem*60|2024-01-01|2025-01-01}}
      {{Code Row|EMPTYSRV|TW/HK/Macao|Primogem*40||unknown}}
    `,
      'genshin'
    );
    const zzz = parseFandomCodeWikitext(
      `{{Redemption Code Row|ZZZAE|ref=|AE|Polychrome*60|2026-12-01|2026-12-31}}`,
      'zzz'
    );

    expect(overview.get('REGONLY')?.servers).toEqual(['CN']);
    expect(overview.get('ALLCODE')?.servers).toEqual(['GLOBAL']);
    expect(overview.get('EMPTYSRV')?.servers).toEqual([]);
    expect(zzz.get('ZZZAE')?.servers).toEqual(['NA', 'EU']);

    const merged = mergeWikiExpiryMaps(overview, history);
    // Higher expiry rank (history exact) had empty servers -> carries over overview's ['CN']
    expect(merged.get('REGONLY')).toMatchObject({
      expiresAt: '2026-12-20T23:59:59.000Z',
      servers: ['CN'],
    });
    // Higher expiry rank (overview permanent) already has ['GLOBAL'] -> keeps it
    expect(merged.get('ALLCODE')).toMatchObject({
      permanent: true,
      servers: ['GLOBAL'],
    });
    // Higher expiry rank (overview exact) had empty servers -> carries over history's ['SAR']
    expect(merged.get('EMPTYSRV')).toMatchObject({
      expiresAt: '2026-12-30T23:59:59.000Z',
      servers: ['SAR'],
    });
  });

  it('applies wiki servers, auto-sets regional for restricted lists, and honors manual server overrides', () => {
    const nowIso = '2026-12-25T10:00:00.000Z';
    const merged = mergeGameCodes({
      existing: [
        { code: 'CNCODE', status: 'active', rewards: ['Primogem ×50'], sources: ['hoyoverse-api'] },
        { code: 'NAEU', status: 'active', rewards: ['Polychrome ×60'], sources: ['hoyo-codes'] },
        { code: 'ALLSRV', status: 'active', rewards: ['Stellar Jade ×60'], sources: ['hoyo-codes'] },
        { code: 'GLOBSRV', status: 'active', rewards: ['Primogem ×60'], sources: ['hoyo-codes'] },
        { code: 'KEEPREG', status: 'active', rewards: ['Primogem ×60'], sources: ['hoyo-codes'], servers: ['SEA'], regional: true },
        { code: 'UNSET', status: 'active', rewards: ['Primogem ×60'], sources: ['hoyoverse-api'] },
      ],
      wikiExpiry: new Map([
        ['CNCODE', { expiresAt: null, permanent: false, kind: 'unknown', servers: ['CN'] }],
        ['NAEU', { expiresAt: '2027-01-01T00:00:00.000Z', permanent: false, kind: 'exact', servers: ['NA', 'EU'] }],
        ['ALLSRV', { expiresAt: null, permanent: true, kind: 'permanent', servers: ['ALL'] }],
        ['GLOBSRV', { expiresAt: null, permanent: true, kind: 'permanent', servers: ['GLOBAL'] }],
      ]),
      manualAddOrOverride: [
        { code: 'MANSTR', status: 'active', rewards: ['Primogem ×60'], servers: 'TW/HK/Macao' },
        { code: 'MANARR', status: 'active', rewards: ['Primogem ×60'], servers: ['CN'] },
        { code: 'MANNO', status: 'active', rewards: ['Primogem ×60'], servers: ['CN'], regional: false },
        { code: 'KEEPREG', status: 'active', note: { en: 'Kept' } },
      ],
      nowIso,
    });

    const byCode = Object.fromEntries(merged.map((c) => [c.code, c]));
    expect(byCode.CNCODE.servers).toEqual(['CN']);
    expect(byCode.CNCODE.regional).toBe(true);
    expect(byCode.CNCODE.sources).toEqual(['fandom-wiki', 'hoyoverse-api']);

    expect(byCode.NAEU.servers).toEqual(['NA', 'EU']);
    expect(byCode.NAEU.regional).toBe(true);
    expect(byCode.NAEU.sources).toEqual(['fandom-wiki', 'hoyo-codes']);

    expect(byCode.ALLSRV.servers).toEqual(['ALL']);
    expect(byCode.ALLSRV.regional).toBe(false);

    expect(byCode.GLOBSRV.servers).toEqual(['GLOBAL']);
    expect(byCode.GLOBSRV.regional).toBe(false);

    expect(byCode.UNSET.servers).toEqual([]);
    expect(byCode.UNSET.regional).toBe(false);

    expect(byCode.MANSTR.servers).toEqual(['SAR']);
    expect(byCode.MANSTR.regional).toBe(true);

    expect(byCode.MANARR.servers).toEqual(['CN']);
    expect(byCode.MANARR.regional).toBe(true);

    expect(byCode.MANNO.servers).toEqual(['CN']);
    expect(byCode.MANNO.regional).toBe(false);

    expect(byCode.KEEPREG.servers).toEqual(['SEA']);
    expect(byCode.KEEPREG.regional).toBe(true);
  });

  it('detects server array changes in hasSubstantialChanges', () => {
    const base = {
      schemaVersion: 1,
      updatedAt: '2026-12-25T09:00:00.000Z',
      sourceStatus: {},
      games: {
        genshin: [{ code: 'A', status: 'active', rewards: ['Mora ×1'], sources: ['hoyo-codes'], servers: [] }],
      },
    };
    const next = {
      ...base,
      games: {
        genshin: [{ code: 'A', status: 'active', rewards: ['Mora ×1'], sources: ['hoyo-codes'], servers: ['CN'] }],
      },
    };
    expect(hasSubstantialChanges(base, next)).toBe(true);
  });
});
