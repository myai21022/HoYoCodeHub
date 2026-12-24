import { useCallback, useEffect, useMemo, useState } from 'react';
import { GAME_ORDER, makeCodeKey } from '../config/games';
import { isCodeExpiredByClock } from '../utils/date';
import type { CodesDataset, CodeStatus, FlattenedCodeEntry } from '../types';

export function useCodes() {
  const [dataset, setDataset] = useState<CodesDataset | null>(null);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCodes = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const url = `${import.meta.env.BASE_URL}data/codes.json`;
      const res = await fetch(url, { cache: 'no-cache' });
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      const data = (await res.json()) as CodesDataset;
      setNowMs(Date.now());
      setDataset(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load codes');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let ignore = false;
    const url = `${import.meta.env.BASE_URL}data/codes.json`;
    fetch(url, { cache: 'no-cache' })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<CodesDataset>;
      })
      .then((data) => {
        if (!ignore) {
          setNowMs(Date.now());
          setDataset(data);
          setError(null);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (!ignore) {
          setError(err instanceof Error ? err.message : 'Failed to load codes');
          setLoading(false);
        }
      });
    return () => {
      ignore = true;
    };
  }, []);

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
    reload: fetchCodes,
  };
}
