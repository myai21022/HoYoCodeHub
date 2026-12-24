import type { Locale } from '../types';

type RewardScript = 'zh-Hant' | 'zh-CN' | 'ja' | 'ko';

interface RewardTranslation {
  pattern: RegExp;
  'zh-Hant': string;
  'zh-CN': string;
  ja?: string;
  ko?: string;
}

/**
 * Dictionary translating common English HoYoverse reward names across scripts.
 * Matching is case-insensitive and handles simple plural forms and curly apostrophes.
 */
const REWARD_TRANSLATIONS: RewardTranslation[] = [
  // Genshin Impact
  {
    pattern: /^Primogems?$/i,
    'zh-Hant': '原石',
    'zh-CN': '原石',
    ja: '原石',
    ko: '원석',
  },
  {
    pattern: /^Mora$/i,
    'zh-Hant': '摩拉',
    'zh-CN': '摩拉',
    ja: 'モラ',
    ko: '모라',
  },
  {
    pattern: /^Hero['’]?s Wit$/i,
    'zh-Hant': '大英雄的經驗',
    'zh-CN': '大英雄的经验',
    ja: '大英雄の経験',
    ko: '영웅의 경험',
  },
  {
    pattern: /^Adventurer['’]?s Experience$/i,
    'zh-Hant': '冒險家的經驗',
    'zh-CN': '冒险家的经验',
    ja: '冒険家の経験',
    ko: '모험가의 경험',
  },
  {
    pattern: /^Wanderer['’]?s Advice$/i,
    'zh-Hant': '流浪者的經驗',
    'zh-CN': '流浪者的经验',
    ja: '流浪人の経験',
    ko: '방랑자의 조언',
  },
  {
    pattern: /^Mystic Enhancement Ore$/i,
    'zh-Hant': '精鍛用魔礦',
    'zh-CN': '精锻用魔矿',
    ja: '仕上げ用魔鉱',
    ko: '정제용 마법 광물',
  },
  {
    pattern: /^Fine Enhancement Ore$/i,
    'zh-Hant': '精鍛用良礦',
    'zh-CN': '精锻用良矿',
    ja: '仕上げ用良鉱石',
    ko: '정제용 양질 광물',
  },
  {
    pattern: /^Enhancement Ore$/i,
    'zh-Hant': '精鍛用雜礦',
    'zh-CN': '精锻用杂矿',
    ja: '仕上げ用雑鉱',
    ko: '정제용 광물',
  },
  {
    pattern: /^Geodes? of Replication$/i,
    'zh-Hant': '重現晶簇',
    'zh-CN': '重现晶簇',
    ja: '再現群晶',
  },
  {
    pattern: /^Jueyun Chili Chicken$/i,
    'zh-Hant': '絕雲椒椒雞',
    'zh-CN': '绝云椒椒鸡',
    ja: '椒椒鶏',
    ko: '절운고추 치킨',
  },
  {
    pattern: /^Stir-?Fried Fish Noodles$/i,
    'zh-Hant': '爆炒魚麵',
    'zh-CN': '爆炒鱼面',
    ja: '魚肉の焼き麺',
    ko: '볶음 어육 국수',
  },
  {
    pattern: /^Rimecurrant Ice Cream$/i,
    'zh-Hant': '霜莓雪糕',
    'zh-CN': '霜莓雪糕',
    ja: 'アイススグリのアイスクリーム',
  },
  {
    pattern: /^Mint Jelly$/i,
    'zh-Hant': '薄荷果凍',
    'zh-CN': '薄荷果冻',
    ja: 'ミントゼリー',
    ko: '민트 젤리',
  },
  {
    pattern: /^Fragile Resin$/i,
    'zh-Hant': '脆弱樹脂',
    'zh-CN': '脆弱树脂',
    ja: '脆弱樹脂',
    ko: '약한 레진',
  },
  {
    pattern: /^Intertwined Fates?$/i,
    'zh-Hant': '糾纏之緣',
    'zh-CN': '纠缠之缘',
    ja: '紡がれた運命',
    ko: '뒤얽힌 인연',
  },
  {
    pattern: /^Acquaint Fates?$/i,
    'zh-Hant': '相遇之緣',
    'zh-CN': '相遇之缘',
    ja: '出会いの縁',
    ko: '만남의 인연',
  },
  {
    pattern: /^Teyvat Fried Eggs?$/i,
    'zh-Hant': '提瓦特煎蛋',
    'zh-CN': '提瓦特煎蛋',
    ja: 'テイワット風目玉焼き',
    ko: '티바트 달걀 프라이',
  },
  {
    pattern: /^Tea Break Pancakes?$/i,
    'zh-Hant': '莊園烤鬆餅',
    'zh-CN': '庄园烤松饼',
    ja: '午後のパンケーキ',
    ko: '장원 팬케이크',
  },
  {
    pattern: /^Cold Cut Platters?$/i,
    'zh-Hant': '冷肉拼盤',
    'zh-CN': '冷肉拼盘',
    ja: '冷製肉盛り合わせ',
    ko: '냉채 모둠',
  },
  {
    pattern: /^Matsutake Meat Rolls?$/i,
    'zh-Hant': '松茸釀肉捲',
    'zh-CN': '松茸酿肉卷',
    ja: '松茸の肉巻き',
    ko: '송이버섯 고기 롤',
  },

  // Honkai: Star Rail
  {
    pattern: /^Stellar Jades?$/i,
    'zh-Hant': '星瓊',
    'zh-CN': '星琼',
    ja: '星玉',
    ko: '성옥',
  },
  {
    pattern: /^Credits?$/i,
    'zh-Hant': '信用點',
    'zh-CN': '信用点',
    ja: '信用ポイント',
    ko: '신용 포인트',
  },
  {
    pattern: /^Fuel$/i,
    'zh-Hant': '燃料',
    'zh-CN': '燃料',
    ja: '燃料',
    ko: '연료',
  },
  {
    pattern: /^Traveler['’]?s Guides?$/i,
    'zh-Hant': '漫遊指南',
    'zh-CN': '漫游指南',
    ja: '漫遊指南',
    ko: '여행 가이드',
  },
  {
    pattern: /^Adventure Logs?$/i,
    'zh-Hant': '冒險紀錄',
    'zh-CN': '冒险记录',
    ja: '冒険記録',
    ko: '모험 기록',
  },
  {
    pattern: /^Condensed Aether$/i,
    'zh-Hant': '凝縮乙太',
    'zh-CN': '凝缩以太',
    ja: '凝縮エーテル',
    ko: '응축된 에테르',
  },
  {
    pattern: /^Refined Aether$/i,
    'zh-Hant': '提純乙太',
    'zh-CN': '提纯以太',
    ja: '精製エーテル',
    ko: '정제된 에테르',
  },
  {
    pattern: /^Lost Gold Fragments?$/i,
    'zh-Hant': '遺失碎金',
    'zh-CN': '遗失碎金',
    ja: '遺失砕金',
    ko: '유실된 황금 파편',
  },
  {
    pattern: /^Lost Crystals?$/i,
    'zh-Hant': '遺失晶塊',
    'zh-CN': '遗失晶块',
    ja: '遺失晶塊',
    ko: '유실된 수정',
  },
  {
    pattern: /^Bottled Sodas?$/i,
    'zh-Hant': '瓶裝汽水',
    'zh-CN': '瓶装汽水',
    ja: 'ボトル入りソーダ',
    ko: '병에 든 소다',
  },
  {
    pattern: /^Aeon Balloons?$/i,
    'zh-Hant': '星神氣球',
    'zh-CN': '星神气球',
  },
  {
    pattern: /^Heroic Variables?$/i,
    'zh-Hant': '英雄變數',
    'zh-CN': '英雄变量',
    ja: '英雄の変数',
  },
  {
    pattern: /^Cold Jokes?$/i,
    'zh-Hant': '冷笑話',
    'zh-CN': '冷笑话',
  },
  {
    pattern: /^(?:The\s+)?Fluffy Multi-?Functional Fan Glowsticks?$/i,
    'zh-Hant': '蓬鬆多功能應援螢光棒',
    'zh-CN': '蓬松多功能应援荧光棒',
    ja: '『もふもふ号』多機能スティックライト',
  },
  {
    pattern: /^Star Rail Special Pass(?:es)?$/i,
    'zh-Hant': '星軌專票',
    'zh-CN': '星轨专票',
    ja: '星軌専用チケット',
    ko: '별의 궤도 전용티켓',
  },

  // Zenless Zone Zero
  {
    pattern: /^Polychromes?$/i,
    'zh-Hant': '菲林',
    'zh-CN': '菲林',
    ja: 'ポリクローム',
    ko: '폴리크롬',
  },
  {
    pattern: /^Denn(?:y|ies)$/i,
    'zh-Hant': '丁尼',
    'zh-CN': '丁尼',
    ja: 'ディニー',
    ko: '데니',
  },
  {
    pattern: /^Official Investigator Logs?$/i,
    'zh-Hant': '正式調查員紀錄',
    'zh-CN': '正式调查员记录',
    ja: '正式調査員の記録',
    ko: '정식 조사원 기록',
  },
  {
    pattern: /^Senior Investigator Logs?$/i,
    'zh-Hant': '資深調查員紀錄',
    'zh-CN': '资深调查员记录',
    ja: 'ベテラン調査員の記録',
    ko: '선임 조사원 기록',
  },
  {
    pattern: /^Investigator Logs?$/i,
    'zh-Hant': '調查員紀錄',
    'zh-CN': '调查员记录',
    ja: '調査員の記録',
    ko: '조사원 기록',
  },
  {
    pattern: /^W-?Engine Power Suppl(?:y|ies)$/i,
    'zh-Hant': '音擎能源模組',
    'zh-CN': '音擎能源模块',
    ja: '音動機電源',
    ko: 'W-엔진 전원',
  },
  {
    pattern: /^W-?Engine Energy Modules?$/i,
    'zh-Hant': '音擎能源模組',
    'zh-CN': '音擎能源模块',
    ja: '音動機エネルギーモジュール',
    ko: 'W-엔진 에너지 모듈',
  },
  {
    pattern: /^Bangboo Algorithm Modules?$/i,
    'zh-Hant': '邦布演算法模組',
    'zh-CN': '邦布算法模块',
    ja: 'ボンプアルゴリズムモジュール',
    ko: 'Bangboo 알고리즘 모듈',
  },
  {
    pattern: /^Bangboo System Widgets?$/i,
    'zh-Hant': '邦布系統組件',
    'zh-CN': '邦布系统组件',
    ja: 'ボンプシステムウィジェット',
    ko: 'Bangboo 시스템 위젯',
  },
  {
    pattern: /^Crystallized Plating Agents?$/i,
    'zh-Hant': '晶質鍍劑',
    'zh-CN': '晶质镀剂',
  },
  {
    pattern: /^Encrypted Master Tapes?$/i,
    'zh-Hant': '加密母帶',
    'zh-CN': '加密母带',
    ja: '暗号化マスターテープ',
    ko: '암호화된 마스터 테이프',
  },

  // Petit Planet (星布谷地)
  {
    pattern: /^Lucasprouts?$/i,
    'zh-Hant': '露芽',
    'zh-CN': '露芽',
    ja: 'ルカの芽',
    ko: '루아',
  },
  {
    pattern: /^Curio Sea Whistles?$/i,
    'zh-Hant': '奇物海哨',
    'zh-CN': '奇物海哨',
    ja: 'キュリオの海笛',
    ko: '큐리오 바다 휘슬',
  },
  {
    pattern: /^Sea Whistles?$/i,
    'zh-Hant': '小海哨',
    'zh-CN': '小海哨',
    ja: '海笛',
    ko: '바다 휘슬',
  },
  {
    pattern: /^Dough$/i,
    'zh-Hant': '麵團',
    'zh-CN': '面团',
    ja: 'コイン',
    ko: '코인',
  },
  {
    pattern: /^Quartz$/i,
    'zh-Hant': '石英',
    'zh-CN': '石英',
    ja: 'クォーツ',
    ko: '석영',
  },
  {
    pattern: /^Broken Seashells?$/i,
    'zh-Hant': '碎貝殼',
    'zh-CN': '碎贝壳',
    ja: '貝殻の欠片',
    ko: '조개껍데기 조각',
  },
  {
    pattern: /^Broken Woods?$/i,
    'zh-Hant': '碎木',
    'zh-CN': '碎木',
    ja: '木片',
    ko: '나뭇조각',
  },
  {
    pattern: /^Raw Timbers?$/i,
    'zh-Hant': '原木',
    'zh-CN': '原木',
    ja: '原木',
    ko: '원목',
  },
  {
    pattern: /^Stones?$/i,
    'zh-Hant': '石頭',
    'zh-CN': '石头',
    ja: '砕石',
    ko: '돌',
  },
  {
    pattern: /^Flamewoods?$/i,
    'zh-Hant': '火焰木',
    'zh-CN': '火焰木',
    ja: 'フレイムウッドの木材',
    ko: '화염나무',
  },

  // Honkai Impact 3rd (崩壞3rd)
  {
    pattern: /^Crystals?$/i,
    'zh-Hant': '水晶',
    'zh-CN': '水晶',
    ja: '水晶',
    ko: '수정',
  },
  {
    pattern: /^Asterite$/i,
    'zh-Hant': '星石',
    'zh-CN': '星石',
    ja: '星石',
    ko: '성석',
  },
  {
    pattern: /^Coins?$/i,
    'zh-Hant': '金幣',
    'zh-CN': '金币',
    ja: 'コイン',
    ko: '코인',
  },
  {
    pattern: /^Stamina Potions?$/i,
    'zh-Hant': '體力藥水',
    'zh-CN': '体力药水',
    ja: 'スタミナ回復薬',
    ko: '체력 물약',
  },
  {
    pattern: /^HOHO Vacation Tickets?$/i,
    'zh-Hant': '吼吼休假券',
    'zh-CN': '吼吼休假券',
    ja: 'ホホバカンスチケット',
    ko: '호호 휴가 티켓',
  },
  {
    pattern: /^Sodas?$/i,
    'zh-Hant': '汽水',
    'zh-CN': '汽水',
    ja: 'ソーダ',
    ko: '소다',
  },
  {
    pattern: /^Starless Rifts?$/i,
    'zh-Hant': '無星裂隙',
    'zh-CN': '无星裂隙',
    ja: '星なき裂け目',
    ko: '별 없는 틈',
  },
  {
    pattern: /^Battlesuit Trial Card Options?$/i,
    'zh-Hant': '角色體驗卡自選箱',
    'zh-CN': '角色体验卡自选箱',
    ja: '戦乙女お試しカード選択箱',
    ko: '발키리 체험 카드 선택 상자',
  },
  {
    pattern: /^SSS Trial Card Options?$/i,
    'zh-Hant': 'SSS 試用卡自選箱',
    'zh-CN': 'SSS 试用卡自选箱',
    ja: 'SSSお試しカード選択箱',
    ko: 'SSS 체험 카드 선택 상자',
  },

  // Tears of Themis (未定事件簿)
  {
    pattern: /^S-?Chips?$/i,
    'zh-Hant': '未名晶片',
    'zh-CN': '未名晶片',
    ja: 'ステラウェハ',
    ko: '미림 칩',
  },
  {
    pattern: /^Stellin$/i,
    'zh-Hant': '未名幣',
    'zh-CN': '未名币',
    ja: 'ステラコイン',
    ko: '미림 달러',
  },
  {
    pattern: /^Energy Drink Basic Packs?$/i,
    'zh-Hant': '能量飲料普通裝',
    'zh-CN': '能量饮料普通装',
    ja: 'エナジードリンク・小',
    ko: '에너지드링크 기본 패키지',
  },
  {
    pattern: /^Energy Drink Family Packs?$/i,
    'zh-Hant': '能量飲料分享裝',
    'zh-CN': '能量饮料分享装',
    ja: 'エナジードリンク・大',
    ko: '에너지드링크 패밀리 패키지',
  },
  {
    pattern: /^Oracle of Justice III$/i,
    'zh-Hant': '法理之諭 III',
    'zh-CN': '法理之谕 III',
    ja: '法理の訓えIII',
    ko: '법리적 훈계 III',
  },
  {
    pattern: /^Potential Chips? III$/i,
    'zh-Hant': '思維晶片 III',
    'zh-CN': '思维晶片 III',
    ja: '潜在チップIII',
    ko: '잠재 칩 III',
  },
  {
    pattern: /^Selection Chips? III$/i,
    'zh-Hant': '印象晶片 III',
    'zh-CN': '印象晶片 III',
    ja: '選択チップIII',
    ko: '선택 칩 III',
  },
  {
    pattern: /^Skill Selection Bundles? I$/i,
    'zh-Hant': '技能升級素材自選 I',
    'zh-CN': '技能升级素材自选 I',
    ja: 'スキル育成素材選択I',
    ko: '스킬 육성 소재 선택 I',
  },
  {
    pattern: /^Friendship Badges?$/i,
    'zh-Hant': '友情徽章',
    'zh-CN': '友情徽章',
    ja: '友情バッジ',
    ko: '우정 배지',
  },
  {
    pattern: /^Tears of Themis\s*[-–—·]\s*Limited$/i,
    'zh-Hant': '女神之淚·限時',
    'zh-CN': '女神之泪·限时',
    ja: '女神の涙・限定',
    ko: '여신의 눈물·한정',
  },
  {
    pattern: /^Tears of Themis$/i,
    'zh-Hant': '女神之淚',
    'zh-CN': '女神之泪',
    ja: '女神の涙',
    ko: '여신의 눈물',
  },
];

const PREMIUM_PATTERNS = [
  /primogem/i,
  /原石/,
  /원석/,
  /stellar\s*jade/i,
  /星瓊/,
  /星琼/,
  /星玉/,
  /성옥/,
  /polychrome/i,
  /菲林/,
  /ポリクローム/,
  /폴리크롬/,
  /lucasprout/i,
  /露芽/,
  /ルカの芽/,
  /루아/,
  /sea\s*whistle/i,
  /海哨/,
  /海笛/,
  /휘슬/,
  /intertwined\s*fate/i,
  /糾纏之緣/,
  /纠缠之缘/,
  /紡がれた運命/,
  /뒤얽힌\s*인연/,
  /star\s*rail\s*special\s*pass/i,
  /星軌專票/,
  /星轨专票/,
  /星軌専用チケット/,
  /별의\s*궤도\s*전용티켓/,
  /encrypted\s*master\s*tape/i,
  /加密母帶/,
  /加密母带/,
  /暗号化マスターテープ/,
  /암호화된\s*마스터\s*테이프/,
  /\bcrystals?\b/i,
  /水晶/,
  /수정/,
  /\bs-?chips?\b/i,
  /未名晶片/,
  /ステラウェハ/,
  /미림\s*칩/,
  /tears\s*of\s*themis/i,
  /女神之[淚泪]/,
  /女神の涙/,
  /여신의\s*눈물/,
];

const NON_QTY_SUFFIX_RE = /\b(?:Type|Version|Part|Tier|Chapter|Level|Lv|Day|Rank)$/i;
const YEAR_QTY_RE = /^20\d{2}$/;

function resolveRewardScript(locale: Locale): RewardScript | null {
  switch (locale) {
    case 'yue-HK':
    case 'zh-HK':
    case 'zh-TW':
      return 'zh-Hant';
    case 'zh-CN':
      return 'zh-CN';
    case 'ja':
      return 'ja';
    case 'ko':
      return 'ko';
    case 'en':
      return null;
  }
}

/**
 * Split a normalized reward string like "Primogem ×60" or "S-Chip 60" into item name and qty.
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
  const trailingNum = cleaned.match(/^([a-zA-Z][a-zA-Z0-9\s'’-]+?)\s+(\d[\d,]*)$/);
  if (trailingNum) {
    const candidateName = trailingNum[1].trim();
    const candidateQty = trailingNum[2];
    if (!NON_QTY_SUFFIX_RE.test(candidateName) && !YEAR_QTY_RE.test(candidateQty)) {
      return { name: candidateName, qty: candidateQty };
    }
  }
  return { name: cleaned, qty: null };
}

/**
 * Localize a reward string into the active locale's script.
 * Traditional Chinese locales ('yue-HK', 'zh-HK', 'zh-TW') share official zh-Hant names;
 * 'en' preserves canonical English, and missing localized entries fall back to English.
 */
export function localizeReward(raw: string, locale: Locale): string {
  const { name, qty } = splitReward(raw);
  const script = resolveRewardScript(locale);
  if (!script) {
    return qty ? `${name} ×${qty}` : name;
  }
  let translated = name;
  for (const entry of REWARD_TRANSLATIONS) {
    if (entry.pattern.test(name)) {
      translated = entry[script] ?? name;
      break;
    }
  }
  return qty ? `${translated} ×${qty}` : translated;
}

const NON_PREMIUM_PATTERNS = [/lost\s*crystals?/i, /遺失晶塊/, /遗失晶块/, /유실된\s*수정/];

/**
 * Return true if the reward represents a core pull/gacha currency across HoYoverse games.
 */
export function isPremiumReward(raw: string): boolean {
  if (NON_PREMIUM_PATTERNS.some((pattern) => pattern.test(raw))) return false;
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
