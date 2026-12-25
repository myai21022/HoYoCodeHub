import { t, type TranslationKey } from '../data/i18n';
import type {
  CodeSortMode,
  FlattenedCodeEntry,
  Locale,
  ServerFilter,
  ServerRegion,
} from '../types';

export const SERVER_FILTER_OPTIONS: readonly ServerFilter[] = [
  'all',
  'SEA',
  'SAR',
  'NA',
  'EU',
  'CN',
];

const SERVER_BADGE_KEYS: Partial<Record<ServerRegion, TranslationKey>> = {
  CN: 'serverBadgeCN',
  SEA: 'serverBadgeSEA',
  SAR: 'serverBadgeSAR',
  NA: 'serverBadgeNA',
  EU: 'serverBadgeEU',
};

export function normalizeServerFilter(raw: unknown): ServerFilter {
  if (typeof raw === 'string' && SERVER_FILTER_OPTIONS.includes(raw as ServerFilter)) {
    return raw as ServerFilter;
  }
  return 'all';
}

export function isCodeCompatibleWithServer(
  entry: { servers?: ServerRegion[]; regional?: boolean },
  filter: ServerFilter
): boolean {
  if (filter === 'all') return true;
  if (!entry.servers || entry.servers.length === 0) return true;
  if (entry.servers.includes('ALL')) return true;
  if (filter === 'CN') return entry.servers.includes('CN');
  return entry.servers.includes('GLOBAL') || entry.servers.includes(filter);
}

export function getRestrictedServerBadgeLabel(
  entry: { servers?: ServerRegion[]; regional?: boolean },
  locale: Locale
): string | null {
  const { servers } = entry;
  if (servers && servers.length > 0) {
    if (servers.includes('ALL') || servers.includes('GLOBAL')) {
      return null;
    }
    if (servers.length === 1) {
      const key = SERVER_BADGE_KEYS[servers[0]];
      return key ? t(locale, key) : servers[0];
    }
    return servers.join(' / ');
  }
  return entry.regional ? t(locale, 'badgeRegional') : null;
}

function parseValidTimestamp(iso: string | null | undefined): number | null {
  if (!iso) return null;
  const ms = Date.parse(iso);
  return Number.isFinite(ms) ? ms : null;
}

function parseFirstSeenMs(entry: FlattenedCodeEntry): number {
  return parseValidTimestamp(entry.firstSeenAt) ?? 0;
}

export function sortVisibleCodes(
  codes: FlattenedCodeEntry[],
  mode: CodeSortMode
): FlattenedCodeEntry[] {
  return [...codes].sort((a, b) => {
    if (mode === 'expiry-soon') {
      if (a.permanent !== b.permanent) {
        return a.permanent ? 1 : -1;
      }
      if (!a.permanent) {
        const aExp = parseValidTimestamp(a.expiresAt);
        const bExp = parseValidTimestamp(b.expiresAt);
        if (aExp !== null && bExp !== null && aExp !== bExp) {
          return aExp - bExp;
        }
        if (aExp !== null && bExp === null) return -1;
        if (aExp === null && bExp !== null) return 1;
      }
      const aSeen = parseFirstSeenMs(a);
      const bSeen = parseFirstSeenMs(b);
      if (aSeen !== bSeen) return bSeen - aSeen;
      return a.code.localeCompare(b.code);
    }

    const aSeen = parseFirstSeenMs(a);
    const bSeen = parseFirstSeenMs(b);
    if (aSeen !== bSeen) return bSeen - aSeen;
    const aExp = a.permanent ? null : parseValidTimestamp(a.expiresAt);
    const bExp = b.permanent ? null : parseValidTimestamp(b.expiresAt);
    if (aExp !== null && bExp !== null && aExp !== bExp) {
      return aExp - bExp;
    }
    if (aExp !== null && bExp === null) return -1;
    if (aExp === null && bExp !== null) return 1;
    return a.code.localeCompare(b.code);
  });
}
