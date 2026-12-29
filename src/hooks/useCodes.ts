import { useMemo } from 'react';
import { GAME_ORDER, makeCodeKey } from '../config/games';
import type { CodesDataset, CodeStatus, FlattenedCodeEntry } from '../types';
import { hydrateCodesDataset, type CompactCodesDataset } from '../utils/compactData';
import { isCodeExpiredByClock } from '../utils/date';
import { useJsonDataset, type DatasetHookOptions } from './useJsonDataset';

export function useCodes(options?: DatasetHookOptions) {
  const {
    data: dataset,
    nowMs,
    loading,
    error,
    reload,
  } = useJsonDataset<CompactCodesDataset, CodesDataset>(
    'data/codes.json',
    hydrateCodesDataset,
    options
  );

  const allCodes = useMemo<FlattenedCodeEntry[]>(() => {
    if (!dataset?.games) return [];
    const list: FlattenedCodeEntry[] = [];
    for (const gameId of GAME_ORDER) {
      const entries = dataset.games[gameId] || [];
      for (const entry of entries) {
        const nextStatus: CodeStatus = isCodeExpiredByClock(entry, nowMs) ? 'expired' : 'active';
        list.push({
          ...entry,
          status: nextStatus,
          ...(nextStatus === 'expired' && entry.status === 'active'
            ? { expiredAt: entry.expiredAt || entry.expiresAt }
            : {}),
          gameId,
          key: makeCodeKey(gameId, entry.code),
        });
      }
    }
    return list;
  }, [dataset, nowMs]);

  return {
    dataset,
    allCodes,
    loading,
    error,
    reload,
  };
}
