import type { GameId, Locale, RedeemMode } from '../types';

export interface GameMeta {
  id: GameId;
  name: Record<Locale, string>;
  shortName: Record<Locale, string>;
  mobileLabel: Record<Locale, string>;
  tagline: Record<Locale, string>;
  image: string;
  accentLabel: Record<Locale, string>;
  premiumCurrency: Record<Locale, string>;
  redeemMode: RedeemMode;
  comingSoon?: boolean;
  portalUrl: (locale: Locale) => string;
}

export const GAME_ORDER: GameId[] = [
  'genshin',
  'hsr',
  'zzz',
  'petit-planet',
  'hi3',
  'tot',
  'hna',
];

const GENSHIN_PORTAL_URLS: Record<Locale, string> = {
  'yue-HK': 'https://genshin.hoyoverse.com/zh-tw/gift',
  'zh-HK': 'https://genshin.hoyoverse.com/zh-tw/gift',
  'zh-TW': 'https://genshin.hoyoverse.com/zh-tw/gift',
  'zh-CN': 'https://genshin.hoyoverse.com/zh-tw/gift',
  en: 'https://genshin.hoyoverse.com/en/gift',
  ja: 'https://genshin.hoyoverse.com/ja/gift',
  ko: 'https://genshin.hoyoverse.com/ko/gift',
};

const HSR_PORTAL_URL = 'https://hsr.hoyoverse.com/gift';

const TOT_PORTAL_URL = 'https://tot.hoyoverse.com/gift/';

const ZZZ_LANG_MAP: Record<Locale, string> = {
  'yue-HK': 'zh-tw',
  'zh-HK': 'zh-tw',
  'zh-TW': 'zh-tw',
  'zh-CN': 'zh-cn',
  en: 'en-us',
  ja: 'ja-jp',
  ko: 'ko-kr',
};

const PETIT_PLANET_LANG_MAP: Record<Locale, string> = {
  'yue-HK': 'zh-tw',
  'zh-HK': 'zh-tw',
  'zh-TW': 'zh-tw',
  'zh-CN': 'zh-cn',
  en: 'en-us',
  ja: 'ja-jp',
  ko: 'ko-kr',
};

const HI3_PORTAL_URLS: Record<Locale, string> = {
  'yue-HK': 'https://honkaiimpact3.hoyoverse.com/tw/zh-tw/home',
  'zh-HK': 'https://honkaiimpact3.hoyoverse.com/tw/zh-tw/home',
  'zh-TW': 'https://honkaiimpact3.hoyoverse.com/tw/zh-tw/home',
  'zh-CN': 'https://honkaiimpact3.hoyoverse.com/global/zh-cn/home',
  en: 'https://honkaiimpact3.hoyoverse.com/global/en-us/home',
  ja: 'https://honkaiimpact3.hoyoverse.com/jp/ja-jp/home',
  ko: 'https://honkaiimpact3.hoyoverse.com/kr/ko-kr/home',
};

const HNA_PORTAL_URLS: Record<Locale, string> = {
  'yue-HK': 'https://hna.hoyoverse.com/zh-tw',
  'zh-HK': 'https://hna.hoyoverse.com/zh-tw',
  'zh-TW': 'https://hna.hoyoverse.com/zh-tw',
  'zh-CN': 'https://hna.hoyoverse.com/zh-cn',
  en: 'https://hna.hoyoverse.com/en-us',
  ja: 'https://hna.hoyoverse.com/ja-jp',
  ko: 'https://hna.hoyoverse.com/ko-kr',
};

function getPortalUrl(gameId: GameId, locale: Locale): string {
  switch (gameId) {
    case 'genshin':
      return GENSHIN_PORTAL_URLS[locale];
    case 'hsr':
      return HSR_PORTAL_URL;
    case 'zzz':
      return `https://zenless.hoyoverse.com/redemption/gift?lang=${ZZZ_LANG_MAP[locale]}`;
    case 'petit-planet':
      return `https://planet.hoyoverse.com/${PETIT_PLANET_LANG_MAP[locale]}/redeem`;
    case 'hi3':
      return HI3_PORTAL_URLS[locale];
    case 'tot':
      return TOT_PORTAL_URL;
    case 'hna':
      return HNA_PORTAL_URLS[locale];
  }
}

export const GAMES: Record<GameId, GameMeta> = {
  genshin: {
    id: 'genshin',
    name: {
      'yue-HK': '原神',
      'zh-HK': '原神',
      'zh-TW': '原神',
      'zh-CN': '原神',
      en: 'Genshin Impact',
      ja: '原神',
      ko: '원신',
    },
    shortName: {
      'yue-HK': '原神',
      'zh-HK': '原神',
      'zh-TW': '原神',
      'zh-CN': '原神',
      en: 'Genshin',
      ja: '原神',
      ko: '원신',
    },
    mobileLabel: {
      'yue-HK': '原神',
      'zh-HK': '原神',
      'zh-TW': '原神',
      'zh-CN': '原神',
      en: 'Genshin',
      ja: '原神',
      ko: '원신',
    },
    tagline: {
      'yue-HK': '提瓦特大陸冒險物資、原石同摩拉兌換碼',
      'zh-HK': '提瓦特大陸冒險物資、原石與摩拉兌換碼',
      'zh-TW': '提瓦特大陸冒險物資、原石與摩拉兌換碼',
      'zh-CN': '提瓦特大陆冒险物资、原石与摩拉兑换码',
      en: 'Primogems, Mora, and adventure supply codes for Teyvat',
      ja: 'テイワット冒険の原石・モラ・育成素材の交換コード',
      ko: '티바트 모험을 위한 원석, 모라, 육성 물자 리딤코드',
    },
    image: './assets/images/game-genshin.png',
    accentLabel: {
      'yue-HK': '青瓷海綠',
      'zh-HK': '青瓷海綠',
      'zh-TW': '青瓷海綠',
      'zh-CN': '青瓷海绿',
      en: 'Celadon Teal',
      ja: 'セラドンティール',
      ko: '청자 틸',
    },
    premiumCurrency: {
      'yue-HK': '原石',
      'zh-HK': '原石',
      'zh-TW': '原石',
      'zh-CN': '原石',
      en: 'Primogems',
      ja: '原石',
      ko: '원석',
    },
    redeemMode: 'web-prefill',
    portalUrl: (locale) => getPortalUrl('genshin', locale),
  },
  hsr: {
    id: 'hsr',
    name: {
      'yue-HK': '崩壞：星穹鐵道',
      'zh-HK': '崩壞：星穹鐵道',
      'zh-TW': '崩壞：星穹鐵道',
      'zh-CN': '崩坏：星穹铁道',
      en: 'Honkai: Star Rail',
      ja: '崩壊：スターレイル',
      ko: '붕괴: 스타레일',
    },
    shortName: {
      'yue-HK': '星穹鐵道',
      'zh-HK': '星穹鐵道',
      'zh-TW': '星穹鐵道',
      'zh-CN': '星穹铁道',
      en: 'Star Rail',
      ja: 'スターレイル',
      ko: '스타레일',
    },
    mobileLabel: {
      'yue-HK': '星鐵',
      'zh-HK': '星鐵',
      'zh-TW': '星鐵',
      'zh-CN': '星铁',
      en: 'HSR',
      ja: 'スタレ',
      ko: '스타레일',
    },
    tagline: {
      'yue-HK': '星瓊、燃料同開拓資源最新兌換碼',
      'zh-HK': '星瓊、燃料與開拓資源最新兌換碼',
      'zh-TW': '星瓊、燃料與開拓資源最新兌換碼',
      'zh-CN': '星琼、燃料与开拓资源最新兑换码',
      en: 'Stellar Jade, Fuel, and Trailblazing resource codes',
      ja: '星玉・燃料・開拓リソースの最新交換コード',
      ko: '성옥, 연료 및 개척 자원 최신 리딤코드',
    },
    image: './assets/images/game-hsr.png',
    accentLabel: {
      'yue-HK': '星穹鈷藍',
      'zh-HK': '星穹鈷藍',
      'zh-TW': '星穹鈷藍',
      'zh-CN': '星穹钴蓝',
      en: 'Astral Cobalt',
      ja: 'アストラルコバルト',
      ko: '아스트랄 코발트',
    },
    premiumCurrency: {
      'yue-HK': '星瓊',
      'zh-HK': '星瓊',
      'zh-TW': '星瓊',
      'zh-CN': '星琼',
      en: 'Stellar Jade',
      ja: '星玉',
      ko: '성옥',
    },
    redeemMode: 'web-prefill',
    portalUrl: (locale) => getPortalUrl('hsr', locale),
  },
  zzz: {
    id: 'zzz',
    name: {
      'yue-HK': '絕區零',
      'zh-HK': '絕區零',
      'zh-TW': '絕區零',
      'zh-CN': '绝区零',
      en: 'Zenless Zone Zero',
      ja: 'ゼンレスゾーンゼロ',
      ko: '젠레스 존 제로',
    },
    shortName: {
      'yue-HK': '絕區零',
      'zh-HK': '絕區零',
      'zh-TW': '絕區零',
      'zh-CN': '绝区零',
      en: 'ZZZ',
      ja: 'ゼンゼロ',
      ko: '젠존제',
    },
    mobileLabel: {
      'yue-HK': '絕區零',
      'zh-HK': '絕區零',
      'zh-TW': '絕區零',
      'zh-CN': '绝区零',
      en: 'ZZZ',
      ja: 'ゼンゼロ',
      ko: '젠존제',
    },
    tagline: {
      'yue-HK': '新艾利都菲林、丁尼同繩匠補給序號',
      'zh-HK': '新艾利都菲林、丁尼與繩匠補給序號',
      'zh-TW': '新艾利都菲林、丁尼與繩匠補給序號',
      'zh-CN': '新艾利都菲林、丁尼与绳匠补给序号',
      en: 'Polychrome, Denny, and Proxy supply codes for New Eridu',
      ja: '新エリー都のポリクローム・ディニー・プロキシ補給コード',
      ko: '뉴에리두의 폴리크롬, 데니 및 로프꾼 보급 리딤코드',
    },
    image: './assets/images/game-zzz.png',
    accentLabel: {
      'yue-HK': '信號琥珀橘',
      'zh-HK': '信號琥珀橘',
      'zh-TW': '信號琥珀橘',
      'zh-CN': '信号琥珀橘',
      en: 'Signal Amber',
      ja: 'シグナルアンバー',
      ko: '시그널 앰버',
    },
    premiumCurrency: {
      'yue-HK': '菲林',
      'zh-HK': '菲林',
      'zh-TW': '菲林',
      'zh-CN': '菲林',
      en: 'Polychrome',
      ja: 'ポリクローム',
      ko: '폴리크롬',
    },
    redeemMode: 'web-prefill',
    portalUrl: (locale) => getPortalUrl('zzz', locale),
  },
  'petit-planet': {
    id: 'petit-planet',
    name: {
      'yue-HK': '星布谷地',
      'zh-HK': '星布谷地',
      'zh-TW': '星布谷地',
      'zh-CN': '星布谷地',
      en: 'Petit Planet',
      ja: 'プチプラネット',
      ko: '쁘띠플래닛',
    },
    shortName: {
      'yue-HK': '星布谷地',
      'zh-HK': '星布谷地',
      'zh-TW': '星布谷地',
      'zh-CN': '星布谷地',
      en: 'Petit Planet',
      ja: 'プチプラネット',
      ko: '쁘띠플래닛',
    },
    mobileLabel: {
      'yue-HK': '星布谷地',
      'zh-HK': '星布谷地',
      'zh-TW': '星布谷地',
      'zh-CN': '星布谷地',
      en: 'Planet',
      ja: 'プチプラ',
      ko: '쁘띠플래닛',
    },
    tagline: {
      'yue-HK': '露芽、奇物海哨、麵團同星球生活福利碼',
      'zh-HK': '露芽、奇物海哨、麵團與星球生活福利碼',
      'zh-TW': '露芽、奇物海哨、麵團與星球生活福利碼',
      'zh-CN': '露芽、奇物海哨、面团与星球生活福利码',
      en: 'Lucasprouts, Sea Whistles, Dough, and cozy planet gifts',
      ja: 'ルカの芽・キュリオの海笛・コインなど星暮らしの交換コード',
      ko: '루아, 큐리오 바다 휘슬, 코인 등 행성 생활 리딤코드',
    },
    image: './assets/images/game-petit-planet.png',
    accentLabel: {
      'yue-HK': '星谷鼠尾草',
      'zh-HK': '星谷鼠尾草',
      'zh-TW': '星谷鼠尾草',
      'zh-CN': '星谷鼠尾草',
      en: 'Meadow Sage',
      ja: 'メドウセージ',
      ko: '메도우 세이지',
    },
    premiumCurrency: {
      'yue-HK': '露芽 / 海哨',
      'zh-HK': '露芽 / 海哨',
      'zh-TW': '露芽 / 海哨',
      'zh-CN': '露芽 / 海哨',
      en: 'Lucasprout / Whistle',
      ja: 'ルカの芽 / 海笛',
      ko: '루아 / 바다 휘슬',
    },
    redeemMode: 'web-prefill',
    portalUrl: (locale) => getPortalUrl('petit-planet', locale),
  },
  hi3: {
    id: 'hi3',
    name: {
      'yue-HK': '崩壞3rd',
      'zh-HK': '崩壞3rd',
      'zh-TW': '崩壞3rd',
      'zh-CN': '崩坏3',
      en: 'Honkai Impact 3rd',
      ja: '崩壊3rd',
      ko: '붕괴3rd',
    },
    shortName: {
      'yue-HK': '崩壞3rd',
      'zh-HK': '崩壞3rd',
      'zh-TW': '崩壞3rd',
      'zh-CN': '崩坏3',
      en: 'HI3',
      ja: '崩壊3rd',
      ko: '붕괴3rd',
    },
    mobileLabel: {
      'yue-HK': '崩壞3rd',
      'zh-HK': '崩壞3rd',
      'zh-TW': '崩壞3rd',
      'zh-CN': '崩坏3',
      en: 'HI3',
      ja: '崩壊3rd',
      ko: '붕괴3rd',
    },
    tagline: {
      'yue-HK': '休伯利安艦橋水晶、星石同女武神補給兌換碼（需喺遊戲內兌換）',
      'zh-HK': '休伯利安艦橋水晶、星石與女武神補給兌換碼（須於遊戲內兌換）',
      'zh-TW': '休伯利安艦橋水晶、星石與女武神補給兌換碼（需於遊戲內兌換）',
      'zh-CN': '休伯利安舰桥水晶、星石与女武神补给兑换码（需在游戏内兑换）',
      en: 'Crystals, Asterite, and Valkyrie supply codes (redeem in-game)',
      ja: '水晶・星石・戦乙女補給の交換コード（ゲーム内引き換え専用）',
      ko: '수정, 성석 및 발키리 보급 리딤코드 (게임 내 교환 전용)',
    },
    image: './assets/images/game-hi3.png?v=2',
    accentLabel: {
      'yue-HK': '休伯利安緋紅',
      'zh-HK': '休伯利安緋紅',
      'zh-TW': '休伯利安緋紅',
      'zh-CN': '休伯利安绯红',
      en: 'Hyperion Crimson',
      ja: 'ハイペリオンクリムゾン',
      ko: '히페리온 크림슨',
    },
    premiumCurrency: {
      'yue-HK': '水晶',
      'zh-HK': '水晶',
      'zh-TW': '水晶',
      'zh-CN': '水晶',
      en: 'Crystals',
      ja: '水晶',
      ko: '수정',
    },
    redeemMode: 'in-game',
    portalUrl: (locale) => getPortalUrl('hi3', locale),
  },
  tot: {
    id: 'tot',
    name: {
      'yue-HK': '未定事件簿',
      'zh-HK': '未定事件簿',
      'zh-TW': '未定事件簿',
      'zh-CN': '未定事件簿',
      en: 'Tears of Themis',
      ja: '未定事件簿',
      ko: '미해결사건부',
    },
    shortName: {
      'yue-HK': '未定事件簿',
      'zh-HK': '未定事件簿',
      'zh-TW': '未定事件簿',
      'zh-CN': '未定事件簿',
      en: 'Tears of Themis',
      ja: '未定事件簿',
      ko: '미해결사건부',
    },
    mobileLabel: {
      'yue-HK': '未定',
      'zh-HK': '未定',
      'zh-TW': '未定',
      'zh-CN': '未定',
      en: 'ToT',
      ja: '未定',
      ko: '미해결',
    },
    tagline: {
      'yue-HK': '未名市未名晶片、未名幣同律師調查物資兌換碼',
      'zh-HK': '未名市未名晶片、未名幣與律師調查物資兌換碼',
      'zh-TW': '未名市未名晶片、未名幣與律師調查物資兌換碼',
      'zh-CN': '未名市未名晶片、未名币与律师调查物资兑换码',
      en: 'S-Chips, Stellin, and Stellis City investigation gift codes',
      ja: 'ステラ市ステラウェハ・ステラコイン・調査物資の交換コード',
      ko: '미림시 미림 칩, 미림 달러 및 변호사 조사 물자 리딤코드',
    },
    image: './assets/images/game-tot.png?v=2',
    accentLabel: {
      'yue-HK': '律政玫瑰紅',
      'zh-HK': '律政玫瑰紅',
      'zh-TW': '律政玫瑰紅',
      'zh-CN': '律政玫瑰红',
      en: 'Themis Rose',
      ja: 'テミスローズ',
      ko: '테미스 로즈',
    },
    premiumCurrency: {
      'yue-HK': '未名晶片',
      'zh-HK': '未名晶片',
      'zh-TW': '未名晶片',
      'zh-CN': '未名晶片',
      en: 'S-Chips',
      ja: 'ステラウェハ',
      ko: '미림 칩',
    },
    redeemMode: 'web-paste',
    portalUrl: (locale) => getPortalUrl('tot', locale),
  },
  hna: {
    id: 'hna',
    name: {
      'yue-HK': '崩壞：因緣精靈',
      'zh-HK': '崩壞：因緣精靈',
      'zh-TW': '崩壞：因緣精靈',
      'zh-CN': '崩坏：因缘精灵',
      en: 'Honkai: Nexus Anima',
      ja: '崩壊：ネクサスアニマ',
      ko: '붕괴: 넥서스 아니마',
    },
    shortName: {
      'yue-HK': '因緣精靈',
      'zh-HK': '因緣精靈',
      'zh-TW': '因緣精靈',
      'zh-CN': '因缘精灵',
      en: 'Nexus Anima',
      ja: 'ネクサスアニマ',
      ko: '넥서스 아니마',
    },
    mobileLabel: {
      'yue-HK': '因緣精靈',
      'zh-HK': '因緣精靈',
      'zh-TW': '因緣精靈',
      'zh-CN': '因缘精灵',
      en: 'HNA',
      ja: 'アニマ',
      ko: '아니마',
    },
    tagline: {
      'yue-HK': '預定 2027 年春季全球推出，開服後自動追蹤最新兌換碼',
      'zh-HK': '預定 2027 年春季全球推出，開服後將自動追蹤最新兌換碼',
      'zh-TW': '預定 2027 年春季全球推出，開服後將自動追蹤最新兌換碼',
      'zh-CN': '预定 2027 年春季全球推出，开服后将自动追踪最新兑换码',
      en: 'Launching globally in Spring 2027 — automatic code tracking begins at launch',
      ja: '2027年春にグローバル配信予定。配信開始後に交換コードを自動追跡します',
      ko: '2027년 봄 글로벌 출시 예정 — 정식 출시 후 리딤코드를 자동 추적합니다',
    },
    image: './assets/images/game-hna.png?v=2',
    accentLabel: {
      'yue-HK': '因緣星藍',
      'zh-HK': '因緣星藍',
      'zh-TW': '因緣星藍',
      'zh-CN': '因缘星蓝',
      en: 'Nexus Indigo',
      ja: 'ネクサスインディゴ',
      ko: '넥서스 인디고',
    },
    premiumCurrency: {
      'yue-HK': '預定 2027 春季推出',
      'zh-HK': '預定 2027 春季推出',
      'zh-TW': '預定 2027 春季推出',
      'zh-CN': '预定 2027 春季推出',
      en: 'Coming Spring 2027',
      ja: '2027年春予定',
      ko: '2027년 봄 예정',
    },
    redeemMode: 'coming-soon',
    comingSoon: true,
    portalUrl: (locale) => getPortalUrl('hna', locale),
  },
};

export function buildRedeemUrl(gameId: GameId, code: string, locale: Locale): string {
  const baseUrl = getPortalUrl(gameId, locale);
  if (GAMES[gameId].redeemMode !== 'web-prefill') {
    return baseUrl;
  }
  const encoded = encodeURIComponent(code.trim());
  const separator = baseUrl.includes('?') ? '&' : '?';
  return `${baseUrl}${separator}code=${encoded}`;
}

export function makeCodeKey(gameId: GameId, code: string): string {
  return `${gameId}:${code.trim().toUpperCase()}`;
}
