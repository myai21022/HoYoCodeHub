export type GameId = 'genshin' | 'hsr' | 'zzz' | 'petit-planet';

export type GameFilter = 'all' | GameId;

export type CodeStatus = 'active' | 'expired';

export type Locale = 'zh-Hant' | 'en';

export type Theme = 'light' | 'dark';

export interface LocalizedNote {
  zh?: string;
  en?: string;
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

export interface CodesDataset {
  schemaVersion: number;
  updatedAt: string;
  sourceStatus: Record<string, string>;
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
