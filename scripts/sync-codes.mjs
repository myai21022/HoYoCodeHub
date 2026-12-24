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

const HOYO_CODES_ORIGIN = 'https://hoyo-codes.seria.moe';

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
  hi3: 'honkai',
  tot: 'themis',
};

const HOYOVERSE_API_BASES = [
  'https://api.ennead.cc/mihoyo',
  'https://api.satrawi.com/hoyolab',
];

async function fetchJson(url) {
  const start = performance.now();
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
  const json = await res.json();
  const latencyMs = Math.max(1, Math.round(performance.now() - start));
  return { json, latencyMs };
}

async function fetchHoyoCodes(gameId) {
  const slug = HOYO_CODES_SLUGS[gameId];
  if (!slug) return null;
  const url = `${HOYO_CODES_ORIGIN}/codes?game=${encodeURIComponent(slug)}`;
  try {
    const { json, latencyMs } = await fetchJson(url);
    const parsed = parseHoyoCodesPayload(json);
    if (!parsed) throw new Error('Unexpected payload schema');
    return { parsed, latencyMs, endpoint: HOYO_CODES_ORIGIN };
  } catch (err) {
    console.warn(`[hoyo-codes] ${gameId} unavailable: ${err.message}`);
    return null;
  }
}

async function fetchHoyoverseApi(gameId) {
  const slug = HOYOVERSE_API_SLUGS[gameId];
  if (!slug) return null;
  for (let i = 0; i < HOYOVERSE_API_BASES.length; i += 1) {
    const base = HOYOVERSE_API_BASES[i];
    const url = `${base}/${encodeURIComponent(slug)}/codes`;
    try {
      const { json, latencyMs } = await fetchJson(url);
      const parsed = parseHoyoverseApiPayload(json);
      if (!parsed) throw new Error('Unexpected payload schema');
      return { parsed, latencyMs, endpoint: base, fallbackUsed: i > 0 };
    } catch (err) {
      console.warn(`[hoyoverse-api] ${gameId} failed on ${base}: ${err.message}`);
    }
  }
  return null;
}

function avgLatency(latencies) {
  if (!latencies.length) return null;
  const sum = latencies.reduce((acc, n) => acc + n, 0);
  return Math.round(sum / latencies.length);
}

function deriveStatus(okCount, total) {
  if (okCount === total) return 'ok';
  if (okCount > 0) return 'partial';
  return 'unavailable';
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
  const hoyoLatencies = [];
  const hoyoverseLatencies = [];
  let hoyoverseFallbackUsed = false;
  let hoyoverseActiveEndpoint = HOYOVERSE_API_BASES[0];

  for (const gameId of GAME_IDS) {
    const [hoyoResult, hoyoverseResult] = await Promise.all([
      fetchHoyoCodes(gameId),
      fetchHoyoverseApi(gameId),
    ]);

    if (hoyoResult) {
      hoyoOkCount += 1;
      hoyoLatencies.push(hoyoResult.latencyMs);
    }
    if (hoyoverseResult) {
      hoyoverseOkCount += 1;
      hoyoverseLatencies.push(hoyoverseResult.latencyMs);
      if (hoyoverseResult.fallbackUsed) {
        hoyoverseFallbackUsed = true;
        hoyoverseActiveEndpoint = hoyoverseResult.endpoint;
      }
    }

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
      hoyoCodes: hoyoResult ? hoyoResult.parsed : null,
      hoyoverseApi: hoyoverseResult ? hoyoverseResult.parsed : null,
      manualAddOrOverride,
      manualForceExpire,
      nowIso,
    });

    nextGames[gameId] = merged;

    const activeCount = merged.filter((c) => c.status === 'active').length;
    const expiredCount = merged.filter((c) => c.status === 'expired').length;
    console.log(
      `[${gameId}] active=${activeCount} expired=${expiredCount} ` +
        `(hoyo-codes=${hoyoResult ? `ok ${hoyoResult.latencyMs}ms` : 'skip'}, ` +
        `hoyoverse-api=${hoyoverseResult ? `ok ${hoyoverseResult.latencyMs}ms` : 'skip'})`
    );
  }

  const hoyoTotal = Object.keys(HOYO_CODES_SLUGS).length;
  const hoyoverseTotal = Object.keys(HOYOVERSE_API_SLUGS).length;
  const hoyoStatus = deriveStatus(hoyoOkCount, hoyoTotal);
  const hoyoverseStatus = deriveStatus(hoyoverseOkCount, hoyoverseTotal);

  const nextDataset = {
    schemaVersion: 1,
    updatedAt: nowIso,
    sourceStatus: {
      'hoyo-codes': hoyoStatus,
      'hoyoverse-api': hoyoverseStatus,
    },
    sourceDetails: {
      'hoyo-codes': {
        status: hoyoStatus,
        endpoint: HOYO_CODES_ORIGIN,
        okGames: hoyoOkCount,
        totalGames: hoyoTotal,
        avgLatencyMs: avgLatency(hoyoLatencies),
      },
      'hoyoverse-api': {
        status: hoyoverseStatus,
        endpoint: hoyoverseActiveEndpoint,
        fallbackUsed: hoyoverseFallbackUsed,
        okGames: hoyoverseOkCount,
        totalGames: hoyoverseTotal,
        avgLatencyMs: avgLatency(hoyoverseLatencies),
      },
      manual: {
        overrideCount: Array.isArray(manual.addOrOverride) ? manual.addOrOverride.length : 0,
        forceExpireCount: Array.isArray(manual.forceExpire) ? manual.forceExpire.length : 0,
      },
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
