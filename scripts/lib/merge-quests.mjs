/**
 * Pure helper functions for matching, parsing, deduplicating, merging, and
 * tracking HoYoverse Discord Quests across public catalog feeds and manual
 * overrides. Zero external dependencies so GitHub Actions runs directly on
 * Node 22.
 */

import { GAME_IDS, normalizeRewardItem, parseRewardString } from './merge-codes.mjs';

export const HOYO_APP_IDS = {
  '762434991303950386': 'genshin',
  '1121201675240210523': 'hsr',
  '1257819671114289184': 'zzz',
  '1555078804370890823': 'petit-planet',
};

const HOYO_ANDROID_APP_IDS = {
  'com.hoyoverse.planet': 'petit-planet',
};

const KNOWN_TASK_TYPES = new Set([
  'PLAY_ON_DESKTOP',
  'STREAM_ON_DESKTOP',
  'PLAY_ON_MOBILE',
  'PLAY_ON_PLAYSTATION',
  'PLAY_ON_XBOX',
  'PLAY_ON_SWITCH',
  'WATCH_VIDEO',
  'WATCH_VIDEO_ON_DESKTOP',
  'WATCH_VIDEO_ON_MOBILE',
  'PLAY_ACTIVITY',
  'COMPLETE_ACHIEVEMENT',
  'ACHIEVEMENT_IN_ACTIVITY',
]);

const EXPLICIT_GAME_PATTERNS = [
  { gameId: 'hna', regex: /honkai\s*:?\s*nexus\s+anima|\bnexus\s+anima\b/i },
  { gameId: 'hi3', regex: /honkai\s+impact\s+3(?:rd)?\b/i },
  { gameId: 'hsr', regex: /honkai\s*:?\s*star\s+rail\b/i },
  { gameId: 'genshin', regex: /genshin\s+impact\b/i },
  { gameId: 'zzz', regex: /zenless\s+zone\s+zero\b/i },
  { gameId: 'petit-planet', regex: /petit\s+planet\b/i },
  { gameId: 'tot', regex: /tears\s+of\s+themis\b/i },
];

const SHORT_GAME_PATTERNS = [
  { gameId: 'hi3', regex: /\bhi3\b/i },
  { gameId: 'hsr', regex: /\bstar\s+rail\b/i },
  { gameId: 'genshin', regex: /\bgenshin\b/i },
  { gameId: 'zzz', regex: /\bzzz\b/i },
];

const HOYO_PUBLISHER_REGEX = /\b(?:hoyoverse|mihoyo|cognosphere)\b/i;

const VIDEO_ASSET_EXT_REGEX = /\.(?:mp4|webm|m3u8)(?:[?#].*)?$/i;

/**
 * Unwrap `{ id, config }` envelope if present.
 * @param {any} rawQuest
 * @returns {{ id: string, config: any } | null}
 */
function unwrapQuest(rawQuest) {
  if (!rawQuest || typeof rawQuest !== 'object') return null;
  const config =
    rawQuest.config && typeof rawQuest.config === 'object' ? rawQuest.config : rawQuest;
  const id = String(rawQuest.id ?? config.id ?? config.quest_id ?? '').trim();
  return { id, config };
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
 * Normalize an HTTPS-only URL, rejecting HTTP and non-URL placeholders.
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
 * Strip placeholder markers and stray surrounding double quotes from Discord
 * redemption instruction copy.
 * @param {any} raw
 * @returns {string | null}
 */
function cleanInstructions(raw) {
  if (typeof raw !== 'string') return null;
  let text = raw.trim();
  while (text.length >= 2 && text.startsWith('"') && text.endsWith('"')) {
    text = text.slice(1, -1).trim();
  }
  if (!text || text.toUpperCase() === 'PLACEHOLDER') return null;
  return text;
}

/**
 * Normalize a single extracted in-game reward item using merge-codes helpers
 * plus HoYoverse-specific cleanup (footnote asterisks, trailing periods, and
 * consistent singular currency labels).
 * @param {string} raw
 * @returns {string}
 */
function cleanQuestRewardItem(raw) {
  if (typeof raw !== 'string') return '';
  let text = raw
    .replace(/\u00a0/g, ' ')
    .replace(/(\d)\*+/g, '$1')
    .replace(/^[\s•\-*]+/, '')
    .replace(/[\s.*]+$/, '')
    .trim();
  if (!text) return '';
  text = normalizeRewardItem(text);
  if (!text) return '';
  return text
    .replace(/^Primogems(\s*×)/i, 'Primogem$1')
    .replace(/^Polychromes(\s*×)/i, 'Polychrome$1')
    .replace(/^Stellar Jades(\s*×)/i, 'Stellar Jade$1')
    .replace(/^Credits(\s*×)/i, 'Credit$1');
}

/**
 * Match a raw Discord Quest object to one of HoYoCodeHub's 7 supported GameIds,
 * strictly returning `null` for non-HoYoverse campaigns.
 * @param {any} rawQuest
 * @returns {string | null}
 */
export function matchHoYoGameId(rawQuest) {
  const unwrapped = unwrapQuest(rawQuest);
  if (!unwrapped) return null;
  const { config } = unwrapped;

  // 1. Authoritative Discord Application IDs
  const appIds = [
    config.application?.id,
    config.application_id,
    ...Object.values(config.task_config_v2?.tasks || {}).flatMap((task) =>
      Array.isArray(task?.applications) ? task.applications.map((app) => app?.id) : []
    ),
    ...Object.values(config.task_config?.tasks || {}).flatMap((task) =>
      Array.isArray(task?.applications) ? task.applications.map((app) => app?.id) : []
    ),
  ];

  for (const rawId of appIds) {
    if (rawId === undefined || rawId === null) continue;
    const mapped = HOYO_APP_IDS[String(rawId).trim()];
    if (mapped) return mapped;
  }

  // 2. Mobile CTA Android package IDs (e.g. mobile video quest under generic Discord app ID)
  const androidAppId = String(config.cta_config?.android?.android_app_id ?? '')
    .trim()
    .toLowerCase();
  if (androidAppId && HOYO_ANDROID_APP_IDS[androidAppId]) {
    return HOYO_ANDROID_APP_IDS[androidAppId];
  }

  // 3. Text match across publisher, titles, quest name, and application names
  const msgs = config.messages || {};
  const publisher = String(msgs.game_publisher ?? '').trim();
  const titleText = [
    msgs.game_title,
    msgs.quest_name,
    config.application?.name,
    config.application_name,
  ]
    .filter((v) => typeof v === 'string' && v.trim())
    .join(' ');
  const fullText = [publisher, titleText].filter(Boolean).join(' ');
  if (!fullText) return null;

  const hasHoYoPublisher = HOYO_PUBLISHER_REGEX.test(publisher) || HOYO_PUBLISHER_REGEX.test(fullText);

  for (const { gameId, regex } of EXPLICIT_GAME_PATTERNS) {
    if (regex.test(titleText)) return gameId;
  }

  if (hasHoYoPublisher || !publisher) {
    for (const { gameId, regex } of SHORT_GAME_PATTERNS) {
      if (regex.test(titleText)) return gameId;
    }
  }

  return null;
}

/**
 * Resolve a Discord Quest CDN asset path to a strict HTTPS URL.
 * Returns `null` for empty, non-string, `PLACEHOLDER`, or insecure `http://` values.
 * @param {string} questId
 * @param {any} assetPath
 * @returns {string | null}
 */
export function resolveDiscordQuestCdnUrl(questId, assetPath) {
  if (!assetPath || typeof assetPath !== 'string') return null;
  const trimmed = assetPath.trim();
  if (!trimmed || trimmed.toUpperCase() === 'PLACEHOLDER') return null;
  if (/^https:\/\//i.test(trimmed)) return trimmed;
  if (/^http:\/\//i.test(trimmed)) return null;
  if (trimmed.startsWith('quests/')) {
    return `https://cdn.discordapp.com/${trimmed}`;
  }
  const cleanId = String(questId ?? '').trim();
  if (!cleanId) return null;
  return `https://cdn.discordapp.com/quests/${cleanId}/${trimmed}`;
}

/**
 * Extract normalized in-game item strings (e.g. `["Stellar Jade ×30", "Credit ×20,000"]`)
 * from reward names (`+ Primogems x30`) and redemption instructions.
 * @param {string} rewardName
 * @param {string | null} redemptionInstructions
 * @returns {string[]}
 */
export function extractQuestInGameItems(rewardName, redemptionInstructions) {
  const items = [];
  const seen = new Set();

  const pushItem = (raw) => {
    const cleaned = cleanQuestRewardItem(raw);
    if (!cleaned) return;
    const key = cleaned.toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    items.push(cleaned);
  };

  const pushListSegment = (segment) => {
    if (!segment) return;
    // Strip inline footnote markers after quantities before splitting sentence boundaries
    const normalized = segment.replace(/(\d)\*+/g, '$1').trim();
    const listPart = normalized
      .split(/\.\s*(?:\*|\r?\n|$|[A-Z])|\r?\n/)[0]
      .trim()
      .replace(/\.+$/, '');
    if (!listPart) return;
    for (const token of parseRewardString(listPart)) {
      // Strip trailing ", and " clause if parseRewardString kept an unsplit conjunction
      pushItem(token);
    }
  };

  if (typeof redemptionInstructions === 'string' && redemptionInstructions.trim()) {
    const text = redemptionInstructions;
    const contentsMatch = text.match(
      /(?:Reward Contents|Redemption Code Contents?)\s*(?::\s*|(?:\r?\n)+)\s*([^\r\n]+)/i
    );
    if (contentsMatch) {
      pushListSegment(contentsMatch[1]);
    } else {
      const containsMatch = text.match(/\bcontains\s+([^\r\n]+)/i);
      if (containsMatch) {
        pushListSegment(containsMatch[1]);
      }
    }
  }

  if (typeof rewardName === 'string' && rewardName.includes('+')) {
    const suffix = rewardName.split(/\s*\+\s*/).slice(1).join(', ');
    for (const token of parseRewardString(suffix)) {
      pushItem(token);
    }
  }

  return items;
}

/**
 * Parse quest completion tasks from v2, v2-alt (`task_config`), or legacy v1 configs.
 * Returns `[]` when no task specification is present (never fabricates tasks).
 * @param {any} config
 * @returns {Array<{ type: string, targetSeconds: number }>}
 */
function parseQuestTasks(config) {
  const rawTaskMap =
    config.task_config_v2?.tasks && typeof config.task_config_v2.tasks === 'object'
      ? config.task_config_v2.tasks
      : config.task_config?.tasks && typeof config.task_config.tasks === 'object'
        ? config.task_config.tasks
        : null;

  if (rawTaskMap && Object.keys(rawTaskMap).length > 0) {
    const tasks = [];
    const seen = new Set();
    for (const [key, value] of Object.entries(rawTaskMap)) {
      if (!value || typeof value !== 'object') continue;
      const rawType = String(value.type || value.event_name || key || '').trim().toUpperCase();
      const type = KNOWN_TASK_TYPES.has(rawType) ? rawType : 'OTHER';
      const num = Number(value.target);
      const targetSeconds = Number.isFinite(num) && num > 0 ? Math.round(num) : 0;
      const dedupeKey = `${type}:${targetSeconds}`;
      if (seen.has(dedupeKey)) continue;
      seen.add(dedupeKey);
      tasks.push({ type, targetSeconds });
    }
    return tasks;
  }

  const streamMinutes = Number(config.stream_duration_requirement_minutes);
  if (Number.isFinite(streamMinutes) && streamMinutes > 0) {
    return [
      {
        type: 'STREAM_ON_DESKTOP',
        targetSeconds: Math.round(streamMinutes * 60),
      },
    ];
  }

  return [];
}

/**
 * Classify a raw Discord reward object into QuestRewardKind.
 * @param {any} reward
 * @returns {'in-game-code' | 'orbs' | 'collectible' | 'other'}
 */
function classifyRewardKind(reward) {
  if (reward?.type === 1 || reward?.tag === 1) return 'in-game-code';
  if (reward?.type === 4) return 'orbs';
  if (reward?.type === 3 || reward?.type === 2) return 'collectible';
  return 'other';
}

/**
 * Score a parsed reward entry so multi-tier duplicates keep the richest version.
 * @param {any} reward
 * @returns {number}
 */
function scoreRewardRichness(reward) {
  let score = 0;
  if (reward.name.includes('+')) score += 100;
  score += reward.inGameItems.length * 20;
  if (reward.redemptionInstructions) score += 10;
  if (reward.redemptionLink) score += 5;
  if (reward.assetUrl) score += 3;
  score += Math.min(reward.name.length, 50) * 0.01;
  return score;
}

/**
 * Deduplicate multi-tier rewards (e.g. `V4.6 Bundle + Primogems x30` vs `V4.6 Bundle`)
 * while preserving genuinely distinct rewards.
 * @param {any[]} rewards
 * @returns {any[]}
 */
function deduplicateRewards(rewards) {
  const byBaseKey = new Map();
  const order = [];

  for (const reward of rewards) {
    const baseName = reward.name
      .split(/\s+\+\s+/)[0]
      .replace(/\s+/g, ' ')
      .trim()
      .toLowerCase();
    const key = `${reward.kind}:${baseName}`;
    const existing = byBaseKey.get(key);
    if (!existing) {
      byBaseKey.set(key, reward);
      order.push(key);
    } else if (scoreRewardRichness(reward) > scoreRewardRichness(existing)) {
      byBaseKey.set(key, reward);
    }
  }

  return order.map((key) => byBaseKey.get(key));
}

/**
 * Parse quest rewards from v2/hybrid `rewards_config.rewards` or legacy v1 `rewards`.
 * @param {string} questId
 * @param {any} config
 * @returns {any[]}
 */
function parseQuestRewards(questId, config) {
  const rawRewards = Array.isArray(config.rewards_config?.rewards)
    ? config.rewards_config.rewards
    : Array.isArray(config.rewards)
      ? config.rewards
      : [];

  const fallbackInstructions = cleanInstructions(
    config.messages?.reward_redemption_instructions_by_platform?.['0']
  );
  const groupExpiresAt = normalizeIsoTimestamp(
    config.rewards_config?.rewards_expire_at ?? config.reward_code_expires_at ?? null
  );

  const parsed = [];
  for (const reward of rawRewards) {
    if (!reward || typeof reward !== 'object') continue;
    const rawName = reward.messages?.name ?? reward.name ?? '';
    const name = typeof rawName === 'string' ? rawName.trim() : '';
    if (!name) continue;

    const kind = classifyRewardKind(reward);
    const assetUrl =
      resolveDiscordQuestCdnUrl(questId, reward.asset) ||
      resolveDiscordQuestCdnUrl(questId, reward.asset_video);
    const isVideoAsset = Boolean(assetUrl && VIDEO_ASSET_EXT_REGEX.test(assetUrl));

    const redemptionInstructions =
      cleanInstructions(reward.messages?.redemption_instructions_by_platform?.['0']) ??
      fallbackInstructions;
    const redemptionLink = normalizeHttpsUrl(reward.redemption_link);
    const orbQuantity =
      typeof reward.orb_quantity === 'number' && Number.isFinite(reward.orb_quantity)
        ? reward.orb_quantity
        : null;
    const premiumOrbQuantity =
      typeof reward.premium_orb_quantity === 'number' && Number.isFinite(reward.premium_orb_quantity)
        ? reward.premium_orb_quantity
        : null;
    const expiresAt = normalizeIsoTimestamp(reward.expires_at ?? null) ?? groupExpiresAt;

    parsed.push({
      kind,
      name,
      orbQuantity,
      premiumOrbQuantity,
      assetUrl,
      isVideoAsset,
      redemptionLink,
      redemptionInstructions,
      expiresAt,
      inGameItems: extractQuestInGameItems(name, redemptionInstructions),
    });
  }

  return deduplicateRewards(parsed);
}

/**
 * Resolve hero artwork URL across Discord Quest asset fields.
 * @param {string} questId
 * @param {any} assets
 * @returns {string | null}
 */
function resolveHeroImageUrl(questId, assets) {
  if (!assets || typeof assets !== 'object') return null;
  for (const key of ['hero', 'quest_bar_hero', 'game_tile_dark', 'game_tile_light', 'game_tile']) {
    const resolved = resolveDiscordQuestCdnUrl(questId, assets[key]);
    if (resolved && !VIDEO_ASSET_EXT_REGEX.test(resolved)) return resolved;
  }
  return null;
}

/**
 * Parse a Discord Quest catalog payload (array or `{ quests: [...] }`), filtering
 * strictly to HoYoverse quests and normalizing each record.
 * @param {any} payload
 * @param {string} sourceName
 * @param {string} nowIso
 * @returns {{ totalCatalogCount: number, quests: any[] } | null}
 */
export function parseQuestsFeedPayload(payload, sourceName, nowIso = new Date().toISOString()) {
  const list = Array.isArray(payload)
    ? payload
    : payload && Array.isArray(payload.quests)
      ? payload.quests
      : null;
  if (!list) return null;

  const nowMs = Date.parse(nowIso);
  const quests = [];

  for (const rawQuest of list) {
    const gameId = matchHoYoGameId(rawQuest);
    if (!gameId) continue;
    const unwrapped = unwrapQuest(rawQuest);
    if (!unwrapped || !unwrapped.id) continue;

    const { id, config } = unwrapped;
    const expiresAt = normalizeIsoTimestamp(config.expires_at);
    if (!expiresAt) continue;
    const startsAt = normalizeIsoTimestamp(config.starts_at) ?? expiresAt;

    const msgs = config.messages || {};
    const gameTitle = String(
      msgs.game_title ?? config.application?.name ?? config.application_name ?? ''
    ).trim();
    const title = String(msgs.quest_name ?? gameTitle ?? id).trim();
    const publisher = String(msgs.game_publisher ?? 'HoYoverse').trim() || 'HoYoverse';

    const rewardsExpireAt = normalizeIsoTimestamp(
      config.rewards_config?.rewards_expire_at ?? config.reward_code_expires_at ?? null
    );
    const ctaUrl =
      normalizeHttpsUrl(config.cta_config?.link) ||
      normalizeHttpsUrl(config.get_game_link) ||
      normalizeHttpsUrl(config.application?.link);

    const status =
      !Number.isNaN(nowMs) && Date.parse(expiresAt) > nowMs ? 'active' : 'expired';

    quests.push({
      id,
      gameId,
      title,
      gameTitle: gameTitle || title,
      publisher,
      status,
      startsAt,
      expiresAt,
      rewardsExpireAt,
      discordUrl: `https://discord.com/quests/${id}`,
      ctaUrl,
      heroImageUrl: resolveHeroImageUrl(id, config.assets),
      tasks: parseQuestTasks(config),
      rewards: parseQuestRewards(id, config),
      sources: [sourceName],
      firstSeenAt: nowIso,
      note: null,
    });
  }

  return {
    totalCatalogCount: list.length,
    quests,
  };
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
 * Deep-clone a quest entry to avoid mutating caller inputs.
 * @param {any} entry
 * @returns {any}
 */
function cloneQuest(entry) {
  return {
    ...entry,
    tasks: Array.isArray(entry.tasks) ? entry.tasks.map((t) => ({ ...t })) : [],
    rewards: Array.isArray(entry.rewards)
      ? entry.rewards.map((r) => ({
          ...r,
          inGameItems: Array.isArray(r.inGameItems) ? [...r.inGameItems] : [],
        }))
      : [],
    sources: Array.isArray(entry.sources) ? [...entry.sources] : [],
    note: entry.note && typeof entry.note === 'object' ? { ...entry.note } : null,
  };
}

/**
 * Merge existing archived quests, primary `discordquest` feed, fallback `aamiaa`
 * feed, manual overrides, and force-expire rules.
 */
export function mergeQuests({
  existing = [],
  discordquest = null,
  aamiaa = null,
  manualAddOrOverride = [],
  manualForceExpire = [],
  nowIso = new Date().toISOString(),
}) {
  const nowMs = Date.parse(nowIso);
  /** @type {Map<string, any>} */
  const map = new Map();
  const seenInPrimary = new Set();

  // 1. Seed with existing archive (preserved indefinitely)
  for (const item of existing || []) {
    if (!item || typeof item !== 'object') continue;
    const id = String(item.id ?? '').trim();
    if (!id || !GAME_IDS.includes(item.gameId)) continue;
    map.set(id, {
      ...cloneQuest(item),
      id,
      discordUrl: item.discordUrl || `https://discord.com/quests/${id}`,
    });
  }

  // 2. Apply primary source (`discordquest`)
  const primaryList = Array.isArray(discordquest)
    ? discordquest
    : Array.isArray(discordquest?.quests)
      ? discordquest.quests
      : [];

  for (const item of primaryList) {
    if (!item || typeof item !== 'object') continue;
    const id = String(item.id ?? '').trim();
    if (!id || !GAME_IDS.includes(item.gameId)) continue;
    seenInPrimary.add(id);
    const prev = map.get(id);
    if (prev) {
      map.set(id, {
        ...cloneQuest(item),
        id,
        ctaUrl: item.ctaUrl ?? prev.ctaUrl ?? null,
        heroImageUrl: item.heroImageUrl ?? prev.heroImageUrl ?? null,
        rewardsExpireAt: item.rewardsExpireAt ?? prev.rewardsExpireAt ?? null,
        tasks: item.tasks?.length ? item.tasks.map((t) => ({ ...t })) : prev.tasks,
        rewards: item.rewards?.length
          ? item.rewards.map((r) => ({ ...r, inGameItems: [...(r.inGameItems || [])] }))
          : prev.rewards,
        sources: mergeSources(prev.sources, item.sources || ['discordquest']),
        firstSeenAt: prev.firstSeenAt || item.firstSeenAt || nowIso,
        note: prev.note ?? item.note ?? null,
      });
    } else {
      map.set(id, {
        ...cloneQuest(item),
        id,
        sources: mergeSources([], item.sources || ['discordquest']),
        firstSeenAt: item.firstSeenAt || nowIso,
      });
    }
  }

  // 3. Apply fallback source (`aamiaa`)
  const fallbackList = Array.isArray(aamiaa)
    ? aamiaa
    : Array.isArray(aamiaa?.quests)
      ? aamiaa.quests
      : [];

  for (const item of fallbackList) {
    if (!item || typeof item !== 'object') continue;
    const id = String(item.id ?? '').trim();
    if (!id || !GAME_IDS.includes(item.gameId)) continue;
    const prev = map.get(id);
    if (prev && seenInPrimary.has(id)) {
      prev.sources = mergeSources(prev.sources, item.sources || ['aamiaa']);
      if (!prev.ctaUrl && item.ctaUrl) prev.ctaUrl = item.ctaUrl;
      if (!prev.heroImageUrl && item.heroImageUrl) prev.heroImageUrl = item.heroImageUrl;
      if (!prev.rewardsExpireAt && item.rewardsExpireAt) prev.rewardsExpireAt = item.rewardsExpireAt;
      if (!prev.tasks.length && item.tasks?.length) {
        prev.tasks = item.tasks.map((t) => ({ ...t }));
      }
      if (!prev.rewards.length && item.rewards?.length) {
        prev.rewards = item.rewards.map((r) => ({ ...r, inGameItems: [...(r.inGameItems || [])] }));
      }
    } else if (prev) {
      map.set(id, {
        ...cloneQuest(item),
        id,
        ctaUrl: item.ctaUrl ?? prev.ctaUrl ?? null,
        heroImageUrl: item.heroImageUrl ?? prev.heroImageUrl ?? null,
        rewardsExpireAt: item.rewardsExpireAt ?? prev.rewardsExpireAt ?? null,
        tasks: item.tasks?.length ? item.tasks.map((t) => ({ ...t })) : prev.tasks,
        rewards: item.rewards?.length
          ? item.rewards.map((r) => ({ ...r, inGameItems: [...(r.inGameItems || [])] }))
          : prev.rewards,
        sources: mergeSources(prev.sources, item.sources || ['aamiaa']),
        firstSeenAt: prev.firstSeenAt || item.firstSeenAt || nowIso,
        note: prev.note ?? item.note ?? null,
      });
    } else {
      map.set(id, {
        ...cloneQuest(item),
        id,
        sources: mergeSources([], item.sources || ['aamiaa']),
        firstSeenAt: item.firstSeenAt || nowIso,
      });
    }
  }

  // 4. Apply manual overrides (highest priority)
  for (const override of manualAddOrOverride || []) {
    if (!override || typeof override !== 'object') continue;
    const id = String(override.id ?? '').trim();
    if (!id) continue;
    const prev = map.get(id);
    const gameId = override.gameId ?? prev?.gameId;
    if (!gameId || !GAME_IDS.includes(gameId)) continue;

    const startsAt =
      normalizeIsoTimestamp(override.startsAt) ?? prev?.startsAt ?? nowIso;
    const expiresAt =
      normalizeIsoTimestamp(override.expiresAt) ?? prev?.expiresAt ?? nowIso;
    const rewardsExpireAt =
      override.rewardsExpireAt !== undefined
        ? normalizeIsoTimestamp(override.rewardsExpireAt)
        : prev?.rewardsExpireAt ?? null;

    map.set(id, {
      id,
      gameId,
      title: override.title !== undefined ? String(override.title).trim() : prev?.title ?? id,
      gameTitle:
        override.gameTitle !== undefined
          ? String(override.gameTitle).trim()
          : prev?.gameTitle ?? '',
      publisher:
        override.publisher !== undefined
          ? String(override.publisher).trim()
          : prev?.publisher ?? 'HoYoverse',
      status: override.status === 'expired' ? 'expired' : 'active',
      startsAt,
      expiresAt,
      rewardsExpireAt,
      discordUrl:
        override.discordUrl !== undefined
          ? override.discordUrl
          : prev?.discordUrl ?? `https://discord.com/quests/${id}`,
      ctaUrl:
        override.ctaUrl !== undefined
          ? override.ctaUrl
          : prev?.ctaUrl ?? null,
      heroImageUrl:
        override.heroImageUrl !== undefined
          ? override.heroImageUrl
          : prev?.heroImageUrl ?? null,
      tasks: Array.isArray(override.tasks)
        ? override.tasks.map((t) => ({ ...t }))
        : prev?.tasks ?? [],
      rewards: Array.isArray(override.rewards)
        ? override.rewards.map((r) => ({ ...r, inGameItems: [...(r.inGameItems || [])] }))
        : prev?.rewards ?? [],
      sources: mergeSources(prev?.sources || [], ['manual']),
      firstSeenAt: override.firstSeenAt || prev?.firstSeenAt || nowIso,
      note:
        override.note !== undefined
          ? override.note && typeof override.note === 'object'
            ? { ...override.note }
            : null
          : prev?.note ?? null,
    });
  }

  // 5. Recompute status honoring manual forceExpire and wall-clock expiration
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

  // Also honor explicit manual override `status: 'expired'`
  const manuallyExpiredSet = new Set(
    (manualAddOrOverride || [])
      .filter((entry) => entry && entry.status === 'expired' && entry.id !== undefined)
      .map((entry) => String(entry.id).trim())
  );

  const active = [];
  const expired = [];

  for (const entry of map.values()) {
    const expMs = Date.parse(entry.expiresAt);
    const forcedExpired = forceExpireSet.has(entry.id) || manuallyExpiredSet.has(entry.id);
    const isActive = !forcedExpired && !Number.isNaN(nowMs) && !Number.isNaN(expMs) && expMs > nowMs;
    entry.status = isActive ? 'active' : 'expired';
    if (isActive) {
      active.push(entry);
    } else {
      expired.push(entry);
    }
  }

  // 6. Sort active by soonest expiresAt asc; expired by latest expiresAt desc
  active.sort((a, b) => {
    const diff = Date.parse(a.expiresAt) - Date.parse(b.expiresAt);
    if (diff !== 0) return diff;
    return a.id.localeCompare(b.id);
  });

  expired.sort((a, b) => {
    const diff = Date.parse(b.expiresAt) - Date.parse(a.expiresAt);
    if (diff !== 0) return diff;
    return b.id.localeCompare(a.id);
  });

  return [...active, ...expired];
}

/**
 * Compare two quest datasets ignoring `updatedAt` and `latencyMs` jitter so
 * no-op syncs do not generate empty commits in GitHub Actions.
 * @param {any} prevData
 * @param {any} nextData
 * @returns {boolean}
 */
export function hasSubstantialQuestChanges(prevData, nextData) {
  if (!prevData || !Array.isArray(prevData.quests)) return true;
  if (!prevData.sourceDetails && nextData?.sourceDetails) return true;

  const normalize = (dataset) => {
    const sourceStatus = {
      discordquest: dataset?.sourceStatus?.discordquest ?? null,
      aamiaa: dataset?.sourceStatus?.aamiaa ?? null,
    };
    const manual = {
      overrideCount: dataset?.sourceDetails?.manual?.overrideCount ?? 0,
      forceExpireCount: dataset?.sourceDetails?.manual?.forceExpireCount ?? 0,
    };
    const quests = (Array.isArray(dataset?.quests) ? dataset.quests : []).map((q) => ({
      id: q.id,
      gameId: q.gameId,
      title: q.title,
      gameTitle: q.gameTitle,
      publisher: q.publisher,
      status: q.status,
      startsAt: q.startsAt,
      expiresAt: q.expiresAt,
      rewardsExpireAt: q.rewardsExpireAt ?? null,
      discordUrl: q.discordUrl,
      ctaUrl: q.ctaUrl ?? null,
      heroImageUrl: q.heroImageUrl ?? null,
      tasks: Array.isArray(q.tasks)
        ? q.tasks.map((t) => ({ type: t.type, targetSeconds: t.targetSeconds }))
        : [],
      rewards: Array.isArray(q.rewards)
        ? q.rewards.map((r) => ({
            kind: r.kind,
            name: r.name,
            orbQuantity: r.orbQuantity ?? null,
            premiumOrbQuantity: r.premiumOrbQuantity ?? null,
            assetUrl: r.assetUrl ?? null,
            isVideoAsset: Boolean(r.isVideoAsset),
            redemptionLink: r.redemptionLink ?? null,
            redemptionInstructions: r.redemptionInstructions ?? null,
            expiresAt: r.expiresAt ?? null,
            inGameItems: Array.isArray(r.inGameItems) ? [...r.inGameItems] : [],
          }))
        : [],
      sources: [...(q.sources || [])].sort(),
      firstSeenAt: q.firstSeenAt ?? null,
      note: q.note ?? null,
    }));
    return JSON.stringify({ sourceStatus, manual, quests });
  };

  return normalize(prevData) !== normalize(nextData);
}
