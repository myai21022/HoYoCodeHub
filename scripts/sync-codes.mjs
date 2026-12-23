import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  GAME_IDS,
  hasSubstantialChanges,
  mergeGameCodes,
  parseHoyoCodesPayload,
  parseHoyoverseApiPayload,
} from './lib/merge-codes.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const CODES_PATH = path.join(ROOT_DIR, 'public', 'data', 'codes.json');
const MANUAL_PATH = path.join(ROOT_DIR, 'data', 'manual-codes.json');
const DRY_RUN = process.argv.includes('--dry-run');
const TIMEOUT_MS = 15_000;

const HOYO_CODES_SLUGS = {
  genshin: 'genshin',
  hsr: 'hkrpg',
  zzz: 'nap',
  'petit-planet': 'hyg',
};

const HOYOVERSE_API_SLUGS = {
  genshin: 'genshin',
  hsr: 'starrail',
  zzz: 'zenless',
  'petit-planet': 'petitplanet',
};

const HOYOVERSE_API_BASES = [
  'https://api.ennead.cc/mihoyo',
  'https://api.satrawi.com/hoyolab',
];

async function fetchJson(url) {
  const res = await fetch(url, {
    headers: {
      Accept: 'application/json',
      'User-Agent': 'HoYoCodeHub-Sync/1.0 (+https://github.com/myai21022/HoYoCodeHub)',
    },
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} from ${url}`);
  }
  return res.json();
}

async function fetchHoyoCodes(gameId) {
  const slug = HOYO_CODES_SLUGS[gameId];
  const url = `https://hoyo-codes.seria.moe/codes?game=${encodeURIComponent(slug)}`;
  try {
    const json = await fetchJson(url);
    const parsed = parseHoyoCodesPayload(json);
    if (!parsed) throw new Error('Unexpected payload schema');
    return parsed;
  } catch (err) {
    console.warn(`[hoyo-codes] ${gameId} unavailable: ${err.message}`);
    return null;
  }
}

async function fetchHoyoverseApi(gameId) {
  const slug = HOYOVERSE_API_SLUGS[gameId];
  for (const base of HOYOVERSE_API_BASES) {
    const url = `${base}/${encodeURIComponent(slug)}/codes`;
    try {
      const json = await fetchJson(url);
      const parsed = parseHoyoverseApiPayload(json);
      if (!parsed) throw new Error('Unexpected payload schema');
      return parsed;
    } catch (err) {
      console.warn(`[hoyoverse-api] ${gameId} failed on ${base}: ${err.message}`);
    }
  }
  return null;
}

async function readJsonSafe(filePath, fallback) {
  try {
    const content = await readFile(filePath, 'utf8');
    return JSON.parse(content);
  } catch {
    return fallback;
  }
}

async function main() {
  const nowIso = new Date().toISOString();
  const prevDataset = await readJsonSafe(CODES_PATH, {
    schemaVersion: 1,
    updatedAt: nowIso,
    sourceStatus: {},
    games: {},
  });
  const manual = await readJsonSafe(MANUAL_PATH, {
    addOrOverride: [],
    forceExpire: [],
  });

  const nextGames = {};
  let hoyoOkCount = 0;
  let hoyoverseOkCount = 0;

  for (const gameId of GAME_IDS) {
    const [hoyoCodes, hoyoverseApi] = await Promise.all([
      fetchHoyoCodes(gameId),
      fetchHoyoverseApi(gameId),
    ]);

    if (hoyoCodes) hoyoOkCount += 1;
    if (hoyoverseApi) hoyoverseOkCount += 1;

    const existing = Array.isArray(prevDataset.games?.[gameId])
      ? prevDataset.games[gameId]
      : [];
    const manualAddOrOverride = (manual.addOrOverride || []).filter(
      (entry) => entry && entry.game === gameId
    );
    const manualForceExpire = (manual.forceExpire || [])
      .filter((entry) => {
        if (typeof entry === 'string') return true;
        return entry && entry.game === gameId;
      })
      .map((entry) => (typeof entry === 'string' ? entry : entry.code));

    const merged = mergeGameCodes({
      existing,
      hoyoCodes,
      hoyoverseApi,
      manualAddOrOverride,
      manualForceExpire,
      nowIso,
    });

    nextGames[gameId] = merged;

    const activeCount = merged.filter((c) => c.status === 'active').length;
    const expiredCount = merged.filter((c) => c.status === 'expired').length;
    console.log(
      `[${gameId}] active=${activeCount} expired=${expiredCount} ` +
        `(hoyo-codes=${hoyoCodes ? 'ok' : 'skip'}, hoyoverse-api=${hoyoverseApi ? 'ok' : 'skip'})`
    );
  }

  const nextDataset = {
    schemaVersion: 1,
    updatedAt: nowIso,
    sourceStatus: {
      'hoyo-codes':
        hoyoOkCount === GAME_IDS.length
          ? 'ok'
          : hoyoOkCount > 0
            ? 'partial'
            : 'unavailable',
      'hoyoverse-api':
        hoyoverseOkCount === GAME_IDS.length
          ? 'ok'
          : hoyoverseOkCount > 0
            ? 'partial'
            : 'unavailable',
    },
    games: nextGames,
  };

  const changed = hasSubstantialChanges(prevDataset, nextDataset);

  if (!changed) {
    console.log('No substantial code changes detected; leaving public/data/codes.json untouched.');
    return;
  }

  if (DRY_RUN) {
    console.log('[dry-run] Substantial changes detected; skipping write to public/data/codes.json.');
    return;
  }

  await writeFile(CODES_PATH, `${JSON.stringify(nextDataset, null, 2)}\n`, 'utf8');
  console.log(`Updated ${path.relative(ROOT_DIR, CODES_PATH)} at ${nowIso}`);
}

main().catch((err) => {
  console.error('Sync script encountered an unexpected error:', err);
  process.exit(1);
});
