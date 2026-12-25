export type GameId = 'genshin' | 'hsr' | 'zzz' | 'petit-planet' | 'hi3' | 'tot' | 'hna';

export type RedeemMode = 'web-prefill' | 'web-paste' | 'in-game' | 'coming-soon';

export type GameFilter = 'all' | GameId;

export type AppPage = 'home' | 'codes' | 'quests' | 'collabs';

export type CodeStatus = 'active' | 'expired';

export type ServerRegion = 'ALL' | 'GLOBAL' | 'SEA' | 'SAR' | 'NA' | 'EU' | 'CN';

export type ServerFilter = 'all' | 'SEA' | 'SAR' | 'NA' | 'EU' | 'CN';

export type CodeSortMode = 'expiry-soon' | 'newest';

export type Locale =
  | 'yue-HK'
  | 'zh-HK'
  | 'zh-TW'
  | 'zh-CN'
  | 'en'
  | 'ja'
  | 'ko';

export type LocaleMode = 'auto' | 'manual';

export type Theme = 'light' | 'dark';

export interface LocalizedNote {
  zh?: string;
  en?: string;
  yueHK?: string;
  zhHK?: string;
  zhTW?: string;
  zhCN?: string;
  ja?: string;
  ko?: string;
}

export interface CodeEntry {
  code: string;
  status: CodeStatus;
  rewards: string[];
  sources: string[];
  permanent: boolean;
  regional: boolean;
  servers?: ServerRegion[];
  firstSeenAt: string;
  expiresAt: string | null;
  expiredAt: string | null;
  note: LocalizedNote | null;
}

export interface FlattenedCodeEntry extends CodeEntry {
  gameId: GameId;
  key: string; // `${gameId}:${code.toUpperCase()}`
}

export interface SourceDetail {
  status: 'ok' | 'partial' | 'unavailable' | 'seed';
  endpoint: string;
  fallbackUsed?: boolean;
  okGames: number;
  totalGames: number;
  avgLatencyMs: number | null;
}

export interface ManualSourceDetail {
  overrideCount: number;
  forceExpireCount: number;
}

export interface SourceDetails {
  'hoyo-codes': SourceDetail;
  'hoyoverse-api': SourceDetail;
  'wiki-expiry'?: SourceDetail & { enrichedCount?: number };
  manual: ManualSourceDetail;
}

export interface CodesDataset {
  schemaVersion: number;
  updatedAt: string;
  sourceStatus: Record<string, string>;
  sourceDetails?: SourceDetails;
  games: Record<GameId, CodeEntry[]>;
}

/** Map of `${gameId}:${CODE_UPPERCASE}` -> ISO redeemed timestamp */
export type RedeemedMap = Record<string, string>;

export type QuestStatus = 'active' | 'expired';
export type QuestRewardKind = 'in-game-code' | 'orbs' | 'collectible' | 'other';
export type QuestTaskType =
  | 'PLAY_ON_DESKTOP'
  | 'STREAM_ON_DESKTOP'
  | 'PLAY_ON_MOBILE'
  | 'PLAY_ON_PLAYSTATION'
  | 'PLAY_ON_XBOX'
  | 'PLAY_ON_SWITCH'
  | 'WATCH_VIDEO'
  | 'WATCH_VIDEO_ON_DESKTOP'
  | 'WATCH_VIDEO_ON_MOBILE'
  | 'PLAY_ACTIVITY'
  | 'COMPLETE_ACHIEVEMENT'
  | 'ACHIEVEMENT_IN_ACTIVITY'
  | 'OTHER';

export interface QuestTask {
  type: QuestTaskType;
  targetSeconds: number;
}

export interface QuestReward {
  kind: QuestRewardKind;
  name: string;
  orbQuantity: number | null;
  premiumOrbQuantity: number | null;
  assetUrl: string | null;
  isVideoAsset: boolean;
  redemptionLink: string | null;
  redemptionInstructions: string | null;
  expiresAt: string | null;
  inGameItems: string[];
}

export interface DiscordQuestEntry {
  id: string;
  gameId: GameId;
  title: string;
  gameTitle: string;
  publisher: string;
  status: QuestStatus;
  startsAt: string;
  expiresAt: string;
  rewardsExpireAt: string | null;
  discordUrl: string;
  ctaUrl: string | null;
  heroImageUrl: string | null;
  tasks: QuestTask[];
  rewards: QuestReward[];
  sources: string[];
  firstSeenAt: string;
  note: LocalizedNote | null;
}

export interface QuestsSourceDetail {
  status: 'ok' | 'partial' | 'unavailable' | 'seed';
  endpoint: string;
  totalCatalogCount: number;
  hoyoMatchedCount: number;
  latencyMs: number | null;
}

export interface QuestsDataset {
  schemaVersion: 1;
  updatedAt: string;
  sourceStatus: Record<string, string>;
  sourceDetails?: {
    discordquest: QuestsSourceDetail;
    aamiaa: QuestsSourceDetail;
    manual: ManualSourceDetail;
  };
  quests: DiscordQuestEntry[];
}

export type CompletedQuestsMap = Record<string, string>;

export type CollabFormat = 'online' | 'offline';
export type CollabCategory = 'crossover' | 'offline-event' | 'platform-reward';
export type CollabRegion = 'GLOBAL' | 'HK-TW-MO' | 'JP' | 'ASIA' | 'NA-EU' | 'CN';
export type CollabStatus = 'active' | 'upcoming' | 'ended';

export interface CollabEntry {
  id: string;
  gameId: GameId;
  secondaryGameIds?: GameId[];
  title: LocalizedNote;
  description: LocalizedNote | null;
  partner: string | null;
  format: CollabFormat;
  category: CollabCategory;
  region: CollabRegion;
  status: CollabStatus;
  venue: LocalizedNote | null;
  startsAt: string | null;
  endsAt: string | null;
  bannerUrl: string | null;
  officialUrl: string;
  highlights: string[];
  howToJoin: LocalizedNote | null;
  sources: string[];
  firstSeenAt: string;
}

export interface CollabsSourceDetail {
  status: 'ok' | 'partial' | 'unavailable' | 'seed';
  endpoint: string;
  fallbackUsed?: boolean;
  okGames: number;
  totalGames: number;
  scannedPosts: number;
  matchedCollabs: number;
  avgLatencyMs: number | null;
}

export interface CollabsDataset {
  schemaVersion: 1;
  updatedAt: string;
  sourceStatus: Record<string, string>;
  sourceDetails?: {
    'hoyoverse-news': CollabsSourceDetail;
    manual: ManualSourceDetail;
  };
  collabs: CollabEntry[];
}

export type SavedCollabsMap = Record<string, string>;

export interface BackupPayload {
  app: 'HoYoCodeHub';
  version: 1;
  exportedAt: string;
  redeemed: RedeemedMap;
  completedQuests?: CompletedQuestsMap;
  savedCollabs?: SavedCollabsMap;
}

export interface DynamicIslandToast {
  id: number;
  kind: 'success' | 'info' | 'warning';
  message: string;
}

export type PendingRedeemPrompt =
  | { kind: 'single'; gameId: GameId; code: string; key: string }
  | { kind: 'batch'; items: Array<{ gameId: GameId; code: string }>; key: string };

export type ApplePlatform = 'ios' | 'ipados' | 'macos' | 'visionos' | 'other';

export interface AppleDeviceInfo {
  isApple: boolean;
  platform: ApplePlatform;
}

