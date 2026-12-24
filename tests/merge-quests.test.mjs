import { describe, expect, it } from 'vitest';
import {
  extractQuestInGameItems,
  hasSubstantialQuestChanges,
  matchHoYoGameId,
  mergeQuests,
  parseQuestsFeedPayload,
  resolveDiscordQuestCdnUrl,
} from '../scripts/lib/merge-quests.mjs';

describe('merge-quests helpers', () => {
  it('matches all 7 supported HoYoverse games via app IDs, Android package ID, and text', () => {
    expect(
      matchHoYoGameId({ id: '1', config: { application: { id: '762434991303950386', name: 'Other' } } })
    ).toBe('genshin');
    expect(
      matchHoYoGameId({ id: '2', config: { application_id: '1121201675240210523' } })
    ).toBe('hsr');
    expect(
      matchHoYoGameId({
        id: '3',
        config: {
          task_config_v2: {
            tasks: {
              PLAY_ON_DESKTOP: {
                type: 'PLAY_ON_DESKTOP',
                target: 900,
                applications: [{ id: '1257819671114289184' }],
              },
            },
          },
        },
      })
    ).toBe('zzz');
    expect(
      matchHoYoGameId({ id: '4', config: { application: { id: '1555078804370890823' } } })
    ).toBe('petit-planet');
    expect(
      matchHoYoGameId({
        id: '5',
        config: {
          application: { id: '545364944258990091', name: 'Discord' },
          cta_config: { android: { android_app_id: 'com.HoYoverse.Planet' } },
        },
      })
    ).toBe('petit-planet');
    expect(
      matchHoYoGameId({
        id: '6',
        config: {
          messages: {
            game_publisher: 'HoYoverse',
            game_title: 'Honkai Impact 3rd',
            quest_name: 'HI3 v8.0',
          },
        },
      })
    ).toBe('hi3');
    expect(
      matchHoYoGameId({
        id: '7',
        config: {
          messages: {
            game_publisher: 'HoYoverse',
            game_title: 'HI3',
            quest_name: 'Anniversary',
          },
        },
      })
    ).toBe('hi3');
    expect(
      matchHoYoGameId({
        id: '8',
        config: {
          messages: {
            game_publisher: 'HoYoverse',
            game_title: 'Tears of Themis',
            quest_name: 'Event',
          },
        },
      })
    ).toBe('tot');
    expect(
      matchHoYoGameId({
        id: '9',
        config: {
          messages: {
            game_publisher: 'HoYoverse',
            game_title: 'Honkai: Nexus Anima',
            quest_name: 'Launch',
          },
        },
      })
    ).toBe('hna');
    expect(
      matchHoYoGameId({
        id: '10',
        config: {
          messages: {
            game_publisher: 'COGNOSPHERE PTE. LTD.',
            game_title: 'Honkai Star Rail',
            quest_name: 'Star Rail Event',
          },
        },
      })
    ).toBe('hsr');
    expect(
      matchHoYoGameId({
        id: '11',
        config: {
          messages: {
            game_publisher: 'HoYoverse',
            game_title: 'ZZZ',
            quest_name: 'ZZZ Version 1.0',
          },
        },
      })
    ).toBe('zzz');
    expect(
      matchHoYoGameId({
        id: '12',
        config: {
          messages: {
            game_publisher: 'HoYoverse',
            game_title: 'Genshin',
            quest_name: 'V5.0',
          },
        },
      })
    ).toBe('genshin');
  });

  it('strictly rejects non-HoYoverse campaigns', () => {
    const nonHoyo = [
      { game_publisher: 'Netflix', game_title: 'Stranger Things', quest_name: 'Trailer' },
      { game_publisher: 'NetEase', game_title: 'Marvel Rivals', quest_name: 'Play 15m' },
      { game_publisher: 'GRYPHLINE', game_title: 'Arknights: Endfield', quest_name: 'Launch' },
      { game_publisher: 'Elementa', game_title: 'Silver Palace', quest_name: 'Beta' },
      { game_publisher: 'IMAX', game_title: 'IMAX Experience', quest_name: 'Watch' },
      { game_publisher: 'Nexters', game_title: 'Hero Wars', quest_name: 'Play Now' },
      { game_publisher: 'Peacock', game_title: 'Ted: The Animated Series', quest_name: 'Stream' },
      { game_publisher: 'Fancy Games', game_title: 'Escape the Backrooms', quest_name: 'Play' },
      { game_publisher: 'Audible', game_title: 'Exoplanet', quest_name: 'Listen' },
      { game_publisher: 'Kuro Games', game_title: 'Wuthering Waves', quest_name: 'Trailer' },
    ];
    for (const messages of nonHoyo) {
      expect(matchHoYoGameId({ id: 'x', config: { messages } })).toBeNull();
    }
    expect(matchHoYoGameId(null)).toBeNull();
    expect(matchHoYoGameId({ id: 'empty', config: {} })).toBeNull();
    // Non-HoYo publisher with short ambiguous token should stay rejected
    expect(
      matchHoYoGameId({
        id: 'ambig',
        config: { messages: { game_publisher: 'Other Studio', game_title: 'ZZZ Sleep App' } },
      })
    ).toBeNull();
  });

  it('resolves Discord Quest CDN URLs safely and rejects PLACEHOLDER/http', () => {
    expect(resolveDiscordQuestCdnUrl('12345', null)).toBeNull();
    expect(resolveDiscordQuestCdnUrl('12345', '')).toBeNull();
    expect(resolveDiscordQuestCdnUrl('12345', '   ')).toBeNull();
    expect(resolveDiscordQuestCdnUrl('12345', 'PLACEHOLDER')).toBeNull();
    expect(resolveDiscordQuestCdnUrl('12345', 'placeholder')).toBeNull();
    expect(resolveDiscordQuestCdnUrl('12345', 'http://cdn.discordapp.com/a.png')).toBeNull();
    expect(resolveDiscordQuestCdnUrl('12345', 'https://example.com/hero.jpg')).toBe(
      'https://example.com/hero.jpg'
    );
    expect(
      resolveDiscordQuestCdnUrl('12345', 'quests/12345/99999.jpg')
    ).toBe('https://cdn.discordapp.com/quests/12345/99999.jpg');
    expect(resolveDiscordQuestCdnUrl('12345', 'hero.png')).toBe(
      'https://cdn.discordapp.com/quests/12345/hero.png'
    );
  });

  it('parses v1 legacy, v1 hybrid, and v2 quests including tasks, rewards, quotes, and deduplication', () => {
    const nowIso = '2026-12-24T09:50:00.000Z';
    const payload = [
      // v1 legacy without task_config or stream duration -> empty tasks, deduplicated bundle reward
      {
        id: '1227767407154561034',
        config: {
          id: '1227767407154561034',
          starts_at: '2024-04-18T17:00:00+00:00',
          expires_at: '2024-05-07T23:59:59+00:00',
          assets: { hero: 'hero.svg' },
          messages: {
            quest_name: 'V4.6',
            game_title: 'Genshin Impact',
            game_publisher: 'HoYoverse',
          },
          rewards: [
            {
              sku_id: '1',
              type: 1,
              name: 'V4.6 Bundle + Primogems x30',
              asset: 'reward.png',
            },
            {
              sku_id: '2',
              type: 1,
              name: 'V4.6 Bundle',
              asset: 'reward.png',
            },
          ],
        },
      },
      // v1 hybrid with stream_duration_requirement_minutes, tag=1, and Redemption Code Content instructions
      {
        id: '1232852290197655573',
        config: {
          quest_id: '1232852290197655573',
          config_version: 1,
          starts_at: '2024-05-08T17:00:00+00:00',
          expires_at: '2024-05-21T23:59:59+00:00',
          stream_duration_requirement_minutes: 15,
          application_id: '1121201675240210523',
          get_game_link: 'https://hsr.hoyoverse.com/',
          reward_code_expires_at: '2024-06-05T16:00:00+00:00',
          assets: { hero: 'hero.jpg' },
          messages: {
            quest_name: 'V2.2',
            game_title: 'Honkai Star Rail',
            game_publisher: 'HoYoverse',
          },
          rewards_config: {
            rewards: [
              {
                tag: 1,
                asset: 'reward.jpg',
                messages: {
                  name: 'V2.2 Bundle',
                  redemption_instructions_by_platform: {
                    0: "Redemption Code Content: Stellar Jade ×30, Credit ×20,000. The Stellar Jade rewards are limited.",
                  },
                },
              },
              {
                tag: 1,
                asset: 'reward.jpg',
                messages: {
                  name: 'V2.2 Bundle + Stellar Jade x30',
                  redemption_instructions_by_platform: {
                    0: "Redemption Code Content: Stellar Jade ×30, Credit ×20,000. The Stellar Jade rewards are limited.",
                  },
                },
              },
            ],
          },
        },
      },
      // v2 quest with quoted Reward Contents, Orbs, and video collectible
      {
        id: '1570625271126818867',
        config: {
          id: '1570625271126818867',
          config_version: 2,
          starts_at: '2026-12-04T17:00:00+00:00',
          expires_at: '2027-01-01T01:00:00+00:00',
          application: { id: '545364944258990091', name: 'Discord' },
          cta_config: {
            android: { android_app_id: 'com.HoYoverse.Planet' },
            link: 'https://hoyo.link/TfThzIDP7',
          },
          assets: { hero: 'quests/1570625271126818867/hero.jpg' },
          messages: {
            quest_name: 'Petit Planet Official Launch',
            game_title: 'Petit Planet',
            game_publisher: 'HoYoverse',
          },
          task_config_v2: {
            tasks: {
              WATCH_VIDEO_ON_MOBILE: { type: 'WATCH_VIDEO_ON_MOBILE', target: 59 },
              CUSTOM_EVENT: { type: 'BRAND_NEW_EVENT', target: 120 },
            },
          },
          rewards_config: {
            rewards_expire_at: '2027-01-31T01:00:00+00:00',
            rewards: [
              {
                type: 3,
                asset: 'quests/1570625271126818867/collectible.mp4',
                messages: {
                  name: 'Petit Planet: Oumuamua',
                  redemption_instructions_by_platform: { 0: 'PLACEHOLDER' },
                },
                expires_at: '2027-03-01T01:00:00+00:00',
              },
              {
                type: 4,
                orb_quantity: 700,
                premium_orb_quantity: 840,
                messages: {
                  name: '700 Orbs',
                  redemption_instructions_by_platform: { 0: 'PLACEHOLDER' },
                },
              },
              {
                type: 1,
                asset: 'quests/1570625271126818867/code.png',
                redemption_link: 'https://hsr.hoyoverse.com/gift',
                messages: {
                  name: 'V4.7 Quest Bundle',
                  redemption_instructions_by_platform: {
                    0: '"How to Redeem:\nVisit page.\n\nReward Contents: Stellar Jade ×30, Credit ×20,000, Traveler\'s Guide ×3.\n\nNote: Limited."',
                  },
                },
              },
            ],
          },
        },
      },
      // Non-HoYoverse quest that must be excluded
      {
        id: '999999',
        config: {
          starts_at: '2026-12-01T00:00:00+00:00',
          expires_at: '2027-01-01T00:00:00+00:00',
          messages: {
            quest_name: 'Netflix Trailer',
            game_title: 'Stranger Things',
            game_publisher: 'Netflix',
          },
        },
      },
    ];

    const parsed = parseQuestsFeedPayload(payload, 'discordquest', nowIso);
    expect(parsed?.totalCatalogCount).toBe(4);
    expect(parsed?.quests).toHaveLength(3);

    const v1Legacy = parsed.quests.find((q) => q.id === '1227767407154561034');
    expect(v1Legacy.gameId).toBe('genshin');
    expect(v1Legacy.status).toBe('expired');
    expect(v1Legacy.tasks).toEqual([]);
    expect(v1Legacy.heroImageUrl).toBe(
      'https://cdn.discordapp.com/quests/1227767407154561034/hero.svg'
    );
    expect(v1Legacy.rewards).toHaveLength(1);
    expect(v1Legacy.rewards[0].name).toBe('V4.6 Bundle + Primogems x30');
    expect(v1Legacy.rewards[0].inGameItems).toEqual(['Primogem ×30']);
    expect(v1Legacy.rewards[0].isVideoAsset).toBe(false);

    const v1Hybrid = parsed.quests.find((q) => q.id === '1232852290197655573');
    expect(v1Hybrid.gameId).toBe('hsr');
    expect(v1Hybrid.ctaUrl).toBe('https://hsr.hoyoverse.com/');
    expect(v1Hybrid.rewardsExpireAt).toBe('2024-06-05T16:00:00.000Z');
    expect(v1Hybrid.tasks).toEqual([{ type: 'STREAM_ON_DESKTOP', targetSeconds: 900 }]);
    expect(v1Hybrid.rewards).toHaveLength(1);
    expect(v1Hybrid.rewards[0].kind).toBe('in-game-code');
    expect(v1Hybrid.rewards[0].inGameItems).toEqual(['Stellar Jade ×30', 'Credit ×20,000']);

    const v2 = parsed.quests.find((q) => q.id === '1570625271126818867');
    expect(v2.gameId).toBe('petit-planet');
    expect(v2.status).toBe('active');
    expect(v2.tasks).toEqual([
      { type: 'WATCH_VIDEO_ON_MOBILE', targetSeconds: 59 },
      { type: 'OTHER', targetSeconds: 120 },
    ]);
    expect(v2.rewards).toHaveLength(3);
    expect(v2.rewards[0].kind).toBe('collectible');
    expect(v2.rewards[0].isVideoAsset).toBe(true);
    expect(v2.rewards[0].redemptionInstructions).toBeNull();
    expect(v2.rewards[1].kind).toBe('orbs');
    expect(v2.rewards[1].orbQuantity).toBe(700);
    expect(v2.rewards[1].premiumOrbQuantity).toBe(840);
    expect(v2.rewards[2].kind).toBe('in-game-code');
    expect(v2.rewards[2].redemptionInstructions?.startsWith('How to Redeem:')).toBe(true);
    expect(v2.rewards[2].redemptionInstructions?.endsWith('"')).toBe(false);
    expect(v2.rewards[2].inGameItems).toEqual([
      'Stellar Jade ×30',
      'Credit ×20,000',
      "Traveler's Guide ×3",
    ]);
  });

  it('extracts inGameItems from V5.3 prose, ZZZ multiline contents, and HSR footnote asterisks', () => {
    expect(
      extractQuestInGameItems(
        'V5.3 Quest Bundle',
        "The V5.3 Quest Bundle contains Primogems ×30, Mora ×20,000, Sanctifying Unction ×4, Mystic Enhancement Ore ×5, and Hero's Wit ×3. *Bundles are limited."
      )
    ).toEqual([
      'Primogem ×30',
      'Mora ×20,000',
      'Sanctifying Unction ×4',
      'Mystic Enhancement Ore ×5',
      "Hero's Wit ×3",
    ]);

    expect(
      extractQuestInGameItems(
        'V2.0 Quest Reward',
        '(2) Redemption Code Contents\n\nPolychrome ×30, Denny ×20,000, Senior Investigator Log ×2\n\n*Note: Limited.'
      )
    ).toEqual(['Polychrome ×30', 'Denny ×20,000', 'Senior Investigator Log ×2']);

    expect(
      extractQuestInGameItems(
        'V4.2 Quest Bundle',
        "Redemption Code Content: Stellar Jade ×30*, Credit ×20,000, Traveler's Guide ×3.   *Rewards are limited."
      )
    ).toEqual(['Stellar Jade ×30', 'Credit ×20,000', "Traveler's Guide ×3"]);
  });

  it('deduplicates across sources, preserves archived history, applies manual overrides and forceExpire, and sorts properly', () => {
    const nowIso = '2026-12-24T09:50:00.000Z';
    const existing = [
      {
        id: 'archived-1',
        gameId: 'hi3',
        title: 'Old HI3 Quest',
        gameTitle: 'Honkai Impact 3rd',
        publisher: 'HoYoverse',
        status: 'expired',
        startsAt: '2024-01-01T00:00:00.000Z',
        expiresAt: '2024-01-15T00:00:00.000Z',
        rewardsExpireAt: null,
        discordUrl: 'https://discord.com/quests/archived-1',
        ctaUrl: null,
        heroImageUrl: null,
        tasks: [],
        rewards: [],
        sources: ['discordquest'],
        firstSeenAt: '2024-01-02T00:00:00.000Z',
        note: null,
      },
      {
        id: 'active-later',
        gameId: 'genshin',
        title: 'Active Later Old Title',
        gameTitle: 'Genshin Impact',
        publisher: 'HoYoverse',
        status: 'active',
        startsAt: '2026-12-10T00:00:00.000Z',
        expiresAt: '2027-01-10T00:00:00.000Z',
        rewardsExpireAt: null,
        discordUrl: 'https://discord.com/quests/active-later',
        ctaUrl: null,
        heroImageUrl: null,
        tasks: [],
        rewards: [],
        sources: ['aamiaa'],
        firstSeenAt: '2026-12-11T00:00:00.000Z',
        note: null,
      },
    ];

    const discordquest = [
      {
        ...existing[1],
        title: 'Active Later Primary',
        sources: ['discordquest'],
        firstSeenAt: nowIso,
      },
      {
        id: 'active-soon',
        gameId: 'petit-planet',
        title: 'Active Soon',
        gameTitle: 'Petit Planet',
        publisher: 'HoYoverse',
        status: 'active',
        startsAt: '2026-12-20T00:00:00.000Z',
        expiresAt: '2026-12-28T00:00:00.000Z',
        rewardsExpireAt: null,
        discordUrl: 'https://discord.com/quests/active-soon',
        ctaUrl: null,
        heroImageUrl: 'https://cdn.discordapp.com/quests/active-soon/hero.jpg',
        tasks: [{ type: 'PLAY_ON_DESKTOP', targetSeconds: 900 }],
        rewards: [],
        sources: ['discordquest'],
        firstSeenAt: nowIso,
        note: null,
      },
    ];

    const aamiaa = [
      {
        ...discordquest[0],
        title: 'Should Not Overwrite Primary',
        sources: ['aamiaa'],
      },
      {
        id: 'fallback-only',
        gameId: 'zzz',
        title: 'Fallback Expired',
        gameTitle: 'Zenless Zone Zero',
        publisher: 'HoYoverse',
        status: 'expired',
        startsAt: '2026-11-01T00:00:00.000Z',
        expiresAt: '2026-11-15T00:00:00.000Z',
        rewardsExpireAt: null,
        discordUrl: 'https://discord.com/quests/fallback-only',
        ctaUrl: null,
        heroImageUrl: null,
        tasks: [],
        rewards: [],
        sources: ['aamiaa'],
        firstSeenAt: nowIso,
        note: null,
      },
      {
        id: 'force-me',
        gameId: 'hsr',
        title: 'Force Expire Target',
        gameTitle: 'Honkai: Star Rail',
        publisher: 'HoYoverse',
        status: 'active',
        startsAt: '2026-12-20T00:00:00.000Z',
        expiresAt: '2027-02-01T00:00:00.000Z',
        rewardsExpireAt: null,
        discordUrl: 'https://discord.com/quests/force-me',
        ctaUrl: null,
        heroImageUrl: null,
        tasks: [],
        rewards: [],
        sources: ['aamiaa'],
        firstSeenAt: nowIso,
        note: null,
      },
    ];

    const merged = mergeQuests({
      existing,
      discordquest,
      aamiaa,
      manualAddOrOverride: [
        {
          id: 'active-later',
          note: { en: 'Manual note' },
        },
        {
          id: 'manual-new',
          gameId: 'tot',
          title: 'Manual ToT Quest',
          gameTitle: 'Tears of Themis',
          startsAt: '2026-12-22T00:00:00.000Z',
          expiresAt: '2027-01-05T00:00:00.000Z',
        },
      ],
      manualForceExpire: [{ id: 'force-me' }],
      nowIso,
    });

    // Order: active soonest asc (active-soon, manual-new, active-later), then expired latest desc (force-me, fallback-only, archived-1)
    expect(merged.map((q) => q.id)).toEqual([
      'active-soon',
      'manual-new',
      'active-later',
      'force-me',
      'fallback-only',
      'archived-1',
    ]);

    const activeLater = merged.find((q) => q.id === 'active-later');
    expect(activeLater.title).toBe('Active Later Primary');
    expect(activeLater.firstSeenAt).toBe('2026-12-11T00:00:00.000Z');
    expect(activeLater.sources).toEqual(['aamiaa', 'discordquest', 'manual']);
    expect(activeLater.note).toEqual({ en: 'Manual note' });

    const forced = merged.find((q) => q.id === 'force-me');
    expect(forced.status).toBe('expired');

    const manualNew = merged.find((q) => q.id === 'manual-new');
    expect(manualNew.status).toBe('active');
    expect(manualNew.discordUrl).toBe('https://discord.com/quests/manual-new');
    expect(manualNew.sources).toEqual(['manual']);

    // String form of manualForceExpire works too
    const mergedStrForce = mergeQuests({
      existing: [],
      discordquest,
      aamiaa: [],
      manualForceExpire: ['active-soon'],
      nowIso,
    });
    expect(mergedStrForce.find((q) => q.id === 'active-soon')?.status).toBe('expired');
  });

  it('detects substantial quest dataset changes while ignoring updatedAt and latency jitter', () => {
    const base = {
      schemaVersion: 1,
      updatedAt: '2026-12-24T09:00:00.000Z',
      sourceStatus: { discordquest: 'ok', aamiaa: 'ok' },
      sourceDetails: {
        discordquest: {
          status: 'ok',
          endpoint: 'https://api.discordquest.com/api/quests',
          totalCatalogCount: 1422,
          hoyoMatchedCount: 19,
          latencyMs: 250,
        },
        aamiaa: {
          status: 'ok',
          endpoint: 'https://raw.githubusercontent.com/aamiaa/discord-api-diff/refs/heads/main/quests.json',
          totalCatalogCount: 1377,
          hoyoMatchedCount: 19,
          latencyMs: 180,
        },
        manual: { overrideCount: 0, forceExpireCount: 0 },
      },
      quests: [
        {
          id: 'q1',
          gameId: 'genshin',
          title: 'Genshin Quest',
          gameTitle: 'Genshin Impact',
          publisher: 'HoYoverse',
          status: 'active',
          startsAt: '2026-12-16T04:00:00.000Z',
          expiresAt: '2026-12-30T15:59:00.000Z',
          rewardsExpireAt: null,
          discordUrl: 'https://discord.com/quests/q1',
          ctaUrl: null,
          heroImageUrl: 'https://cdn.discordapp.com/quests/q1/hero.jpg',
          tasks: [{ type: 'PLAY_ON_DESKTOP', targetSeconds: 900 }],
          rewards: [],
          sources: ['discordquest'],
          firstSeenAt: '2026-12-24T09:00:00.000Z',
          note: null,
        },
      ],
    };

    const jitterOnly = {
      ...base,
      updatedAt: '2026-12-24T12:00:00.000Z',
      sourceDetails: {
        ...base.sourceDetails,
        discordquest: { ...base.sourceDetails.discordquest, latencyMs: 910, totalCatalogCount: 1430 },
      },
    };
    expect(hasSubstantialQuestChanges(base, jitterOnly)).toBe(false);

    expect(
      hasSubstantialQuestChanges(base, {
        ...base,
        sourceStatus: { discordquest: 'unavailable', aamiaa: 'ok' },
      })
    ).toBe(true);

    expect(
      hasSubstantialQuestChanges(base, {
        ...base,
        sourceDetails: {
          ...base.sourceDetails,
          manual: { overrideCount: 1, forceExpireCount: 0 },
        },
      })
    ).toBe(true);

    expect(
      hasSubstantialQuestChanges(base, {
        ...base,
        quests: [{ ...base.quests[0], status: 'expired' }],
      })
    ).toBe(true);

    expect(
      hasSubstantialQuestChanges(base, {
        ...base,
        quests: [{ ...base.quests[0], heroImageUrl: null }],
      })
    ).toBe(true);

    expect(
      hasSubstantialQuestChanges(base, {
        ...base,
        quests: [{ ...base.quests[0], tasks: [{ type: 'WATCH_VIDEO', targetSeconds: 60 }] }],
      })
    ).toBe(true);
  });
});
