# HoYoCodeHub — HoYoverse 兌換碼同 Discord 任務收集站

[繁體中文（香港・廣東話）](README.md) · [繁體中文（香港・書面語）](docs/README.zh-HK.md) · [繁體中文（台灣）](docs/README.zh-TW.md) · [简体中文](docs/README.zh-CN.md) · [English](docs/README.en.md) · [日本語](docs/README.ja.md) · [한국어](docs/README.ko.md)

[![Live Demo](https://img.shields.io/badge/Live%20Demo-hoyocodehub.flareup.cc.cd-c59b38?style=flat-square&logo=cloudflarepages&logoColor=white)](https://hoyocodehub.flareup.cc.cd/#/home)
![Version](https://img.shields.io/badge/version-v1.1.1-0071e3?style=flat-square)
![React](https://img.shields.io/badge/React-19-61dafb?style=flat-square&logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646cff?style=flat-square&logo=vite&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-7.1-3178c6?style=flat-square&logo=typescript&logoColor=white)
![Motion](https://img.shields.io/badge/Motion-v15-f5a623?style=flat-square)
![Games](https://img.shields.io/badge/Games-7-10b981?style=flat-square)
![Languages](https://img.shields.io/badge/Languages-7-8b5cf6?style=flat-square)
![Cloudflare Pages](https://img.shields.io/badge/Cloudflare_Pages-Ready-f38020?style=flat-square&logo=cloudflarepages&logoColor=white)

一個參考 Apple 原生 App 質感打造嘅 **React 19 + Vite 8 + TypeScript + Motion v15** 靜態網站，幫你一站式睇晒 **7 款 HoYoverse 遊戲**嘅最新兌換碼同 **Discord 任務**獎勵！唔使開帳戶、唔使裝任何插件，內建 **GitHub Actions 每 3 小時自動同步管線**同 **Cloudflare Pages 邊緣地區偵測**，一開即用，搵碼、複製、打剔樣樣都咁順手。

> [!TIP]
> **線上 Demo**：[https://hoyocodehub.flareup.cc.cd/#/home](https://hoyocodehub.flareup.cc.cd/#/home) — 即開即用！
> 呢份係主說明文件（香港廣東話版）。想睇書面語或者其他語言，直接撳頂部嗰條 7 語系切換列就得！

---

## 7 款支援遊戲一覽

| 遊戲識別碼 (`id`) | 遊戲名稱 | 主要抽卡資源 | 兌換模式 | 官方兌換／預約網站 | 上游資料來源 |
| --- | --- | --- | --- | --- | --- |
| `genshin` | **原神**（Genshin Impact） | 原石 | `?code=` 自動預填 (`web-prefill`) | [genshin.hoyoverse.com/zh-tw/gift](https://genshin.hoyoverse.com/zh-tw/gift) | `hoyo-codes` (`genshin`)、`hoyoverse-api` (`genshin`)、`Discord Quests` |
| `hsr` | **崩壞：星穹鐵道**（Honkai: Star Rail） | 星瓊 | `?code=` 自動預填 (`web-prefill`) | [hsr.hoyoverse.com/gift](https://hsr.hoyoverse.com/gift) | `hoyo-codes` (`hkrpg`)、`hoyoverse-api` (`starrail`)、`Discord Quests` |
| `zzz` | **絕區零**（Zenless Zone Zero） | 菲林 | `?code=` 自動預填 (`web-prefill`) | [zenless.hoyoverse.com/redemption/gift?lang=zh-tw](https://zenless.hoyoverse.com/redemption/gift?lang=zh-tw) | `hoyo-codes` (`nap`)、`hoyoverse-api` (`zenless`)、`Discord Quests` |
| `petit-planet` | **星布谷地**（Petit Planet） | 露芽 / 海哨 | `?code=` 自動預填 (`web-prefill`) | [planet.hoyoverse.com/zh-tw/redeem](https://planet.hoyoverse.com/zh-tw/redeem) | `hoyo-codes` (`hyg`)、`hoyoverse-api` (`petitplanet`)、`Discord Quests` |
| `hi3` | **崩壞3rd**（Honkai Impact 3rd） | 水晶 | 僅限遊戲內兌換 (`in-game`) | [honkaiimpact3.hoyoverse.com/tw/zh-tw/home](https://honkaiimpact3.hoyoverse.com/tw/zh-tw/home) | `hoyoverse-api` (`honkai`)、`Discord Quests` |
| `tot` | **未定事件簿**（Tears of Themis） | 未名晶片 | 自動複製並開網頁貼上 (`web-paste`) | [tot.hoyoverse.com/gift/](https://tot.hoyoverse.com/gift/) | `hoyoverse-api` (`themis`)、`Discord Quests` |
| `hna` | **崩壞：因緣精靈**（Honkai: Nexus Anima） | 預定 2027 春季推出 | 敬請期待 (`coming-soon`) | [hna.hoyoverse.com/zh-tw](https://hna.hoyoverse.com/zh-tw) | 已預留 `manual-codes.json` 及 `Discord Quests` 規則 |

> **小貼士**：所有支援網頁預填嘅遊戲都會跟返你而家揀緊嘅語系帶入對應語言網址（《原神》國際服暫時冇簡體禮包頁，揀簡中時會自動轉去繁體禮包頁）。《崩壞3rd》因為要喺艦橋畫面左上角入碼，撳「前往兌換」時會直接開教學；《未定事件簿》就會自動幫你複製序號再跳去官方兌換頁。

---

## 完整功能介紹（`v1.1.0`）

### 1. 首頁 Hero **Apple Bento 即時儀表板**
- **動態進度環**：一打開首頁即刻見到你總共領咗幾多組有效碼，仲有平滑進度圈動畫。
- **未領主要抽卡資源 Chips**：即時統計各款遊戲仲未領取嘅原石、星瓊、菲林、水晶、未名晶片等數量。
- **最新 / 就快過期一鍵複製**：最趕時間或者最新出嘅碼直接擺喺首頁 Bento 格，唔使入列表頁都可以即刻複製。
- **進行中 Discord 任務焦點卡片**：有新任務進行中會即時亮起，撳一下直接飛去 `#/quests`。

### 2. **雙層 Apple 遊戲圖示動畫**
- **景深邊緣環境圖示**：首頁背景兩側放咗微模糊嘅景深遊戲圖示，營造好似 Apple 發表會嗰種層次感。
- **羽化無縫浮動 7 款遊戲 Icon Marquee**：7 隻官方遊戲圖示順滑無限滾動，滑鼠擺上去會自動暫停兼彈出毛玻璃 Tooltip；系統開咗「減少動態效果」（`prefers-reduced-motion`）時會自動收斂動畫。

### 3. **無邊框漸進模糊 Header 同無縫漸層 Footer**
- **淺色模式**：暖紙色背景 `#f6f5f0` 順滑過渡去 Footer `#e9e6dc`，成版冇生硬分割線。
- **深色模式**：中性炭灰 `#12151a` 順滑過渡去 `#080a0d`（刻意避開紫藍發光底色，睇得耐都唔攰）。
- Header 採用漸進式霧面模糊，滾動頁面嗰陣內容自然融落頂欄後面。

### 4. **Apple 動效系統（`motion/react` v15）**
- **彈性 Segmented Control**：共享 `layoutId` 滑塊流暢切換「有效兌換碼／已失效紀錄」同頂部導航分頁。
- **新碼微光掠過（Specular Shimmer）**：72 小時內新搵到嘅有效碼會有斜向反光提示。
- **打剔慶祝微動畫**：打剔「已兌換」會有手繪勾號、微粒子綻放同刪除線劃過效果。
- **已失效印章落印**：過期碼收埋喺歸檔區，配低回彈過渡同失效印章動畫。
- **底部靈動島（Dynamic Island）提示條**：跳完去官方網站換完碼返嚟，撳一下就標記「已兌換」。
- **iOS Sheet 景深彈窗**：打開攻略或者備份彈窗時，主畫面會輕微後退縮放，質感十足。

### 5. **HoYoverse Discord 任務自動追蹤（`#/quests`）**
- 支援獨立路由 `#/quests` 同指定遊戲篩選 `#/quests/<game>`（例如 `#/quests/genshin`）。
- **`ActiveQuestBanner`**：喺兌換碼頁頂部溫馨提示而家有咩 Discord 任務進行中，可以隨時收埋。
- **獎勵類型篩選**：支援按全部／遊戲兌換碼／Discord Orbs／裝飾收藏品篩選，仲可以搵任務名或者隱藏已完成任務。
- **分組任務需求**：自動整理各平台（Desktop、Mobile、PlayStation、Xbox、Switch）同觀看影片／遊玩／直播所需時間。
- **每帳戶專屬兌換提示**：對於 Discord 派發嘅個人碼任務，會清楚列出兌換說明同有效期限。

### 6. **7 語系 i18n 同 IP 地區自動偵測**
- 內建 7 款語言：`yue-HK`（預設／香港・澳門）、`zh-HK`（香港書面語）、`zh-TW`（台灣）、`zh-CN`（中國大陸）、`en`（國際英文）、`ja`（日本）、`ko`（韓國）。
- 自動偵測降級順序：
  1. Cloudflare Pages Edge Function `GET /api/geo`（`functions/api/geo.js`，超時 `1500ms`，讀取 `request.cf.country` / `CF-IPCountry`）
  2. `https://api.country.is/`（超時 `2500ms`）
  3. `https://get.geojs.io/v1/ip/country.json`（超時 `2500ms`）
  4. 全部唔通就安全預設返 `yue-HK`
- 用 `sessionStorage` 暫存國家代碼（`hoyocodehub:geo:v1`），如果使用者手動揀咗語言就會切換成手動模式，記喺 `localStorage`。

### 7. **本機進度追蹤同 JSON 備份**
- 所有紀錄全部留喺你自己瀏覽器嘅 `localStorage`：
  - `hoyocodehub:redeemed:v1`：已兌換碼紀錄
  - `hoyocodehub:completed-quests:v1`：已完成 Discord 任務紀錄
  - `hoyocodehub:prefs:v1`：語系、自動／手動模式同淺深色主題
- **向下相容 JSON 匯出／匯入**：舊版淨係得 `redeemed` 嘅備份檔照樣匯入到；新版會同時包含 `redeemed` 同 `completedQuests`，支援「合併」或「覆蓋」兩種模式，方便跨裝置同步。

### 8. **極簡手機版同響應式體驗**
- 隱藏多餘滾動條，維持清爽無雜訊嘅畫面。
- **單行 8 項 Apple Icon Dock**：全部遊戲 + 7 款遊戲圖示排成一行，拇指單手撳晒。
- **`.mobile-page-switch`**：手機版喺列表頁上方直接切換「兌換碼／任務」，唔使搵選單。
- **iOS Settings 風格語言鑽入選單**：喺手機選單撳入去就可以輕鬆切換 7 款語系或者重設「跟隨 IP 自動偵測」。

---

## 系統架構同資料同步管線

```mermaid
flowchart LR
  subgraph Sources["上游公開 API 同手動規則"]
    HC["hoyo-codes (hoyo-codes.seria.moe)"]
    HA["hoyoverse-api (api.ennead.cc / satrawi)"]
    DQ["api.discordquest.com"]
    AA["aamiaa/discord-api-diff"]
    MC["data/manual-codes.json"]
    MQ["data/manual-quests.json"]
  end

  subgraph CI["GitHub Actions (每 3 小時 / UTC 0 */3 * * *)"]
    SC["scripts/sync-codes.mjs"]
    SQ["scripts/sync-quests.mjs"]
  end

  subgraph Data["靜態資料集"]
    DC["public/data/codes.json"]
    DQJ["public/data/quests.json"]
  end

  subgraph Edge["Cloudflare Pages 部署層"]
    SPA["React 19 SPA (dist/)"]
    GEO["Edge Function: functions/api/geo.js (/api/geo)"]
  end

  subgraph Client["瀏覽器本機"]
    UI["HoYoCodeHub 介面"]
    LS["localStorage + sessionStorage"]
  end

  HC --> SC
  HA --> SC
  MC --> SC
  DQ --> SQ
  AA --> SQ
  MQ --> SQ
  SC --> DC
  SQ --> DQJ
  DC --> SPA
  DQJ --> SPA
  SPA --> UI
  GEO --> UI
  UI --> LS
```

---

## 專案目錄結構

```text
HoYoCodeHub/
├── .github/
│   └── workflows/
│       ├── release.yml              # v* Tag 觸發或手動打包發行 HoYoCodeHub-vX.Y.Z-dist.zip
│       └── sync-codes.yml           # 每 3 小時自動同步兌換碼同 Discord 任務
├── data/
│   ├── manual-codes.json            # 手動補充／覆寫／強制失效兌換碼規則（最高優先權）
│   └── manual-quests.json           # 手動補充／覆寫／強制結束 Discord 任務規則（最高優先權）
├── docs/
│   ├── README.zh-HK.md              # 繁體中文（香港・書面語）
│   ├── README.zh-TW.md              # 繁體中文（台灣）
│   ├── README.zh-CN.md              # 简体中文
│   ├── README.en.md                 # English
│   ├── README.ja.md                 # 日本語
│   └── README.ko.md                 # 한국어
├── functions/
│   └── api/
│       └── geo.js                   # Cloudflare Pages Function（讀取 CF 國家代碼）
├── public/
│   ├── assets/images/               # 7 款遊戲官方圖示 (game-*.png)
│   ├── data/
│   │   ├── codes.json               # 同步管線輸出嘅兌換碼資料集
│   │   └── quests.json              # 同步管線輸出嘅 Discord 任務資料集
│   ├── favicon.svg
│   └── icons.svg
├── scripts/
│   ├── lib/
│   │   ├── merge-codes.mjs          # 兌換碼解析、獎勵標準化、合併同去重邏輯
│   │   └── merge-quests.mjs         # 任務遊戲配對、CDN HTTPS 解析、合併同變動偵測
│   ├── sync-codes.mjs               # 拉取 hoyo-codes 同 hoyoverse-api 並寫入 codes.json
│   └── sync-quests.mjs              # 拉取 discordquest 同 aamiaa 並寫入 quests.json
├── src/
│   ├── components/                  # HomePage、GameTabs、CodeCard、QuestsPage、QuestCard、ActiveQuestBanner、Header、Footer、DynamicIslandBar、LanguagePopover、GuideModal、BackupModal、FilterBar、MobileFilterSheet、MobileMenuSheet、AnimatedNumber
│   ├── config/                      # games.ts、locales.ts、motion.ts
│   ├── data/
│   │   ├── locales/                 # 7 語系字典 (yue-HK / zh-HK / zh-TW / zh-CN / en / ja / ko)
│   │   ├── i18n.ts
│   │   └── rewards.ts
│   ├── hooks/                       # useCodes、useQuests、useRedeemed、useCompletedQuests、usePreferences
│   ├── styles/                      # tokens.css、global.css
│   ├── utils/                       # apiStatus.ts、date.ts、geo.ts、routing.ts
│   ├── App.tsx
│   ├── main.tsx
│   └── types.ts
├── tests/
│   ├── frontend-utils.test.ts       # 路由、API 狀態同備份驗證測試
│   ├── i18n-geo.test.ts             # 7 語系鍵值一致性同 IP 地區映射測試
│   ├── merge-codes.test.mjs         # 兌換碼合併管線測試
│   └── merge-quests.test.mjs        # Discord 任務合併管線測試
├── index.html
├── package.json
├── tsconfig.json
├── tsconfig.app.json
├── tsconfig.node.json
├── vite.config.ts
└── README.md                        # 主說明文件（香港廣東話）
```

---

## 本機開發同 `npm` 指令一覽

先安裝依賴（建議用 Node.js 22）：

```bash
npm install
```

| 指令 | 實際執行 | 用途說明 |
| --- | --- | --- |
| `npm run dev` | `vite` | 啟動本機開發伺服器 |
| `npm run build` | `tsc -b && vite build` | TypeScript 型別檢查加 Vite 正式打包輸出至 `dist/` |
| `npm run lint` | `oxlint` | 執行程式碼風格同靜態規則檢查 |
| `npm test` | `vitest run` | 執行全部單元測試（合併邏輯、路由、i18n、地區偵測、備份驗證） |
| `npm run preview` | `vite preview` | 本機預覽 `dist/` 打包結果 |
| `npm run sync` | `node scripts/sync-codes.mjs && node scripts/sync-quests.mjs` | 一次過同步兌換碼同 Discord 任務資料集 |
| `npm run sync:codes` | `node scripts/sync-codes.mjs` | 淨係同步 `public/data/codes.json` |
| `npm run sync:quests` | `node scripts/sync-quests.mjs` | 淨係同步 `public/data/quests.json` |
| `npm run sync:dry` | `node scripts/sync-codes.mjs --dry-run` | 預覽兌換碼同步結果，唔會寫入檔案 |
| `npm run sync:quests:dry` | `node scripts/sync-quests.mjs --dry-run` | 預覽 Discord 任務同步結果，唔會寫入檔案 |

---

## 手動新增或覆寫規則指南

手動規則擁有**最高優先權**。編輯以下任何一個 JSON 檔再 Push 上 `main`，GitHub Actions 就會自動重新合併並更新 `public/data/`。

支援嘅 7 個遊戲 ID：`genshin`、`hsr`、`zzz`、`petit-planet`、`hi3`、`tot`、`hna`。

### 1. 兌換碼覆寫：`data/manual-codes.json`

注意欄位名係 **`"game"`**；`forceExpire` 可以寫物件 `{ "game": "...", "code": "..." }` 或者直接寫序號字串（全局生效）。

```json
{
  "_comment": "手動補充或覆寫兌換碼規則（最高優先權）。",
  "addOrOverride": [
    {
      "game": "genshin",
      "code": "EXAMPLECODE",
      "status": "active",
      "rewards": ["Primogem ×100", "Mora ×50,000"],
      "expiresAt": "2027-01-15T15:59:00.000Z",
      "permanent": false,
      "regional": false,
      "note": {
        "yueHK": "前瞻直播限時兌換碼",
        "zhHK": "前瞻直播限時兌換碼",
        "zhTW": "前瞻直播限時兌換碼",
        "zhCN": "前瞻直播限时兑换码",
        "zh": "前瞻直播限時兌換碼",
        "en": "Special Program livestream code",
        "ja": "予告番組限定交換コード",
        "ko": "특별 방송 기간 한정 리딤코드"
      }
    }
  ],
  "forceExpire": [
    { "game": "hsr", "code": "OLDCODE123" }
  ]
}
```

### 2. Discord 任務覆寫：`data/manual-quests.json`

注意任務規則嘅遊戲識別欄位名係 **`"gameId"`**（唔同兌換碼嘅 `"game"`），任務 ID 用 **`"id"`**；`forceExpire` 支援字串任務 ID 或者 `{ "id": "..." }`。

```json
{
  "_comment": "手動補充、覆寫或強制下架 Discord 任務規則（最高優先權）。",
  "addOrOverride": [
    {
      "id": "1234567890123456789",
      "gameId": "genshin",
      "title": "Example HoYoverse Quest",
      "gameTitle": "Genshin Impact",
      "publisher": "HoYoverse",
      "status": "active",
      "startsAt": "2027-01-01T00:00:00.000Z",
      "expiresAt": "2027-01-15T23:59:00.000Z",
      "rewardsExpireAt": "2027-02-15T23:59:00.000Z",
      "discordUrl": "https://discord.com/quests/1234567890123456789",
      "ctaUrl": "https://genshin.hoyoverse.com/",
      "heroImageUrl": "https://cdn.discordapp.com/quests/1234567890123456789/hero.jpg",
      "tasks": [
        { "type": "PLAY_ON_DESKTOP", "targetSeconds": 900 }
      ],
      "rewards": [
        {
          "kind": "in-game-code",
          "name": "Genshin Reward Bundle",
          "orbQuantity": null,
          "premiumOrbQuantity": null,
          "assetUrl": null,
          "isVideoAsset": false,
          "redemptionLink": "https://genshin.hoyoverse.com/zh-tw/gift",
          "redemptionInstructions": "Redeem in-game or via official gift portal.",
          "expiresAt": "2027-02-15T23:59:00.000Z",
          "inGameItems": ["Primogem ×30", "Mora ×20,000"]
        }
      ],
      "note": {
        "yueHK": "手動補充任務備註",
        "en": "Manual quest note"
      }
    }
  ],
  "forceExpire": [
    { "id": "9876543210987654321" }
  ]
}
```

---

## GitHub Actions 自動化同自動發行

### 1. 資料同步 Workflow：[`.github/workflows/sync-codes.yml`](.github/workflows/sync-codes.yml)
- **定時觸發**：每 3 小時（UTC `0 */3 * * *`）自動執行 `node scripts/sync-codes.mjs` 同 `node scripts/sync-quests.mjs`。
- **即時觸發**：Push 修改 `data/manual-codes.json`、`data/manual-quests.json`、`scripts/sync-*.mjs` 或 `scripts/lib/merge-*.mjs` 時會自動跑一次。
- **手動觸發**：喺 GitHub Repository → **Actions → Sync HoYoverse Codes & Quests → Run workflow**。
- **零垃圾 Commit**：會忽略 `updatedAt` 同延遲毫秒數浮動，只有實質內容改動先會 Commit（訊息：`chore(data): sync HoYoverse codes and Discord Quests`）。

### 2. 自動打包發行 Workflow：[`.github/workflows/release.yml`](.github/workflows/release.yml)
- **觸發條件**：Push `v*` 格式嘅 Git Tag，或者經 `workflow_dispatch` 輸入 `tag`（例如 `v1.1.0`）。
- **自動化步驟**：喺 Node.js 22 環境行 `npm ci && npm run build`，將 `dist/` 打包做 `HoYoCodeHub-vX.Y.Z-dist.zip`（內層根資料夾 `HoYoCodeHub-vX.Y.Z-dist/`），再用內建 `GITHUB_TOKEN` 自動建立或更新對應嘅 GitHub Release 同附加檔案。
- **版本紀錄同下載**：去 [GitHub Releases](https://github.com/myai21022/HoYoCodeHub/releases) 就下載到預先建置好嘅靜態發佈包：
  - **`v1.0.0`**：涵蓋 7 款 HoYoverse 遊戲、統一官方圖示、Discord 任務追蹤、7 語系 i18n、Cloudflare Pages IP 自動偵測同無邊框漸層 Header／Footer。
  - **`v1.1.0`**：新增首頁 Apple Bento 即時儀表板、雙層遊戲圖示環境景深動畫同羽化無縫 Icon Marquee，並全面翻新 7 語系專案說明文件。

---

## Cloudflare Pages 部署指南

呢個專案專為 Cloudflare Pages 優化，接駁 Repo 就可以同時啟用靜態網站同邊緣地區偵測 Function：

1. 登入 Cloudflare Dashboard → **Workers & Pages → Create → Pages → Connect to Git**，揀呢個 Repo。
2. 填入建置設定：
   - **Framework preset**：`React (Vite)`
   - **Build command**：`npm run build`
   - **Build output directory**：`dist`
   - **Environment variables**：新增 `NODE_VERSION` = `22`
3. 撳 **Save and Deploy** 就搞掂！Cloudflare Pages 會**自動偵測並部署 `functions/api/geo.js`** 為 `/api/geo` Edge Function，讀取 `request.cf.country` / `CF-IPCountry`（回傳 JSON `{ "country": "HK", "source": "cloudflare" }`，並設 `Cache-Control: no-store, max-age=0`）。

> `vite.config.ts` 已設定 `base: './'`，你一樣可以部署去 Vercel、Netlify 或 GitHub Pages；若果平台冇 `/api/geo` Function，前端會自動降級用 `api.country.is` → `get.geojs.io` → `yue-HK`。

---

## 免責聲明同私隱承諾

- **非官方玩家工具**：HoYoCodeHub 係由玩家整理嘅非官方開源專案，與 HoYoverse / miHoYo / Cognosphere 或 Discord **完全無關**。
- **零私隱收集**：本站**絕對唔會**叫你登入、輸入或者上載任何 HoYoverse 帳戶、密碼、UID、Token 或 Cookie。
- **純本機儲存**：所有「已兌換」同「已完成任務」打剔紀錄只會存喺你自己裝置嘅瀏覽器 `localStorage`；IP 地區偵測結果只作 `sessionStorage` 暫存兩位數國家代碼，唔會寫入任何後端資料庫。
- **版權聲明**：所有遊戲名稱、官方圖示、商標、兌換碼及任務獎勵內容之權利均歸 HoYoverse / Cognosphere 及 Discord 所有，實際發放結果以官方公告同遊戲內為準。
