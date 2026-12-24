export type GameId = 'genshin' | 'hsr' | 'zzz' | 'petit-planet' | 'hi3' | 'tot' | 'hna';

export type RedeemMode = 'web-prefill' | 'web-paste' | 'in-game' | 'coming-soon';

export type GameFilter = 'all' | GameId;

export type AppPage = 'home' | 'codes';

export type CodeStatus = 'active' | 'expired';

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

export interface BackupPayload {
  app: 'HoYoCodeHub';
  version: 1;
  exportedAt: string;
  redeemed: RedeemedMap;
}

export interface DynamicIslandToast {
  id: number;
  kind: 'success' | 'info' | 'warning';
  message: string;
}

export interface PendingRedeemPrompt {
  gameId: GameId;
  code: string;
  key: string;
}
