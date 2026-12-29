import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  avgLatency,
  createHttpClient,
  deriveStatus,
  readJsonSafe,
} from './lib/http-cache.mjs';
import {
  isDatasetCompactFormatted,
  serializeCompactDataset,
} from './lib/json-format.mjs';
import {
  GAME_IDS,
  hasSubstantialChanges,
  mergeGameCodes,
  parseHoyoCodesPayload,
  parseHoyoverseApiPayload,
} from './lib/merge-codes.mjs';
import {
  mergeWikiExpiryMaps,
  parseFandomCodeWikitext,
} from './lib/parse-wiki-expiry.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const CODES_PATH = path.join(ROOT_DIR, 'public', 'data', 'codes.json');
const MANUAL_PATH = path.join(ROOT_DIR, 'data', 'manual-codes.json');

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

const WIKI_EXPIRY_ENDPOINT = 'https://fandom.com/api.php';

const WIKI_EXPIRY_PAGES = {
  genshin: [
    'https://genshin-impact.fandom.com/api.php?action=parse&page=Promotional_Code&prop=wikitext&format=json',
    'https://genshin-impact.fandom.com/api.php?action=parse&page=Promotional_Code/History&prop=wikitext&format=json',
  ],
  hsr: [
    'https://honkai-star-rail.fandom.com/api.php?action=parse&page=Redemption_Code&prop=wikitext&format=json',
  ],
  zzz: [
    'https://zenless-zone-zero.fandom.com/api.php?action=parse&page=Redemption_Code&prop=wikitext&format=json',
    'https://zenless-zone-zero.fandom.com/api.php?action=parse&page=Redemption_Code/History&prop=wikitext&format=json',
  ],
};

async function fetchHoyoCodes(gameId, httpClient) {
  const slug = HOYO_CODES_SLUGS[gameId];
  if (!slug) return null;
  const url = `${HOYO_CODES_ORIGIN}/codes?game=${encodeURIComponent(slug)}`;
  try {
    const { json, latencyMs, fromCache } = await httpClient.fetchJson(url);
    const parsed = parseHoyoCodesPayload(json);
    if (!parsed) throw new Error('Unexpected payload schema');
    return { parsed, latencyMs, fromCache, endpoint: HOYO_CODES_ORIGIN };
  } catch (err) {
    console.warn(`[hoyo-codes] ${gameId} unavailable: ${err.message}`);
    return null;
  }
}

async function fetchHoyoverseApi(gameId, httpClient) {
  const slug = HOYOVERSE_API_SLUGS[gameId];
  if (!slug) return null;
  for (let i = 0; i < HOYOVERSE_API_BASES.length; i += 1) {
    const base = HOYOVERSE_API_BASES[i];
    const url = `${base}/${encodeURIComponent(slug)}/codes`;
    try {
      const { json, latencyMs, fromCache } = await httpClient.fetchJson(url);
      const parsed = parseHoyoverseApiPayload(json);
      if (!parsed) throw new Error('Unexpected payload schema');
      return { parsed, latencyMs, fromCache, endpoint: base, fallbackUsed: i > 0 };
    } catch (err) {
      console.warn(`[hoyoverse-api] ${gameId} failed on ${base}: ${err.message}`);
    }
  }
  return null;
}

async function fetchWikiExpiryPage(gameId, url, httpClient) {
  try {
    const { json, latencyMs, fromCache } = await httpClient.fetchJson(url);
    const wikitext = json?.parse?.wikitext?.['*'];
    if (typeof wikitext !== 'string') {
      throw new Error('Unexpected wiki payload schema');
    }
    const parsed = parseFandomCodeWikitext(wikitext, gameId);
    return { parsed, latencyMs, fromCache };
  } catch (err) {
    console.warn(`[wiki-expiry] ${gameId} failed on ${url}: ${err.message}`);
    return null;
  }
}

async function fetchWikiExpiry(gameId, httpClient) {
  const urls = WIKI_EXPIRY_PAGES[gameId];
  if (!urls || urls.length === 0) return null;
  const pageResults = await Promise.all(
    urls.map((url) => fetchWikiExpiryPage(gameId, url, httpClient))
  );
  const okPages = pageResults.filter(Boolean);
  if (okPages.length === 0) return null;

  const merged = mergeWikiExpiryMaps(...okPages.map((page) => page.parsed));
  const latencyMs = avgLatency(okPages.map((page) => page.latencyMs));
  const cacheHits = okPages.filter((page) => page.fromCache).length;
  return {
    parsed: merged,
    latencyMs: latencyMs ?? 1,
    okPages: okPages.length,
    totalPages: urls.length,
    cacheHits,
  };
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

export async function runSyncCodes({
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
      games: {},
    };
    const [prevRawText, manual] = await Promise.all([
      readTextSafe(CODES_PATH),
      readJsonSafe(MANUAL_PATH, {
        addOrOverride: [],
        forceExpire: [],
      }),
    ]);
    const prevDataset = parseJsonSafe(prevRawText, fallbackDataset);

    const gameFetches = await Promise.all(
      GAME_IDS.map(async (gameId) => {
        const [hoyoResult, hoyoverseResult, wikiResult] = await Promise.all([
          fetchHoyoCodes(gameId, client),
          fetchHoyoverseApi(gameId, client),
          fetchWikiExpiry(gameId, client),
        ]);
        return { gameId, hoyoResult, hoyoverseResult, wikiResult };
      })
    );

    const nextGames = {};
    let hoyoOkCount = 0;
    let hoyoverseOkCount = 0;
    let wikiOkGames = 0;
    let enrichedCount = 0;
    const hoyoLatencies = [];
    const hoyoverseLatencies = [];
    const wikiLatencies = [];
    let hoyoverseFallbackUsed = false;
    let hoyoverseActiveEndpoint = HOYOVERSE_API_BASES[0];

    for (const { gameId, hoyoResult, hoyoverseResult, wikiResult } of gameFetches) {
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
      if (wikiResult) {
        wikiOkGames += 1;
        wikiLatencies.push(wikiResult.latencyMs);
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
        wikiExpiry: wikiResult ? wikiResult.parsed : null,
        manualAddOrOverride,
        manualForceExpire,
        nowIso,
      });

      nextGames[gameId] = merged;

      let datedCount = 0;
      let permCount = 0;
      let unknownCount = 0;
      let activeCount = 0;
      let expiredCount = 0;
      let serversCount = 0;
      let regionalCount = 0;

      for (const c of merged) {
        if (c.expiresAt !== null || c.permanent === true) {
          enrichedCount += 1;
        }
        if (Array.isArray(c.servers) && c.servers.length > 0) {
          serversCount += 1;
        }
        if (c.regional) {
          regionalCount += 1;
        }
        if (c.status === 'active') {
          activeCount += 1;
          if (c.permanent) permCount += 1;
          else if (c.expiresAt) datedCount += 1;
          else unknownCount += 1;
        } else {
          expiredCount += 1;
        }
      }

      const hoyoLabel = hoyoResult
        ? `ok ${hoyoResult.latencyMs}ms${hoyoResult.fromCache ? ' 304' : ''}`
        : 'skip';
      const hoyoverseLabel = hoyoverseResult
        ? `ok ${hoyoverseResult.latencyMs}ms${hoyoverseResult.fromCache ? ' 304' : ''}`
        : 'skip';
      const wikiLabel = wikiResult
        ? `ok ${wikiResult.parsed.size} rows ${wikiResult.okPages}/${wikiResult.totalPages}p ${wikiResult.latencyMs}ms${wikiResult.cacheHits > 0 ? ` (${wikiResult.cacheHits} 304)` : ''}`
        : 'skip';

      console.log(
        `[${gameId}] active=${activeCount} (dated=${datedCount} perm=${permCount} unknown=${unknownCount}) expired=${expiredCount} servers=${serversCount} regional=${regionalCount} ` +
          `(hoyo-codes=${hoyoLabel}, hoyoverse-api=${hoyoverseLabel}, wiki-expiry=${wikiLabel})`
      );
    }

    const hoyoTotal = Object.keys(HOYO_CODES_SLUGS).length;
    const hoyoverseTotal = Object.keys(HOYOVERSE_API_SLUGS).length;
    const wikiTotal = Object.keys(WIKI_EXPIRY_PAGES).length;
    const hoyoStatus = deriveStatus(hoyoOkCount, hoyoTotal);
    const hoyoverseStatus = deriveStatus(hoyoverseOkCount, hoyoverseTotal);
    const wikiStatus = deriveStatus(wikiOkGames, wikiTotal);

    const nextDataset = {
      schemaVersion: 1,
      updatedAt: nowIso,
      sourceStatus: {
        'hoyo-codes': hoyoStatus,
        'hoyoverse-api': hoyoverseStatus,
        'wiki-expiry': wikiStatus,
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
        'wiki-expiry': {
          status: wikiStatus,
          endpoint: WIKI_EXPIRY_ENDPOINT,
          okGames: wikiOkGames,
          totalGames: wikiTotal,
          avgLatencyMs: avgLatency(wikiLatencies),
          enrichedCount,
        },
        manual: {
          overrideCount: Array.isArray(manual.addOrOverride) ? manual.addOrOverride.length : 0,
          forceExpireCount: Array.isArray(manual.forceExpire) ? manual.forceExpire.length : 0,
        },
      },
      games: nextGames,
    };

    console.log(
      `[wiki-expiry] status=${wikiStatus} okGames=${wikiOkGames}/${wikiTotal} enrichedCount=${enrichedCount} avgLatencyMs=${avgLatency(wikiLatencies) ?? 'n/a'}`
    );

    const changed = hasSubstantialChanges(prevDataset, nextDataset);
    const needsCompactRewrite =
      rewriteCompact && !isDatasetCompactFormatted(prevRawText ?? '', nextDataset);

    if (!changed && !needsCompactRewrite) {
      console.log('No substantial code changes detected; leaving public/data/codes.json untouched.');
      return { changed: false, wrote: false, rewrittenCompact: false };
    }

    if (dryRun) {
      const reason = changed ? 'Substantial changes' : 'Compact format rewrite';
      console.log(`[dry-run] ${reason} detected; skipping write to public/data/codes.json.`);
      return { changed, wrote: false, rewrittenCompact: false };
    }

    await mkdir(path.dirname(CODES_PATH), { recursive: true });
    await writeFile(CODES_PATH, serializeCompactDataset(nextDataset), 'utf8');
    if (changed) {
      console.log(`Updated ${path.relative(ROOT_DIR, CODES_PATH)} at ${nowIso}`);
    } else {
      console.log(`Rewrote ${path.relative(ROOT_DIR, CODES_PATH)} in compact format.`);
    }
    return { changed, wrote: true, rewrittenCompact: !changed && needsCompactRewrite };
  } finally {
    if (ownsClient && !dryRun) {
      await client.saveCache();
    }
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  runSyncCodes({
    dryRun: process.argv.includes('--dry-run'),
    rewriteCompact: process.argv.includes('--rewrite-compact'),
  }).catch((err) => {
    console.error('Sync script encountered an unexpected error:', err);
    process.exit(1);
  });
}
