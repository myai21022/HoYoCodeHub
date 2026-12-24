import { useCallback, useEffect, useState } from 'react';
import { GAME_ORDER, makeCodeKey } from '../config/games';
import type { BackupPayload, CompletedQuestsMap, GameId, RedeemedMap } from '../types';

const STORAGE_KEY = 'hoyocodehub:redeemed:v1';
const VALID_GAME_IDS = new Set<string>(GAME_ORDER);

function cleanCompletedQuests(raw: unknown): CompletedQuestsMap {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return {};
  }
  const cleaned: CompletedQuestsMap = {};
  for (const [key, value] of Object.entries(raw)) {
    if (typeof key === 'string' && typeof value === 'string') {
      const trimmedKey = key.trim();
      if (trimmedKey.length > 0) {
        cleaned[trimmedKey] = value;
      }
    }
  }
  return cleaned;
}

function loadRedeemed(): RedeemedMap {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      const cleaned: RedeemedMap = {};
      for (const [k, v] of Object.entries(parsed)) {
        if (typeof v === 'string' && k.includes(':')) {
          cleaned[k] = v;
        }
      }
      return cleaned;
    }
  } catch {
    // ignore corrupted storage
  }
  return {};
}

export function validateBackupJson(jsonText: string): BackupPayload | null {
  try {
    const parsed = JSON.parse(jsonText) as Partial<BackupPayload>;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null;

    // Support both wrapped BackupPayload and raw RedeemedMap JSON
    const rawMap =
      parsed.redeemed && typeof parsed.redeemed === 'object' && !Array.isArray(parsed.redeemed)
        ? parsed.redeemed
        : (parsed as Record<string, unknown>);

    const redeemed: RedeemedMap = {};
    for (const [key, value] of Object.entries(rawMap)) {
      if (typeof key === 'string' && typeof value === 'string') {
        const colonIdx = key.indexOf(':');
        if (colonIdx <= 0) continue;
        const game = key.slice(0, colonIdx).toLowerCase();
        const codePart = key.slice(colonIdx + 1).trim();
        if (VALID_GAME_IDS.has(game) && codePart.length > 0) {
          const normalizedKey = `${game}:${codePart.toUpperCase()}`;
          redeemed[normalizedKey] = value;
        }
      }
    }

    const completedQuests = cleanCompletedQuests(parsed.completedQuests);
    const payload: BackupPayload = {
      app: 'HoYoCodeHub',
      version: 1,
      exportedAt:
        typeof parsed.exportedAt === 'string' ? parsed.exportedAt : new Date().toISOString(),
      redeemed,
    };
    if (Object.keys(completedQuests).length > 0) {
      payload.completedQuests = completedQuests;
    }

    return payload;
  } catch {
    return null;
  }
}

export function useRedeemed() {
  const [redeemed, setRedeemed] = useState<RedeemedMap>(loadRedeemed);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(redeemed));
    } catch {
      // ignore storage errors
    }
  }, [redeemed]);

  const isRedeemed = useCallback(
    (gameId: GameId, code: string) => Boolean(redeemed[makeCodeKey(gameId, code)]),
    [redeemed]
  );

  const toggleRedeemed = useCallback((gameId: GameId, code: string): boolean => {
    const key = makeCodeKey(gameId, code);
    let nextState = false;
    setRedeemed((prev) => {
      const next = { ...prev };
      if (next[key]) {
        delete next[key];
        nextState = false;
      } else {
        next[key] = new Date().toISOString();
        nextState = true;
      }
      return next;
    });
    return nextState;
  }, []);

  const markRedeemed = useCallback((gameId: GameId, code: string) => {
    const key = makeCodeKey(gameId, code);
    setRedeemed((prev) => {
      if (prev[key]) return prev;
      return { ...prev, [key]: new Date().toISOString() };
    });
  }, []);

  const clearGame = useCallback((gameId: GameId) => {
    const prefix = `${gameId}:`;
    setRedeemed((prev) => {
      const next: RedeemedMap = {};
      for (const [k, v] of Object.entries(prev)) {
        if (!k.startsWith(prefix)) next[k] = v;
      }
      return next;
    });
  }, []);

  const clearAll = useCallback(() => {
    setRedeemed({});
  }, []);

  const createBackupPayload = useCallback(
    (completedQuests?: CompletedQuestsMap): BackupPayload => {
      const payload: BackupPayload = {
        app: 'HoYoCodeHub',
        version: 1,
        exportedAt: new Date().toISOString(),
        redeemed,
      };
      const cleanedQuests = cleanCompletedQuests(completedQuests);
      if (Object.keys(cleanedQuests).length > 0) {
        payload.completedQuests = cleanedQuests;
      }
      return payload;
    },
    [redeemed]
  );

  const importBackup = useCallback(
    (
      jsonText: string,
      mode: 'merge' | 'replace'
    ): { ok: boolean; count: number; questCount: number; completedQuests?: CompletedQuestsMap } => {
      const validated = validateBackupJson(jsonText);
      if (!validated) return { ok: false, count: 0, questCount: 0 };
      const count = Object.keys(validated.redeemed).length;
      const questCount = validated.completedQuests
        ? Object.keys(validated.completedQuests).length
        : 0;
      setRedeemed((prev) =>
        mode === 'replace' ? validated.redeemed : { ...prev, ...validated.redeemed }
      );
      if (validated.completedQuests) {
        return { ok: true, count, questCount, completedQuests: validated.completedQuests };
      }
      return { ok: true, count, questCount };
    },
    []
  );

  return {
    redeemed,
    isRedeemed,
    toggleRedeemed,
    markRedeemed,
    clearGame,
    clearAll,
    createBackupPayload,
    importBackup,
  };
}
