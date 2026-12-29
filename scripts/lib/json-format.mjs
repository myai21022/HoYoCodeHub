/**
 * Compact one-line-per-entry JSON serialization and hydration helpers for
 * public/data/{codes,quests,collabs}.json. Zero external dependencies so
 * GitHub Actions can run directly on Node 22.
 */

function isNonEmptyArray(value) {
  return Array.isArray(value) && value.length > 0;
}

/**
 * Strip default empty/false/null fields from a CodeEntry for compact storage.
 * Always keeps: code, status, firstSeenAt.
 * @param {any} entry
 * @returns {Record<string, any>}
 */
export function compactCodeEntry(entry) {
  /** @type {Record<string, any>} */
  const out = {
    code: entry.code,
    status: entry.status,
  };
  if (isNonEmptyArray(entry.rewards)) out.rewards = [...entry.rewards];
  if (isNonEmptyArray(entry.sources)) out.sources = [...entry.sources];
  if (entry.permanent) out.permanent = true;
  if (entry.regional) out.regional = true;
  if (isNonEmptyArray(entry.servers)) out.servers = [...entry.servers];
  out.firstSeenAt = entry.firstSeenAt ?? null;
  if (entry.expiresAt != null) out.expiresAt = entry.expiresAt;
  if (entry.expiredAt != null) out.expiredAt = entry.expiredAt;
  if (entry.note != null) out.note = entry.note;
  return out;
}

/**
 * Restore omitted default fields on a compact CodeEntry.
 * @param {any} entry
 * @returns {Record<string, any>}
 */
export function hydrateCodeEntry(entry) {
  return {
    code: entry.code,
    status: entry.status === 'expired' ? 'expired' : 'active',
    rewards: Array.isArray(entry.rewards) ? [...entry.rewards] : [],
    sources: Array.isArray(entry.sources) ? [...entry.sources] : [],
    permanent: Boolean(entry.permanent),
    regional: Boolean(entry.regional),
    servers: Array.isArray(entry.servers) ? [...entry.servers] : [],
    firstSeenAt: entry.firstSeenAt ?? null,
    expiresAt: entry.expiresAt ?? null,
    expiredAt: entry.expiredAt ?? null,
    note: entry.note ?? null,
  };
}

/**
 * Strip default null/false/empty fields from a QuestReward.
 * Always keeps: kind, name.
 * @param {any} reward
 * @returns {Record<string, any>}
 */
function compactQuestReward(reward) {
  /** @type {Record<string, any>} */
  const out = {
    kind: reward.kind,
    name: reward.name,
  };
  if (reward.orbQuantity != null) out.orbQuantity = reward.orbQuantity;
  if (reward.premiumOrbQuantity != null) out.premiumOrbQuantity = reward.premiumOrbQuantity;
  if (reward.assetUrl != null) out.assetUrl = reward.assetUrl;
  if (reward.isVideoAsset) out.isVideoAsset = true;
  if (reward.redemptionLink != null) out.redemptionLink = reward.redemptionLink;
  if (reward.redemptionInstructions != null) {
    out.redemptionInstructions = reward.redemptionInstructions;
  }
  if (reward.expiresAt != null) out.expiresAt = reward.expiresAt;
  if (isNonEmptyArray(reward.inGameItems)) out.inGameItems = [...reward.inGameItems];
  return out;
}

/**
 * Restore omitted default fields on a compact QuestReward.
 * @param {any} reward
 * @returns {Record<string, any>}
 */
function hydrateQuestReward(reward) {
  return {
    kind: reward.kind,
    name: reward.name,
    orbQuantity: reward.orbQuantity ?? null,
    premiumOrbQuantity: reward.premiumOrbQuantity ?? null,
    assetUrl: reward.assetUrl ?? null,
    isVideoAsset: Boolean(reward.isVideoAsset),
    redemptionLink: reward.redemptionLink ?? null,
    redemptionInstructions: reward.redemptionInstructions ?? null,
    expiresAt: reward.expiresAt ?? null,
    inGameItems: Array.isArray(reward.inGameItems) ? [...reward.inGameItems] : [],
  };
}

/**
 * Strip default null/empty fields from a DiscordQuestEntry for compact storage.
 * Always keeps: id, gameId, title, gameTitle, publisher, status, startsAt,
 * expiresAt, discordUrl, firstSeenAt.
 * @param {any} entry
 * @returns {Record<string, any>}
 */
export function compactQuestEntry(entry) {
  /** @type {Record<string, any>} */
  const out = {
    id: entry.id,
    gameId: entry.gameId,
    title: entry.title,
    gameTitle: entry.gameTitle,
    publisher: entry.publisher,
    status: entry.status,
    startsAt: entry.startsAt,
    expiresAt: entry.expiresAt,
  };
  if (entry.rewardsExpireAt != null) out.rewardsExpireAt = entry.rewardsExpireAt;
  out.discordUrl = entry.discordUrl;
  if (entry.ctaUrl != null) out.ctaUrl = entry.ctaUrl;
  if (entry.heroImageUrl != null) out.heroImageUrl = entry.heroImageUrl;
  if (isNonEmptyArray(entry.tasks)) out.tasks = entry.tasks.map((t) => ({ ...t }));
  if (isNonEmptyArray(entry.rewards)) out.rewards = entry.rewards.map(compactQuestReward);
  if (isNonEmptyArray(entry.sources)) out.sources = [...entry.sources];
  out.firstSeenAt = entry.firstSeenAt ?? null;
  if (entry.note != null) out.note = entry.note;
  return out;
}

/**
 * Restore omitted default fields on a compact DiscordQuestEntry.
 * @param {any} entry
 * @returns {Record<string, any>}
 */
export function hydrateQuestEntry(entry) {
  return {
    id: entry.id,
    gameId: entry.gameId,
    title: entry.title,
    gameTitle: entry.gameTitle,
    publisher: entry.publisher,
    status: entry.status,
    startsAt: entry.startsAt,
    expiresAt: entry.expiresAt,
    rewardsExpireAt: entry.rewardsExpireAt ?? null,
    discordUrl: entry.discordUrl,
    ctaUrl: entry.ctaUrl ?? null,
    heroImageUrl: entry.heroImageUrl ?? null,
    tasks: Array.isArray(entry.tasks) ? entry.tasks.map((t) => ({ ...t })) : [],
    rewards: Array.isArray(entry.rewards) ? entry.rewards.map(hydrateQuestReward) : [],
    sources: Array.isArray(entry.sources) ? [...entry.sources] : [],
    firstSeenAt: entry.firstSeenAt ?? null,
    note: entry.note && typeof entry.note === 'object' ? { ...entry.note } : null,
  };
}

/**
 * Strip default null/empty fields from a CollabEntry for compact storage.
 * Always keeps: id, gameId, title, format, category, region, status,
 * officialUrl, firstSeenAt.
 * @param {any} entry
 * @returns {Record<string, any>}
 */
export function compactCollabEntry(entry) {
  /** @type {Record<string, any>} */
  const out = {
    id: entry.id,
    gameId: entry.gameId,
  };
  if (isNonEmptyArray(entry.secondaryGameIds)) {
    out.secondaryGameIds = [...entry.secondaryGameIds];
  }
  out.title = entry.title;
  if (entry.description != null) out.description = entry.description;
  if (entry.partner != null) out.partner = entry.partner;
  out.format = entry.format;
  out.category = entry.category;
  out.region = entry.region;
  out.status = entry.status;
  if (entry.venue != null) out.venue = entry.venue;
  if (entry.startsAt != null) out.startsAt = entry.startsAt;
  if (entry.endsAt != null) out.endsAt = entry.endsAt;
  if (entry.bannerUrl != null) out.bannerUrl = entry.bannerUrl;
  out.officialUrl = entry.officialUrl;
  if (isNonEmptyArray(entry.highlights)) out.highlights = [...entry.highlights];
  if (entry.howToJoin != null) out.howToJoin = entry.howToJoin;
  if (isNonEmptyArray(entry.sources)) out.sources = [...entry.sources];
  out.firstSeenAt = entry.firstSeenAt ?? null;
  return out;
}

/**
 * Restore omitted default fields on a compact CollabEntry.
 * @param {any} entry
 * @returns {Record<string, any>}
 */
export function hydrateCollabEntry(entry) {
  const hasSecondary = isNonEmptyArray(entry.secondaryGameIds);
  /** @type {Record<string, any>} */
  const out = {
    id: entry.id,
    gameId: entry.gameId,
    ...(hasSecondary ? { secondaryGameIds: [...entry.secondaryGameIds] } : {}),
    title: entry.title,
    description: entry.description ?? null,
    partner: entry.partner ?? null,
    format: entry.format,
    category: entry.category,
    region: entry.region,
    status: entry.status,
    venue: entry.venue ?? null,
    startsAt: entry.startsAt ?? null,
    endsAt: entry.endsAt ?? null,
    bannerUrl: entry.bannerUrl ?? null,
    officialUrl: entry.officialUrl ?? '',
    highlights: Array.isArray(entry.highlights) ? [...entry.highlights] : [],
    howToJoin: entry.howToJoin ?? null,
    sources: Array.isArray(entry.sources) ? [...entry.sources] : [],
    firstSeenAt: entry.firstSeenAt ?? null,
  };
  return out;
}

/**
 * Indent subsequent lines of a multi-line JSON string by `spaces`.
 * @param {string} json
 * @param {number} spaces
 * @returns {string}
 */
function indentSubsequentLines(json, spaces) {
  const pad = ' '.repeat(spaces);
  return json.replace(/\n/g, `\n${pad}`);
}

/**
 * Format an array of entries with one compact JSON object per line.
 * @param {any[]} items
 * @param {(entry: any) => Record<string, any>} compactor
 * @param {number} indentSpaces
 * @returns {string}
 */
function formatCompactArray(items, compactor, indentSpaces) {
  if (!Array.isArray(items) || items.length === 0) return '[]';
  const entryPad = ' '.repeat(indentSpaces + 2);
  const closePad = ' '.repeat(indentSpaces);
  const lines = items.map((item) => `${entryPad}${JSON.stringify(compactor(item))}`);
  return `[\n${lines.join(',\n')}\n${closePad}]`;
}

/**
 * Serialize a codes, quests, or collabs dataset with pretty-printed top-level
 * metadata and one compact single-line JSON object per entry.
 * @param {Record<string, any>} dataset
 * @returns {string}
 */
export function serializeCompactDataset(dataset) {
  const keys = Object.keys(dataset);
  if (keys.length === 0) return '{}\n';

  const renderedProps = [];
  for (const key of keys) {
    const value = dataset[key];
    if (value === undefined) continue;

    if (key === 'games' && value && typeof value === 'object' && !Array.isArray(value)) {
      const gameKeys = Object.keys(value);
      if (gameKeys.length === 0) {
        renderedProps.push(`  "games": {}`);
      } else {
        const gameProps = gameKeys.map((gameId) => {
          const list = Array.isArray(value[gameId]) ? value[gameId] : [];
          return `    ${JSON.stringify(gameId)}: ${formatCompactArray(list, compactCodeEntry, 4)}`;
        });
        renderedProps.push(`  "games": {\n${gameProps.join(',\n')}\n  }`);
      }
      continue;
    }

    if (key === 'quests' && Array.isArray(value)) {
      renderedProps.push(`  "quests": ${formatCompactArray(value, compactQuestEntry, 2)}`);
      continue;
    }

    if (key === 'collabs' && Array.isArray(value)) {
      renderedProps.push(`  "collabs": ${formatCompactArray(value, compactCollabEntry, 2)}`);
      continue;
    }

    const formatted = JSON.stringify(value, null, 2);
    renderedProps.push(`  ${JSON.stringify(key)}: ${indentSubsequentLines(formatted, 2)}`);
  }

  return `{\n${renderedProps.join(',\n')}\n}\n`;
}

/**
 * Check whether an on-disk JSON string already matches the exact canonical
 * compact serialization (ignoring metadata timestamp/latency differences when
 * `dataset` is supplied).
 * @param {string} rawText
 * @param {Record<string, any>} [dataset]
 * @returns {boolean}
 */
export function isDatasetCompactFormatted(rawText, dataset) {
  if (typeof rawText !== 'string' || !rawText.trim()) return false;
  let parsed;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    return false;
  }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return false;

  if (dataset && typeof dataset === 'object') {
    for (const key of ['games', 'quests', 'collabs']) {
      if (key in dataset && !(key in parsed)) return false;
    }
  }

  return rawText === serializeCompactDataset(parsed);
}
