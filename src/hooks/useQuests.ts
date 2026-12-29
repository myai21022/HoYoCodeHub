import { useMemo } from 'react';
import type { DiscordQuestEntry, QuestsDataset, QuestStatus } from '../types';
import { hydrateQuestsDataset, type CompactQuestsDataset } from '../utils/compactData';
import { useJsonDataset, type DatasetHookOptions } from './useJsonDataset';

export function useQuests(options?: DatasetHookOptions) {
  const {
    data: dataset,
    nowMs,
    loading,
    error,
    reload,
  } = useJsonDataset<CompactQuestsDataset, QuestsDataset>(
    'data/quests.json',
    hydrateQuestsDataset,
    options
  );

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
    reload,
  };
}
