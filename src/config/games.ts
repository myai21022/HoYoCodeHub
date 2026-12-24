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
  guideSteps: Record<Locale, { web: string[]; inGame: string[] }>;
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
    guideSteps: {
      'yue-HK': {
        web: [
          '撳卡片右上「前往兌換」跳去官方禮包頁（系統會自動幫你填好兌換碼）。',
          '登入綁定咗角色嘅 HoYoverse 通行證，揀啱伺服器同角色名。',
          '撳確認兌換，獎勵會經遊戲內信件寄返畀你（預設有效期 30 日）。',
        ],
        inGame: [
          '冒險等階去到 10 級之後，打開派蒙選單 →「設定」。',
          '轉去「帳戶」→「兌換碼」，貼上序號確認。',
          '返去遊戲內「信件」就領取到獎勵。',
        ],
      },
      'zh-HK': {
        web: [
          '點擊卡片右上「前往兌換」跳轉官方禮包頁（系統會自動填入兌換碼）。',
          '登入已綁定角色的 HoYoverse 通行證，選擇伺服器及角色名稱。',
          '按下確認兌換，獎勵將透過遊戲內信件發放（預設有效期 30 日）。',
        ],
        inGame: [
          '冒險等階達 10 級後，開啟派蒙選單 →「設定」。',
          '切換至「帳戶」→「兌換碼」並貼上序號。',
          '返回遊戲內「信件」即可領取獎勵。',
        ],
      },
      'zh-TW': {
        web: [
          '點選卡片右上「前往兌換」跳轉官方禮包頁（系統會自動填入兌換碼）。',
          '登入綁定角色的 HoYoverse 通行證，選擇伺服器及角色名稱。',
          '按下確認兌換，獎勵會透過遊戲內信箱發放（預設有效期 30 天）。',
        ],
        inGame: [
          '冒險等階達 10 級後，開啟派蒙選單 →「設定」。',
          '切換到「帳號」→「兌換碼」並貼上序號。',
          '回到遊戲內「信箱」即可領取獎勵。',
        ],
      },
      'zh-CN': {
        web: [
          '点击卡片右上“前往兑换”跳转官方礼包页（国际服无简体兑换页，将自动打开繁体页并填入兑换码）。',
          '登录已绑定角色的 HoYoverse 通行证，选择服务器及角色名称。',
          '确认兑换后，奖励将通过游戏内邮件发放（默认有效期 30 天）。',
        ],
        inGame: [
          '冒险等阶达到 10 级后，打开派蒙菜单 →“设置”。',
          '切换到“账号”→“兑换码”并粘贴序号。',
          '返回游戏内“邮箱”即可领取奖励。',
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
      ja: {
        web: [
          'カード右上の「交換へ」をクリックすると、コード入力済みの公式ページが開きます。',
          'HoYoverse通行証にログインし、サーバーとキャラクターを選択します。',
          '交換を確定すると、ゲーム内メールに報酬が届きます（有効期限は原則30日間）。',
        ],
        inGame: [
          '冒険ランク10以上で、パイモンメニュー →「オプション」を開きます。',
          '「アカウント」→「交換コード」でコードを貼り付けます。',
          'ゲーム内「メール」から報酬を受け取ります。',
        ],
      },
      ko: {
        web: [
          '카드 우측 상단의 "교환하기"를 누르면 코드가 자동 입력된 공식 페이지가 열립니다.',
          'HoYoverse 통행증에 로그인하고 서버와 캐릭터를 선택하세요.',
          '교환을 확정하면 게임 내 우편함으로 보상이 지급됩니다(기본 유효기간 30일).',
        ],
        inGame: [
          '모험 등급 10 이상 달성 후 페이몬 메뉴 → "설정"을 여세요.',
          '"계정" → "리딤코드"에 코드를 붙여 넣고 확인하세요.',
          '게임 내 "우편함"에서 보상을 수령할 수 있습니다.',
        ],
      },
    },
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
    guideSteps: {
      'yue-HK': {
        web: [
          '撳卡片「前往兌換」開啟官方頁面（已經自動帶入 ?code= 參數）。',
          '登入 HoYoverse 通行證，確認伺服器同開拓者角色啱唔啱。',
          '送出之後去遊戲內信件領取星瓊同物資。',
        ],
        inGame: [
          '打開手機選單，撳右上角「⋯」掣。',
          '揀「兌換碼」貼上序號再確認。',
          '返去遊戲內「信件」一鍵領取。',
        ],
      },
      'zh-HK': {
        web: [
          '點擊卡片「前往兌換」開啟官方頁面（已自動帶入 ?code= 參數）。',
          '登入 HoYoverse 通行證，確認伺服器與開拓者角色無誤。',
          '送出後於遊戲內信件領取星瓊與物資。',
        ],
        inGame: [
          '打開手機選單，點擊右上角「⋯」按鈕。',
          '選擇「兌換碼」並貼上序號確認。',
          '返回遊戲內「信件」一鍵領取。',
        ],
      },
      'zh-TW': {
        web: [
          '點選卡片「前往兌換」開啟官方頁面（已自動帶入 ?code= 參數）。',
          '登入 HoYoverse 通行證，確認伺服器與開拓者角色正確。',
          '送出後於遊戲內信箱領取星瓊與物資。',
        ],
        inGame: [
          '打開手機選單，點選右上角「⋯」按鈕。',
          '選擇「兌換碼」並貼上序號確認。',
          '回到遊戲內「信箱」一鍵領取。',
        ],
      },
      'zh-CN': {
        web: [
          '点击卡片“前往兑换”打开官方页面（已自动带入 ?code= 参数）。',
          '登录 HoYoverse 通行证，确认服务器与开拓者角色正确。',
          '提交后在游戏内邮箱领取星琼与物资。',
        ],
        inGame: [
          '打开手机菜单，点击右上角“⋯”按钮。',
          '选择“兑换码”并粘贴序号确认。',
          '返回游戏内“邮箱”一键领取。',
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
      ja: {
        web: [
          'カードの「交換へ」をクリックすると、?code= 付きで公式ページが開きます。',
          'HoYoverse通行証にログインし、サーバーと開拓者キャラクターを確認します。',
          '送信後、ゲーム内メールから星玉や報酬を受け取ります。',
        ],
        inGame: [
          'スマホメニューを開き、右上の「⋯」ボタンをタップします。',
          '「交換コード」を選び、コードを貼り付けて確定します。',
          'ゲーム内「メール」から一括で受け取ります。',
        ],
      },
      ko: {
        web: [
          '"교환하기"를 누르면 ?code= 매개변수가 자동 입력된 공식 페이지가 열립니다.',
          'HoYoverse 통행증에 로그인하여 서버와 개척자 캐릭터를 확인하세요.',
          '제출 후 게임 내 우편함에서 성옥과 보상을 수령하세요.',
        ],
        inGame: [
          '게임 내 휴대폰 메뉴를 열고 우측 상단의 "⋯" 버튼을 누르세요.',
          '"리딤코드"를 선택해 코드를 붙여 넣고 확인하세요.',
          '게임 내 "우편함"에서 한 번에 보상을 수령하세요.',
        ],
      },
    },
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
    guideSteps: {
      'yue-HK': {
        web: [
          '撳卡片「前往兌換」去《絕區零》官方兌換頁（自動帶入序號同語系）。',
          '登入 HoYoverse 帳戶，確認繩匠角色屬於邊個伺服器。',
          '兌換完返去遊戲內「信件」查收獎勵。',
        ],
        inGame: [
          '撳 Esc 或者左上選單入「更多」。',
          '揀「兌換碼」，輸入或貼上序號再撳兌換。',
          '打開「信件」就領取到菲林同素材。',
        ],
      },
      'zh-HK': {
        web: [
          '點擊卡片「前往兌換」前往《絕區零》官方兌換頁（自動帶入序號及語系）。',
          '登入 HoYoverse 帳戶並確認繩匠角色所屬伺服器。',
          '完成兌換後返回遊戲內「信件」查收獎勵。',
        ],
        inGame: [
          '按 Esc 或左上選單進入「更多」。',
          '選擇「兌換碼」，輸入或貼上序號並按兌換。',
          '打開「信件」即可領取菲林與素材。',
        ],
      },
      'zh-TW': {
        web: [
          '點選卡片「前往兌換」前往《絕區零》官方兌換頁（自動帶入序號及語系）。',
          '登入 HoYoverse 帳號並確認繩匠角色所屬伺服器。',
          '完成兌換後回到遊戲內「信箱」查收獎勵。',
        ],
        inGame: [
          '按 Esc 或左上選單進入「更多」。',
          '點選「兌換碼」，輸入或貼上序號並按兌換。',
          '打開「信箱」即可領取菲林與素材。',
        ],
      },
      'zh-CN': {
        web: [
          '点击卡片“前往兑换”打开《绝区零》官方兑换页（自动带入序号与语系）。',
          '登录 HoYoverse 账号并确认绳匠角色所属服务器。',
          '完成兑换后返回游戏内“邮件”查收奖励。',
        ],
        inGame: [
          '按 Esc 或左上菜单进入“更多”。',
          '点击“兑换码”，输入或粘贴序号并确认兑换。',
          '打开“邮件”即可领取菲林与素材。',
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
      ja: {
        web: [
          'カードの「交換へ」をクリックすると、コードと言語が入力済みの公式ページが開きます。',
          'HoYoverseアカウントにログインし、サーバーとプロキシを確認します。',
          '交換完了後、ゲーム内「メール」から報酬を受け取ります。',
        ],
        inGame: [
          'メインメニュー（PCは Esc）を開き、「その他」を選択します。',
          '「交換コード」をタップし、コードを入力して確定します。',
          'ゲーム内「メール」からポリクロームや素材を受け取ります。',
        ],
      },
      ko: {
        web: [
          '"교환하기"를 누르면 코드와 언어가 자동 적용된 공식 교환 페이지가 열립니다.',
          'HoYoverse 계정에 로그인하여 서버와 로프꾼 캐릭터를 확인하세요.',
          '교환 완료 후 게임 내 "우편함"에서 보상을 수령하세요.',
        ],
        inGame: [
          '메인 메뉴(PC: Esc)를 열고 "더 보기"를 선택하세요.',
          '"리딤코드"를 눌러 코드를 입력하고 확인하세요.',
          '게임 내 "우편함"에서 폴리크롬과 재료를 수령하세요.',
        ],
      },
    },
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
    guideSteps: {
      'yue-HK': {
        web: [
          '撳卡片「前往兌換」開啟《星布谷地》官方兌換頁（自動幫你填好兌換碼）。',
          '登入已建立星球角色並綁定咗 HoYoverse 通行證嘅帳戶。',
          '確認送出後，去遊戲內信件領取福利。',
        ],
        inGame: [
          '打開遊戲內手機選單（PC 撳 Esc）→「設定」。',
          '轉去「帳戶」分頁 → 撳「兌換碼」。',
          '輸入序號確認後，去遊戲內信件領取獎勵。',
        ],
      },
      'zh-HK': {
        web: [
          '點擊卡片「前往兌換」開啟《星布谷地》官方兌換頁（自動填入兌換碼）。',
          '登入已建立星球角色並綁定 HoYoverse 通行證的帳戶。',
          '確認送出後，前往遊戲內信件領取福利。',
        ],
        inGame: [
          '開啟遊戲內手機選單（PC 按 Esc）→「設定」。',
          '切換至「帳戶」分頁 → 選擇「兌換碼」。',
          '輸入序號確認後，前往遊戲內信件領取獎勵。',
        ],
      },
      'zh-TW': {
        web: [
          '點選卡片「前往兌換」開啟《星布谷地》官方兌換頁（自動填入兌換碼）。',
          '登入已建立星球角色並綁定 HoYoverse 通行證的帳號。',
          '確認送出後，前往遊戲內郵件信箱領取福利。',
        ],
        inGame: [
          '開啟遊戲內手機選單（PC 按 Esc）→「設定」。',
          '切換到「帳號」分頁 → 點選「兌換碼」。',
          '輸入序號確認後，前往「郵件信箱」領取獎勵。',
        ],
      },
      'zh-CN': {
        web: [
          '点击卡片“前往兑换”打开《星布谷地》官方兑换页（自动填入兑换码）。',
          '登录已创建星球角色并绑定 HoYoverse 通行证的账号。',
          '确认提交后，前往游戏内邮箱领取福利。',
        ],
        inGame: [
          '打开游戏内手机菜单（PC 按 Esc）→“设置”。',
          '切换到“账号”标签 → 点击“兑换码”。',
          '输入序号确认后，前往“邮箱”领取奖励。',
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
      ja: {
        web: [
          'カードの「交換へ」をクリックすると、コード入力済みの公式ページが開きます。',
          'キャラクターを作成済みの HoYoverse通行証でログインします。',
          '送信を確定すると、ゲーム内メールから報酬を受け取れます。',
        ],
        inGame: [
          'スマホメニュー（PCは Esc）→「設定」を開きます。',
          '「アカウント」タブ →「交換コード」を選択します。',
          'コードを入力して確定後、ゲーム内メールから報酬を受け取ります。',
        ],
      },
      ko: {
        web: [
          '"교환하기"를 누르면 코드가 자동 입력된 공식 페이지가 열립니다.',
          '캐릭터를 생성하고 연동한 HoYoverse 통행증으로 로그인하세요.',
          '확정 후 게임 내 우편함에서 보상을 수령하세요.',
        ],
        inGame: [
          '휴대폰 메뉴(PC: Esc) → "설정"을 여세요.',
          '"계정" 탭 → "리딤코드"를 선택하세요.',
          '코드를 입력해 확인한 뒤 게임 내 우편함에서 보상을 수령하세요.',
        ],
      },
    },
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
    guideSteps: {
      'yue-HK': {
        web: [],
        inGame: [
          '喺艦橋主畫面撳左上角艦長個人資料 / ID。',
          '切換去「帳戶」分頁，喺「兌換獎勵」欄貼上剛才複製嘅兌換碼。',
          '撳「領取」/「兌換」，獎勵會直接入袋或者經遊戲內信件寄畀你。',
        ],
      },
      'zh-HK': {
        web: [],
        inGame: [
          '在艦橋主畫面點擊左上角艦長個人資料／ID。',
          '切換至「帳戶」分頁，於「兌換獎勵」欄貼上已複製的兌換碼。',
          '點擊「領取」或「兌換」，獎勵將直接發放或透過遊戲內信件寄送。',
        ],
      },
      'zh-TW': {
        web: [],
        inGame: [
          '在艦橋主畫面點選左上角艦長個人資料／ID。',
          '切換到「帳號」分頁，於「獎勵兌換」欄位貼上已複製的兌換碼。',
          '點選「領取」或「兌換」，獎勵會直接發放或寄送至遊戲內信箱。',
        ],
      },
      'zh-CN': {
        web: [],
        inGame: [
          '在舰桥主界面点击左上角舰长个人资料／ID。',
          '切换到“账号”标签，在“奖励兑换”栏粘贴已复制的兑换码。',
          '点击“领取”或“兑换”，奖励将直接发放或通过游戏内邮件送达。',
        ],
      },
      en: {
        web: [],
        inGame: [
          'On the Bridge, tap your Captain profile / ID in the top-left corner.',
          'Open the Account tab and paste the copied code into Exchange Rewards.',
          'Tap Get / Exchange — rewards are added directly or delivered via in-game Mail.',
        ],
      },
      ja: {
        web: [],
        inGame: [
          '艦橋画面の左上にある艦長プロフィール／IDをタップします。',
          '「アカウント」タブを開き、「報酬交換」欄にコピーしたコードを貼り付けます。',
          '「交換」をタップすると、報酬が直接付与されるかゲーム内メールに届きます。',
        ],
      },
      ko: {
        web: [],
        inGame: [
          '함교 화면 왼쪽 상단의 함장 프로필 / ID를 누르세요.',
          '"계정" 탭으로 이동해 "보상 교환" 입력란에 복사한 코드를 붙여 넣으세요.',
          '"수령" 또는 "교환"을 누르면 보상이 즉시 지급되거나 게임 내 우편함으로 발송됩니다.',
        ],
      },
    },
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
    guideSteps: {
      'yue-HK': {
        web: [
          '撳「前往兌換」，系統會自動幫你複製兌換碼並打開 tot.hoyoverse.com/gift/。',
          '登入綁定咗角色嘅 HoYoverse 帳戶，揀啱伺服器同律師角色。',
          '喺兌換碼欄貼上序號並送出，再去遊戲內信件領取獎勵。',
        ],
        inGame: [],
      },
      'zh-HK': {
        web: [
          '點擊「前往兌換」，系統將自動複製兌換碼並開啟 tot.hoyoverse.com/gift/。',
          '登入已綁定角色的 HoYoverse 帳戶，選擇正確的伺服器與角色。',
          '於兌換碼欄貼上序號並提交，再前往遊戲內信件領取獎勵。',
        ],
        inGame: [],
      },
      'zh-TW': {
        web: [
          '點選「前往兌換」，系統會自動複製兌換碼並開啟 tot.hoyoverse.com/gift/。',
          '登入已綁定角色的 HoYoverse 帳號，選擇正確的伺服器與角色。',
          '在兌換碼欄位貼上序號並送出，再前往遊戲內信箱領取獎勵。',
        ],
        inGame: [],
      },
      'zh-CN': {
        web: [
          '点击“前往兑换”，系统将自动复制兑换码并打开 tot.hoyoverse.com/gift/。',
          '登录已绑定角色的 HoYoverse 账号，选择正确的服务器与角色。',
          '在兑换码栏粘贴序号并提交，随后前往游戏内邮件领取奖励。',
        ],
        inGame: [],
      },
      en: {
        web: [
          'Click "Redeem" — the code auto-copies to your clipboard and opens tot.hoyoverse.com/gift/.',
          'Log in with your linked HoYoverse Account and select your server and character.',
          'Paste the code, submit, and claim your rewards from in-game Mail.',
        ],
        inGame: [],
      },
      ja: {
        web: [
          '「交換へ」をクリックするとコードが自動コピーされ、tot.hoyoverse.com/gift/ が開きます。',
          '連携済みの HoYoverseアカウントにログインし、サーバーとキャラクターを選択します。',
          'コードを貼り付けて送信し、ゲーム内「メール」から報酬を受け取ります。',
        ],
        inGame: [],
      },
      ko: {
        web: [
          '"교환하기"를 누르면 코드가 자동으로 복사되고 tot.hoyoverse.com/gift/ 페이지가 열립니다.',
          '연동된 HoYoverse 계정으로 로그인하여 서버와 캐릭터를 선택하세요.',
          '코드를 붙여 넣어 제출한 뒤 게임 내 우편함에서 보상을 수령하세요.',
        ],
        inGame: [],
      },
    },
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
    guideSteps: {
      'yue-HK': {
        web: [
          '《崩壞：因緣精靈》預定 2027 年春季全球推出，暫時仲未開放兌換碼系統。',
          '開服之後，呢度會自動同步並追蹤所有有效兌換碼同官方兌換教學。',
          '你可以先撳去官方網站預約，唔使錯過最新消息同開服獎勵。',
        ],
        inGame: [],
      },
      'zh-HK': {
        web: [
          '《崩壞：因緣精靈》預定 2027 年春季全球推出，目前尚未開放兌換碼系統。',
          '正式推出後，本站將自動追蹤所有有效兌換碼並更新兌換教學。',
          '歡迎先前往官方事前預約網站，留意最新消息與開服資訊。',
        ],
        inGame: [],
      },
      'zh-TW': {
        web: [
          '《崩壞：因緣精靈》預定 2027 年春季全球推出，目前尚未開放兌換碼系統。',
          '正式推出後，本站將自動追蹤所有有效兌換碼並更新兌換教學。',
          '歡迎先前往官方事前預約網站，掌握最新消息與開服資訊。',
        ],
        inGame: [],
      },
      'zh-CN': {
        web: [
          '《崩坏：因缘精灵》预定 2027 年春季全球推出，目前尚未开放兑换码系统。',
          '正式上线后，本站将自动追踪所有有效兑换码并更新兑换教程。',
          '欢迎先前往官方预约网站，关注最新消息与开服动态。',
        ],
        inGame: [],
      },
      en: {
        web: [
          'Honkai: Nexus Anima is scheduled for a global launch in Spring 2027; code redemption is not yet live.',
          'Automatic redemption code tracking and official step-by-step guides will activate at launch.',
          'Visit the official pre-registration website for the latest updates and launch news.',
        ],
        inGame: [],
      },
      ja: {
        web: [
          '『崩壊：ネクサスアニマ』は2027年春グローバル配信予定のため、交換コード機能はまだ開始していません。',
          '配信開始後、有効な交換コードの自動追跡と交換ガイドが有効になります。',
          '最新情報や事前登録の詳細は公式サイトをご覧ください。',
        ],
        inGame: [],
      },
      ko: {
        web: [
          '《붕괴: 넥서스 아니마》는 2027년 봄 글로벌 출시 예정으로, 아직 리딤코드 기능이 열리지 않았습니다.',
          '정식 출시와 함께 유효한 리딤코드 자동 추적 및 교환 안내가 활성화됩니다.',
          '공식 사전예약 사이트를 방문해 최신 소식과 출시 일정을 확인해 보세요.',
        ],
        inGame: [],
      },
    },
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
