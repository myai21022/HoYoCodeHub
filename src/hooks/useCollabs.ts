import { useCallback, useEffect, useMemo, useState } from 'react';
import type { CollabEntry, CollabsDataset, CollabStatus } from '../types';

const STATUS_RANK: Record<CollabStatus, number> = {
  active: 0,
  upcoming: 1,
  ended: 2,
};

function parseTimestamp(iso: string | null | undefined): number {
  if (!iso) return Number.NaN;
  return Date.parse(iso);
}

export function useCollabs() {
  const [dataset, setDataset] = useState<CollabsDataset | null>(null);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCollabs = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const url = `${import.meta.env.BASE_URL}data/collabs.json`;
      const res = await fetch(url, { cache: 'no-cache' });
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      const data = (await res.json()) as CollabsDataset;
      setNowMs(Date.now());
      setDataset(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load collaborations');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let ignore = false;
    const url = `${import.meta.env.BASE_URL}data/collabs.json`;
    fetch(url, { cache: 'no-cache' })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<CollabsDataset>;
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
          setError(err instanceof Error ? err.message : 'Failed to load collaborations');
          setLoading(false);
        }
      });
    return () => {
      ignore = true;
    };
  }, []);

  const allCollabs = useMemo<CollabEntry[]>(() => {
    if (!Array.isArray(dataset?.collabs)) return [];
    return dataset.collabs
      .map((c): CollabEntry => {
        const endMs = parseTimestamp(c.endsAt);
        const startMs = parseTimestamp(c.startsAt);
        let nextStatus: CollabStatus;
        if (c.status === 'ended' || (Number.isFinite(endMs) && endMs <= nowMs)) {
          nextStatus = 'ended';
        } else if (
          (Number.isFinite(startMs) && startMs > nowMs) ||
          (c.status === 'upcoming' && !Number.isFinite(startMs))
        ) {
          nextStatus = 'upcoming';
        } else {
          nextStatus = 'active';
        }
        return {
          ...c,
          status: nextStatus,
        };
      })
      .sort((a, b) => {
        if (a.status !== b.status) {
          return STATUS_RANK[a.status] - STATUS_RANK[b.status];
        }
        if (a.status === 'active') {
          const endA = parseTimestamp(a.endsAt);
          const endB = parseTimestamp(b.endsAt);
          const safeA = Number.isFinite(endA) ? endA : Number.POSITIVE_INFINITY;
          const safeB = Number.isFinite(endB) ? endB : Number.POSITIVE_INFINITY;
          if (safeA !== safeB) return safeA - safeB;
        } else if (a.status === 'upcoming') {
          const startA = parseTimestamp(a.startsAt);
          const startB = parseTimestamp(b.startsAt);
          const safeA = Number.isFinite(startA) ? startA : Number.POSITIVE_INFINITY;
          const safeB = Number.isFinite(startB) ? startB : Number.POSITIVE_INFINITY;
          if (safeA !== safeB) return safeA - safeB;
        } else {
          const refA = parseTimestamp(a.endsAt ?? a.startsAt ?? a.firstSeenAt);
          const refB = parseTimestamp(b.endsAt ?? b.startsAt ?? b.firstSeenAt);
          const safeA = Number.isFinite(refA) ? refA : Number.NEGATIVE_INFINITY;
          const safeB = Number.isFinite(refB) ? refB : Number.NEGATIVE_INFINITY;
          if (safeA !== safeB) return safeB - safeA;
        }
        return a.id.localeCompare(b.id);
      });
  }, [dataset, nowMs]);

  return {
    dataset,
    allCollabs,
    nowMs,
    loading,
    error,
    reload: fetchCollabs,
  };
}
