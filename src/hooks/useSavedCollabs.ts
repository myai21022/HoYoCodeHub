import { useCallback, useEffect, useState } from 'react';
import type { SavedCollabsMap } from '../types';

const STORAGE_KEY = 'hoyocodehub:collabs:v1';

function cleanSavedCollabs(raw: unknown): SavedCollabsMap {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return {};
  }
  const cleaned: SavedCollabsMap = {};
  for (const [key, value] of Object.entries(raw)) {
    const trimmedKey = key.trim();
    if (trimmedKey.length > 0 && typeof value === 'string') {
      cleaned[trimmedKey] = value;
    }
  }
  return cleaned;
}

function loadSavedCollabs(): SavedCollabsMap {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    return cleanSavedCollabs(JSON.parse(raw));
  } catch {
    // ignore corrupted storage
  }
  return {};
}

export function useSavedCollabs() {
  const [savedCollabs, setSavedCollabs] = useState<SavedCollabsMap>(loadSavedCollabs);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(savedCollabs));
    } catch {
      // ignore storage errors
    }
  }, [savedCollabs]);

  const isCollabSaved = useCallback(
    (collabId: string): boolean => {
      const id = collabId.trim();
      return id.length > 0 && Boolean(savedCollabs[id]);
    },
    [savedCollabs]
  );

  const toggleCollabSaved = useCallback((collabId: string): boolean => {
    const id = collabId.trim();
    if (!id) return false;
    let nextState = false;
    setSavedCollabs((prev) => {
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

  const clearAllSavedCollabs = useCallback(() => {
    setSavedCollabs({});
  }, []);

  const importSavedCollabs = useCallback(
    (next: SavedCollabsMap, mode: 'merge' | 'replace') => {
      const cleaned = cleanSavedCollabs(next);
      setSavedCollabs((prev) => (mode === 'replace' ? cleaned : { ...prev, ...cleaned }));
    },
    []
  );

  return {
    savedCollabs,
    isCollabSaved,
    toggleCollabSaved,
    clearAllSavedCollabs,
    importSavedCollabs,
  };
}
