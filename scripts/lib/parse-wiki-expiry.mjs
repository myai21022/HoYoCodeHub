/**
 * Pure zero-dependency helpers for parsing HoYoverse redemption code expiry
 * dates and template rows from Fandom wiki MediaWiki wikitext.
 */

const MIN_VALID_YEAR = 2019;
const MAX_VALID_YEAR = 2035;

const TIMEZONE_OFFSETS_MINUTES = {
  UTC: 0,
  GMT: 0,
  Z: 0,
  JST: 9 * 60,
  KST: 9 * 60,
  CST: 8 * 60,
  HKT: 8 * 60,
  SGT: 8 * 60,
  EST: -5 * 60,
  EDT: -4 * 60,
  PST: -8 * 60,
  PDT: -7 * 60,
};

const MONTH_MAP = {
  jan: 1,
  january: 1,
  feb: 2,
  february: 2,
  mar: 3,
  march: 3,
  apr: 4,
  april: 4,
  may: 5,
  jun: 6,
  june: 6,
  jul: 7,
  july: 7,
  aug: 8,
  august: 8,
  sep: 9,
  sept: 9,
  september: 9,
  oct: 10,
  october: 10,
  nov: 11,
  november: 11,
  dec: 12,
  december: 12,
};

const TEMPLATE_NAMES_BY_GAME = {
  genshin: 'Code Row',
  hsr: 'Redemption Code Row',
  zzz: 'Redemption Code Row',
};

export const SERVER_ORDER = ['ALL', 'GLOBAL', 'SEA', 'SAR', 'NA', 'EU', 'CN'];

const SERVER_TOKEN_MAP = {
  a: ['ALL'],
  all: ['ALL'],
  g: ['GLOBAL'],
  global: ['GLOBAL'],
  ae: ['NA', 'EU'],
  sea: ['SEA'],
  asia: ['SEA'],
  sar: ['SAR'],
  tw: ['SAR'],
  hk: ['SAR'],
  mo: ['SAR'],
  macao: ['SAR'],
  macau: ['SAR'],
  na: ['NA'],
  america: ['NA'],
  us: ['NA'],
  eu: ['EU'],
  europe: ['EU'],
  cn: ['CN'],
  china: ['CN'],
};

const CJK_RE = /[\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff\u3040-\u30ff\uac00-\ud7af]/;

const UNKNOWN_EXPIRY = Object.freeze({
  permanent: false,
  expiresAt: null,
  kind: 'unknown',
});

const PERMANENT_EXPIRY = Object.freeze({
  permanent: true,
  expiresAt: null,
  kind: 'permanent',
});

function pad2(n) {
  return String(n).padStart(2, '0');
}

function stripRefsAndComments(text) {
  return String(text ?? '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<ref\b[^>]*\/>/gi, '')
    .replace(/<ref\b[^>]*>[\s\S]*?<\/ref>/gi, '');
}

function cleanWikiText(raw) {
  return stripRefsAndComments(raw)
    .replace(/<[^>]+>/g, '')
    .replace(/'{2,}/g, '')
    .replace(/&nbsp;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function isValidCalendarDate(year, month, day) {
  if (year < MIN_VALID_YEAR || year > MAX_VALID_YEAR) return false;
  if (month < 1 || month > 12 || day < 1 || day > 31) return false;
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

/**
 * Parse a timezone suffix into an offset in minutes from UTC.
 * Returns null if the token is unrecognized or out of range.
 * @param {string | undefined} rawTz
 * @returns {number | null}
 */
function parseTimezoneOffsetMinutes(rawTz) {
  if (!rawTz) return 0;
  const normalized = rawTz.trim().replace(/^\(([\s\S]*)\)$/, '$1').trim().toUpperCase();
  if (!normalized) return 0;

  if (Object.prototype.hasOwnProperty.call(TIMEZONE_OFFSETS_MINUTES, normalized)) {
    return TIMEZONE_OFFSETS_MINUTES[normalized];
  }

  const offsetMatch = normalized.match(/^(?:UTC|GMT)\s*([+-])\s*(\d{1,2})(?::?(\d{2}))?$/);
  if (!offsetMatch) return null;

  const sign = offsetMatch[1] === '-' ? -1 : 1;
  const hours = Number(offsetMatch[2]);
  const minutes = offsetMatch[3] ? Number(offsetMatch[3]) : 0;
  if (hours > 14 || minutes >= 60) return null;
  if (hours === 14 && minutes > 0) return null;

  return sign * (hours * 60 + minutes);
}

function buildExpiryResult(year, month, day, rawTime, rawTz) {
  if (!isValidCalendarDate(year, month, day)) {
    return { ...UNKNOWN_EXPIRY };
  }

  const offsetMinutes = parseTimezoneOffsetMinutes(rawTz);
  if (offsetMinutes === null) {
    return { ...UNKNOWN_EXPIRY };
  }

  // Date-only with no timezone -> canonical end-of-day UTC
  if (!rawTime && !rawTz) {
    return {
      permanent: false,
      expiresAt: `${year}-${pad2(month)}-${pad2(day)}T23:59:59.000Z`,
      kind: 'exact',
    };
  }

  let y = year;
  let m = month;
  let d = day;
  let hour = 23;
  let minute = 59;
  let second = 59;

  if (rawTime) {
    const timeMatch = rawTime.match(/^(\d{1,2}):(\d{2})(?::(\d{2}))?$/);
    if (!timeMatch) return { ...UNKNOWN_EXPIRY };
    hour = Number(timeMatch[1]);
    minute = Number(timeMatch[2]);
    second = timeMatch[3] ? Number(timeMatch[3]) : 0;

    if (minute >= 60 || second >= 60) {
      return { ...UNKNOWN_EXPIRY };
    }

    // Handle 24:MM(:SS) (e.g. ZZZ wiki "2026-12-02 24:59:59 JST") by rolling +1 day
    if (hour === 24) {
      const rolled = new Date(Date.UTC(y, m - 1, d + 1));
      y = rolled.getUTCFullYear();
      m = rolled.getUTCMonth() + 1;
      d = rolled.getUTCDate();
      hour = 0;
    } else if (hour > 24) {
      return { ...UNKNOWN_EXPIRY };
    }
  }

  const utcMs = Date.UTC(y, m - 1, d, hour, minute, second) - offsetMinutes * 60_000;
  if (!Number.isFinite(utcMs)) {
    return { ...UNKNOWN_EXPIRY };
  }

  return {
    permanent: false,
    expiresAt: new Date(utcMs).toISOString(),
    kind: 'exact',
  };
}

/**
 * Parse a raw wiki expiry cell into structured metadata.
 * @param {string | null | undefined} rawExpiry
 * @returns {{ permanent: boolean, expiresAt: string | null, kind: 'permanent' | 'exact' | 'unknown' }}
 */
export function parseWikiExpiryDate(rawExpiry) {
  if (typeof rawExpiry !== 'string') {
    return { ...UNKNOWN_EXPIRY };
  }

  const cleaned = cleanWikiText(rawExpiry);
  if (!cleaned) {
    return { ...UNKNOWN_EXPIRY };
  }

  if (/^(?:indef|indefinite|permanent)$/i.test(cleaned)) {
    return { ...PERMANENT_EXPIRY };
  }

  if (/^(?:unknown|exp|expired|tba|tbd|n\/a|\?|-+)$/i.test(cleaned)) {
    return { ...UNKNOWN_EXPIRY };
  }

  // ISO-like YYYY-MM-DD or YYYY/MM/DD (also accepts single-digit month/day) with optional time and tz
  const numericMatch = cleaned.match(
    /^(\d{4})[-/](\d{1,2})[-/](\d{1,2})(?:(?:[T\s]+(\d{1,2}:\d{2}(?::\d{2})?))?(Z|\s+\([^)]+\)|\s+[A-Za-z]+(?:\s*[+-]\s*\d{1,2}(?::?\d{2})?)?)?)?$/i
  );
  if (numericMatch) {
    const year = Number(numericMatch[1]);
    const month = Number(numericMatch[2]);
    const day = Number(numericMatch[3]);
    const rawTime = numericMatch[4];
    const rawTz = numericMatch[5]?.trim();
    return buildExpiryResult(year, month, day, rawTime, rawTz);
  }

  // English month date, e.g. "January 3, 2027", "Feb 24, 2027 23:59 UTC+8"
  const monthMatch = cleaned.match(
    /^([A-Za-z]+)\.?\s+(\d{1,2})(?:st|nd|rd|th)?,?\s+(\d{4})(?:(?:\s+(\d{1,2}:\d{2}(?::\d{2})?))?(\s+\([^)]+\)|\s+[A-Za-z]+(?:\s*[+-]\s*\d{1,2}(?::?\d{2})?)?)?)?$/i
  );
  if (monthMatch) {
    const month = MONTH_MAP[monthMatch[1].toLowerCase()];
    if (!month) return { ...UNKNOWN_EXPIRY };
    const day = Number(monthMatch[2]);
    const year = Number(monthMatch[3]);
    const rawTime = monthMatch[4];
    const rawTz = monthMatch[5]?.trim();
    return buildExpiryResult(year, month, day, rawTime, rawTz);
  }

  return { ...UNKNOWN_EXPIRY };
}

/**
 * Parse a raw wiki server cell into canonical server tags ordered by SERVER_ORDER.
 * Returns [] when empty, unrecognized, or containing malformed prose/CJK text.
 * @param {string | null | undefined} rawServer
 * @returns {string[]}
 */
export function parseWikiServerCell(rawServer) {
  if (typeof rawServer !== 'string') return [];
  const cleaned = cleanWikiText(rawServer);
  if (!cleaned || cleaned.length > 40 || CJK_RE.test(cleaned)) {
    return [];
  }
  if (/\b(?:except|excluding)\b/i.test(cleaned)) {
    return [];
  }

  const normalized = cleaned.replace(/\btw\s*\/\s*hk\s*\/\s*(?:mo|macao|macau)\b/gi, 'SAR');
  const tokens = normalized
    .split(/[,;/&+\s]+/)
    .map((t) => t.trim().toLowerCase())
    .filter(Boolean);
  if (tokens.length === 0) return [];

  const found = new Set();
  let unmatched = 0;

  for (const token of tokens) {
    const mapped = SERVER_TOKEN_MAP[token];
    if (mapped) {
      for (const server of mapped) {
        found.add(server);
      }
    } else {
      unmatched += 1;
    }
  }

  if (found.size === 0 || unmatched > found.size) {
    return [];
  }

  if (found.has('ALL')) {
    return ['ALL'];
  }

  return SERVER_ORDER.filter((server) => found.has(server));
}

/**
 * Return true iff the server list restricts a code to specific regional servers.
 * @param {string[] | null | undefined} servers
 * @returns {boolean}
 */
export function isRestrictedServerList(servers) {
  return (
    Array.isArray(servers) &&
    servers.length > 0 &&
    !servers.includes('ALL') &&
    !servers.includes('GLOBAL')
  );
}

/**
 * Split a template body on top-level "|" delimiters while respecting nested {{...}} and [[...]].
 * @param {string} inner
 * @returns {string[]}
 */
function splitTemplateArgs(inner) {
  const args = [];
  let current = '';
  let braceDepth = 0;
  let linkDepth = 0;

  for (let i = 0; i < inner.length; i += 1) {
    const ch = inner[i];
    const next = inner[i + 1];

    if (ch === '{' && next === '{') {
      braceDepth += 1;
      current += '{{';
      i += 1;
      continue;
    }
    if (ch === '}' && next === '}') {
      braceDepth = Math.max(0, braceDepth - 1);
      current += '}}';
      i += 1;
      continue;
    }
    if (ch === '[' && next === '[') {
      linkDepth += 1;
      current += '[[';
      i += 1;
      continue;
    }
    if (ch === ']' && next === ']') {
      linkDepth = Math.max(0, linkDepth - 1);
      current += ']]';
      i += 1;
      continue;
    }
    if (ch === '|' && braceDepth === 0 && linkDepth === 0) {
      args.push(current);
      current = '';
      continue;
    }
    current += ch;
  }

  args.push(current);
  return args;
}

function expiryRank(entry) {
  if (!entry) return -1;
  if (entry.permanent) return 2;
  if (entry.expiresAt) return 1;
  return 0;
}

/**
 * Choose the richer wiki expiry entry when the same code appears across pages.
 * Prefers permanent > exact expiresAt > unknown, preserving discoveredAt when missing.
 */
function preferWikiEntry(prev, next) {
  if (!prev) return next;
  const prevRank = expiryRank(prev);
  const nextRank = expiryRank(next);
  if (nextRank > prevRank) {
    return {
      ...next,
      discoveredAt: next.discoveredAt || prev.discoveredAt || null,
      servers: next.servers?.length ? next.servers : prev.servers?.length ? prev.servers : [],
    };
  }
  return {
    ...prev,
    discoveredAt: prev.discoveredAt || next.discoveredAt || null,
    servers: prev.servers?.length ? prev.servers : next.servers?.length ? next.servers : [],
  };
}

/**
 * Merge multiple wiki expiry Maps into a single Map with precedence rules.
 * @param {...(Map<string, any> | null | undefined)} maps
 * @returns {Map<string, { code: string, expiresAt: string | null, permanent: boolean, discoveredAt: string | null, kind: 'permanent' | 'exact' | 'unknown', servers: string[] }>}
 */
export function mergeWikiExpiryMaps(...maps) {
  const merged = new Map();
  for (const map of maps) {
    if (!(map instanceof Map)) continue;
    for (const [key, entry] of map.entries()) {
      if (!key || !entry) continue;
      merged.set(key, preferWikiEntry(merged.get(key), entry));
    }
  }
  return merged;
}

function cleanDiscoveredAt(raw) {
  const cleaned = cleanWikiText(raw);
  if (!cleaned || /^(?:unknown|tba|tbd|n\/a|\?|-+)$/i.test(cleaned)) {
    return null;
  }
  return cleaned;
}

function cleanCodeToken(raw) {
  return String(raw ?? '')
    .replace(/<\/?code[^>]*>/gi, '')
    .replace(/<[^>]+>/g, '')
    .replace(/'{2,}/g, '')
    .replace(/&nbsp;/gi, ' ')
    .trim();
}

function isValidCodeToken(code) {
  if (!code) return false;
  if (/\s/.test(code)) return false;
  if (/https?:\/\/|www\./i.test(code)) return false;
  if (/[[\]{}<>/:=]/.test(code)) return false;
  return true;
}

/**
 * Parse Fandom wiki wikitext for a given game into a Map keyed by uppercase canonical code.
 * Supports balanced template scanning including rows nested inside container templates.
 * @param {string} wikitext
 * @param {string} gameId
 * @returns {Map<string, { code: string, expiresAt: string | null, permanent: boolean, discoveredAt: string | null, kind: 'permanent' | 'exact' | 'unknown' }>}
 */
export function parseFandomCodeWikitext(wikitext, gameId) {
  const result = new Map();
  const templateName = TEMPLATE_NAMES_BY_GAME[gameId];
  if (!templateName || typeof wikitext !== 'string' || !wikitext) {
    return result;
  }

  // Strip HTML comments first so commented-out docs/examples are never parsed
  const uncommented = wikitext.replace(/<!--[\s\S]*?-->/g, '');
  const escapedName = templateName.replace(/\s+/g, '\\s+');
  const startRegex = new RegExp(`\\{\\{\\s*${escapedName}\\s*\\|`, 'gi');

  let match;
  while ((match = startRegex.exec(uncommented)) !== null) {
    const startIdx = match.index;
    let cursor = startIdx + 2;
    let depth = 1;

    while (cursor < uncommented.length && depth > 0) {
      const ch = uncommented[cursor];
      const next = uncommented[cursor + 1];
      if (ch === '{' && next === '{') {
        depth += 1;
        cursor += 2;
        continue;
      }
      if (ch === '}' && next === '}') {
        depth -= 1;
        cursor += 2;
        continue;
      }
      cursor += 1;
    }

    if (depth !== 0) {
      continue;
    }

    const inner = uncommented.slice(startIdx + 2, cursor - 2);
    const sanitizedInner = stripRefsAndComments(inner);
    const parts = splitTemplateArgs(sanitizedInner);

    // Confirm exact template name (case-insensitive, trimmed)
    const parsedName = (parts[0] || '').replace(/\s+/g, ' ').trim().toLowerCase();
    if (parsedName !== templateName.toLowerCase()) {
      continue;
    }

    const positional = [];
    const named = Object.create(null);

    for (const part of parts.slice(1)) {
      const trimmed = part.trim();
      const namedMatch = trimmed.match(/^([a-zA-Z_][\w-]*)\s*=\s*([\s\S]*)$/);
      if (namedMatch) {
        named[namedMatch[1].toLowerCase()] = namedMatch[2].trim();
      } else {
        positional.push(trimmed);
      }
    }

    if (named.notacode && /^(?:yes|y|true|1)$/i.test(named.notacode)) {
      continue;
    }

    const codeCell = positional[0] || '';
    const servers = parseWikiServerCell(positional[1] || '');
    const discoveredAt = cleanDiscoveredAt(positional[3] || '');
    const parsedExpiry = parseWikiExpiryDate(positional[4] || '');

    for (const rawPart of codeCell.split(';')) {
      const code = cleanCodeToken(rawPart);
      if (!isValidCodeToken(code)) continue;
      const key = code.toUpperCase();
      const entry = {
        code,
        expiresAt: parsedExpiry.expiresAt,
        permanent: parsedExpiry.permanent,
        discoveredAt,
        kind: parsedExpiry.kind,
        servers,
      };
      result.set(key, preferWikiEntry(result.get(key), entry));
    }
  }

  return result;
}
