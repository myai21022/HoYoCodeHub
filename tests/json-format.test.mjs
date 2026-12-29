import { describe, expect, it } from 'vitest';
import {
  compactCodeEntry,
  compactCollabEntry,
  compactQuestEntry,
  hydrateCodeEntry,
  hydrateCollabEntry,
  hydrateQuestEntry,
  isDatasetCompactFormatted,
  serializeCompactDataset,
} from '../scripts/lib/json-format.mjs';
import { hasSubstantialCollabChanges } from '../scripts/lib/merge-collabs.mjs';
import { hasSubstantialQuestChanges } from '../scripts/lib/merge-quests.mjs';

describe('json-format helpers', () => {
  it('compacts and hydrates CodeEntry omitting default empty/false/null fields', () => {
    const fullDefault = {
      code: 'PLAINCODE',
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
    };

    const compacted = compactCodeEntry(fullDefault);
    expect(compacted).toEqual({
      code: 'PLAINCODE',
      status: 'expired',
      firstSeenAt: '1970-01-01T00:00:00.000Z',
    });
    expect(hydrateCodeEntry(compacted)).toEqual(fullDefault);

    const rich = {
      code: 'RICHCODE',
      status: 'active',
      rewards: ['Primogem ×60'],
      sources: ['hoyo-codes', 'manual'],
      permanent: true,
      regional: true,
      servers: ['CN'],
      firstSeenAt: '2026-12-20T00:00:00.000Z',
      expiresAt: '2027-01-01T00:00:00.000Z',
      expiredAt: null,
      note: { en: 'VIP' },
    };
    const compactRich = compactCodeEntry(rich);
    expect('expiredAt' in compactRich).toBe(false);
    expect(compactRich.permanent).toBe(true);
    expect(compactRich.regional).toBe(true);
    expect(hydrateCodeEntry(compactRich)).toEqual(rich);
  });

  it('compacts and hydrates DiscordQuestEntry and nested QuestReward entries', () => {
    const fullQuest = {
      id: '123456',
      gameId: 'genshin',
      title: 'Genshin Quest',
      gameTitle: 'Genshin Impact',
      publisher: 'HoYoverse',
      status: 'active',
      startsAt: '2026-12-16T00:00:00.000Z',
      expiresAt: '2026-12-30T00:00:00.000Z',
      rewardsExpireAt: null,
      discordUrl: 'https://discord.com/quests/123456',
      ctaUrl: null,
      heroImageUrl: null,
      tasks: [],
      rewards: [
        {
          kind: 'in-game-code',
          name: 'Bundle',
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
          kind: 'orbs',
          name: '700 Orbs',
          orbQuantity: 700,
          premiumOrbQuantity: null,
          assetUrl: 'https://cdn.discordapp.com/quests/123456/video.mp4',
          isVideoAsset: true,
          redemptionLink: null,
          redemptionInstructions: 'Redeem now',
          expiresAt: '2027-01-15T00:00:00.000Z',
          inGameItems: ['Primogem ×20'],
        },
      ],
      sources: ['discordquest'],
      firstSeenAt: '2026-12-16T01:00:00.000Z',
      note: null,
    };

    const compacted = compactQuestEntry(fullQuest);
    expect('rewardsExpireAt' in compacted).toBe(false);
    expect('ctaUrl' in compacted).toBe(false);
    expect('heroImageUrl' in compacted).toBe(false);
    expect('tasks' in compacted).toBe(false);
    expect('note' in compacted).toBe(false);
    expect(compacted.rewards[0]).toEqual({ kind: 'in-game-code', name: 'Bundle' });
    expect(compacted.rewards[1]).toEqual({
      kind: 'orbs',
      name: '700 Orbs',
      orbQuantity: 700,
      assetUrl: 'https://cdn.discordapp.com/quests/123456/video.mp4',
      isVideoAsset: true,
      redemptionInstructions: 'Redeem now',
      expiresAt: '2027-01-15T00:00:00.000Z',
      inGameItems: ['Primogem ×20'],
    });
    expect(hydrateQuestEntry(compacted)).toEqual(fullQuest);

    expect(
      hasSubstantialQuestChanges(
        { schemaVersion: 1, sourceStatus: {}, sourceDetails: {}, quests: [fullQuest] },
        { schemaVersion: 1, sourceStatus: {}, sourceDetails: {}, quests: [compacted] }
      )
    ).toBe(false);
  });

  it('compacts and hydrates CollabEntry omitting empty secondaryGameIds, null fields, and empty arrays', () => {
    const fullCollab = {
      id: 'collab-1',
      gameId: 'hsr',
      secondaryGameIds: [],
      title: { en: 'Collab' },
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
      officialUrl: 'https://example.com',
      highlights: [],
      howToJoin: null,
      sources: [],
      firstSeenAt: '2026-12-20T00:00:00.000Z',
    };

    const compacted = compactCollabEntry(fullCollab);
    expect(compacted).toEqual({
      id: 'collab-1',
      gameId: 'hsr',
      title: { en: 'Collab' },
      format: 'online',
      category: 'crossover',
      region: 'GLOBAL',
      status: 'active',
      officialUrl: 'https://example.com',
      firstSeenAt: '2026-12-20T00:00:00.000Z',
    });
    const hydrated = hydrateCollabEntry(compacted);
    expect('secondaryGameIds' in hydrated).toBe(false);
    expect(hydrated.highlights).toEqual([]);
    expect(hydrated.sources).toEqual([]);

    const withSecondary = { ...fullCollab, secondaryGameIds: ['genshin'] };
    expect(compactCollabEntry(withSecondary).secondaryGameIds).toEqual(['genshin']);
    expect(hydrateCollabEntry(compactCollabEntry(withSecondary)).secondaryGameIds).toEqual([
      'genshin',
    ]);

    expect(
      hasSubstantialCollabChanges(
        { schemaVersion: 1, sourceStatus: {}, sourceDetails: {}, collabs: [fullCollab] },
        { schemaVersion: 1, sourceStatus: {}, sourceDetails: {}, collabs: [compacted] }
      )
    ).toBe(false);
  });

  it('serializes datasets with pretty top-level metadata and one compact line per entry', () => {
    const dataset = {
      schemaVersion: 1,
      updatedAt: '2026-12-29T12:00:00.000Z',
      sourceStatus: { 'hoyo-codes': 'ok' },
      sourceDetails: { 'hoyo-codes': { status: 'ok', okGames: 4 } },
      games: {
        genshin: [
          {
            code: 'A',
            status: 'active',
            rewards: ['Primogem ×60'],
            sources: ['hoyo-codes'],
            permanent: false,
            regional: false,
            servers: [],
            firstSeenAt: '2026-12-01T00:00:00.000Z',
            expiresAt: null,
            expiredAt: null,
            note: null,
          },
          {
            code: 'B',
            status: 'expired',
            rewards: [],
            sources: ['hoyoverse-api'],
            permanent: false,
            regional: false,
            servers: [],
            firstSeenAt: '1970-01-01T00:00:00.000Z',
            expiresAt: null,
            expiredAt: null,
            note: null,
          },
        ],
        hna: [],
      },
    };

    const compactText = serializeCompactDataset(dataset);
    const lines = compactText.trimEnd().split('\n');
    expect(lines.some((l) => l.includes('"code":"A"') && l.includes('"status":"active"'))).toBe(true);
    expect(lines.filter((l) => l.includes('"code":"A"'))).toHaveLength(1);
    expect(lines.some((l) => l.includes('permanent'))).toBe(false);
    expect(lines.some((l) => l.includes('"expiredAt":null'))).toBe(false);
    expect(compactText.includes('  "sourceDetails": {\n')).toBe(true);
    expect(compactText.includes('    "hna": []')).toBe(true);
    expect(JSON.parse(compactText).games.genshin).toHaveLength(2);

    expect(isDatasetCompactFormatted(compactText, dataset)).toBe(true);
    expect(
      isDatasetCompactFormatted(compactText, { ...dataset, updatedAt: '2026-12-29T15:00:00.000Z' })
    ).toBe(true);
    expect(isDatasetCompactFormatted(`${JSON.stringify(dataset, null, 2)}\n`, dataset)).toBe(false);
    expect(isDatasetCompactFormatted('{bad json', dataset)).toBe(false);
  });
});
