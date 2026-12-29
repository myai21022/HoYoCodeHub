import type { GameId, Locale } from '../types';

export interface GameGuideSteps {
  web: string[];
  inGame: string[];
}

export const GAME_GUIDE_STEPS: Record<GameId, Record<Locale, GameGuideSteps>> = {
  genshin: {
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
  hsr: {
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
  zzz: {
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
  'petit-planet': {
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
  hi3: {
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
  tot: {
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
  hna: {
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
};
