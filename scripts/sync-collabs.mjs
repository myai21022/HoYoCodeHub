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
  NEWS_API_SLUGS,
  hasSubstantialCollabChanges,
  mergeCollabLocalePosts,
  mergeCollabs,
} from './lib/merge-collabs.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const COLLABS_PATH = path.join(ROOT_DIR, 'public', 'data', 'collabs.json');
const MANUAL_PATH = path.join(ROOT_DIR, 'data', 'manual-collabs.json');

const HOYOVERSE_NEWS_BASES = [
  'https://api.ennead.cc/mihoyo',
  'https://api.satrawi.com/hoyolab',
];

const NEWS_GAMES = Object.entries(NEWS_API_SLUGS).map(([gameId, slug]) => ({
  gameId,
  slug,
}));

const NEWS_KINDS = ['events', 'info'];
const NEWS_LANGS = ['en-us', 'zh-tw'];

function extractPostList(payload) {
  if (Array.isArray(payload)) return payload;
  if (payload && Array.isArray(payload.list)) return payload.list;
  if (payload && Array.isArray(payload.data?.list)) return payload.data.list;
  return null;
}

async function fetchNewsFeedWithFallback(slug, kind, lang, httpClient) {
  for (let i = 0; i < HOYOVERSE_NEWS_BASES.length; i += 1) {
    const base = HOYOVERSE_NEWS_BASES[i];
    const url = `${base}/${encodeURIComponent(slug)}/news/${kind}?lang=${lang}`;
    try {
      const { json, latencyMs, fromCache } = await httpClient.fetchJson(url);
      const posts = extractPostList(json);
      if (!posts) throw new Error('Unexpected news payload schema');
      return { posts, latencyMs, fromCache, endpoint: base, fallbackUsed: i > 0 };
    } catch (err) {
      console.warn(`[hoyoverse-news] ${slug}/${kind}?lang=${lang} failed on ${base}: ${err.message}`);
    }
  }
  return null;
}

function dedupePostsById(posts) {
  const map = new Map();
  for (const post of posts) {
    if (!post || typeof post !== 'object') continue;
    const id = String(post.id ?? '').trim();
    if (!id || map.has(id)) continue;
    map.set(id, post);
  }
  return [...map.values()];
}

async function fetchGameNewsCollabs(gameId, slug, httpClient) {
  const requests = [];
  for (const kind of NEWS_KINDS) {
    for (const lang of NEWS_LANGS) {
      requests.push(
        fetchNewsFeedWithFallback(slug, kind, lang, httpClient).then((res) => ({ kind, lang, res }))
      );
    }
  }

  const results = await Promise.all(requests);
  const okResults = results.filter((entry) => entry.res !== null);
  if (okResults.length === 0) {
    return null;
  }

  const enPosts = dedupePostsById(
    okResults.filter((entry) => entry.lang === 'en-us').flatMap((entry) => entry.res.posts)
  );
  const zhTwPosts = dedupePostsById(
    okResults.filter((entry) => entry.lang === 'zh-tw').flatMap((entry) => entry.res.posts)
  );

  const uniqueScannedIds = new Set(
    [...enPosts, ...zhTwPosts].map((post) => String(post.id ?? '').trim()).filter(Boolean)
  );
  const collabs = mergeCollabLocalePosts(enPosts, zhTwPosts, gameId);
  const latencies = okResults.map((entry) => entry.res.latencyMs);
  const cacheHits = okResults.filter((entry) => entry.res.fromCache).length;
  const fallbackUsed = okResults.some((entry) => entry.res.fallbackUsed);
  const fallbackEndpoint = okResults.find((entry) => entry.res.fallbackUsed)?.res.endpoint ?? null;

  return {
    gameId,
    collabs,
    scannedPosts: uniqueScannedIds.size,
    latencies,
    cacheHits,
    fallbackUsed,
    endpoint: fallbackEndpoint || HOYOVERSE_NEWS_BASES[0],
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

export async function runSyncCollabs({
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
      collabs: [],
    };
    const [prevRawText, manual] = await Promise.all([
      readTextSafe(COLLABS_PATH),
      readJsonSafe(MANUAL_PATH, {
        addOrOverride: [],
        forceExpire: [],
      }),
    ]);
    const existsAlready = prevRawText !== null;
    const prevDataset = parseJsonSafe(prevRawText, fallbackDataset);

    const gameResults = await Promise.all(
      NEWS_GAMES.map(({ gameId, slug }) => fetchGameNewsCollabs(gameId, slug, client))
    );

    let okGames = 0;
    let scannedPosts = 0;
    let cacheHits = 0;
    let fallbackUsed = false;
    let activeEndpoint = HOYOVERSE_NEWS_BASES[0];
    const allLatencies = [];
    const scrapedCollabs = [];

    for (const res of gameResults) {
      if (!res) continue;
      okGames += 1;
      scannedPosts += res.scannedPosts;
      cacheHits += res.cacheHits;
      allLatencies.push(...res.latencies);
      scrapedCollabs.push(...res.collabs);
      if (res.fallbackUsed) {
        fallbackUsed = true;
        activeEndpoint = res.endpoint;
      }
    }

    const newsStatus = deriveStatus(okGames, NEWS_GAMES.length);
    const manualAddOrOverride = Array.isArray(manual.addOrOverride) ? manual.addOrOverride : [];
    const manualForceExpire = Array.isArray(manual.forceExpire) ? manual.forceExpire : [];

    const mergedCollabs = mergeCollabs({
      existing: Array.isArray(prevDataset.collabs) ? prevDataset.collabs : [],
      newsItems: okGames > 0 ? scrapedCollabs : null,
      manualAddOrOverride,
      manualForceExpire,
      nowIso,
    });

    const nextDataset = {
      schemaVersion: 1,
      updatedAt: nowIso,
      sourceStatus: {
        'hoyoverse-news': newsStatus,
      },
      sourceDetails: {
        'hoyoverse-news': {
          status: newsStatus,
          endpoint: activeEndpoint,
          fallbackUsed,
          okGames,
          totalGames: NEWS_GAMES.length,
          scannedPosts,
          matchedCollabs: scrapedCollabs.length,
          avgLatencyMs: avgLatency(allLatencies),
        },
        manual: {
          overrideCount: manualAddOrOverride.length,
          forceExpireCount: manualForceExpire.length,
        },
      },
      collabs: mergedCollabs,
    };

    const activeCount = mergedCollabs.filter((c) => c.status === 'active').length;
    const upcomingCount = mergedCollabs.filter((c) => c.status === 'upcoming').length;
    const endedCount = mergedCollabs.filter((c) => c.status === 'ended').length;
    const onlineCount = mergedCollabs.filter((c) => c.format === 'online').length;
    const offlineCount = mergedCollabs.filter((c) => c.format === 'offline').length;
    const latencyLabel = avgLatency(allLatencies);

    console.log(
      `[collabs] active=${activeCount} upcoming=${upcomingCount} ended=${endedCount} ` +
        `online=${onlineCount} offline=${offlineCount} total=${mergedCollabs.length} ` +
        `(hoyoverse-news=${newsStatus} ${okGames}/${NEWS_GAMES.length}g scanned=${scannedPosts} matched=${scrapedCollabs.length}` +
        `${latencyLabel !== null ? ` ${latencyLabel}ms` : ''}${cacheHits > 0 ? ` ${cacheHits}x304` : ''}${fallbackUsed ? ' fallback' : ''})`
    );

    const changed = !existsAlready || hasSubstantialCollabChanges(prevDataset, nextDataset);
    const needsCompactRewrite =
      existsAlready &&
      rewriteCompact &&
      !isDatasetCompactFormatted(prevRawText ?? '', nextDataset);

    if (!changed && !needsCompactRewrite) {
      console.log('No substantial collab changes detected; leaving public/data/collabs.json untouched.');
      return { changed: false, wrote: false, rewrittenCompact: false };
    }

    if (dryRun) {
      const reason = changed ? 'Substantial collab changes' : 'Compact format rewrite';
      console.log(`[dry-run] ${reason} detected; skipping write to public/data/collabs.json.`);
      return { changed, wrote: false, rewrittenCompact: false };
    }

    await mkdir(path.dirname(COLLABS_PATH), { recursive: true });
    await writeFile(COLLABS_PATH, serializeCompactDataset(nextDataset), 'utf8');
    if (changed) {
      console.log(`Updated ${path.relative(ROOT_DIR, COLLABS_PATH)} at ${nowIso}`);
    } else {
      console.log(`Rewrote ${path.relative(ROOT_DIR, COLLABS_PATH)} in compact format.`);
    }
    return { changed, wrote: true, rewrittenCompact: !changed && needsCompactRewrite };
  } finally {
    if (ownsClient && !dryRun) {
      await client.saveCache();
    }
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  runSyncCollabs({
    dryRun: process.argv.includes('--dry-run'),
    rewriteCompact: process.argv.includes('--rewrite-compact'),
  }).catch((err) => {
    console.error('Collab sync script encountered an unexpected error:', err);
    process.exit(1);
  });
}
