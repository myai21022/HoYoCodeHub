import type { Locale } from '../types';

/**
 * Dictionary translating common English HoYoverse reward names to Traditional Chinese.
 * Matching is case-insensitive and handles simple plural forms.
 */
const REWARD_ZH_MAP: Array<[RegExp, string]> = [
  // Genshin Impact
  [/^Primogems?$/i, '原石'],
  [/^Mora$/i, '摩拉'],
  [/^Hero'?s Wit$/i, '大英雄的經驗'],
  [/^Adventurer'?s Experience$/i, '冒險家的經驗'],
  [/^Wanderer'?s Advice$/i, '流浪者的經驗'],
  [/^Mystic Enhancement Ore$/i, '精鍛用魔礦'],
  [/^Fine Enhancement Ore$/i, '精鍛用良礦'],
  [/^Enhancement Ore$/i, '精鍛用雜礦'],
  [/^Geodes? of Replication$/i, '摹刻晶簇'],
  [/^Jueyun Chili Chicken$/i, '絕雲椒椒雞'],
  [/^Stir-?Fried Fish Noodles$/i, '扣三絲 / 爆炒魚麵'],
  [/^Rimecurrant Ice Cream$/i, '霜莓雪糕'],
  [/^Mint Jelly$/i, '薄荷果凍'],
  [/^Fragile Resin$/i, '脆弱樹脂'],

  // Honkai: Star Rail
  [/^Stellar Jades?$/i, '星瓊'],
  [/^Credits?$/i, '信用點'],
  [/^Fuel$/i, '燃料'],
  [/^Traveler'?s Guides?$/i, '漫遊指南'],
  [/^Adventure Logs?$/i, '冒險紀錄'],
  [/^Condensed Aether$/i, '凝縮乙太'],
  [/^Refined Aether$/i, '提純乙太'],
  [/^Lost Gold Fragments?$/i, '遺失碎金'],
  [/^Lost Crystal$/i, '遺失晶塊'],
  [/^Bottled Soda$/i, '瓶裝汽水'],
  [/^Aeon Balloons?$/i, '星神氣球'],
  [/^Heroic Variables?$/i, '英雄變數'],
  [/^Cold Jokes?$/i, '冷笑話'],
  [/^(?:The\s+)?Fluffy Multi-?Functional Fan Glowsticks?$/i, '蓬鬆多功能應援螢光棒'],

  // Zenless Zone Zero
  [/^Polychromes?$/i, '菲林'],
  [/^Denn(?:y|ies)$/i, '丁尼'],
  [/^Official Investigator Logs?$/i, '正式調查員紀錄'],
  [/^Senior Investigator Logs?$/i, '資深調查員紀錄'],
  [/^Investigator Logs?$/i, '調查員紀錄'],
  [/^W-?Engine Power Suppl(?:y|ies)$/i, '音擎能源模組'],
  [/^W-?Engine Energy Modules?$/i, '音擎能源模組'],
  [/^Bangboo Algorithm Modules?$/i, '邦布演算法模組'],
  [/^Bangboo System Widgets?$/i, '邦布系統組件'],

  // Petit Planet (星布谷地)
  [/^Lucasprouts?$/i, '露芽'],
  [/^Curio Sea Whistles?$/i, '奇物海哨'],
  [/^Sea Whistles?$/i, '小海哨'],
  [/^Dough$/i, '麵團'],
  [/^Quartz$/i, '石英'],
  [/^Broken Seashells?$/i, '碎貝殼'],
  [/^Broken Woods?$/i, '碎木'],
  [/^Stones?$/i, '石頭'],
];

const PREMIUM_PATTERNS = [
  /primogem/i,
  /原石/,
  /stellar\s*jade/i,
  /星瓊/,
  /polychrome/i,
  /菲林/,
  /lucasprout/i,
  /露芽/,
  /sea\s*whistle/i,
  /海哨/,
  /intertwined\s*fate/i,
  /糾纏之緣/,
  /star\s*rail\s*special\s*pass/i,
  /星軌專票/,
  /encrypted\s*master\s*tape/i,
  /加密母帶/,
];

/**
 * Split a normalized reward string like "Primogem ×60" into item name and qty.
 */
export function splitReward(raw: string): { name: string; qty: string | null } {
  const cleaned = raw.trim().replace(/^and\s+/i, '');
  const leadingX = cleaned.match(/^[x×]\s*([\d,]+)\s+(.+)$/i);
  if (leadingX) {
    return { name: leadingX[2].trim(), qty: leadingX[1] };
  }
  const match = cleaned.match(/^(.+?)\s*[×x]\s*([\d,]+)$/i);
  if (match) {
    return { name: match[1].trim(), qty: match[2] };
  }
  const reverse = cleaned.match(/^([\d,]+)\s*[×x]\s+(.+)$/i);
  if (reverse) {
    return { name: reverse[2].trim(), qty: reverse[1] };
  }
  return { name: cleaned, qty: null };
}

/**
 * Localize a reward string into Traditional Chinese when locale is 'zh-Hant'.
 */
export function localizeReward(raw: string, locale: Locale): string {
  const { name, qty } = splitReward(raw);
  if (locale === 'en') {
    return qty ? `${name} ×${qty}` : name;
  }
  let translated = name;
  for (const [pattern, zhName] of REWARD_ZH_MAP) {
    if (pattern.test(name)) {
      translated = zhName;
      break;
    }
  }
  return qty ? `${translated} ×${qty}` : translated;
}

/**
 * Return true if the reward represents a core pull/gacha currency across the 4 games.
 */
export function isPremiumReward(raw: string): boolean {
  return PREMIUM_PATTERNS.some((pattern) => pattern.test(raw));
}

/**
 * Extract numeric premium currency value from a reward string for unclaimed summaries.
 */
export function extractPremiumAmount(raw: string): number {
  if (!isPremiumReward(raw)) return 0;
  const { qty } = splitReward(raw);
  if (!qty) return 0;
  const num = Number.parseInt(qty.replaceAll(',', ''), 10);
  return Number.isFinite(num) ? num : 0;
}
