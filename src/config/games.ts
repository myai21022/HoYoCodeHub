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
};

export function buildRedeemUrl(gameId: GameId, code: string, locale: Locale): string {
  const encoded = encodeURIComponent(code.trim());
  const baseUrl = getPortalUrl(gameId, locale);
  const separator = baseUrl.includes('?') ? '&' : '?';
  return `${baseUrl}${separator}code=${encoded}`;
}

export function makeCodeKey(gameId: GameId, code: string): string {
  return `${gameId}:${code.trim().toUpperCase()}`;
}
