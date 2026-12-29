/**
 * Shared HTTP client with ETag / Last-Modified conditional request caching,
 * concurrency limiting, exponential backoff retries, and filesystem helpers.
 * Zero external dependencies so GitHub Actions can run directly on Node 22.
 */

import { access, mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..', '..');

export const DEFAULT_CACHE_PATH = path.join(ROOT_DIR, '.cache', 'http-cache.json');
const CACHE_VERSION = 1;
const USER_AGENT = 'HoYoCodeHub-Sync/1.0 (+https://github.com/myai21022/HoYoCodeHub)';

/**
 * Check whether a file exists and is accessible.
 * @param {string} filePath
 * @returns {Promise<boolean>}
 */
export async function fileExists(filePath) {
  try {
    await access(filePath);
    return true;
  } catch {
    return false;
  }
}

/**
 * Read and parse a JSON file, returning `fallback` on any read or parse error.
 * @param {string} filePath
 * @param {any} fallback
 * @returns {Promise<any>}
 */
export async function readJsonSafe(filePath, fallback) {
  try {
    const content = await readFile(filePath, 'utf8');
    return JSON.parse(content);
  } catch {
    return fallback;
  }
}

/**
 * Compute rounded average latency in milliseconds, or null when empty.
 * @param {number[]} latencies
 * @returns {number | null}
 */
export function avgLatency(latencies) {
  if (!Array.isArray(latencies) || latencies.length === 0) return null;
  const sum = latencies.reduce((acc, n) => acc + n, 0);
  return Math.round(sum / latencies.length);
}

/**
 * Derive source status ('ok' | 'partial' | 'unavailable') from success count.
 * @param {number} okCount
 * @param {number} total
 * @returns {'ok' | 'partial' | 'unavailable'}
 */
export function deriveStatus(okCount, total) {
  if (okCount === total) return 'ok';
  if (okCount > 0) return 'partial';
  return 'unavailable';
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function createSemaphore(maxConcurrency) {
  const limit = Math.max(1, Math.floor(maxConcurrency) || 1);
  let active = 0;
  /** @type {Array<() => void>} */
  const queue = [];

  return {
    async acquire() {
      if (active < limit) {
        active += 1;
        return;
      }
      await new Promise((resolve) => {
        queue.push(resolve);
      });
      active += 1;
    },
    release() {
      active -= 1;
      const next = queue.shift();
      if (next) next();
    },
  };
}

/**
 * Determine whether an HTTP status code should be retried.
 * Retries 429 and 5xx; never retries 400, 404, or other 4xx responses.
 * @param {number} status
 * @returns {boolean}
 */
function isRetryableStatus(status) {
  return status === 429 || (status >= 500 && status <= 599);
}

/**
 * Create a shared HTTP client with ETag / Last-Modified conditional request
 * caching, bounded concurrency, and retry with exponential backoff.
 */
export function createHttpClient({
  cachePath = DEFAULT_CACHE_PATH,
  enabled = true,
  timeoutMs = 12_000,
  maxConcurrency = 8,
  retries = 1,
  retryBaseDelayMs = 350,
  fetchImpl = globalThis.fetch,
} = {}) {
  const semaphore = createSemaphore(maxConcurrency);
  const maxRetries = Math.max(0, Math.floor(retries) || 0);

  /** @type {{ version: number, entries: Record<string, { etag: string | null, lastModified: string | null, updatedAt: string, body: any }> }} */
  let cache = { version: CACHE_VERSION, entries: {} };
  let dirty = false;
  const stats = {
    requests: 0,
    cacheHits: 0,
    networkOk: 0,
    retries: 0,
    failures: 0,
  };

  async function loadCache() {
    if (!enabled) return;
    try {
      const raw = await readFile(cachePath, 'utf8');
      const parsed = JSON.parse(raw);
      if (
        parsed &&
        parsed.version === CACHE_VERSION &&
        parsed.entries &&
        typeof parsed.entries === 'object' &&
        !Array.isArray(parsed.entries)
      ) {
        cache = { version: CACHE_VERSION, entries: parsed.entries };
      }
    } catch {
      cache = { version: CACHE_VERSION, entries: {} };
    }
    dirty = false;
  }

  async function saveCache() {
    if (!enabled || !dirty) return;
    try {
      await mkdir(path.dirname(cachePath), { recursive: true });
      await writeFile(cachePath, `${JSON.stringify(cache)}\n`, 'utf8');
      dirty = false;
    } catch {
      // Gracefully ignore cache write errors (e.g., read-only filesystem)
    }
  }

  async function fetchJson(url) {
    await semaphore.acquire();
    try {
      const start = performance.now();
      const cached = enabled ? cache.entries[url] : null;
      /** @type {Record<string, string>} */
      const headers = {
        Accept: 'application/json',
        'User-Agent': USER_AGENT,
      };
      if (cached && cached.body !== undefined) {
        if (cached.etag) headers['If-None-Match'] = cached.etag;
        if (cached.lastModified) headers['If-Modified-Since'] = cached.lastModified;
      }

      stats.requests += 1;
      let lastError = null;

      for (let attempt = 0; attempt <= maxRetries; attempt += 1) {
        if (attempt > 0) {
          stats.retries += 1;
          const delayMs = retryBaseDelayMs * 2 ** (attempt - 1);
          if (delayMs > 0) await sleep(delayMs);
        }

        try {
          const res = await fetchImpl(url, {
            headers,
            signal: AbortSignal.timeout(timeoutMs),
          });

          if (res.status === 304) {
            if (cached && cached.body !== undefined) {
              const latencyMs = Math.max(1, Math.round(performance.now() - start));
              stats.cacheHits += 1;
              return { json: cached.body, latencyMs, fromCache: true };
            }
            const err = new Error(`HTTP 304 without cached body from ${url}`);
            err.retryable = false;
            throw err;
          }

          if (!res.ok) {
            const err = new Error(`HTTP ${res.status} from ${url}`);
            err.retryable = isRetryableStatus(res.status);
            throw err;
          }

          const json = await res.json();
          const latencyMs = Math.max(1, Math.round(performance.now() - start));
          const etag = res.headers?.get?.('etag') || null;
          const lastModified = res.headers?.get?.('last-modified') || null;
          if (enabled && (etag || lastModified)) {
            cache.entries[url] = {
              etag,
              lastModified,
              updatedAt: new Date().toISOString(),
              body: json,
            };
            dirty = true;
          }
          stats.networkOk += 1;
          return { json, latencyMs, fromCache: false };
        } catch (err) {
          lastError = err;
          if (err && err.retryable === false) {
            break;
          }
        }
      }

      stats.failures += 1;
      throw lastError ?? new Error(`Request failed for ${url}`);
    } finally {
      semaphore.release();
    }
  }

  return {
    cachePath,
    enabled,
    loadCache,
    saveCache,
    fetchJson,
    getStats: () => ({ ...stats }),
  };
}
