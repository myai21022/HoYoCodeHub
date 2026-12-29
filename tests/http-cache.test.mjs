import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import {
  avgLatency,
  createHttpClient,
  deriveStatus,
} from '../scripts/lib/http-cache.mjs';

const tempDirs = [];

async function makeTempCachePath() {
  const dir = await mkdtemp(path.join(os.tmpdir(), 'hoyocodehub-cache-'));
  tempDirs.push(dir);
  return path.join(dir, 'http-cache.json');
}

function makeResponse(status, body = null, headers = {}) {
  const normalizedHeaders = new Map(
    Object.entries(headers).map(([k, v]) => [k.toLowerCase(), v])
  );
  return {
    ok: status >= 200 && status < 300,
    status,
    headers: {
      get: (name) => normalizedHeaders.get(name.toLowerCase()) ?? null,
    },
    json: async () => body,
  };
}

afterEach(async () => {
  while (tempDirs.length > 0) {
    await rm(tempDirs.pop(), { recursive: true, force: true });
  }
});

describe('http-cache client', () => {
  it('stores ETag/Last-Modified on 200 and serves cached body on 304', async () => {
    const cachePath = await makeTempCachePath();
    const seenHeaders = [];
    let callCount = 0;

    const fetchImpl = async (_url, opts) => {
      callCount += 1;
      seenHeaders.push(opts.headers);
      if (callCount === 1) {
        return makeResponse(200, { ok: true, items: [1, 2] }, {
          ETag: '"v1"',
          'Last-Modified': 'Tue, 29 Dec 2026 10:00:00 GMT',
        });
      }
      return makeResponse(304);
    };

    const client1 = createHttpClient({ cachePath, fetchImpl, retryBaseDelayMs: 0 });
    await client1.loadCache();
    const first = await client1.fetchJson('https://example.test/codes');
    await client1.saveCache();

    expect(first.fromCache).toBe(false);
    expect(first.json).toEqual({ ok: true, items: [1, 2] });

    const persisted = JSON.parse(await readFile(cachePath, 'utf8'));
    expect(persisted.version).toBe(1);
    expect(persisted.entries['https://example.test/codes'].etag).toBe('"v1"');
    expect(persisted.entries['https://example.test/codes'].lastModified).toBe(
      'Tue, 29 Dec 2026 10:00:00 GMT'
    );

    const client2 = createHttpClient({ cachePath, fetchImpl, retryBaseDelayMs: 0 });
    await client2.loadCache();
    const second = await client2.fetchJson('https://example.test/codes');

    expect(seenHeaders[1]['If-None-Match']).toBe('"v1"');
    expect(seenHeaders[1]['If-Modified-Since']).toBe('Tue, 29 Dec 2026 10:00:00 GMT');
    expect(second.fromCache).toBe(true);
    expect(second.json).toEqual({ ok: true, items: [1, 2] });
    expect(client2.getStats().cacheHits).toBe(1);
  });

  it('retries 5xx, 429, and network errors up to retries times', async () => {
    const cachePath = await makeTempCachePath();
    let calls500 = 0;
    const client500 = createHttpClient({
      cachePath,
      retries: 1,
      retryBaseDelayMs: 1,
      fetchImpl: async () => {
        calls500 += 1;
        return calls500 === 1 ? makeResponse(503) : makeResponse(200, { recovered: true });
      },
    });
    const res500 = await client500.fetchJson('https://example.test/503');
    expect(calls500).toBe(2);
    expect(res500.json).toEqual({ recovered: true });

    let calls429 = 0;
    const client429 = createHttpClient({
      cachePath,
      retries: 1,
      retryBaseDelayMs: 1,
      fetchImpl: async () => {
        calls429 += 1;
        return calls429 === 1 ? makeResponse(429) : makeResponse(200, { ok: 429 });
      },
    });
    const res429 = await client429.fetchJson('https://example.test/429');
    expect(calls429).toBe(2);
    expect(res429.json).toEqual({ ok: 429 });

    let callsNet = 0;
    const clientNet = createHttpClient({
      cachePath,
      retries: 1,
      retryBaseDelayMs: 1,
      fetchImpl: async () => {
        callsNet += 1;
        if (callsNet === 1) throw new TypeError('fetch failed');
        return makeResponse(200, { ok: 'net' });
      },
    });
    const resNet = await clientNet.fetchJson('https://example.test/net');
    expect(callsNet).toBe(2);
    expect(resNet.json).toEqual({ ok: 'net' });
  });

  it('does not retry HTTP 400 or 404 responses', async () => {
    const cachePath = await makeTempCachePath();
    for (const status of [400, 404]) {
      let calls = 0;
      const client = createHttpClient({
        cachePath,
        retries: 3,
        retryBaseDelayMs: 1,
        fetchImpl: async () => {
          calls += 1;
          return makeResponse(status);
        },
      });
      await expect(client.fetchJson(`https://example.test/${status}`)).rejects.toThrow(
        `HTTP ${status}`
      );
      expect(calls).toBe(1);
    }
  });

  it('enforces maxConcurrency across simultaneous requests', async () => {
    const cachePath = await makeTempCachePath();
    let inFlight = 0;
    let maxSeen = 0;

    const client = createHttpClient({
      cachePath,
      maxConcurrency: 3,
      retryBaseDelayMs: 0,
      fetchImpl: async (url) => {
        inFlight += 1;
        maxSeen = Math.max(maxSeen, inFlight);
        await new Promise((resolve) => setTimeout(resolve, 15));
        inFlight -= 1;
        return makeResponse(200, { url });
      },
    });

    const urls = Array.from({ length: 10 }, (_, i) => `https://example.test/item/${i}`);
    const results = await Promise.all(urls.map((u) => client.fetchJson(u)));

    expect(results).toHaveLength(10);
    expect(maxSeen).toBeLessThanOrEqual(3);
    expect(maxSeen).toBe(3);
  });

  it('recovers gracefully from corrupt cache files and computes status/latency helpers', async () => {
    const cachePath = await makeTempCachePath();
    await writeFile(cachePath, '{corrupt json', 'utf8');
    const client = createHttpClient({
      cachePath,
      fetchImpl: async () => makeResponse(200, { ok: true }),
    });
    await expect(client.loadCache()).resolves.toBeUndefined();
    expect(avgLatency([])).toBeNull();
    expect(avgLatency([100, 201])).toBe(151);
    expect(deriveStatus(3, 3)).toBe('ok');
    expect(deriveStatus(1, 3)).toBe('partial');
    expect(deriveStatus(0, 3)).toBe('unavailable');
  });
});
