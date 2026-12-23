import type { GameId, Locale } from '../types';

export interface GameMeta {
  id: GameId;
  name: Record<Locale, string>;
  shortName: Record<Locale, string>;
  mobileLabel: Record<Locale, string>;
  tagline: Record<Locale, string>;
  image: string;
  accentLabel: Record<Locale, string>;
  premiumCurrency: Record<Locale, string>;
  portalUrl: (locale: Locale) => string;
  guideSteps: Record<Locale, { web: string[]; inGame: string[] }>;
}

export const GAME_ORDER: GameId[] = ['genshin', 'hsr', 'zzz', 'petit-planet'];

export const GAMES: Record<GameId, GameMeta> = {
  genshin: {
    id: 'genshin',
    name: {
      'zh-Hant': '原神',
      en: 'Genshin Impact',
    },
    shortName: {
      'zh-Hant': '原神',
      en: 'Genshin',
    },
    mobileLabel: {
      'zh-Hant': '原神',
      en: 'Genshin',
    },
    tagline: {
      'zh-Hant': '提瓦特大陸冒險物資、原石與摩拉兌換碼',
      en: 'Primogems, Mora, and adventure supply codes for Teyvat',
    },
    image: './assets/images/game-genshin.png',
    accentLabel: {
      'zh-Hant': '青瓷海綠',
      en: 'Celadon Teal',
    },
    premiumCurrency: {
      'zh-Hant': '原石',
      en: 'Primogems',
    },
    portalUrl: (locale) =>
      locale === 'zh-Hant'
        ? 'https://genshin.hoyoverse.com/zh-tw/gift'
        : 'https://genshin.hoyoverse.com/en/gift',
    guideSteps: {
      'zh-Hant': {
        web: [
          '點擊卡片右上「前往兌換」跳轉官方禮包頁（系統會自動填入兌換碼）。',
          '登入綁定角色嘅 HoYoverse 通行證，選擇伺服器及角色名稱。',
          '按下確認兌換，獎勵會透過遊戲內信件發放（預設有效期 30 天）。',
        ],
        inGame: [
          '冒險等階達 10 級後，開啟派蒙選單 →「設定」。',
          '切換到「帳戶」→「兌換碼」並貼上序號。',
          '回到遊戲內「信箱」即可領取獎勵。',
        ],
      },
      en: {
        web: [
          'Click "Redeem" on a card to open the official page with the code pre-filled.',
          'Sign in with your HoYoverse Account and select your server and character.',
          'Confirm redemption and claim rewards from your in-game mailbox (valid 30 days).',
        ],
        inGame: [
          'Once Adventure Rank 10+, open Paimon Menu → Settings.',
          'Select Account → Redemption Code and paste the code.',
          'Check your in-game Mail to claim rewards.',
        ],
      },
    },
  },
  hsr: {
    id: 'hsr',
    name: {
      'zh-Hant': '崩壞：星穹鐵道',
      en: 'Honkai: Star Rail',
    },
    shortName: {
      'zh-Hant': '星穹鐵道',
      en: 'Star Rail',
    },
    mobileLabel: {
      'zh-Hant': '星鐵',
      en: 'HSR',
    },
    tagline: {
      'zh-Hant': '星瓊、燃料與開拓資源最新兌換碼',
      en: 'Stellar Jade, Fuel, and Trailblazing resource codes',
    },
    image: './assets/images/game-hsr.png',
    accentLabel: {
      'zh-Hant': '星穹鈷藍',
      en: 'Astral Cobalt',
    },
    premiumCurrency: {
      'zh-Hant': '星瓊',
      en: 'Stellar Jade',
    },
    portalUrl: () => 'https://hsr.hoyoverse.com/gift',
    guideSteps: {
      'zh-Hant': {
        web: [
          '點擊卡片「前往兌換」開啟官方頁面（已自動帶入 ?code= 參數）。',
          '登入 HoYoverse 通行證，確認伺服器同開拓者角色正確。',
          '送出後於遊戲內信箱領取星瓊與物資。',
        ],
        inGame: [
          '打開手機選單，點右上角「⋯」按鈕。',
          '選擇「兌換碼」並貼上序號確認。',
          '返回遊戲內「信箱」一鍵領取。',
        ],
      },
      en: {
        web: [
          'Click "Redeem" to open the official portal with the code pre-filled.',
          'Log in to your HoYoverse Account and verify your server and character.',
          'Submit and claim rewards from your in-game mailbox.',
        ],
        inGame: [
          'Open the in-game Phone menu and tap the "⋯" icon at the top right.',
          'Choose Redemption Code, paste the code, and confirm.',
          'Open your in-game Mail to collect the rewards.',
        ],
      },
    },
  },
  zzz: {
    id: 'zzz',
    name: {
      'zh-Hant': '絕區零',
      en: 'Zenless Zone Zero',
    },
    shortName: {
      'zh-Hant': '絕區零',
      en: 'ZZZ',
    },
    mobileLabel: {
      'zh-Hant': '絕區零',
      en: 'ZZZ',
    },
    tagline: {
      'zh-Hant': '新艾利都菲林、丁尼與繩匠補給序號',
      en: 'Polychrome, Denny, and Proxy supply codes for New Eridu',
    },
    image: './assets/images/game-zzz.png',
    accentLabel: {
      'zh-Hant': '信號琥珀橘',
      en: 'Signal Amber',
    },
    premiumCurrency: {
      'zh-Hant': '菲林',
      en: 'Polychrome',
    },
    portalUrl: (locale) =>
      locale === 'zh-Hant'
        ? 'https://zenless.hoyoverse.com/redemption/gift?lang=zh-tw'
        : 'https://zenless.hoyoverse.com/redemption/gift?lang=en-us',
    guideSteps: {
      'zh-Hant': {
        web: [
          '點擊卡片「前往兌換」前往《絕區零》官方兌換頁（自動帶入序號及語系）。',
          '登入 HoYoverse 帳號並確認繩匠角色所屬伺服器。',
          '完成兌換後回到遊戲內「信件」查收獎勵。',
        ],
        inGame: [
          '按 Esc 或左上選單進入「更多」。',
          '點選「兌換碼」，輸入或貼上序號並按兌換。',
          '打開「信件」即可領取菲林同素材。',
        ],
      },
      en: {
        web: [
          'Click "Redeem" to open the official ZZZ redemption page with the code pre-filled.',
          'Sign in with your HoYoverse Account and confirm your server and Proxy.',
          'Redeem and collect items from your in-game mailbox.',
        ],
        inGame: [
          'Open the main menu (Esc on PC) and select More.',
          'Tap Redemption Code, enter the code, and confirm.',
          'Claim rewards via in-game Mail.',
        ],
      },
    },
  },
  'petit-planet': {
    id: 'petit-planet',
    name: {
      'zh-Hant': '星布谷地',
      en: 'Petit Planet',
    },
    shortName: {
      'zh-Hant': '星布谷地',
      en: 'Petit Planet',
    },
    mobileLabel: {
      'zh-Hant': '星布谷地',
      en: 'Planet',
    },
    tagline: {
      'zh-Hant': '露芽、奇物海哨、麵團與星球生活福利碼',
      en: 'Lucasprouts, Sea Whistles, Dough, and cozy planet gifts',
    },
    image: './assets/images/game-petit-planet.png',
    accentLabel: {
      'zh-Hant': '星谷鼠尾草',
      en: 'Meadow Sage',
    },
    premiumCurrency: {
      'zh-Hant': '露芽 / 海哨',
      en: 'Lucasprout / Whistle',
    },
    portalUrl: (locale) =>
      locale === 'zh-Hant'
        ? 'https://planet.hoyoverse.com/zh-tw/redeem'
        : 'https://planet.hoyoverse.com/en-us/redeem',
    guideSteps: {
      'zh-Hant': {
        web: [
          '點擊卡片「前往兌換」開啟《星布谷地》官方兌換頁（自動填入兌換碼）。',
          '登入已建立星球角色並綁定 HoYoverse 通行證嘅帳號。',
          '確認送出後，前往遊戲內郵件箱領取福利。',
        ],
        inGame: [
          '開啟遊戲內手機選單（PC 按 Esc）→「設定」。',
          '切換到「帳號」分頁 → 點選「兌換碼」。',
          '輸入序號確認後，前往「郵件箱」領取獎勵。',
        ],
      },
      en: {
        web: [
          'Click "Redeem" to open the official Petit Planet page with the code pre-filled.',
          'Log in with a HoYoverse Account linked to your created character.',
          'Confirm redemption and claim rewards from in-game mail.',
        ],
        inGame: [
          'Open the Phone menu (Esc on PC) → Settings.',
          'Go to Account → Redemption Code and paste the code.',
          'Open the PuffPost Box (in-game mail) to claim your rewards.',
        ],
      },
    },
  },
};

export function buildRedeemUrl(gameId: GameId, code: string, locale: Locale): string {
  const encoded = encodeURIComponent(code.trim());
  switch (gameId) {
    case 'genshin':
      return locale === 'zh-Hant'
        ? `https://genshin.hoyoverse.com/zh-tw/gift?code=${encoded}`
        : `https://genshin.hoyoverse.com/en/gift?code=${encoded}`;
    case 'hsr':
      return `https://hsr.hoyoverse.com/gift?code=${encoded}`;
    case 'zzz':
      return locale === 'zh-Hant'
        ? `https://zenless.hoyoverse.com/redemption/gift?code=${encoded}&lang=zh-tw`
        : `https://zenless.hoyoverse.com/redemption/gift?code=${encoded}&lang=en-us`;
    case 'petit-planet':
      return locale === 'zh-Hant'
        ? `https://planet.hoyoverse.com/zh-tw/redeem?code=${encoded}`
        : `https://planet.hoyoverse.com/en-us/redeem?code=${encoded}`;
  }
}

export function makeCodeKey(gameId: GameId, code: string): string {
  return `${gameId}:${code.trim().toUpperCase()}`;
}
