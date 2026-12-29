import { GAME_ORDER } from '../config/games';
import type {
  CodeEntry,
  CodesDataset,
  CollabEntry,
  CollabsDataset,
  DiscordQuestEntry,
  GameId,
  QuestReward,
  QuestsDataset,
} from '../types';

export type CompactCodeEntry = Pick<CodeEntry, 'code' | 'status' | 'firstSeenAt'> &
  Partial<Omit<CodeEntry, 'code' | 'status' | 'firstSeenAt'>>;

export type CompactCodesDataset = Omit<CodesDataset, 'games'> & {
  games?: Partial<Record<GameId, CompactCodeEntry[]>>;
};

export type CompactQuestReward = Pick<QuestReward, 'kind' | 'name'> &
  Partial<Omit<QuestReward, 'kind' | 'name'>>;

export type CompactQuestEntry = Pick<
  DiscordQuestEntry,
  | 'id'
  | 'gameId'
  | 'title'
  | 'gameTitle'
  | 'publisher'
  | 'status'
  | 'startsAt'
  | 'expiresAt'
  | 'discordUrl'
  | 'firstSeenAt'
> &
  Partial<
    Omit<
      DiscordQuestEntry,
      | 'id'
      | 'gameId'
      | 'title'
      | 'gameTitle'
      | 'publisher'
      | 'status'
      | 'startsAt'
      | 'expiresAt'
      | 'discordUrl'
      | 'firstSeenAt'
      | 'rewards'
    >
  > & {
    rewards?: CompactQuestReward[];
  };

export type CompactQuestsDataset = Omit<QuestsDataset, 'quests'> & {
  quests?: CompactQuestEntry[];
};

export type CompactCollabEntry = Pick<
  CollabEntry,
  | 'id'
  | 'gameId'
  | 'title'
  | 'format'
  | 'category'
  | 'region'
  | 'status'
  | 'officialUrl'
  | 'firstSeenAt'
> &
  Partial<
    Omit<
      CollabEntry,
      | 'id'
      | 'gameId'
      | 'title'
      | 'format'
      | 'category'
      | 'region'
      | 'status'
      | 'officialUrl'
      | 'firstSeenAt'
    >
  >;

export type CompactCollabsDataset = Omit<CollabsDataset, 'collabs'> & {
  collabs?: CompactCollabEntry[];
};

/**
 * Restore omitted default fields on a compact (or already-full) code entry.
 */
export function hydrateCodeEntry(entry: CompactCodeEntry): CodeEntry {
  return {
    ...entry,
    rewards: Array.isArray(entry.rewards) ? entry.rewards : [],
    sources: Array.isArray(entry.sources) ? entry.sources : [],
    permanent: entry.permanent ?? false,
    regional: entry.regional ?? false,
    servers: Array.isArray(entry.servers) ? entry.servers : [],
    expiresAt: entry.expiresAt ?? null,
    expiredAt: entry.expiredAt ?? null,
    note: entry.note ?? null,
  };
}

/**
 * Hydrate a compact (or already-full) codes dataset into a strictly typed dataset.
 */
export function hydrateCodesDataset(dataset: CompactCodesDataset): CodesDataset {
  const games = {} as Record<GameId, CodeEntry[]>;
  for (const gameId of GAME_ORDER) {
    const entries = dataset.games?.[gameId];
    games[gameId] = Array.isArray(entries) ? entries.map(hydrateCodeEntry) : [];
  }
  return {
    ...dataset,
    games,
  };
}

function hydrateQuestReward(reward: CompactQuestReward): QuestReward {
  return {
    ...reward,
    orbQuantity: reward.orbQuantity ?? null,
    premiumOrbQuantity: reward.premiumOrbQuantity ?? null,
    assetUrl: reward.assetUrl ?? null,
    isVideoAsset: reward.isVideoAsset ?? false,
    redemptionLink: reward.redemptionLink ?? null,
    redemptionInstructions: reward.redemptionInstructions ?? null,
    expiresAt: reward.expiresAt ?? null,
    inGameItems: Array.isArray(reward.inGameItems) ? reward.inGameItems : [],
  };
}

/**
 * Restore omitted default fields on a compact (or already-full) Discord quest entry.
 */
export function hydrateQuestEntry(entry: CompactQuestEntry): DiscordQuestEntry {
  return {
    ...entry,
    rewardsExpireAt: entry.rewardsExpireAt ?? null,
    ctaUrl: entry.ctaUrl ?? null,
    heroImageUrl: entry.heroImageUrl ?? null,
    note: entry.note ?? null,
    tasks: Array.isArray(entry.tasks) ? entry.tasks : [],
    rewards: Array.isArray(entry.rewards) ? entry.rewards.map(hydrateQuestReward) : [],
    sources: Array.isArray(entry.sources) ? entry.sources : [],
  };
}

/**
 * Hydrate a compact (or already-full) quests dataset into a strictly typed dataset.
 */
export function hydrateQuestsDataset(dataset: CompactQuestsDataset): QuestsDataset {
  return {
    ...dataset,
    quests: Array.isArray(dataset.quests) ? dataset.quests.map(hydrateQuestEntry) : [],
  };
}

/**
 * Restore omitted default fields on a compact (or already-full) collaboration entry.
 */
export function hydrateCollabEntry(entry: CompactCollabEntry): CollabEntry {
  const { secondaryGameIds, ...rest } = entry;
  return {
    ...rest,
    ...(Array.isArray(secondaryGameIds) && secondaryGameIds.length > 0 ? { secondaryGameIds } : {}),
    description: rest.description ?? null,
    partner: rest.partner ?? null,
    venue: rest.venue ?? null,
    startsAt: rest.startsAt ?? null,
    endsAt: rest.endsAt ?? null,
    bannerUrl: rest.bannerUrl ?? null,
    howToJoin: rest.howToJoin ?? null,
    highlights: Array.isArray(rest.highlights) ? rest.highlights : [],
    sources: Array.isArray(rest.sources) ? rest.sources : [],
  };
}

/**
 * Hydrate a compact (or already-full) collabs dataset into a strictly typed dataset.
 */
export function hydrateCollabsDataset(dataset: CompactCollabsDataset): CollabsDataset {
  return {
    ...dataset,
    collabs: Array.isArray(dataset.collabs) ? dataset.collabs.map(hydrateCollabEntry) : [],
  };
}
