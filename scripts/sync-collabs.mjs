import { access, mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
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
const DRY_RUN = process.argv.includes('--dry-run');
const TIMEOUT_MS = 15_000;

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

function extractPostList(payload) {
  if (Array.isArray(payload)) return payload;
  if (payload && Array.isArray(payload.list)) return payload.list;
  if (payload && Array.isArray(payload.data?.list)) return payload.data.list;
  return null;
}

async function fetchNewsFeedWithFallback(slug, kind, lang) {
  for (let i = 0; i < HOYOVERSE_NEWS_BASES.length; i += 1) {
    const base = HOYOVERSE_NEWS_BASES[i];
    const url = `${base}/${encodeURIComponent(slug)}/news/${kind}?lang=${lang}`;
    try {
      const { json, latencyMs } = await fetchJson(url);
      const posts = extractPostList(json);
      if (!posts) throw new Error('Unexpected news payload schema');
      return { posts, latencyMs, endpoint: base, fallbackUsed: i > 0 };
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

async function fetchGameNewsCollabs(gameId, slug) {
  const requests = [];
  for (const kind of NEWS_KINDS) {
    for (const lang of NEWS_LANGS) {
      requests.push(
        fetchNewsFeedWithFallback(slug, kind, lang).then((res) => ({ kind, lang, res }))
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
  const fallbackUsed = okResults.some((entry) => entry.res.fallbackUsed);
  const fallbackEndpoint = okResults.find((entry) => entry.res.fallbackUsed)?.res.endpoint ?? null;

  return {
    gameId,
    collabs,
    scannedPosts: uniqueScannedIds.size,
    latencies,
    fallbackUsed,
    endpoint: fallbackEndpoint || HOYOVERSE_NEWS_BASES[0],
  };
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

async function fileExists(filePath) {
  try {
    await access(filePath);
    return true;
  } catch {
    return false;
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
  const existsAlready = await fileExists(COLLABS_PATH);
  const prevDataset = await readJsonSafe(COLLABS_PATH, {
    schemaVersion: 1,
    updatedAt: nowIso,
    sourceStatus: {},
    collabs: [],
  });
  const manual = await readJsonSafe(MANUAL_PATH, {
    addOrOverride: [],
    forceExpire: [],
  });

  const gameResults = await Promise.all(
    NEWS_GAMES.map(({ gameId, slug }) => fetchGameNewsCollabs(gameId, slug))
  );

  let okGames = 0;
  let scannedPosts = 0;
  let fallbackUsed = false;
  let activeEndpoint = HOYOVERSE_NEWS_BASES[0];
  const allLatencies = [];
  const scrapedCollabs = [];

  for (const res of gameResults) {
    if (!res) continue;
    okGames += 1;
    scannedPosts += res.scannedPosts;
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
      `${latencyLabel !== null ? ` ${latencyLabel}ms` : ''}${fallbackUsed ? ' fallback' : ''})`
  );

  const changed = !existsAlready || hasSubstantialCollabChanges(prevDataset, nextDataset);
  if (!changed) {
    console.log('No substantial collab changes detected; leaving public/data/collabs.json untouched.');
    return;
  }

  if (DRY_RUN) {
    console.log('[dry-run] Substantial collab changes detected; skipping write to public/data/collabs.json.');
    return;
  }

  await mkdir(path.dirname(COLLABS_PATH), { recursive: true });
  await writeFile(COLLABS_PATH, `${JSON.stringify(nextDataset, null, 2)}\n`, 'utf8');
  console.log(`Updated ${path.relative(ROOT_DIR, COLLABS_PATH)} at ${nowIso}`);
}

main().catch((err) => {
  console.error('Collab sync script encountered an unexpected error:', err);
  process.exit(1);
});
