import { describe, expect, it } from 'vitest';
import {
  classifyNewsAsCollab,
  hasSubstantialCollabChanges,
  mergeCollabLocalePosts,
  mergeCollabs,
} from '../scripts/lib/merge-collabs.mjs';

describe('merge-collabs helpers', () => {
  it('classifies crossovers, offline events, and platform rewards accurately', () => {
    expect(
      classifyNewsAsCollab(
        {
          title: 'Honkai: Star Rail × Zenless Zone Zero Collaboration',
          description: 'Flagship crossover event now live.',
        },
        'hsr'
      )
    ).toEqual({
      gameId: 'hsr',
      category: 'crossover',
      format: 'online',
      region: 'GLOBAL',
      status: 'active',
      partner: 'Zenless Zone Zero',
    });

    expect(
      classifyNewsAsCollab(
        {
          title: 'Honkai: Star Rail × FINAL FANTASY VII REMAKE Series',
          description: 'Teaser announced for Q3 2027.',
        },
        'hsr'
      )
    ).toEqual({
      gameId: 'hsr',
      category: 'crossover',
      format: 'online',
      region: 'GLOBAL',
      status: 'active',
      partner: 'FINAL FANTASY VII REMAKE',
    });

    expect(
      classifyNewsAsCollab(
        {
          title: 'animate Gratte聯動活動詳細資訊',
          description: '於台北西門地下市及香港旺角舉行。',
        },
        'zzz'
      )
    ).toEqual({
      gameId: 'zzz',
      category: 'offline-event',
      format: 'offline',
      region: 'HK-TW-MO',
      status: 'active',
      partner: 'animate Gratte',
    });

    expect(
      classifyNewsAsCollab(
        {
          title: 'Genshin CAFE Opens at Yurakucho Marui Tokyo',
          description: 'Permanent official café in Japan.',
        },
        'genshin'
      )
    ).toEqual({
      gameId: 'genshin',
      category: 'offline-event',
      format: 'offline',
      region: 'JP',
      status: 'active',
      partner: 'Genshin CAFE',
    });

    expect(
      classifyNewsAsCollab(
        {
          title: '《原神》× 小米手環 11 魈定製禮盒',
          description: '中國大陸小米之家與商城預售中。',
        },
        'genshin'
      )
    ).toEqual({
      gameId: 'genshin',
      category: 'offline-event',
      format: 'offline',
      region: 'CN',
      status: 'active',
      partner: 'Xiaomi',
    });

    expect(
      classifyNewsAsCollab(
        {
          title: 'Honkai Impact 3rd Limited-Time Twitch Drops',
          description: 'Watch streams to claim up to 120 Crystals.',
        },
        'hi3'
      )
    ).toEqual({
      gameId: 'hi3',
      category: 'platform-reward',
      format: 'online',
      region: 'GLOBAL',
      status: 'active',
      partner: 'Twitch Drops',
    });

    expect(
      classifyNewsAsCollab(
        {
          title: 'Genshin Impact Version 7.3 Discord Quest',
          description: 'Complete the quest in Southeast Asia and Singapore.',
        },
        'genshin'
      )
    ).toEqual({
      gameId: 'genshin',
      category: 'platform-reward',
      format: 'online',
      region: 'ASIA',
      status: 'active',
      partner: 'Discord',
    });

    expect(
      classifyNewsAsCollab(
        {
          title: '本次《絕區零》台北西門地下市快閃活動已圓滿結束！',
          description: '感謝各位繩匠支持，現場回顧照片公開。',
        },
        'zzz'
      )
    ).toEqual({
      gameId: 'zzz',
      category: 'offline-event',
      format: 'offline',
      region: 'HK-TW-MO',
      status: 'ended',
      partner: null,
    });

    expect(
      classifyNewsAsCollab(
        {
          title: 'HSR Collaboration Spotlight - Reddit Event!',
          description: 'Special event for fans in Europe and London.',
        },
        'hsr'
      )
    ).toEqual({
      gameId: 'hsr',
      category: 'platform-reward',
      format: 'online',
      region: 'NA-EU',
      status: 'active',
      partner: 'Reddit',
    });

    expect(
      classifyNewsAsCollab(
        {
          title: 'Genshin × KFC Offline Event Recap',
          description: 'Event recap from our summer campaign.',
        },
        'genshin'
      )
    ).toEqual({
      gameId: 'genshin',
      category: 'offline-event',
      format: 'offline',
      region: 'GLOBAL',
      status: 'ended',
      partner: 'KFC',
    });

    expect(
      classifyNewsAsCollab(
        {
          title: 'Honkai: Star Rail × Lawson Collaboration',
          description: 'Coming soon to stores.',
        },
        'hsr'
      )
    ).toEqual({
      gameId: 'hsr',
      category: 'offline-event',
      format: 'offline',
      region: 'GLOBAL',
      status: 'active',
      partner: 'Lawson',
    });
  });

  it('rejects noise posts, reward-quantity multiplication signs, generic 合作, collaborative prose, and POP UP PARADE figures', () => {
    const noiseCases = [
      { title: 'Version 7.3 Update Details', description: 'HSR × ZZZ patch notes inside.' },
      { title: '版本更新說明 3.4', description: '聯動修復內容說明。' },
      { title: 'Character Event Wish: Radiant Dawn', description: 'Pull for rate-up characters.' },
      { title: '角色活動祈願預告', description: '限定五星角色登場。' },
      { title: 'Event Warp Preview', description: 'Limited 5-star warp.' },
      { title: "Vyn's Birthday Event", description: 'S-Chip ×60 reward mail.' },
      { title: '生日賀圖徵集', description: '參與抽周邊。' },
      { title: 'Strategy Guide Contest', description: 'Submit your collab guide.' },
      { title: '攻略徵集活動', description: '聯動角色攻略徵集。' },
      { title: 'Winner Announcement', description: 'Discord Event winners listed.' },
      { title: '中獎名單公佈', description: 'Twitch 掉寶中獎名單。' },
      { title: 'Developer Discussion', description: 'Upcoming collaboration teaser.' },
      { title: '開發組座談會', description: '版本優化總結。' },
      { title: 'Thanksgiving Bonus', description: 'Rewards: S-Chip ×60 + Gift ×1 + 伊埃斯 × 100.' },
      { title: '感謝大家一路上的合作與支持', description: '一般社群分享活動。' },
      {
        title: 'HoYoLAB Content Contributor Program',
        description: 'This is a collaborative content initiative.',
      },
      {
        title: 'Agent Release Celebration',
        description: 'Prize: GSC POP UP PARADE SP figure ×10.',
      },
    ];

    for (const post of noiseCases) {
      expect(classifyNewsAsCollab(post, 'genshin')).toBeNull();
    }
    expect(classifyNewsAsCollab(null, 'genshin')).toBeNull();
    expect(classifyNewsAsCollab({ title: 'HSR × ZZZ' }, 'unknown-game')).toBeNull();
  });

  it('pairs en-us and zh-tw posts by string ID with HTTPS URL checks and epoch conversion', () => {
    const enPosts = [
      {
        id: 47913275,
        title: 'Honkai: Star Rail × Zenless Zone Zero Event',
        description: 'Crossover event live now.',
        created_at: 1797995707,
        banner: 'https://upload-os-bbs.hoyolab.com/en-banner.png',
        url: 'https://www.hoyolab.com/article/47913275',
      },
      {
        id: '999001',
        title: 'Twitch Drops Insecure Link',
        description: 'Should be skipped due to http URL.',
        created_at: 1797995707,
        banner: 'http://example.com/banner.png',
        url: 'http://www.hoyolab.com/article/999001',
      },
    ];
    const zhTwPosts = [
      {
        id: '47913275',
        title: '《崩壞：星穹鐵道》×《絕區零》聯動活動',
        description: '跨界聯動現已開啟。',
        created_at: 1797995707,
        banner: 'https://upload-os-bbs.hoyolab.com/zh-banner.png',
        url: 'https://www.hoyolab.com/article/47913275',
      },
      {
        id: '47737146',
        title: 'animate Gratte聯動活動正式開啟',
        description: '台北西門、香港旺角同步登場。',
        created_at: 1796814003,
        banner: 'http://insecure.example.com/ignored.jpg',
        url: 'https://www.hoyolab.com/article/47737146',
      },
    ];

    const hsrEntries = mergeCollabLocalePosts(enPosts, zhTwPosts, 'hsr');
    const paired = hsrEntries.find((e) => e.id === 'news-starrail-47913275');
    expect(paired).toBeDefined();
    expect(paired.title).toEqual({
      zh: '《崩壞：星穹鐵道》×《絕區零》聯動活動',
      en: 'Honkai: Star Rail × Zenless Zone Zero Event',
    });
    expect(paired.description).toEqual({
      zh: '跨界聯動現已開啟。',
      en: 'Crossover event live now.',
    });
    expect(paired.bannerUrl).toBe('https://upload-os-bbs.hoyolab.com/en-banner.png');
    expect(paired.officialUrl).toBe('https://www.hoyolab.com/article/47913275');
    expect(paired.startsAt).toBe(new Date(1797995707 * 1000).toISOString());
    expect(paired.firstSeenAt).toBe(new Date(1797995707 * 1000).toISOString());
    expect(paired.sources).toEqual(['hoyoverse-news']);

    // Insecure http officialUrl is skipped
    expect(hsrEntries.find((e) => e.id === 'news-starrail-999001')).toBeUndefined();

    // zh-only post keeps null for insecure banner while preserving HTTPS officialUrl
    const zhOnly = hsrEntries.find((e) => e.id === 'news-starrail-47737146');
    expect(zhOnly?.bannerUrl).toBeNull();
    expect(zhOnly?.region).toBe('HK-TW-MO');
    expect(zhOnly?.category).toBe('offline-event');
  });

  it('deduplicates replacesNewsIds (raw and full IDs), applies manual priority, 45-day archive, transitions, forceExpire, sorting, and ended cap', () => {
    const nowIso = '2026-12-25T13:00:00.000Z';

    const existing = [
      {
        id: 'news-genshin-old-absent',
        gameId: 'genshin',
        title: { en: 'Old Absent News Collab' },
        description: null,
        partner: 'OldBrand',
        format: 'online',
        category: 'crossover',
        region: 'GLOBAL',
        status: 'active',
        venue: null,
        startsAt: '2026-10-01T00:00:00.000Z',
        endsAt: null,
        bannerUrl: null,
        officialUrl: 'https://www.hoyolab.com/article/old-absent',
        highlights: [],
        howToJoin: null,
        sources: ['hoyoverse-news'],
        firstSeenAt: '2026-10-01T00:00:00.000Z',
      },
      {
        id: 'news-hsr-old-present',
        gameId: 'hsr',
        title: { en: 'Old Still Present Collab' },
        description: null,
        partner: 'StillHere',
        format: 'online',
        category: 'crossover',
        region: 'GLOBAL',
        status: 'active',
        venue: null,
        startsAt: '2026-10-01T00:00:00.000Z',
        endsAt: null,
        bannerUrl: null,
        officialUrl: 'https://www.hoyolab.com/article/old-present',
        highlights: [],
        howToJoin: null,
        sources: ['hoyoverse-news'],
        firstSeenAt: '2026-10-01T00:00:00.000Z',
      },
      {
        id: 'news-zzz-47678981',
        gameId: 'zzz',
        title: { zh: 'Duplicate Existing Post' },
        description: null,
        partner: 'animate Gratte',
        format: 'offline',
        category: 'offline-event',
        region: 'HK-TW-MO',
        status: 'active',
        venue: null,
        startsAt: '2026-12-05T00:00:00.000Z',
        endsAt: null,
        bannerUrl: null,
        officialUrl: 'https://www.hoyolab.com/article/47678981',
        highlights: [],
        howToJoin: null,
        sources: ['hoyoverse-news'],
        firstSeenAt: '2026-12-05T00:00:00.000Z',
      },
    ];

    const newsItems = [
      existing[1],
      {
        id: 'news-starrail-47913275',
        gameId: 'hsr',
        title: { en: 'Duplicate Fresh Raw ID' },
        description: null,
        partner: 'Zenless Zone Zero',
        format: 'online',
        category: 'crossover',
        region: 'GLOBAL',
        status: 'active',
        venue: null,
        startsAt: '2026-12-23T00:00:00.000Z',
        endsAt: null,
        bannerUrl: null,
        officialUrl: 'https://www.hoyolab.com/article/47913275',
        highlights: [],
        howToJoin: null,
        sources: ['hoyoverse-news'],
        firstSeenAt: '2026-12-23T00:00:00.000Z',
      },
      {
        id: 'news-honkai-900001',
        gameId: 'hi3',
        title: { en: 'Fresh Active Soon End' },
        description: null,
        partner: 'Twitch Drops',
        format: 'online',
        category: 'platform-reward',
        region: 'GLOBAL',
        status: 'active',
        venue: null,
        startsAt: '2026-12-20T00:00:00.000Z',
        endsAt: '2026-12-28T00:00:00.000Z',
        bannerUrl: null,
        officialUrl: 'https://www.hoyolab.com/article/900001',
        highlights: [],
        howToJoin: null,
        sources: ['hoyoverse-news'],
        firstSeenAt: '2026-12-20T00:00:00.000Z',
      },
      {
        id: 'news-themis-900002',
        gameId: 'tot',
        title: { en: 'Force Expire Target' },
        description: null,
        partner: 'Anhui Travel',
        format: 'offline',
        category: 'offline-event',
        region: 'CN',
        status: 'active',
        venue: null,
        startsAt: '2026-12-20T00:00:00.000Z',
        endsAt: '2027-02-01T00:00:00.000Z',
        bannerUrl: null,
        officialUrl: 'https://www.hoyolab.com/article/900002',
        highlights: [],
        howToJoin: null,
        sources: ['hoyoverse-news'],
        firstSeenAt: '2026-12-24T00:00:00.000Z',
      },
      {
        id: 'news-genshin-900003',
        gameId: 'genshin',
        title: { en: 'Already Past EndsAt' },
        description: null,
        partner: null,
        format: 'online',
        category: 'crossover',
        region: 'GLOBAL',
        status: 'active',
        venue: null,
        startsAt: '2026-12-01T00:00:00.000Z',
        endsAt: '2026-12-20T00:00:00.000Z',
        bannerUrl: null,
        officialUrl: 'https://www.hoyolab.com/article/900003',
        highlights: [],
        howToJoin: null,
        sources: ['hoyoverse-news'],
        firstSeenAt: '2026-12-01T00:00:00.000Z',
      },
    ];

    const manualAddOrOverride = [
      {
        id: 'curated-hsr-zzz',
        gameId: 'hsr',
        secondaryGameIds: ['zzz', 'hsr'],
        title: { en: 'Curated HSR × ZZZ' },
        format: 'online',
        category: 'crossover',
        region: 'GLOBAL',
        status: 'active',
        startsAt: '2026-12-02T00:00:00.000Z',
        endsAt: null,
        officialUrl: 'https://www.hoyolab.com/article/47913275',
        replacesNewsIds: ['47913275'],
        firstSeenAt: '2026-12-25T00:00:00.000Z',
      },
      {
        id: 'curated-gratte',
        gameId: 'zzz',
        title: { en: 'Curated animate Gratte' },
        format: 'offline',
        category: 'offline-event',
        region: 'HK-TW-MO',
        status: 'active',
        startsAt: '2026-12-09T00:00:00.000Z',
        endsAt: '2027-01-03T00:00:00.000Z',
        officialUrl: 'https://www.hoyolab.com/article/47678981',
        replacesNewsIds: ['news-zzz-47678981'],
      },
      {
        id: 'upcoming-dated',
        gameId: 'genshin',
        title: { en: 'Genshin CAFE Tokyo' },
        format: 'offline',
        category: 'offline-event',
        region: 'JP',
        startsAt: '2027-01-20T02:00:00.000Z',
        endsAt: null,
        officialUrl: 'https://genshin.hoyoverse.com/ja',
      },
      {
        id: 'upcoming-undated',
        gameId: 'hsr',
        title: { en: 'HSR × FF7 Remake' },
        format: 'online',
        category: 'crossover',
        region: 'GLOBAL',
        status: 'upcoming',
        startsAt: null,
        endsAt: null,
        officialUrl: 'https://hsr.hoyoverse.com/',
      },
      {
        id: 'news-honkai-900001',
        title: { en: 'Manual Override Title Wins' },
      },
    ];

    const merged = mergeCollabs({
      existing,
      newsItems,
      manualAddOrOverride,
      manualForceExpire: ['news-themis-900002'],
      nowIso,
      maxEnded: 2,
    });

    // Suppressed duplicate IDs are completely absent
    expect(merged.find((c) => c.id === 'news-starrail-47913275')).toBeUndefined();
    expect(merged.find((c) => c.id === 'news-zzz-47678981')).toBeUndefined();

    // secondaryGameIds excludes self and deduplicates
    expect(merged.find((c) => c.id === 'curated-hsr-zzz')?.secondaryGameIds).toEqual(['zzz']);

    // Manual override beats fresh feed title and retains merged sources
    const overridden = merged.find((c) => c.id === 'news-honkai-900001');
    expect(overridden?.title).toEqual({ en: 'Manual Override Title Wins' });
    expect(overridden?.sources).toEqual(['hoyoverse-news', 'manual']);

    // Active order: dated soonest first, then undated newest firstSeenAt
    const activeIds = merged.filter((c) => c.status === 'active').map((c) => c.id);
    expect(activeIds).toEqual([
      'news-honkai-900001',
      'curated-gratte',
      'curated-hsr-zzz',
      'news-hsr-old-present',
    ]);

    // Upcoming order: dated soonest first, undated after
    const upcomingIds = merged.filter((c) => c.status === 'upcoming').map((c) => c.id);
    expect(upcomingIds).toEqual(['upcoming-dated', 'upcoming-undated']);

    // Ended order: capped to maxEnded=2, most recent endsAt??firstSeenAt first
    const endedIds = merged.filter((c) => c.status === 'ended').map((c) => c.id);
    expect(endedIds).toEqual(['news-themis-900002', 'news-genshin-900003']);
    // news-genshin-old-absent was auto-archived by 45-day rule and pushed past maxEnded=2
    const uncapped = mergeCollabs({
      existing,
      newsItems,
      manualAddOrOverride,
      manualForceExpire: ['news-themis-900002'],
      nowIso,
      maxEnded: 40,
    });
    expect(uncapped.find((c) => c.id === 'news-genshin-old-absent')?.status).toBe('ended');
    expect(uncapped.find((c) => c.id === 'news-hsr-old-present')?.status).toBe('active');
  });

  it('preserves undated auto-scraped items when upstream feed is unavailable (newsItems: null)', () => {
    const existing = [
      {
        id: 'news-genshin-old-absent',
        gameId: 'genshin',
        title: { en: 'Old News' },
        description: null,
        partner: null,
        format: 'online',
        category: 'crossover',
        region: 'GLOBAL',
        status: 'active',
        venue: null,
        startsAt: '2026-10-01T00:00:00.000Z',
        endsAt: null,
        bannerUrl: null,
        officialUrl: 'https://www.hoyolab.com/article/old',
        highlights: [],
        howToJoin: null,
        sources: ['hoyoverse-news'],
        firstSeenAt: '2026-10-01T00:00:00.000Z',
      },
    ];
    const merged = mergeCollabs({
      existing,
      newsItems: null,
      nowIso: '2026-12-25T13:00:00.000Z',
    });
    expect(merged[0].status).toBe('active');
  });

  it('detects substantial collab dataset changes while ignoring updatedAt and latency jitter', () => {
    const base = {
      schemaVersion: 1,
      updatedAt: '2026-12-25T13:00:00.000Z',
      sourceStatus: { 'hoyoverse-news': 'ok' },
      sourceDetails: {
        'hoyoverse-news': {
          status: 'ok',
          endpoint: 'https://api.ennead.cc/mihoyo',
          fallbackUsed: false,
          okGames: 6,
          totalGames: 6,
          scannedPosts: 150,
          matchedCollabs: 18,
          avgLatencyMs: 220,
        },
        manual: { overrideCount: 1, forceExpireCount: 0 },
      },
      collabs: [
        {
          id: 'c1',
          gameId: 'hsr',
          title: { en: 'HSR × ZZZ', zh: '星鐵 × 絕區零' },
          description: null,
          partner: 'Zenless Zone Zero',
          format: 'online',
          category: 'crossover',
          region: 'GLOBAL',
          status: 'active',
          venue: null,
          startsAt: '2026-12-02T00:00:00.000Z',
          endsAt: null,
          bannerUrl: null,
          officialUrl: 'https://www.hoyolab.com/article/47912836',
          highlights: ['Free 5★'],
          howToJoin: null,
          sources: ['manual'],
          firstSeenAt: '2026-12-25T13:00:00.000Z',
        },
      ],
    };

    const jitterOnly = {
      ...base,
      updatedAt: '2026-12-25T16:00:00.000Z',
      sourceDetails: {
        ...base.sourceDetails,
        'hoyoverse-news': {
          ...base.sourceDetails['hoyoverse-news'],
          avgLatencyMs: 890,
          scannedPosts: 155,
        },
      },
    };
    expect(hasSubstantialCollabChanges(base, jitterOnly)).toBe(false);

    expect(
      hasSubstantialCollabChanges(base, {
        ...base,
        sourceStatus: { 'hoyoverse-news': 'unavailable' },
      })
    ).toBe(true);

    expect(
      hasSubstantialCollabChanges(base, {
        ...base,
        collabs: [{ ...base.collabs[0], status: 'ended' }],
      })
    ).toBe(true);
  });
});
