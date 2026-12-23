export interface GeoResult {
  country: string | null;
  source: 'cloudflare' | 'country-is' | 'geojs' | 'cache' | 'fallback';
}

const GEO_CACHE_KEY = 'hoyocodehub:geo:v1';
const COUNTRY_CODE_PATTERN = /^[A-Z]{2}$/;

interface GeoEndpoint {
  url: string;
  timeoutMs: number;
  source: 'cloudflare' | 'country-is' | 'geojs';
  requireJsonContentType: boolean;
}

const GEO_ENDPOINTS: readonly GeoEndpoint[] = [
  {
    url: '/api/geo',
    timeoutMs: 1500,
    source: 'cloudflare',
    requireJsonContentType: true,
  },
  {
    url: 'https://api.country.is/',
    timeoutMs: 2500,
    source: 'country-is',
    requireJsonContentType: false,
  },
  {
    url: 'https://get.geojs.io/v1/ip/country.json',
    timeoutMs: 2500,
    source: 'geojs',
    requireJsonContentType: false,
  },
];

function normalizeCountryCode(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const code = value.trim().toUpperCase();
  if (
    code.length !== 2 ||
    !COUNTRY_CODE_PATTERN.test(code) ||
    code === 'XX' ||
    code === 'T1'
  ) {
    return null;
  }
  return code;
}

export function getCachedGeoCountry(): string | null {
  try {
    if (typeof window === 'undefined' || !window.sessionStorage) return null;
    const raw = window.sessionStorage.getItem(GEO_CACHE_KEY);
    return normalizeCountryCode(raw);
  } catch {
    return null;
  }
}

function setCachedGeoCountry(country: string): void {
  try {
    if (typeof window === 'undefined' || !window.sessionStorage) return;
    window.sessionStorage.setItem(GEO_CACHE_KEY, country);
  } catch {
    // ignore storage errors
  }
}

export function clearCachedGeo(): void {
  try {
    if (typeof window === 'undefined' || !window.sessionStorage) return;
    window.sessionStorage.removeItem(GEO_CACHE_KEY);
  } catch {
    // ignore storage errors
  }
}

async function fetchCountryFromEndpoint(
  fetchImpl: typeof fetch,
  endpoint: GeoEndpoint
): Promise<string | null> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => {
    controller.abort();
  }, endpoint.timeoutMs);

  try {
    const res = await fetchImpl(endpoint.url, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });
    if (!res.ok) return null;

    if (endpoint.requireJsonContentType) {
      const contentType = res.headers?.get('content-type') ?? '';
      if (!contentType.toLowerCase().includes('application/json')) {
        return null;
      }
    }

    const data: unknown = await res.json();
    if (!data || typeof data !== 'object') return null;
    return normalizeCountryCode((data as { country?: unknown }).country);
  } catch {
    return null;
  } finally {
    clearTimeout(timeoutId);
  }
}

export async function detectVisitorGeo(options?: {
  bypassCache?: boolean;
  fetchImpl?: typeof fetch;
}): Promise<GeoResult> {
  if (!options?.bypassCache) {
    const cached = getCachedGeoCountry();
    if (cached) {
      return { country: cached, source: 'cache' };
    }
  }

  const fetchImpl = options?.fetchImpl ?? globalThis.fetch;
  if (typeof fetchImpl !== 'function') {
    return { country: null, source: 'fallback' };
  }

  for (const endpoint of GEO_ENDPOINTS) {
    const country = await fetchCountryFromEndpoint(fetchImpl, endpoint);
    if (country) {
      setCachedGeoCountry(country);
      return { country, source: endpoint.source };
    }
  }

  return { country: null, source: 'fallback' };
}
