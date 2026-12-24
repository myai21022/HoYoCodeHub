import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  hasSubstantialQuestChanges,
  mergeQuests,
  parseQuestsFeedPayload,
} from './lib/merge-quests.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const QUESTS_PATH = path.join(ROOT_DIR, 'public', 'data', 'quests.json');
const MANUAL_PATH = path.join(ROOT_DIR, 'data', 'manual-quests.json');
const DRY_RUN = process.argv.includes('--dry-run');
const TIMEOUT_MS = 15_000;

const DISCORDQUEST_ENDPOINT = 'https://api.discordquest.com/api/quests';
const AAMIAA_ENDPOINT =
  'https://raw.githubusercontent.com/aamiaa/discord-api-diff/refs/heads/main/quests.json';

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

async function fetchQuestSource(sourceName, endpoint, nowIso) {
  try {
    const { json, latencyMs } = await fetchJson(endpoint);
    const parsed = parseQuestsFeedPayload(json, sourceName, nowIso);
    if (!parsed) throw new Error('Unexpected payload schema');
    return {
      status: 'ok',
      endpoint,
      totalCatalogCount: parsed.totalCatalogCount,
      hoyoMatchedCount: parsed.quests.length,
      latencyMs,
      quests: parsed.quests,
    };
  } catch (err) {
    console.warn(`[${sourceName}] unavailable: ${err.message}`);
    return {
      status: 'unavailable',
      endpoint,
      totalCatalogCount: 0,
      hoyoMatchedCount: 0,
      latencyMs: null,
      quests: null,
    };
  }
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
  const prevDataset = await readJsonSafe(QUESTS_PATH, {
    schemaVersion: 1,
    updatedAt: nowIso,
    sourceStatus: {},
    quests: [],
  });
  const manual = await readJsonSafe(MANUAL_PATH, {
    addOrOverride: [],
    forceExpire: [],
  });

  const [discordquestResult, aamiaaResult] = await Promise.all([
    fetchQuestSource('discordquest', DISCORDQUEST_ENDPOINT, nowIso),
    fetchQuestSource('aamiaa', AAMIAA_ENDPOINT, nowIso),
  ]);

  const manualAddOrOverride = Array.isArray(manual.addOrOverride) ? manual.addOrOverride : [];
  const manualForceExpire = Array.isArray(manual.forceExpire) ? manual.forceExpire : [];

  const mergedQuests = mergeQuests({
    existing: Array.isArray(prevDataset.quests) ? prevDataset.quests : [],
    discordquest: discordquestResult.quests,
    aamiaa: aamiaaResult.quests,
    manualAddOrOverride,
    manualForceExpire,
    nowIso,
  });

  const nextDataset = {
    schemaVersion: 1,
    updatedAt: nowIso,
    sourceStatus: {
      discordquest: discordquestResult.status,
      aamiaa: aamiaaResult.status,
    },
    sourceDetails: {
      discordquest: {
        status: discordquestResult.status,
        endpoint: discordquestResult.endpoint,
        totalCatalogCount: discordquestResult.totalCatalogCount,
        hoyoMatchedCount: discordquestResult.hoyoMatchedCount,
        latencyMs: discordquestResult.latencyMs,
      },
      aamiaa: {
        status: aamiaaResult.status,
        endpoint: aamiaaResult.endpoint,
        totalCatalogCount: aamiaaResult.totalCatalogCount,
        hoyoMatchedCount: aamiaaResult.hoyoMatchedCount,
        latencyMs: aamiaaResult.latencyMs,
      },
      manual: {
        overrideCount: manualAddOrOverride.length,
        forceExpireCount: manualForceExpire.length,
      },
    },
    quests: mergedQuests,
  };

  const activeCount = mergedQuests.filter((q) => q.status === 'active').length;
  const expiredCount = mergedQuests.filter((q) => q.status === 'expired').length;
  console.log(
    `[quests] active=${activeCount} expired=${expiredCount} total=${mergedQuests.length} ` +
      `(discordquest=${discordquestResult.status}${discordquestResult.latencyMs ? ` ${discordquestResult.latencyMs}ms ${discordquestResult.hoyoMatchedCount}/${discordquestResult.totalCatalogCount}` : ''}, ` +
      `aamiaa=${aamiaaResult.status}${aamiaaResult.latencyMs ? ` ${aamiaaResult.latencyMs}ms ${aamiaaResult.hoyoMatchedCount}/${aamiaaResult.totalCatalogCount}` : ''})`
  );

  const changed = hasSubstantialQuestChanges(prevDataset, nextDataset);
  if (!changed) {
    console.log('No substantial quest changes detected; leaving public/data/quests.json untouched.');
    return;
  }

  if (DRY_RUN) {
    console.log('[dry-run] Substantial quest changes detected; skipping write to public/data/quests.json.');
    return;
  }

  await mkdir(path.dirname(QUESTS_PATH), { recursive: true });
  await writeFile(QUESTS_PATH, `${JSON.stringify(nextDataset, null, 2)}\n`, 'utf8');
  console.log(`Updated ${path.relative(ROOT_DIR, QUESTS_PATH)} at ${nowIso}`);
}

main().catch((err) => {
  console.error('Quest sync script encountered an unexpected error:', err);
  process.exit(1);
});
