/**
 * Pure helper functions for classifying, pairing, deduplicating, merging, and
 * tracking HoYoverse collaborations, offline events, and platform reward
 * campaigns across HoYoverse news feeds and manual overrides. Zero external
 * dependencies so GitHub Actions runs directly on Node 22.
 */

import { hydrateCollabEntry } from './json-format.mjs';
import { GAME_IDS } from './merge-codes.mjs';

export const NEWS_API_SLUGS = {
  genshin: 'genshin',
  hsr: 'starrail',
  zzz: 'zenless',
  'petit-planet': 'petitplanet',
  hi3: 'honkai',
  tot: 'themis',
};

const VALID_GAME_IDS = new Set(GAME_IDS);
const VALID_FORMATS = new Set(['online', 'offline']);
const VALID_CATEGORIES = new Set(['crossover', 'offline-event', 'platform-reward']);
const VALID_REGIONS = new Set(['GLOBAL', 'HK-TW-MO', 'JP', 'ASIA', 'NA-EU', 'CN']);
const VALID_STATUSES = new Set(['active', 'upcoming', 'ended']);
const LOCALIZED_KEYS = ['zh', 'en', 'yueHK', 'zhHK', 'zhTW', 'zhCN', 'ja', 'ko'];

const FORTY_FIVE_DAYS_MS = 45 * 24 * 60 * 60 * 1000;

const NOISE_REGEX =
  /版本更新說明|update details|patch notes|event warp|活動躍遷|角色活動祈願|character event wish|birthday|生日賀圖|strategy guide|攻略徵集|winner announcement|中獎名單|developer discussion|開發組座談會/i;

const PLATFORM_REWARD_REGEX =
  /twitch\s*drops?|掉寶|discord\s*(?:event|collab|quest|reward|聯動|活動)|reddit\s*(?:event|collab|giveaway|活動)|tiktok\s*drops?/i;

const OFFLINE_EVENT_REGEX =
  /pop[- ]?up(?!\s+parade)|offline\s*event|cafe|café|gratte|animate|kfc|lawson|familymart|xiaomi|小米|快閃|主題店|線下活動|咖啡廳|文旅|展覽|漫展|音樂會|concert|symphony|pop\s*up\s*store|實體|台北|西門|香港|東京|有樂町|秋葉原/i;

// Exclude reward quantities like "S-Chip ×60" or "伊埃斯 × 100", while still matching "A × B", "HSR × 7-Eleven", and "NieR × 2B".
const CROSSOVER_REGEX =
  /[×✕](?!\s*\d[\d,]*(?![A-Za-z-]))|\bcollab(?:oration)?\b|\bcrossover\b|聯動|聯乘|連動|跨界合作/i;

const ENDED_RECAP_REGEX = /已圓滿結束|已結束|has ended|event recap|活動回顧/i;

const REGION_RULES = [
  {
    region: 'HK-TW-MO',
    regex: /台北|西門|香港|澳門|台灣|港澳台|taipei|hong kong|taiwan/i,
  },
  {
    region: 'JP',
    regex: /東京|有樂町|大阪|秋葉原|animate|gratte|japan|tokyo|\bjp\b/i,
  },
  {
    region: 'CN',
    regex: /anhui|安徽|國服|中国|中國|上海|北京|廣州|xiaomi|小米/i,
  },
  {
    region: 'ASIA',
    regex: /southeast asia|singapore|malaysia|korea|seoul|bangkok|\basia\b/i,
  },
  {
    region: 'NA-EU',
    regex: /\busa\b|europe|london|paris|new york|los angeles|north america/i,
  },
];

const KNOWN_PARTNERS = [
  { partner: 'FINAL FANTASY VII REMAKE', regex: /final\s*fantasy\s*(?:vii|7)\s*remake/i },
  { partner: 'animate Gratte', regex: /animate\s*gratte/i },
  { partner: 'Genshin CAFE', regex: /genshin\s*cafe/i },
  { partner: 'Twitch Drops', regex: /twitch\s*drops?/i },
  { partner: 'TikTok Drops', regex: /tiktok\s*drops?/i },
  { partner: 'Discord', regex: /\bdiscord\b/i },
  { partner: 'Reddit', regex: /\breddit\b/i },
  { partner: 'Xiaomi', regex: /xiaomi|小米/i },
  { partner: 'KFC', regex: /\bkfc\b/i },
  { partner: 'Lawson', regex: /lawson|羅森/i },
  { partner: 'FamilyMart', regex: /family\s*mart|全家/i },
  { partner: 'Anhui Travel', regex: /anhui\s*(?:travel|tourism)|安徽文旅|安徽/i },
];

const CROSS_SPLIT_REGEX = /[×✕](?!\s*\d[\d,]*(?![A-Za-z-]))\s*([^|｜—–\r\n✦★🎁]+)/u;

/**
 * Extract plain searchable text from a string or LocalizedNote object.
 * @param {any} value
 * @returns {string}
 */
function toSearchText(value) {
  if (typeof value === 'string') return value.trim();
  if (value && typeof value === 'object') {
    return LOCALIZED_KEYS.map((key) =>
      typeof value[key] === 'string' ? value[key].trim() : ''
    )
      .filter(Boolean)
      .join(' ');
  }
  return '';
}

/**
 * Normalize an ISO timestamp string to UTC `.000Z` format, or return null.
 * @param {any} value
 * @returns {string | null}
 */
function normalizeIsoTimestamp(value) {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  const ms = Date.parse(trimmed);
  if (Number.isNaN(ms)) return null;
  return new Date(ms).toISOString();
}

/**
 * Convert an epoch-seconds timestamp into an ISO UTC string, or return null.
 * @param {any} value
 * @returns {string | null}
 */
function epochSecondsToIso(value) {
  const num = Number(value);
  if (!Number.isFinite(num) || num <= 0) return null;
  const date = new Date(num * 1000);
  if (Number.isNaN(date.getTime())) return null;
  return date.toISOString();
}

/**
 * Normalize an HTTPS-only URL, rejecting HTTP, empty strings, and placeholders.
 * @param {any} value
 * @returns {string | null}
 */
function normalizeHttpsUrl(value) {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (!trimmed || trimmed.toUpperCase() === 'PLACEHOLDER') return null;
  if (/^https:\/\//i.test(trimmed)) return trimmed;
  return null;
}

/**
 * Normalize a LocalizedNote object, returning null when empty.
 * @param {any} value
 * @returns {Record<string, string> | null}
 */
function normalizeLocalizedNote(value) {
  if (!value || typeof value !== 'object') return null;
  /** @type {Record<string, string>} */
  const result = {};
  for (const key of LOCALIZED_KEYS) {
    if (typeof value[key] === 'string') {
      const trimmed = value[key].trim();
      if (trimmed) result[key] = trimmed;
    }
  }
  return Object.keys(result).length > 0 ? result : null;
}

/**
 * Merge two LocalizedNote objects, with `next` overriding conflicting keys.
 * @param {any} prev
 * @param {any} next
 * @returns {Record<string, string> | null}
 */
function mergeLocalizedNotes(prev, next) {
  const a = normalizeLocalizedNote(prev);
  const b = normalizeLocalizedNote(next);
  if (!a && !b) return null;
  return { ...(a || {}), ...(b || {}) };
}

/**
 * Infer target region from combined localized title and description text.
 * @param {string} combined
 * @returns {'GLOBAL' | 'HK-TW-MO' | 'JP' | 'ASIA' | 'NA-EU' | 'CN'}
 */
function inferRegion(combined) {
  for (const rule of REGION_RULES) {
    if (rule.regex.test(combined)) return rule.region;
  }
  return 'GLOBAL';
}

/**
 * Extract a concise partner name from known brands or text after × / ✕.
 * @param {string} titleText
 * @param {string} combinedText
 * @returns {string | null}
 */
function extractPartner(titleText, combinedText) {
  for (const entry of KNOWN_PARTNERS) {
    if (entry.regex.test(combinedText)) return entry.partner;
  }

  for (const text of [titleText, combinedText]) {
    const match = text.match(CROSS_SPLIT_REGEX);
    if (!match) continue;
    let candidate = match[1]
      .replace(/^[《「『【(["'\s]+/, '')
      .replace(/[》」』】)\]"'\s]+$/g, '')
      .replace(
        /\s*(?:collaboration|collab|crossover|series|trailer|teaser|event|special reward|spotlight|freeze frame fun|is now live|now live|聯動|聯乘|連動|跨界合作|正式開啟|開啟|活動|預告|詳細資訊|攻略討論).*$/i,
        ''
      )
      .replace(/[《「『【》」』】]/g, '')
      .replace(/\s+/g, ' ')
      .trim();
    if (candidate.length >= 2 && candidate.length <= 50 && !/^\d+$/.test(candidate)) {
      return candidate;
    }
  }

  return null;
}

/**
 * Classify a HoYoverse news post as a collaboration, offline event, or
 * platform reward campaign. Returns null for unrelated posts and noise.
 * @param {any} post
 * @param {string} gameId
 * @returns {{
 *   gameId: string,
 *   category: 'crossover' | 'offline-event' | 'platform-reward',
 *   format: 'online' | 'offline',
 *   region: 'GLOBAL' | 'HK-TW-MO' | 'JP' | 'ASIA' | 'NA-EU' | 'CN',
 *   status: 'active' | 'ended',
 *   partner: string | null,
 * } | null}
 */
export function classifyNewsAsCollab(post, gameId) {
  if (!post || typeof post !== 'object' || !VALID_GAME_IDS.has(gameId)) return null;

  const titleText = toSearchText(post.title);
  const descText = toSearchText(post.description);
  const combined = [titleText, descText].filter(Boolean).join(' ');
  if (!combined) return null;

  if (NOISE_REGEX.test(combined)) return null;

  let category = null;
  let format = null;

  if (PLATFORM_REWARD_REGEX.test(combined)) {
    category = 'platform-reward';
    format = 'online';
  } else if (OFFLINE_EVENT_REGEX.test(combined)) {
    category = 'offline-event';
    format = 'offline';
  } else if (CROSSOVER_REGEX.test(combined)) {
    category = 'crossover';
    format = 'online';
  } else {
    return null;
  }

  const region = inferRegion(combined);
  const status = ENDED_RECAP_REGEX.test(combined) ? 'ended' : 'active';
  const partner = extractPartner(titleText, combined);

  return { gameId, category, format, region, status, partner };
}

/**
 * Pair English (`en-us`) and Traditional Chinese (`zh-tw`) HoYoverse news posts
 * by string post ID, classify each merged post, and emit normalized collab entries.
 * @param {any[]} enPosts
 * @param {any[]} zhTwPosts
 * @param {string} gameId
 * @returns {any[]}
 */
export function mergeCollabLocalePosts(enPosts = [], zhTwPosts = [], gameId) {
  if (!VALID_GAME_IDS.has(gameId)) return [];
  const slug = NEWS_API_SLUGS[gameId] || gameId;

  /** @type {Map<string, { id: string, en: any, zh: any }>} */
  const paired = new Map();

  for (const post of Array.isArray(enPosts) ? enPosts : []) {
    if (!post || typeof post !== 'object') continue;
    const id = String(post.id ?? '').trim();
    if (!id) continue;
    const bucket = paired.get(id) || { id, en: null, zh: null };
    bucket.en = post;
    paired.set(id, bucket);
  }

  for (const post of Array.isArray(zhTwPosts) ? zhTwPosts : []) {
    if (!post || typeof post !== 'object') continue;
    const id = String(post.id ?? '').trim();
    if (!id) continue;
    const bucket = paired.get(id) || { id, en: null, zh: null };
    bucket.zh = post;
    paired.set(id, bucket);
  }

  const entries = [];
  for (const { id: postId, en, zh } of paired.values()) {
    const title = normalizeLocalizedNote({
      zh: typeof zh?.title === 'string' ? zh.title : undefined,
      en: typeof en?.title === 'string' ? en.title : undefined,
    });
    if (!title) continue;

    const description = normalizeLocalizedNote({
      zh: typeof zh?.description === 'string' ? zh.description : undefined,
      en: typeof en?.description === 'string' ? en.description : undefined,
    });

    const classification = classifyNewsAsCollab({ title, description }, gameId);
    if (!classification) continue;

    const officialUrl = normalizeHttpsUrl(en?.url) ?? normalizeHttpsUrl(zh?.url);
    if (!officialUrl) continue;

    const bannerUrl = normalizeHttpsUrl(en?.banner) ?? normalizeHttpsUrl(zh?.banner) ?? null;
    const createdAtIso =
      epochSecondsToIso(en?.created_at) ?? epochSecondsToIso(zh?.created_at) ?? null;
    const firstSeenAt = createdAtIso ?? new Date().toISOString();

    entries.push({
      id: `news-${slug}-${postId}`,
      gameId,
      title,
      description,
      partner: classification.partner,
      format: classification.format,
      category: classification.category,
      region: classification.region,
      status: classification.status,
      venue: null,
      startsAt: createdAtIso,
      endsAt: null,
      bannerUrl,
      officialUrl,
      highlights: [],
      howToJoin: null,
      sources: ['hoyoverse-news'],
      firstSeenAt,
    });
  }

  return entries;
}

/**
 * Merge unique source identifiers deterministically.
 * @param {string[]} current
 * @param {string[]} extra
 * @returns {string[]}
 */
function mergeSources(current, extra) {
  return [...new Set([...(current || []), ...(extra || [])])].sort();
}

/**
 * Normalize optional secondaryGameIds array, omitting empty lists.
 * @param {any} value
 * @param {string} primaryGameId
 * @returns {string[] | undefined}
 */
function normalizeSecondaryGameIds(value, primaryGameId) {
  if (!Array.isArray(value)) return undefined;
  const deduped = [
    ...new Set(
      value
        .map((id) => String(id ?? '').trim())
        .filter((id) => VALID_GAME_IDS.has(id) && id !== primaryGameId)
    ),
  ];
  return deduped.length > 0 ? deduped : undefined;
}

/**
 * Check whether an auto-scraped news collab ID is suppressed by `replacesNewsIds`.
 * Matches either the full `news-<slug>-<postId>` ID or the raw trailing `<postId>`.
 * @param {string} entryId
 * @param {Set<string>} replacedIds
 * @returns {boolean}
 */
function isSuppressedByReplacement(entryId, replacedIds) {
  if (replacedIds.size === 0) return false;
  if (replacedIds.has(entryId)) return true;
  const match = entryId.match(/^news-[a-z0-9-]+-(\d+)$/i);
  if (match && replacedIds.has(match[1])) return true;
  const genericNewsMatch = entryId.match(/^news-[^-]+-(.+)$/);
  if (genericNewsMatch && replacedIds.has(genericNewsMatch[1])) return true;
  return false;
}

/**
 * Deep-clone a collab entry to avoid mutating caller inputs.
 * @param {any} entry
 * @returns {any}
 */
function cloneCollab(entry) {
  const hydrated = hydrateCollabEntry(entry);
  const secondaryGameIds = normalizeSecondaryGameIds(hydrated.secondaryGameIds, hydrated.gameId);
  /** @type {any} */
  const cloned = {
    id: String(hydrated.id).trim(),
    gameId: hydrated.gameId,
    ...(secondaryGameIds ? { secondaryGameIds } : {}),
    title: normalizeLocalizedNote(hydrated.title) || { en: String(hydrated.id).trim() },
    description: normalizeLocalizedNote(hydrated.description),
    partner:
      typeof hydrated.partner === 'string' && hydrated.partner.trim()
        ? hydrated.partner.trim()
        : null,
    format: VALID_FORMATS.has(hydrated.format) ? hydrated.format : 'online',
    category: VALID_CATEGORIES.has(hydrated.category) ? hydrated.category : 'crossover',
    region: VALID_REGIONS.has(hydrated.region) ? hydrated.region : 'GLOBAL',
    status: VALID_STATUSES.has(hydrated.status) ? hydrated.status : 'active',
    venue: normalizeLocalizedNote(hydrated.venue),
    startsAt: normalizeIsoTimestamp(hydrated.startsAt),
    endsAt: normalizeIsoTimestamp(hydrated.endsAt),
    bannerUrl: normalizeHttpsUrl(hydrated.bannerUrl),
    officialUrl: normalizeHttpsUrl(hydrated.officialUrl) || '',
    highlights: hydrated.highlights.map((h) => String(h ?? '').trim()).filter(Boolean),
    howToJoin: normalizeLocalizedNote(hydrated.howToJoin),
    sources: [...hydrated.sources],
    firstSeenAt: normalizeIsoTimestamp(hydrated.firstSeenAt) || new Date().toISOString(),
  };
  return cloned;
}

/**
 * Merge existing archived collabs, freshly scraped HoYoverse news collabs,
 * manual overrides (`manualAddOrOverride`), and force-expire rules.
 * Priority: manualAddOrOverride > newsItems > existing.
 */
export function mergeCollabs({
  existing = [],
  newsItems = null,
  manualAddOrOverride = [],
  manualForceExpire = [],
  nowIso = new Date().toISOString(),
  maxEnded = 40,
}) {
  const nowMs = Date.parse(nowIso);
  const freshFeedAvailable = Array.isArray(newsItems);
  const freshList = freshFeedAvailable ? newsItems : [];

  const replacedIds = new Set();
  for (const override of manualAddOrOverride || []) {
    if (!override || !Array.isArray(override.replacesNewsIds)) continue;
    for (const rawId of override.replacesNewsIds) {
      const cleaned = String(rawId ?? '').trim();
      if (cleaned) replacedIds.add(cleaned);
    }
  }

  /** @type {Map<string, any>} */
  const map = new Map();
  const freshNewsIds = new Set();
  /** @type {Map<string, string>} */
  const manualStatusMap = new Map();

  // 1. Seed with existing dataset (skipping suppressed auto-scraped items)
  for (const item of existing || []) {
    if (!item || typeof item !== 'object') continue;
    const id = String(item.id ?? '').trim();
    if (!id || !VALID_GAME_IDS.has(item.gameId)) continue;
    const isManual = Array.isArray(item.sources) && item.sources.includes('manual');
    if (!isManual && isSuppressedByReplacement(id, replacedIds)) continue;
    const cloned = cloneCollab(item);
    if (!cloned.officialUrl) continue;
    map.set(id, cloned);
  }

  // 2. Apply fresh HoYoverse news feed items
  for (const item of freshList) {
    if (!item || typeof item !== 'object') continue;
    const id = String(item.id ?? '').trim();
    if (!id || !VALID_GAME_IDS.has(item.gameId)) continue;
    if (isSuppressedByReplacement(id, replacedIds)) continue;

    const cloned = cloneCollab(item);
    if (!cloned.officialUrl) continue;
    freshNewsIds.add(id);

    const prev = map.get(id);
    if (prev) {
      const mergedStatus =
        prev.status === 'ended' || cloned.status === 'ended' ? 'ended' : cloned.status;
      map.set(id, {
        ...prev,
        ...cloned,
        title: mergeLocalizedNotes(prev.title, cloned.title) || cloned.title,
        description: mergeLocalizedNotes(prev.description, cloned.description),
        partner: cloned.partner ?? prev.partner ?? null,
        venue: cloned.venue ?? prev.venue ?? null,
        startsAt: cloned.startsAt ?? prev.startsAt ?? null,
        endsAt: cloned.endsAt ?? prev.endsAt ?? null,
        bannerUrl: cloned.bannerUrl ?? prev.bannerUrl ?? null,
        highlights: cloned.highlights.length > 0 ? cloned.highlights : prev.highlights,
        howToJoin: mergeLocalizedNotes(prev.howToJoin, cloned.howToJoin),
        status: mergedStatus,
        sources: mergeSources(prev.sources, cloned.sources.length ? cloned.sources : ['hoyoverse-news']),
        firstSeenAt: prev.firstSeenAt || cloned.firstSeenAt || nowIso,
      });
    } else {
      map.set(id, {
        ...cloned,
        sources: mergeSources([], cloned.sources.length ? cloned.sources : ['hoyoverse-news']),
        firstSeenAt: cloned.firstSeenAt || nowIso,
      });
    }
  }

  // 3. Apply manual overrides (highest priority)
  for (const override of manualAddOrOverride || []) {
    if (!override || typeof override !== 'object') continue;
    const id = String(override.id ?? '').trim();
    if (!id) continue;
    const prev = map.get(id);
    const gameId = override.gameId ?? prev?.gameId;
    if (!gameId || !VALID_GAME_IDS.has(gameId)) continue;

    const officialUrl =
      override.officialUrl !== undefined
        ? normalizeHttpsUrl(override.officialUrl)
        : prev?.officialUrl ?? null;
    if (!officialUrl) continue;

    const secondaryGameIds =
      override.secondaryGameIds !== undefined
        ? normalizeSecondaryGameIds(override.secondaryGameIds, gameId)
        : normalizeSecondaryGameIds(prev?.secondaryGameIds, gameId);

    const title =
      override.title !== undefined
        ? normalizeLocalizedNote(override.title) || prev?.title || { en: id }
        : prev?.title || { en: id };

    const description =
      override.description !== undefined
        ? override.description === null
          ? null
          : normalizeLocalizedNote(override.description)
        : prev?.description ?? null;

    const venue =
      override.venue !== undefined
        ? override.venue === null
          ? null
          : normalizeLocalizedNote(override.venue)
        : prev?.venue ?? null;

    const howToJoin =
      override.howToJoin !== undefined
        ? override.howToJoin === null
          ? null
          : normalizeLocalizedNote(override.howToJoin)
        : prev?.howToJoin ?? null;

    const startsAt =
      override.startsAt !== undefined
        ? normalizeIsoTimestamp(override.startsAt)
        : prev?.startsAt ?? null;

    const endsAt =
      override.endsAt !== undefined
        ? normalizeIsoTimestamp(override.endsAt)
        : prev?.endsAt ?? null;

    const bannerUrl =
      override.bannerUrl !== undefined
        ? normalizeHttpsUrl(override.bannerUrl)
        : prev?.bannerUrl ?? null;

    const partner =
      override.partner !== undefined
        ? typeof override.partner === 'string' && override.partner.trim()
          ? override.partner.trim()
          : null
        : prev?.partner ?? null;

    const highlights = Array.isArray(override.highlights)
      ? override.highlights.map((h) => String(h ?? '').trim()).filter(Boolean)
      : prev?.highlights ?? [];

    const format = VALID_FORMATS.has(override.format)
      ? override.format
      : prev?.format ?? 'online';

    const category = VALID_CATEGORIES.has(override.category)
      ? override.category
      : prev?.category ?? 'crossover';

    const region = VALID_REGIONS.has(override.region)
      ? override.region
      : prev?.region ?? 'GLOBAL';

    if (VALID_STATUSES.has(override.status)) {
      manualStatusMap.set(id, override.status);
    }

    const firstSeenAt =
      override.firstSeenAt !== undefined
        ? normalizeIsoTimestamp(override.firstSeenAt) ?? prev?.firstSeenAt ?? nowIso
        : prev?.firstSeenAt ?? nowIso;

    map.set(id, {
      id,
      gameId,
      ...(secondaryGameIds ? { secondaryGameIds } : {}),
      title,
      description,
      partner,
      format,
      category,
      region,
      status: VALID_STATUSES.has(override.status) ? override.status : prev?.status ?? 'active',
      venue,
      startsAt,
      endsAt,
      bannerUrl,
      officialUrl,
      highlights,
      howToJoin,
      sources: mergeSources(prev?.sources || [], ['manual']),
      firstSeenAt,
    });
  }

  // 4. Compute status honoring forceExpire, explicit timestamps, recaps, and 45-day archive rule
  const forceExpireSet = new Set(
    (manualForceExpire || [])
      .map((entry) => {
        if (typeof entry === 'string') return entry.trim();
        if (entry && typeof entry === 'object' && entry.id !== undefined) {
          return String(entry.id).trim();
        }
        return '';
      })
      .filter(Boolean)
  );

  const active = [];
  const upcoming = [];
  const ended = [];

  for (const entry of map.values()) {
    const isManual = entry.sources.includes('manual');
    const explicitManualStatus = manualStatusMap.get(entry.id);
    const startsMs = entry.startsAt ? Date.parse(entry.startsAt) : NaN;
    const endsMs = entry.endsAt ? Date.parse(entry.endsAt) : NaN;
    const seenMs = entry.firstSeenAt ? Date.parse(entry.firstSeenAt) : NaN;

    let status = 'active';
    if (forceExpireSet.has(entry.id) || explicitManualStatus === 'ended') {
      status = 'ended';
    } else if (Number.isFinite(endsMs) && !Number.isNaN(nowMs) && endsMs <= nowMs) {
      status = 'ended';
    } else if (Number.isFinite(startsMs) && !Number.isNaN(nowMs) && startsMs > nowMs) {
      status = 'upcoming';
    } else if (explicitManualStatus === 'upcoming' && !Number.isFinite(startsMs)) {
      status = 'upcoming';
    } else if (!isManual && entry.status === 'ended') {
      status = 'ended';
    } else if (
      !isManual &&
      !Number.isFinite(endsMs) &&
      freshFeedAvailable &&
      !freshNewsIds.has(entry.id) &&
      !Number.isNaN(nowMs) &&
      Number.isFinite(seenMs) &&
      nowMs - seenMs > FORTY_FIVE_DAYS_MS
    ) {
      status = 'ended';
    }

    entry.status = status;
    if (status === 'active') active.push(entry);
    else if (status === 'upcoming') upcoming.push(entry);
    else ended.push(entry);
  }

  // 5. Sort deterministically within each status bucket
  active.sort((a, b) => {
    const aHasEnd = Boolean(a.endsAt);
    const bHasEnd = Boolean(b.endsAt);
    if (aHasEnd !== bHasEnd) return aHasEnd ? -1 : 1;
    if (aHasEnd && bHasEnd) {
      const diff = Date.parse(a.endsAt) - Date.parse(b.endsAt);
      if (diff !== 0) return diff;
    }
    const seenDiff = Date.parse(b.firstSeenAt) - Date.parse(a.firstSeenAt);
    if (seenDiff !== 0) return seenDiff;
    return a.id.localeCompare(b.id);
  });

  upcoming.sort((a, b) => {
    const aHasStart = Boolean(a.startsAt);
    const bHasStart = Boolean(b.startsAt);
    if (aHasStart !== bHasStart) return aHasStart ? -1 : 1;
    if (aHasStart && bHasStart) {
      const diff = Date.parse(a.startsAt) - Date.parse(b.startsAt);
      if (diff !== 0) return diff;
    }
    const seenDiff = Date.parse(b.firstSeenAt) - Date.parse(a.firstSeenAt);
    if (seenDiff !== 0) return seenDiff;
    return a.id.localeCompare(b.id);
  });

  ended.sort((a, b) => {
    const aMs = Date.parse(a.endsAt ?? a.firstSeenAt);
    const bMs = Date.parse(b.endsAt ?? b.firstSeenAt);
    if (!Number.isNaN(aMs) && !Number.isNaN(bMs) && bMs !== aMs) return bMs - aMs;
    return a.id.localeCompare(b.id);
  });

  const cap = Number.isFinite(maxEnded) ? Math.max(0, Math.floor(maxEnded)) : 40;
  return [...active, ...upcoming, ...ended.slice(0, cap)];
}

/**
 * Compare two collab datasets ignoring `updatedAt` and `avgLatencyMs` jitter
 * so no-op sync runs do not produce empty commits in GitHub Actions.
 * @param {any} prevData
 * @param {any} nextData
 * @returns {boolean}
 */
export function hasSubstantialCollabChanges(prevData, nextData) {
  if (!prevData || !Array.isArray(prevData.collabs)) return true;
  if (!prevData.sourceDetails && nextData?.sourceDetails) return true;

  const normalize = (dataset) => {
    const sourceStatus = {
      'hoyoverse-news': dataset?.sourceStatus?.['hoyoverse-news'] ?? null,
    };
    const manual = {
      overrideCount: dataset?.sourceDetails?.manual?.overrideCount ?? 0,
      forceExpireCount: dataset?.sourceDetails?.manual?.forceExpireCount ?? 0,
    };
    const collabs = (Array.isArray(dataset?.collabs) ? dataset.collabs : []).map((raw) => {
      const c = hydrateCollabEntry(raw);
      return {
        id: c.id,
        gameId: c.gameId,
        secondaryGameIds: Array.isArray(c.secondaryGameIds) ? [...c.secondaryGameIds] : [],
        title: normalizeLocalizedNote(c.title),
        description: normalizeLocalizedNote(c.description),
        partner: c.partner,
        format: c.format,
        category: c.category,
        region: c.region,
        status: c.status,
        venue: normalizeLocalizedNote(c.venue),
        startsAt: c.startsAt,
        endsAt: c.endsAt,
        bannerUrl: c.bannerUrl,
        officialUrl: c.officialUrl,
        highlights: [...c.highlights],
        howToJoin: normalizeLocalizedNote(c.howToJoin),
        sources: [...c.sources].sort(),
        firstSeenAt: c.firstSeenAt,
      };
    });
    return JSON.stringify({ sourceStatus, manual, collabs });
  };

  return normalize(prevData) !== normalize(nextData);
}
