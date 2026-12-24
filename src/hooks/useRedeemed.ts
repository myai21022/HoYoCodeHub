import { useCallback, useEffect, useState } from 'react';
import { GAME_ORDER, makeCodeKey } from '../config/games';
import type { BackupPayload, GameId, RedeemedMap } from '../types';

const STORAGE_KEY = 'hoyocodehub:redeemed:v1';
const VALID_GAME_IDS = new Set<string>(GAME_ORDER);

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
    if (!parsed || typeof parsed !== 'object') return null;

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

    return {
      app: 'HoYoCodeHub',
      version: 1,
      exportedAt:
        typeof parsed.exportedAt === 'string' ? parsed.exportedAt : new Date().toISOString(),
      redeemed,
    };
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
    (): BackupPayload => ({
      app: 'HoYoCodeHub',
      version: 1,
      exportedAt: new Date().toISOString(),
      redeemed,
    }),
    [redeemed]
  );

  const importBackup = useCallback(
    (jsonText: string, mode: 'merge' | 'replace'): { ok: boolean; count: number } => {
      const validated = validateBackupJson(jsonText);
      if (!validated) return { ok: false, count: 0 };
      const count = Object.keys(validated.redeemed).length;
      setRedeemed((prev) =>
        mode === 'replace' ? validated.redeemed : { ...prev, ...validated.redeemed }
      );
      return { ok: true, count };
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
