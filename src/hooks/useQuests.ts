import { useCallback, useEffect, useMemo, useState } from 'react';
import type { DiscordQuestEntry, QuestsDataset, QuestStatus } from '../types';

export function useQuests() {
  const [dataset, setDataset] = useState<QuestsDataset | null>(null);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchQuests = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const url = `${import.meta.env.BASE_URL}data/quests.json`;
      const res = await fetch(url, { cache: 'no-cache' });
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      const data = (await res.json()) as QuestsDataset;
      setNowMs(Date.now());
      setDataset(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load quests');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let ignore = false;
    const url = `${import.meta.env.BASE_URL}data/quests.json`;
    fetch(url, { cache: 'no-cache' })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<QuestsDataset>;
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
          setError(err instanceof Error ? err.message : 'Failed to load quests');
          setLoading(false);
        }
      });
    return () => {
      ignore = true;
    };
  }, []);

  const allQuests = useMemo<DiscordQuestEntry[]>(() => {
    if (!Array.isArray(dataset?.quests)) return [];
    return dataset.quests
      .map((q): DiscordQuestEntry => {
        const nextStatus: QuestStatus =
          q.status === 'expired'
            ? 'expired'
            : Date.parse(q.expiresAt) > nowMs
              ? 'active'
              : 'expired';
        return {
          ...q,
          status: nextStatus,
        };
      })
      .sort((a, b) => {
        if (a.status !== b.status) {
          return a.status === 'active' ? -1 : 1;
        }
        const aTime = Date.parse(a.expiresAt);
        const bTime = Date.parse(b.expiresAt);
        if (a.status === 'active') {
          const safeA = Number.isFinite(aTime) ? aTime : Number.POSITIVE_INFINITY;
          const safeB = Number.isFinite(bTime) ? bTime : Number.POSITIVE_INFINITY;
          if (safeA !== safeB) return safeA - safeB;
        } else {
          const safeA = Number.isFinite(aTime) ? aTime : Number.NEGATIVE_INFINITY;
          const safeB = Number.isFinite(bTime) ? bTime : Number.NEGATIVE_INFINITY;
          if (safeA !== safeB) return safeB - safeA;
        }
        return a.id.localeCompare(b.id);
      });
  }, [dataset, nowMs]);

  return {
    dataset,
    allQuests,
    loading,
    error,
    reload: fetchQuests,
  };
}
