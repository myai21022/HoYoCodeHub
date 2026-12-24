# HoYoCodeHub — HoYoverse 兌換碼與 Discord 任務收集站

[繁體中文（香港・廣東話）](../README.md) · [繁體中文（香港・書面語）](README.zh-HK.md) · [繁體中文（台灣）](README.zh-TW.md) · [简体中文](README.zh-CN.md) · [English](README.en.md) · [日本語](README.ja.md) · [한국어](README.ko.md)

[![Live Demo](https://img.shields.io/badge/Live%20Demo-hoyocodehub.flareup.cc.cd-c59b38?style=flat-square&logo=cloudflarepages&logoColor=white)](https://hoyocodehub.flareup.cc.cd/#/home)
![Version](https://img.shields.io/badge/version-v1.1.0-0071e3?style=flat-square)
![React](https://img.shields.io/badge/React-19-61dafb?style=flat-square&logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646cff?style=flat-square&logo=vite&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-7.1-3178c6?style=flat-square&logo=typescript&logoColor=white)
![Motion](https://img.shields.io/badge/Motion-v15-f5a623?style=flat-square)
![Games](https://img.shields.io/badge/Games-7-10b981?style=flat-square)
![Languages](https://img.shields.io/badge/Languages-7-8b5cf6?style=flat-square)
![Cloudflare Pages](https://img.shields.io/badge/Cloudflare_Pages-Ready-f38020?style=flat-square&logo=cloudflarepages&logoColor=white)

一個參考 Apple 原生應用程式介面質感設計的 **React 19 + Vite 8 + TypeScript + Motion v15** 靜態網站，集中收錄 **7 款 HoYoverse 遊戲**的最新兌換碼與 **Discord 任務**獎勵。無需註冊帳戶，內建 **GitHub Actions 每 3 小時自動同步管線**與 **Cloudflare Pages 邊緣網絡地區偵測**，開箱即用，提供流暢的一鍵複製、跳轉兌換與本機進度追蹤體驗。

> [!TIP]
> **線上示範（Live Demo）**：[https://hoyocodehub.flareup.cc.cd/#/home](https://hoyocodehub.flareup.cc.cd/#/home)
> 本文件為香港繁體書面語版本。如需查閱廣東話口語版或其他語系，請使用上方 7 語系切換列。

---

## 7 款支援遊戲一覽

| 遊戲識別碼 (`id`) | 遊戲名稱 | 主要抽卡資源 | 兌換模式 | 官方兌換／預約網站 | 上游資料來源 |
| --- | --- | --- | --- | --- | --- |
| `genshin` | **原神**（Genshin Impact） | 原石 | `?code=` 自動預填 (`web-prefill`) | [genshin.hoyoverse.com/zh-tw/gift](https://genshin.hoyoverse.com/zh-tw/gift) | `hoyo-codes` (`genshin`)、`hoyoverse-api` (`genshin`)、`Discord Quests` |
| `hsr` | **崩壞：星穹鐵道**（Honkai: Star Rail） | 星瓊 | `?code=` 自動預填 (`web-prefill`) | [hsr.hoyoverse.com/gift](https://hsr.hoyoverse.com/gift) | `hoyo-codes` (`hkrpg`)、`hoyoverse-api` (`starrail`)、`Discord Quests` |
| `zzz` | **絕區零**（Zenless Zone Zero） | 菲林 | `?code=` 自動預填 (`web-prefill`) | [zenless.hoyoverse.com/redemption/gift?lang=zh-tw](https://zenless.hoyoverse.com/redemption/gift?lang=zh-tw) | `hoyo-codes` (`nap`)、`hoyoverse-api` (`zenless`)、`Discord Quests` |
| `petit-planet` | **星布谷地**（Petit Planet） | 露芽 / 海哨 | `?code=` 自動預填 (`web-prefill`) | [planet.hoyoverse.com/zh-tw/redeem](https://planet.hoyoverse.com/zh-tw/redeem) | `hoyo-codes` (`hyg`)、`hoyoverse-api` (`petitplanet`)、`Discord Quests` |
| `hi3` | **崩壞3rd**（Honkai Impact 3rd） | 水晶 | 僅限遊戲內兌換 (`in-game`) | [honkaiimpact3.hoyoverse.com/tw/zh-tw/home](https://honkaiimpact3.hoyoverse.com/tw/zh-tw/home) | `hoyoverse-api` (`honkai`)、`Discord Quests` |
| `tot` | **未定事件簿**（Tears of Themis） | 未名晶片 | 自動複製並開啟網頁貼上 (`web-paste`) | [tot.hoyoverse.com/gift/](https://tot.hoyoverse.com/gift/) | `hoyoverse-api` (`themis`)、`Discord Quests` |
| `hna` | **崩壞：因緣精靈**（Honkai: Nexus Anima） | 預定 2027 春季推出 | 即將推出 (`coming-soon`) | [hna.hoyoverse.com/zh-tw](https://hna.hoyoverse.com/zh-tw) | 已預留 `manual-codes.json` 及 `Discord Quests` 規則 |

> **說明**：支援網頁預填的遊戲會根據目前語系自動代入對應語言的官方連結（《原神》國際服未提供簡體中文兌換頁，選擇簡中時會自動轉往繁體中文頁）。《崩壞3rd》須於艦橋左上角個人資料頁面兌換，點擊指引會顯示遊戲內步驟；《未定事件簿》則會自動複製序號並開啟官方兌換頁。

---

## 完整功能概覽（`v1.1.0`）

### 1. 首頁 Hero **Apple Bento 即時儀表板**
- **動態進度環**：開啟首頁即可透過動畫進度圓環掌握目前有效兌換碼的整體領取比例。
- **未領主要抽卡資源 Chips**：即時匯總各款遊戲尚未領取的原石、星瓊、菲林、水晶與未名晶片等獎勵數量。
- **最新／即將到期一鍵複製**：直接於首頁 Bento 面板展示最新發布與即將截止的兌換碼，無需進入列表頁即可一鍵複製。
- **進行中 Discord 任務焦點卡片**：即時顯示現正進行中的任務狀態與數量，點擊可直達 `#/quests`。

### 2. **雙層 Apple 遊戲圖示動畫**
- **景深邊緣環境圖示**：於首頁背景兩側配置微模糊景深遊戲圖示，營造精緻的空間層次感。
- **羽化無縫浮動 7 款遊戲 Icon Marquee**：7 款官方遊戲圖示平滑循環滾動，滑鼠懸停時自動暫停並顯示毛玻璃提示框（Glass Tooltip），同時全面尊重系統「減少動態效果」（`prefers-reduced-motion`）設定。

### 3. **無邊框漸進模糊 Header 與無縫漸層 Footer**
- **淺色模式**：溫潤紙色畫布 `#f6f5f0` 自然過渡至 Footer `#e9e6dc`，摒除生硬水平邊框線。
- **深色模式**：中性炭灰色調 `#12151a` 自然過渡至 `#080a0d`，維持沉穩護眼的視覺平衡。
- Header 採用漸進式霧面模糊，頁面捲動時內容平滑融入頂部導航列後方。

### 4. **Apple 動效系統（`motion/react` v15）**
- **彈性 Segmented Control**：共享 `layoutId` 滑塊順暢切換「有效兌換碼／已失效紀錄」及頂部主導航分頁。
- **新碼微光掠過（Specular Shimmer）**：72 小時內新收錄的有效兌換碼附帶斜向微光動畫提示。
- **打勾慶祝微動畫**：標記「已兌換」時觸發手繪勾號繪製、微粒子綻放及刪除線平滑劃過效果。
- **已失效印章落印**：逾期兌換碼自動移入歸檔區，配合低回彈歸檔動態及失效印章動畫。
- **底部靈動島（Dynamic Island）提示條**：跳轉官方兌換頁返回後，可一鍵快速標記「已兌換」。
- **iOS Sheet 景深彈窗**：開啟兌換教學或備份面板時，主畫面會輕微後退縮放，呈現原生層次感。

### 5. **HoYoverse Discord 任務自動追蹤（`#/quests`）**
- 支援獨立路由 `#/quests` 與依遊戲篩選 `#/quests/<game>`（例如 `#/quests/genshin`）。
- **`ActiveQuestBanner`**：於兌換碼頁面頂部提示現正進行的 Discord 任務，支援手動關閉。
- **獎勵類型篩選**：可按全部／遊戲兌換碼／Discord Orbs／裝飾收藏品篩選，並支援搜尋任務名稱與隱藏已完成任務。
- **分組任務需求**：自動整合平台類型（Desktop、Mobile、PlayStation、Xbox、Switch）及觀看影片／遊玩／直播時長。
- **每帳戶專屬兌換提示**：針對透過 Discord 發放的個人序號任務，清晰標註兌換指引及獎勵有效期限。

### 6. **7 語系 i18n 與 IP 地區自動偵測**
- 支援 7 種介面語系：`yue-HK`（預設／香港・澳門）、`zh-HK`（香港書面語）、`zh-TW`（台灣）、`zh-CN`（中國大陸）、`en`（English）、`ja`（日本語）、`ko`（한국어）。
- 自動偵測降級鏈：
  1. Cloudflare Pages Edge Function `GET /api/geo`（`functions/api/geo.js`，逾時 `1500ms`，讀取 `request.cf.country` / `CF-IPCountry`）
  2. `https://api.country.is/`（逾時 `2500ms`）
  3. `https://get.geojs.io/v1/ip/country.json`（逾時 `2500ms`）
  4. 以上皆不可用時安全回退至 `yue-HK`
- 國家代碼會暫存於 `sessionStorage`（`hoyocodehub:geo:v1`）；使用者手動切換語系後會自動儲存為手動模式並停用自動覆蓋。

### 7. **本機進度追蹤與 JSON 備份**
- 所有個人狀態僅儲存於裝置瀏覽器的 `localStorage`：
  - `hoyocodehub:redeemed:v1`：已兌換兌換碼紀錄
  - `hoyocodehub:completed-quests:v1`：已完成 Discord 任務紀錄
  - `hoyocodehub:prefs:v1`：語系、自動／手動模式與淺色／深色主題
- **向下相容 JSON 匯出／匯入**：完整支援僅含 `redeemed` 的舊版備份檔，新版備份會同時保存 `redeemed` 與 `completedQuests`，並提供「合併」與「覆蓋」兩種匯入模式。

### 8. **極簡流動端與響應式體驗**
- 隱藏多餘捲軸，保持乾淨無干擾的瀏覽介面。
- **單行 8 項 Apple Icon Dock**：將「全部遊戲」及 7 款遊戲圖示整齊排列於單行，方便單手操作。
- **`.mobile-page-switch`**：流動裝置可於列表頂端直接切換「兌換碼／任務」。
- **iOS Settings 風格語言鑽入選單**：透過流動選單即可逐層切換 7 種語系或恢復「自動偵測」。

---

## 系統架構與資料同步管線

```mermaid
flowchart LR
  subgraph Sources["上游公開 API 與手動規則"]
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

  subgraph Client["用戶端瀏覽器"]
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
│       ├── release.yml              # v* Tag 觸發或手動打包發佈 HoYoCodeHub-vX.Y.Z-dist.zip
│       └── sync-codes.yml           # 每 3 小時自動同步兌換碼與 Discord 任務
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
│   │   ├── codes.json               # 同步管線產生的兌換碼資料集
│   │   └── quests.json              # 同步管線產生的 Discord 任務資料集
│   ├── favicon.svg
│   └── icons.svg
├── scripts/
│   ├── lib/
│   │   ├── merge-codes.mjs          # 兌換碼解析、獎勵標準化、合併與去重核心
│   │   └── merge-quests.mjs         # 任務遊戲配對、CDN HTTPS 解析、合併與變動偵測
│   ├── sync-codes.mjs               # 拉取 hoyo-codes 與 hoyoverse-api 並寫入 codes.json
│   └── sync-quests.mjs              # 拉取 discordquest 與 aamiaa 並寫入 quests.json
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
│   ├── frontend-utils.test.ts       # 路由、API 狀態與備份驗證單元測試
│   ├── i18n-geo.test.ts             # 7 語系鍵值一致性與 IP 地區映射測試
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

## 本地開發與 `npm` 指令一覽

先安裝專案相依套件（建議使用 Node.js 22）：

```bash
npm install
```

| 指令 | 實際執行內容 | 用途說明 |
| --- | --- | --- |
| `npm run dev` | `vite` | 啟動本地開發伺服器 |
| `npm run build` | `tsc -b && vite build` | TypeScript 型別檢查與 Vite 正式建置，輸出至 `dist/` |
| `npm run lint` | `oxlint` | 執行程式碼靜態檢查 |
| `npm test` | `vitest run` | 執行全部單元測試（合併邏輯、路由、i18n、地區偵測、備份驗證） |
| `npm run preview` | `vite preview` | 於本地預覽 `dist/` 建置成品 |
| `npm run sync` | `node scripts/sync-codes.mjs && node scripts/sync-quests.mjs` | 同步兌換碼與 Discord 任務兩組資料集 |
| `npm run sync:codes` | `node scripts/sync-codes.mjs` | 僅同步 `public/data/codes.json` |
| `npm run sync:quests` | `node scripts/sync-quests.mjs` | 僅同步 `public/data/quests.json` |
| `npm run sync:dry` | `node scripts/sync-codes.mjs --dry-run` | 預覽兌換碼同步結果（不寫入檔案） |
| `npm run sync:quests:dry` | `node scripts/sync-quests.mjs --dry-run` | 預覽 Discord 任務同步結果（不寫入檔案） |

---

## 手動新增與覆寫規則指南

手動規則具備**最高優先權**。修改以下任意 JSON 檔案並推送至 `main` 分支後，GitHub Actions 將自動重新合併並更新 `public/data/`。

支援的 7 個遊戲識別碼：`genshin`、`hsr`、`zzz`、`petit-planet`、`hi3`、`tot`、`hna`。

### 1. 兌換碼覆寫：`data/manual-codes.json`

請注意欄位名稱為 **`"game"`**；`forceExpire` 支援 `{ "game": "...", "code": "..." }` 物件或純字串序號。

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

請注意任務規則使用 **`"gameId"`**（與兌換碼的 `"game"` 不同），任務編號使用 **`"id"`**；`forceExpire` 支援純字串任務 ID 或 `{ "id": "..." }`。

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
        "zhHK": "手動補充任務備註",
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

## GitHub Actions 自動化與自動發佈

### 1. 資料同步工作流程：[`.github/workflows/sync-codes.yml`](../.github/workflows/sync-codes.yml)
- **定時執行**：每 3 小時（UTC `0 */3 * * *`）自動執行 `node scripts/sync-codes.mjs` 與 `node scripts/sync-quests.mjs`。
- **變更觸發**：推送修改 `data/manual-codes.json`、`data/manual-quests.json`、`scripts/sync-*.mjs` 或 `scripts/lib/merge-*.mjs` 時會立即重新運算。
- **手動觸發**：於 GitHub Repository → **Actions → Sync HoYoverse Codes & Quests → Run workflow**。
- **避免冗餘提交**：自動略過 `updatedAt` 與 API 延遲數值浮動，僅於資料出現實質變動時才會提交（Commit 訊息：`chore(data): sync HoYoverse codes and Discord Quests`）。

### 2. 自動打包發佈工作流程：[`.github/workflows/release.yml`](../.github/workflows/release.yml)
- **觸發條件**：推送 `v*` 格式的 Git Tag，或透過 `workflow_dispatch` 手動指定 `tag`（例如 `v1.1.0`）。
- **自動化流程**：於 Node.js 22 環境執行 `npm ci && npm run build`，將 `dist/` 打包為 `HoYoCodeHub-vX.Y.Z-dist.zip`（內含根資料夾 `HoYoCodeHub-vX.Y.Z-dist/`），再使用內建 `GITHUB_TOKEN` 建立或更新 GitHub Release 並上載壓縮包。
- **版本下載**：前往 [GitHub Releases](https://github.com/myai21022/HoYoCodeHub/releases) 即可下載即用建置包：
  - **`v1.0.0`**：收錄 7 款 HoYoverse 遊戲、統一官方圖示、雙來源 Discord 任務追蹤、7 語系 i18n、Cloudflare Pages IP 自動偵測與無邊框漸層 Header／Footer。
  - **`v1.1.0`**：新增首頁 Apple Bento 即時儀表板、雙層遊戲圖示景深環境動畫與羽化無縫 Icon Marquee，並全面更新 7 語系說明文件。

---

## Cloudflare Pages 部署指南

本專案針對 Cloudflare Pages 進行完整適配，連接儲存庫即可同時啟用靜態網站與邊緣地區偵測功能：

1. 登入 Cloudflare Dashboard → **Workers & Pages → Create → Pages → Connect to Git**，選擇此儲存庫。
2. 填寫建置參數：
   - **Framework preset**：`React (Vite)`
   - **Build command**：`npm run build`
   - **Build output directory**：`dist`
   - **Environment variables**：新增 `NODE_VERSION` = `22`
3. 點擊 **Save and Deploy** 即可完成部署。Cloudflare Pages 會**自動識別並部署 `functions/api/geo.js`** 為 `/api/geo` Edge Function，讀取 `request.cf.country` / `CF-IPCountry`（回傳 JSON `{ "country": "HK", "source": "cloudflare" }`，並附帶 `Cache-Control: no-store, max-age=0`）。

> 由於 `vite.config.ts` 已設定 `base: './'`，專案同樣可無縫部署至 Vercel、Netlify 或 GitHub Pages。若託管環境未提供 `/api/geo` Function，前端會自動降級依序查詢 `api.country.is` → `get.geojs.io` → 預設 `yue-HK`。

---

## 免責聲明與私隱承諾

- **非官方玩家專案**：HoYoCodeHub 為社群玩家維護的非官方開源工具，與 HoYoverse / miHoYo / Cognosphere 及 Discord **並無任何從屬或合作關係**。
- **零私隱資料收集**：本站**絕不會**要求使用者登入、輸入或上載任何 HoYoverse 帳戶、密碼、UID、Token 或 Cookie。
- **僅限本機儲存**：所有「已兌換」與「已完成任務」紀錄均只儲存於裝置瀏覽器的 `localStorage`；IP 地區偵測結果僅暫存兩字母國家代碼於 `sessionStorage`，不設任何後端追蹤資料庫。
- **權利保留**：所有遊戲名稱、官方圖示、商標、兌換碼及任務獎勵之相關權利均歸 HoYoverse / Cognosphere 及 Discord 所有，實際發放內容以官方公告與遊戲內結果為準。
