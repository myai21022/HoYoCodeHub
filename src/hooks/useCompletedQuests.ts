import { useCallback, useEffect, useState } from 'react';
import type { CompletedQuestsMap } from '../types';

const STORAGE_KEY = 'hoyocodehub:completed-quests:v1';

function cleanCompletedQuests(raw: unknown): CompletedQuestsMap {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return {};
  }
  const cleaned: CompletedQuestsMap = {};
  for (const [key, value] of Object.entries(raw)) {
    const trimmedKey = key.trim();
    if (trimmedKey.length > 0 && typeof value === 'string') {
      cleaned[trimmedKey] = value;
    }
  }
  return cleaned;
}

function loadCompletedQuests(): CompletedQuestsMap {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    return cleanCompletedQuests(JSON.parse(raw));
  } catch {
    // ignore corrupted storage
  }
  return {};
}

export function useCompletedQuests() {
  const [completedQuests, setCompletedQuests] =
    useState<CompletedQuestsMap>(loadCompletedQuests);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(completedQuests));
    } catch {
      // ignore storage errors
    }
  }, [completedQuests]);

  const isQuestCompleted = useCallback(
    (questId: string): boolean => {
      const id = questId.trim();
      return id.length > 0 && Boolean(completedQuests[id]);
    },
    [completedQuests]
  );

  const toggleQuestCompleted = useCallback((questId: string): boolean => {
    const id = questId.trim();
    if (!id) return false;
    let nextState = false;
    setCompletedQuests((prev) => {
      const next = { ...prev };
      if (next[id]) {
        delete next[id];
        nextState = false;
      } else {
        next[id] = new Date().toISOString();
        nextState = true;
      }
      return next;
    });
    return nextState;
  }, []);

  const markQuestCompleted = useCallback((questId: string) => {
    const id = questId.trim();
    if (!id) return;
    setCompletedQuests((prev) => {
      if (prev[id]) return prev;
      return { ...prev, [id]: new Date().toISOString() };
    });
  }, []);

  const clearAllCompletedQuests = useCallback(() => {
    setCompletedQuests({});
  }, []);

  const importCompletedQuests = useCallback(
    (next: CompletedQuestsMap, mode: 'merge' | 'replace') => {
      const cleaned = cleanCompletedQuests(next);
      setCompletedQuests((prev) => (mode === 'replace' ? cleaned : { ...prev, ...cleaned }));
    },
    []
  );

  return {
    completedQuests,
    isQuestCompleted,
    toggleQuestCompleted,
    markQuestCompleted,
    clearAllCompletedQuests,
    importCompletedQuests,
  };
}
