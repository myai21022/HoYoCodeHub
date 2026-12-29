/**
 * Pure helper functions for parsing, deduplicating, merging, and tracking
 * HoYoverse redemption codes across multiple public APIs and manual overrides.
 * Zero external dependencies so GitHub Actions can run directly on Node 22.
 */

import { hydrateCodeEntry } from './json-format.mjs';
import { isRestrictedServerList, parseWikiServerCell } from './parse-wiki-expiry.mjs';

export const GAME_IDS = ['genshin', 'hsr', 'zzz', 'petit-planet', 'hi3', 'tot', 'hna'];
const UNKNOWN_EPOCH_ISO = '1970-01-01T00:00:00.000Z';

/**
 * Normalize a reward string so formatting stays consistent across sources.
 * Example: "Primogems x60" -> "Primogem ×60"
 * @param {string} raw
 * @returns {string}
 */
const WORD_NUMBERS = {
  one: '1',
  two: '2',
  three: '3',
  four: '4',
  five: '5',
  six: '6',
  seven: '7',
  eight: '8',
  nine: '9',
  ten: '10',
};

export function normalizeRewardItem(raw) {
  if (typeof raw !== 'string') return '';
  let text = raw.replace(/\s+/g, ' ').trim();
  if (!text) return '';

  // Strip boilerplate text emitted by hoyo-codes when rewards are unspecified
  if (/^Redeem code for free\b/i.test(text)) return '';

  // Strip leading conjunction from prose reward lists (e.g. "and 100 dough")
  text = text.replace(/^and\s+/i, '');

  // Normalize "x60 Item", "60x Item", "Item x60", or "Item 60" patterns into "Item ×60"
  const leadingX = text.match(/^[x×]\s*(\d[\d,]*)\s+(.+)$/i);
  const prefixQty = text.match(/^(\d[\d,]*)\s*[x×]\s+(.+)$/i);
  const suffixQty = text.match(/^(.+?)\s*[x×]\s*(\d[\d,]*)$/i);
  const plainPrefixNum = text.match(/^(\d[\d,]*)\s+([a-zA-Z].+)$/);
  const wordPrefixNum = text.match(/^(one|two|three|four|five|six|seven|eight|nine|ten)\s+(.+)$/i);
  const plainSuffixNum = text.match(/^([a-zA-Z][a-zA-Z0-9\s'’-]+?)\s+(\d[\d,]*)$/);

  if (leadingX) {
    text = `${leadingX[2].trim()} ×${leadingX[1]}`;
  } else if (prefixQty) {
    text = `${prefixQty[2].trim()} ×${prefixQty[1]}`;
  } else if (suffixQty) {
    text = `${suffixQty[1].trim()} ×${suffixQty[2]}`;
  } else if (plainPrefixNum && !/^\d{1,2}th$/i.test(plainPrefixNum[1])) {
    const title = plainPrefixNum[2].trim();
    text = `${title} ×${plainPrefixNum[1]}`;
  } else if (wordPrefixNum) {
    const qty = WORD_NUMBERS[wordPrefixNum[1].toLowerCase()];
    if (qty) {
      text = `${wordPrefixNum[2].trim()} ×${qty}`;
    }
  } else if (
    plainSuffixNum &&
    !/\b(?:Type|Version|Part|Tier|Chapter|Level|Lv|Day|Rank)$/i.test(plainSuffixNum[1].trim()) &&
    !/^20\d{2}$/.test(plainSuffixNum[2])
  ) {
    text = `${plainSuffixNum[1].trim()} ×${plainSuffixNum[2]}`;
  }
  return text;
}

/**
 * Split a comma- or newline-delimited reward string from hoyo-codes API.
 * @param {string | string[] | null | undefined} raw
 * @returns {string[]}
 */
export function parseRewardString(raw) {
  if (!raw) return [];
  if (Array.isArray(raw)) {
    return raw.map(normalizeRewardItem).filter(Boolean);
  }
  if (typeof raw !== 'string') return [];

  // Split on newlines, semicolons, or commas NOT surrounded by digits (e.g., 10,000)
  return raw
    .split(/(?:\r?\n|;|,(?!\d{3}(?!\d)))/)
    .map(normalizeRewardItem)
    .filter(Boolean);
}

/**
 * Normalize canonical lookup key for case-insensitive deduplication.
 * @param {string} code
 * @returns {string}
 */
export function canonicalCode(code) {
  return String(code ?? '').trim().toUpperCase();
}

/**
 * Parse payload from seriaati/hoyo-codes: { codes: [{ code, status, rewards }] }
 * @param {any} payload
 * @returns {{ active: Array<{ code: string, rewards: string[] }> } | null}
 */
export function parseHoyoCodesPayload(payload) {
  if (!payload || !Array.isArray(payload.codes)) return null;
  const active = [];
  for (const item of payload.codes) {
    if (!item || typeof item.code !== 'string') continue;
    const code = item.code.trim();
    if (!code) continue;
    if (item.status && String(item.status).toUpperCase() !== 'OK') continue;
    active.push({
      code,
      rewards: parseRewardString(item.rewards),
    });
  }
  return { active };
}

/**
 * Parse payload from torikushiii/hoyoverse-api: { active: [...], inactive: [...] }
 * @param {any} payload
 * @returns {{ active: Array<{ code: string, rewards: string[] }>, inactive: Array<{ code: string, rewards: string[] }> } | null}
 */
export function parseHoyoverseApiPayload(payload) {
  if (!payload || (!Array.isArray(payload.active) && !Array.isArray(payload.inactive))) {
    return null;
  }
  const mapList = (list) => {
    if (!Array.isArray(list)) return [];
    const out = [];
    for (const item of list) {
      if (!item || typeof item.code !== 'string') continue;
      const code = item.code.trim();
      if (!code) continue;
      out.push({
        code,
        rewards: parseRewardString(item.rewards),
      });
    }
    return out;
  };
  return {
    active: mapList(payload.active),
    inactive: mapList(payload.inactive),
  };
}

/**
 * Pick the richer reward array between existing and incoming entries.
 * @param {string[]} prevRewards
 * @param {string[]} nextRewards
 * @returns {string[]}
 */
function pickRicherRewards(prevRewards, nextRewards) {
  const prev = Array.isArray(prevRewards) ? prevRewards.filter(Boolean) : [];
  const next = Array.isArray(nextRewards) ? nextRewards.filter(Boolean) : [];
  if (next.length === 0) return prev;
  if (prev.length === 0) return next;
  if (next.length > prev.length) return next;
  if (prev.length > next.length) return prev;
  const prevChars = prev.join('').length;
  const nextChars = next.join('').length;
  return nextChars > prevChars ? next : prev;
}

/**
 * Merge unique source names cleanly.
 * @param {string[]} current
 * @param {string[]} extra
 * @returns {string[]}
 */
function mergeSources(current, extra) {
  return [...new Set([...(current || []), ...(extra || [])])].sort();
}

/**
 * Merge code data for a single game with full resilience and manual override support.
 */
export function mergeGameCodes({
  existing = [],
  hoyoCodes = null,
  hoyoverseApi = null,
  wikiExpiry = null,
  manualAddOrOverride = [],
  manualForceExpire = [],
  nowIso = new Date().toISOString(),
  maxExpired = 60,
}) {
  const nowMs = Date.parse(nowIso);
  const anyUpstreamOk = hoyoCodes !== null || hoyoverseApi !== null;

  /** @type {Map<string, any>} */
  const map = new Map();

  // 1. Seed with existing entries (hydrating omitted compact defaults)
  for (const item of existing) {
    if (!item || typeof item.code !== 'string') continue;
    const key = canonicalCode(item.code);
    if (!key) continue;
    const hydrated = hydrateCodeEntry(item);
    const onlyHoyoverseApi =
      hydrated.sources.length > 0 && hydrated.sources.every((s) => s === 'hoyoverse-api');
    const isBulkUndatedExpired =
      hydrated.status === 'expired' &&
      !hydrated.expiresAt &&
      Boolean(
        hydrated.firstSeenAt &&
          hydrated.expiredAt &&
          hydrated.firstSeenAt === hydrated.expiredAt
      ) &&
      onlyHoyoverseApi;
    map.set(key, {
      code: item.code.trim(),
      status: hydrated.status,
      rewards: hydrated.rewards.map(normalizeRewardItem).filter(Boolean),
      sources: hydrated.sources,
      permanent: hydrated.permanent,
      regional: hydrated.regional,
      servers: hydrated.servers,
      firstSeenAt: isBulkUndatedExpired ? UNKNOWN_EPOCH_ISO : hydrated.firstSeenAt || nowIso,
      expiresAt: hydrated.expiresAt,
      expiredAt: isBulkUndatedExpired ? null : hydrated.expiredAt,
      note: hydrated.note,
    });
  }

  // Track which codes were reported active/inactive by upstream sources
  const activeFromHoyo = new Set();
  const activeFromHoyoverse = new Set();
  const inactiveFromHoyoverse = new Set();
  /** @type {Map<string, number>} */
  const inactiveOrder = new Map();

  // 2. Apply hoyo-codes (HoYoLAB-verified active list)
  if (hoyoCodes !== null) {
    for (const item of hoyoCodes.active) {
      const key = canonicalCode(item.code);
      activeFromHoyo.add(key);
      const prev = map.get(key);
      if (prev) {
        prev.status = 'active';
        prev.expiredAt = null;
        prev.rewards = pickRicherRewards(prev.rewards, item.rewards);
        prev.sources = mergeSources(prev.sources, ['hoyo-codes']);
      } else {
        map.set(key, {
          code: item.code.trim(),
          status: 'active',
          rewards: item.rewards,
          sources: ['hoyo-codes'],
          permanent: false,
          regional: false,
          servers: [],
          firstSeenAt: nowIso,
          expiresAt: null,
          expiredAt: null,
          note: null,
        });
      }
    }
  }

  // 3. Apply hoyoverse-api (active + inactive lists)
  if (hoyoverseApi !== null) {
    for (const item of hoyoverseApi.active) {
      const key = canonicalCode(item.code);
      activeFromHoyoverse.add(key);
      const prev = map.get(key);
      if (prev) {
        prev.status = 'active';
        prev.expiredAt = null;
        prev.rewards = pickRicherRewards(prev.rewards, item.rewards);
        prev.sources = mergeSources(prev.sources, ['hoyoverse-api']);
      } else {
        map.set(key, {
          code: item.code.trim(),
          status: 'active',
          rewards: item.rewards,
          sources: ['hoyoverse-api'],
          permanent: false,
          regional: false,
          servers: [],
          firstSeenAt: nowIso,
          expiresAt: null,
          expiredAt: null,
          note: null,
        });
      }
    }

    for (let idx = 0; idx < hoyoverseApi.inactive.length; idx += 1) {
      const item = hoyoverseApi.inactive[idx];
      const key = canonicalCode(item.code);
      inactiveFromHoyoverse.add(key);
      if (!inactiveOrder.has(key)) inactiveOrder.set(key, idx);
      const prev = map.get(key);
      if (prev) {
        prev.rewards = pickRicherRewards(prev.rewards, item.rewards);
        prev.sources = mergeSources(prev.sources, ['hoyoverse-api']);
        // Only mark expired if hoyo-codes didn't actively verify it as OK
        if (!activeFromHoyo.has(key) && !prev.permanent) {
          if (prev.status === 'active') {
            prev.expiredAt = prev.expiredAt || nowIso;
          }
          prev.status = 'expired';
        }
      } else if (!activeFromHoyo.has(key)) {
        map.set(key, {
          code: item.code.trim(),
          status: 'expired',
          rewards: item.rewards,
          sources: ['hoyoverse-api'],
          permanent: false,
          regional: false,
          servers: [],
          firstSeenAt: UNKNOWN_EPOCH_ISO,
          expiresAt: null,
          expiredAt: null,
          note: null,
        });
      }
    }
  }

  // 4. Transition missing active codes to expired ONLY when at least one upstream succeeded
  if (anyUpstreamOk) {
    for (const [key, entry] of map.entries()) {
      if (entry.status !== 'active' || entry.permanent) continue;
      const seenActive = activeFromHoyo.has(key) || activeFromHoyoverse.has(key);
      const explicitlyInactive = inactiveFromHoyoverse.has(key) && !activeFromHoyo.has(key);
      if (!seenActive || explicitlyInactive) {
        entry.status = 'expired';
        entry.expiredAt = entry.expiredAt || nowIso;
      }
    }
  }

  // 4.5. Enrich existing codes with Fandom wiki expiry/permanent/server metadata (never injects or resurrects)
  if (wikiExpiry) {
    const getWikiInfo = (key) => {
      if (wikiExpiry instanceof Map) return wikiExpiry.get(key) || null;
      if (typeof wikiExpiry === 'object' && Object.prototype.hasOwnProperty.call(wikiExpiry, key)) {
        return wikiExpiry[key] || null;
      }
      return null;
    };

    for (const [key, entry] of map.entries()) {
      const wikiInfo = getWikiInfo(key);
      if (!wikiInfo) continue;

      if (wikiInfo.permanent && entry.status === 'active') {
        entry.permanent = true;
        entry.expiresAt = null;
        entry.sources = mergeSources(entry.sources, ['fandom-wiki']);
      } else if (wikiInfo.expiresAt && !entry.permanent) {
        if (entry.status === 'active') {
          entry.expiresAt = wikiInfo.expiresAt;
          entry.sources = mergeSources(entry.sources, ['fandom-wiki']);
        } else if (entry.status === 'expired') {
          entry.expiresAt = entry.expiresAt || wikiInfo.expiresAt;
          entry.expiredAt = wikiInfo.expiresAt;
          entry.sources = mergeSources(entry.sources, ['fandom-wiki']);
        }
      }

      if (Array.isArray(wikiInfo.servers) && wikiInfo.servers.length > 0) {
        entry.servers = [...wikiInfo.servers];
        entry.sources = mergeSources(entry.sources, ['fandom-wiki']);
        if (isRestrictedServerList(wikiInfo.servers)) {
          entry.regional = true;
        }
      }
    }
  }

  // 5. Apply manual overrides (highest priority)
  const forceExpireSet = new Set(
    (manualForceExpire || []).map((c) => canonicalCode(c)).filter(Boolean)
  );

  for (const rawOverride of manualAddOrOverride || []) {
    if (!rawOverride || typeof rawOverride.code !== 'string') continue;
    const key = canonicalCode(rawOverride.code);
    if (!key) continue;
    const prev = map.get(key);
    const nextRewards =
      Array.isArray(rawOverride.rewards) && rawOverride.rewards.length > 0
        ? rawOverride.rewards.map(normalizeRewardItem).filter(Boolean)
        : prev?.rewards || [];
    const nextServers =
      rawOverride.servers !== undefined
        ? Array.isArray(rawOverride.servers)
          ? [...rawOverride.servers]
          : parseWikiServerCell(String(rawOverride.servers))
        : prev?.servers
          ? [...prev.servers]
          : [];

    const nextEntry = {
      code: rawOverride.code.trim(),
      status: rawOverride.status === 'expired' ? 'expired' : 'active',
      rewards: nextRewards,
      sources: mergeSources(prev?.sources || [], ['manual']),
      permanent:
        rawOverride.permanent !== undefined
          ? Boolean(rawOverride.permanent)
          : Boolean(prev?.permanent),
      regional:
        rawOverride.regional !== undefined
          ? Boolean(rawOverride.regional)
          : Boolean(prev?.regional),
      servers: nextServers,
      firstSeenAt: rawOverride.firstSeenAt || prev?.firstSeenAt || nowIso,
      expiresAt:
        rawOverride.expiresAt !== undefined
          ? rawOverride.expiresAt
          : prev?.expiresAt || null,
      expiredAt:
        rawOverride.status === 'expired'
          ? rawOverride.expiredAt || prev?.expiredAt || nowIso
          : null,
      note: rawOverride.note !== undefined ? rawOverride.note : prev?.note || null,
    };

    if (rawOverride.regional === undefined && isRestrictedServerList(nextEntry.servers)) {
      nextEntry.regional = true;
    }

    map.set(key, nextEntry);
  }

  // 6. Apply forceExpire list and expiresAt wall-clock expiration
  for (const [key, entry] of map.entries()) {
    if (forceExpireSet.has(key)) {
      entry.status = 'expired';
      entry.expiredAt = entry.expiredAt || nowIso;
      continue;
    }
    if (entry.expiresAt && !Number.isNaN(nowMs)) {
      const expMs = Date.parse(entry.expiresAt);
      const canExpireByClock = !activeFromHoyo.has(key) || entry.sources.includes('manual');
      if (!Number.isNaN(expMs) && expMs <= nowMs && entry.status === 'active' && canExpireByClock) {
        entry.status = 'expired';
        entry.expiredAt = entry.expiredAt || entry.expiresAt;
      }
    }
  }

  // 7. Split, sort, and cap expired history
  const active = [];
  const expired = [];
  for (const entry of map.values()) {
    if (entry.status === 'active') {
      active.push(entry);
    } else {
      expired.push(entry);
    }
  }

  active.sort((a, b) => {
    if (a.permanent !== b.permanent) return a.permanent ? 1 : -1;
    const expA = a.expiresAt ? Date.parse(a.expiresAt) : Number.NaN;
    const expB = b.expiresAt ? Date.parse(b.expiresAt) : Number.NaN;
    const hasExpA = Number.isFinite(expA);
    const hasExpB = Number.isFinite(expB);
    if (hasExpA !== hasExpB) return hasExpA ? -1 : 1;
    if (hasExpA && hasExpB && expA !== expB) return expA - expB;
    const tDiff = Date.parse(b.firstSeenAt || 0) - Date.parse(a.firstSeenAt || 0);
    if (tDiff !== 0) return tDiff;
    return a.code.localeCompare(b.code);
  });

  const parseFiniteMs = (value) => {
    const ms = value ? Date.parse(value) : Number.NaN;
    return Number.isFinite(ms) ? ms : Number.NaN;
  };

  expired.sort((a, b) => {
    const expA = parseFiniteMs(a.expiresAt);
    const expB = parseFiniteMs(b.expiresAt);
    const endA = parseFiniteMs(a.expiredAt);
    const endB = parseFiniteMs(b.expiredAt);
    const hasExpA = Number.isFinite(expA);
    const hasExpB = Number.isFinite(expB);
    const hasDateA = hasExpA || Number.isFinite(endA);
    const hasDateB = hasExpB || Number.isFinite(endB);
    if (hasDateA !== hasDateB) return hasDateA ? -1 : 1;
    if (hasDateA && hasDateB) {
      if (hasExpA !== hasExpB) return hasExpA ? -1 : 1;
      const tsA = Number.isFinite(endA)
        ? endA
        : Number.isFinite(expA)
          ? expA
          : parseFiniteMs(a.firstSeenAt) || 0;
      const tsB = Number.isFinite(endB)
        ? endB
        : Number.isFinite(expB)
          ? expB
          : parseFiniteMs(b.firstSeenAt) || 0;
      if (tsB !== tsA) return tsB - tsA;
      return a.code.localeCompare(b.code);
    }
    const orderA = inactiveOrder.get(canonicalCode(a.code));
    const orderB = inactiveOrder.get(canonicalCode(b.code));
    const hasOrderA = orderA !== undefined;
    const hasOrderB = orderB !== undefined;
    if (hasOrderA && hasOrderB && orderA !== orderB) return orderA - orderB;
    if (hasOrderA !== hasOrderB) return hasOrderA ? -1 : 1;
    return a.code.localeCompare(b.code);
  });

  return [...active, ...expired.slice(0, maxExpired)];
}

/**
 * Compare two datasets ignoring updatedAt and sourceStatus so no-op syncs
 * do not trigger empty commits in GitHub Actions.
 */
export function hasSubstantialChanges(prevData, nextData) {
  if (!prevData || !prevData.games) return true;
  if (!prevData.sourceDetails && nextData?.sourceDetails) return true;
  const prevDetailKeys = Object.keys(prevData.sourceDetails || {}).sort().join(',');
  const nextDetailKeys = Object.keys(nextData?.sourceDetails || {}).sort().join(',');
  if (prevDetailKeys !== nextDetailKeys) return true;
  const normalize = (dataset) => {
    const obj = {};
    for (const gameId of GAME_IDS) {
      const list = Array.isArray(dataset.games?.[gameId]) ? dataset.games[gameId] : [];
      obj[gameId] = list.map((item) => {
        const hydrated = hydrateCodeEntry(item);
        return {
          code: hydrated.code,
          status: hydrated.status,
          rewards: hydrated.rewards,
          sources: [...hydrated.sources].sort(),
          permanent: hydrated.permanent,
          regional: hydrated.regional,
          servers: hydrated.servers,
          firstSeenAt: hydrated.firstSeenAt || null,
          expiresAt: hydrated.expiresAt || null,
          expiredAt: hydrated.expiredAt || null,
          note: hydrated.note || null,
        };
      });
    }
    return JSON.stringify(obj);
  };
  return normalize(prevData) !== normalize(nextData);
}
