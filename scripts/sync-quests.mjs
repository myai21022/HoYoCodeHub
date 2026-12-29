import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHttpClient, readJsonSafe } from './lib/http-cache.mjs';
import {
  isDatasetCompactFormatted,
  serializeCompactDataset,
} from './lib/json-format.mjs';
import {
  hasSubstantialQuestChanges,
  mergeQuests,
  parseQuestsFeedPayload,
} from './lib/merge-quests.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const QUESTS_PATH = path.join(ROOT_DIR, 'public', 'data', 'quests.json');
const MANUAL_PATH = path.join(ROOT_DIR, 'data', 'manual-quests.json');

const DISCORDQUEST_ENDPOINT = 'https://api.discordquest.com/api/quests';
const AAMIAA_ENDPOINT =
  'https://raw.githubusercontent.com/aamiaa/discord-api-diff/refs/heads/main/quests.json';

async function fetchQuestSource(sourceName, endpoint, nowIso, httpClient) {
  try {
    const { json, latencyMs, fromCache } = await httpClient.fetchJson(endpoint);
    const parsed = parseQuestsFeedPayload(json, sourceName, nowIso);
    if (!parsed) throw new Error('Unexpected payload schema');
    return {
      status: 'ok',
      endpoint,
      totalCatalogCount: parsed.totalCatalogCount,
      hoyoMatchedCount: parsed.quests.length,
      latencyMs,
      fromCache,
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
      fromCache: false,
      quests: null,
    };
  }
}

async function readTextSafe(filePath) {
  try {
    return await readFile(filePath, 'utf8');
  } catch {
    return null;
  }
}

function parseJsonSafe(rawText, fallback) {
  if (typeof rawText !== 'string') return fallback;
  try {
    return JSON.parse(rawText);
  } catch {
    return fallback;
  }
}

export async function runSyncQuests({
  dryRun = false,
  rewriteCompact = false,
  httpClient = null,
} = {}) {
  const ownsClient = httpClient === null;
  const client = httpClient ?? createHttpClient();
  if (ownsClient) await client.loadCache();

  try {
    const nowIso = new Date().toISOString();
    const fallbackDataset = {
      schemaVersion: 1,
      updatedAt: nowIso,
      sourceStatus: {},
      quests: [],
    };
    const [prevRawText, manual] = await Promise.all([
      readTextSafe(QUESTS_PATH),
      readJsonSafe(MANUAL_PATH, {
        addOrOverride: [],
        forceExpire: [],
      }),
    ]);
    const prevDataset = parseJsonSafe(prevRawText, fallbackDataset);

    const [discordquestResult, aamiaaResult] = await Promise.all([
      fetchQuestSource('discordquest', DISCORDQUEST_ENDPOINT, nowIso, client),
      fetchQuestSource('aamiaa', AAMIAA_ENDPOINT, nowIso, client),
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
    const dqCache = discordquestResult.fromCache ? ' 304' : '';
    const aaCache = aamiaaResult.fromCache ? ' 304' : '';
    console.log(
      `[quests] active=${activeCount} expired=${expiredCount} total=${mergedQuests.length} ` +
        `(discordquest=${discordquestResult.status}${discordquestResult.latencyMs ? ` ${discordquestResult.latencyMs}ms${dqCache} ${discordquestResult.hoyoMatchedCount}/${discordquestResult.totalCatalogCount}` : ''}, ` +
        `aamiaa=${aamiaaResult.status}${aamiaaResult.latencyMs ? ` ${aamiaaResult.latencyMs}ms${aaCache} ${aamiaaResult.hoyoMatchedCount}/${aamiaaResult.totalCatalogCount}` : ''})`
    );

    const changed = hasSubstantialQuestChanges(prevDataset, nextDataset);
    const needsCompactRewrite =
      rewriteCompact && !isDatasetCompactFormatted(prevRawText ?? '', nextDataset);

    if (!changed && !needsCompactRewrite) {
      console.log('No substantial quest changes detected; leaving public/data/quests.json untouched.');
      return { changed: false, wrote: false, rewrittenCompact: false };
    }

    if (dryRun) {
      const reason = changed ? 'Substantial quest changes' : 'Compact format rewrite';
      console.log(`[dry-run] ${reason} detected; skipping write to public/data/quests.json.`);
      return { changed, wrote: false, rewrittenCompact: false };
    }

    await mkdir(path.dirname(QUESTS_PATH), { recursive: true });
    await writeFile(QUESTS_PATH, serializeCompactDataset(nextDataset), 'utf8');
    if (changed) {
      console.log(`Updated ${path.relative(ROOT_DIR, QUESTS_PATH)} at ${nowIso}`);
    } else {
      console.log(`Rewrote ${path.relative(ROOT_DIR, QUESTS_PATH)} in compact format.`);
    }
    return { changed, wrote: true, rewrittenCompact: !changed && needsCompactRewrite };
  } finally {
    if (ownsClient && !dryRun) {
      await client.saveCache();
    }
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  runSyncQuests({
    dryRun: process.argv.includes('--dry-run'),
    rewriteCompact: process.argv.includes('--rewrite-compact'),
  }).catch((err) => {
    console.error('Quest sync script encountered an unexpected error:', err);
    process.exit(1);
  });
}
