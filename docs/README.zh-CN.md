# HoYoCodeHub — HoYoverse 兑换码与 Discord 任务收集站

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

这是一个参考 Apple 原生应用质感打造的 **React 19 + Vite 8 + TypeScript + Motion v15** 静态网站，集中收录 **7 款 HoYoverse 游戏**的最新兑换码与 **Discord 任务**奖励。无需注册账号，内置 **GitHub Actions 每 3 小时自动同步管线**与 **Cloudflare Pages 边缘网络地区检测**，开箱即用，提供流畅的一键复制、跳转兑换与本地进度追踪体验。

> [!TIP]
> **在线演示（Live Demo）**：[https://hoyocodehub.flareup.cc.cd/#/home](https://hoyocodehub.flareup.cc.cd/#/home)
> 本文档为简体中文版本。如需查阅粤语口语、香港书面语、台湾繁体或其他语言，请点击上方 7 语系切换栏。

---

## 7 款支持游戏一览

| 游戏标识 (`id`) | 游戏名称 | 主要抽卡资源 | 兑换模式 | 官方兑换／预约网站 | 上游数据来源 |
| --- | --- | --- | --- | --- | --- |
| `genshin` | **原神**（Genshin Impact） | 原石 | `?code=` 自动预填 (`web-prefill`) | [genshin.hoyoverse.com/zh-tw/gift](https://genshin.hoyoverse.com/zh-tw/gift) | `hoyo-codes` (`genshin`)、`hoyoverse-api` (`genshin`)、`Discord Quests` |
| `hsr` | **崩坏：星穹铁道**（Honkai: Star Rail） | 星琼 | `?code=` 自动预填 (`web-prefill`) | [hsr.hoyoverse.com/gift](https://hsr.hoyoverse.com/gift) | `hoyo-codes` (`hkrpg`)、`hoyoverse-api` (`starrail`)、`Discord Quests` |
| `zzz` | **绝区零**（Zenless Zone Zero） | 菲林 | `?code=` 自动预填 (`web-prefill`) | [zenless.hoyoverse.com/redemption/gift?lang=zh-cn](https://zenless.hoyoverse.com/redemption/gift?lang=zh-cn) | `hoyo-codes` (`nap`)、`hoyoverse-api` (`zenless`)、`Discord Quests` |
| `petit-planet` | **星布谷地**（Petit Planet） | 露芽 / 海哨 | `?code=` 自动预填 (`web-prefill`) | [planet.hoyoverse.com/zh-cn/redeem](https://planet.hoyoverse.com/zh-cn/redeem) | `hoyo-codes` (`hyg`)、`hoyoverse-api` (`petitplanet`)、`Discord Quests` |
| `hi3` | **崩坏3**（Honkai Impact 3rd） | 水晶 | 仅限游戏内兑换 (`in-game`) | [honkaiimpact3.hoyoverse.com/global/zh-cn/home](https://honkaiimpact3.hoyoverse.com/global/zh-cn/home) | `hoyoverse-api` (`honkai`)、`Discord Quests` |
| `tot` | **未定事件簿**（Tears of Themis） | 未名晶片 | 自动复制并打开网页粘贴 (`web-paste`) | [tot.hoyoverse.com/gift/](https://tot.hoyoverse.com/gift/) | `hoyoverse-api` (`themis`)、`Discord Quests` |
| `hna` | **崩坏：因缘精灵**（Honkai: Nexus Anima） | 预定 2027 春季推出 | 即将上线 (`coming-soon`) | [hna.hoyoverse.com/zh-cn](https://hna.hoyoverse.com/zh-cn) | 已预留 `manual-codes.json` 及 `Discord Quests` 规则 |

> **说明**：支持网页预填的游戏会自动带入当前语系对应的官方链接（《原神》国际服未提供简体兑换页，因此简体中文模式下自动打开繁体兑换页并预填兑换码）。《崩坏3》需在舰桥左上角个人资料页面兑换，点击指引即可查看游戏内步骤；《未定事件簿》会自动复制序号并打开官方兑换页。

---

## 完整功能概览（`v1.1.0`）

### 1. 首页 Hero **Apple Bento 实时仪表盘**
- **动态进度环**：打开首页即可通过动画进度圆环直观掌握当前有效兑换码的领取进度。
- **未领主要抽卡资源 Chips**：实时汇总各游戏尚未领取的原石、星琼、菲林、水晶、未名晶片等奖励数量。
- **最新 / 即将到期一键复制**：直接在首页 Bento 面板展示最新和即将过期的兑换码，无需进入列表页也能一键复制。
- **进行中 Discord 任务焦点卡片**：实时显示当前进行中的任务状态，点击即可直达 `#/quests`。

### 2. **双层 Apple 游戏图标动画**
- **景深边缘环境图标**：在首页背景两侧融入微模糊景深游戏图标，营造精致的层次感。
- **羽化无缝浮动 7 款游戏 Icon Marquee**：7 款官方游戏图标平滑循环滚动，鼠标悬停时自动暂停并显示毛玻璃提示框（Glass Tooltip），同时支持系统“减少动态效果”（`prefers-reduced-motion`）偏好设置。

### 3. **无边框渐进模糊 Header 与无缝渐变 Footer**
- **浅色模式**：暖纸色画布 `#f6f5f0` 自然过渡至 Footer `#e9e6dc`，摒弃生硬分割线。
- **深色模式**：中性炭灰底色 `#12151a` 自然过渡至 `#080a0d`，长时间浏览同样舒适护眼。
- Header 采用渐进式雾面模糊，页面滚动时内容平滑融入顶栏下方。

### 4. **Apple 动效系统（`motion/react` v15）**
- **弹性 Segmented Control**：共享 `layoutId` 滑块顺畅切换“有效兑换码／已失效归档”以及顶部主导航标签。
- **新码微光掠过（Specular Shimmer）**：72 小时内新收录的有效兑换码自带斜向微光提示动画。
- **打勾庆祝微动画**：勾选“已兑换”时触发手绘对勾、微粒子绽放与删除线滑过效果。
- **已失效印章落印**：过期兑换码自动归入归档区，配合低回弹过渡与失效印章动画。
- **底部灵动岛（Dynamic Island）提示条**：跳转官方兑换页返回后，可一键快速标记“已兑换”。
- **iOS Sheet 景深弹窗**：打开兑换教程或备份弹窗时，主界面轻微后退缩放，呈现原生层次感。

### 5. **HoYoverse Discord 任务自动追踪（`#/quests`）**
- 支持独立路由 `#/quests` 与按游戏筛选 `#/quests/<game>`（例如 `#/quests/genshin`）。
- **`ActiveQuestBanner`**：在兑换码页顶部提醒当前进行中的 Discord 任务，支持手动关闭。
- **奖励类型筛选**：支持全部／游戏兑换码／Discord Orbs／装饰收藏品筛选，并支持搜索任务名称与隐藏已完成任务。
- **分组任务需求**：自动归类各平台（Desktop、Mobile、PlayStation、Xbox、Switch）及观看视频／游玩／直播时长。
- **每账号专属兑换提示**：针对 Discord 发放的个人序号任务，清晰展示兑换指引及有效期限。

### 6. **7 语系 i18n 与 IP 地区自动检测**
- 支持 7 种界面语系：`yue-HK`（默认／香港・澳门）、`zh-HK`（香港书面语）、`zh-TW`（台湾）、`zh-CN`（中国大陆）、`en`（English）、`ja`（日本語）、`ko`（한국어）。
- 自动检测降级链路：
  1. Cloudflare Pages Edge Function `GET /api/geo`（`functions/api/geo.js`，超时 `1500ms`，读取 `request.cf.country` / `CF-IPCountry`）
  2. `https://api.country.is/`（超时 `2500ms`）
  3. `https://get.geojs.io/v1/ip/country.json`（超时 `2500ms`）
  4. 以上均不可用时安全回退至 `yue-HK`
- 国家代码仅暂存于 `sessionStorage`（`hoyocodehub:geo:v1`）；用户手动选择语系后会切换为手动模式并持久化，不会被自动覆盖。

### 7. **本地进度追踪与 JSON 备份**
- 所有个人状态仅保存在本机浏览器的 `localStorage`：
  - `hoyocodehub:redeemed:v1`：已兑换序号记录
  - `hoyocodehub:completed-quests:v1`：已完成 Discord 任务记录
  - `hoyocodehub:prefs:v1`：语系、自动／手动模式与浅色／深色主题
- **向下兼容 JSON 导出／导入**：完整兼容仅包含 `redeemed` 的旧版备份文件，新版备份会同时保存 `redeemed` 与 `completedQuests`，支持“合并”和“覆盖”两种导入模式。

### 8. **极简移动端与响应式体验**
- 隐藏多余滚动条，保持清爽无干扰的界面视觉。
- **单行 8 项 Apple Icon Dock**：“全部游戏”与 7 款游戏图标排成单行，单手即可快速切换。
- **`.mobile-page-switch`**：移动端可在列表顶部直接切换“兑换码／任务”。
- **iOS Settings 风格语言钻入菜单**：在移动菜单中逐层切换 7 种语系或恢复“自动检测”。

---

## 系统架构与数据同步管线

```mermaid
flowchart LR
  subgraph Sources["上游公开 API 与手动规则"]
    HC["hoyo-codes (hoyo-codes.seria.moe)"]
    HA["hoyoverse-api (api.ennead.cc / satrawi)"]
    DQ["api.discordquest.com"]
    AA["aamiaa/discord-api-diff"]
    MC["data/manual-codes.json"]
    MQ["data/manual-quests.json"]
  end

  subgraph CI["GitHub Actions (每 3 小时 / UTC 0 */3 * * *)"]
    SC["scripts/sync-codes.mjs"]
    SQ["scripts/sync-quests.mjs"]
  end

  subgraph Data["静态数据集"]
    DC["public/data/codes.json"]
    DQJ["public/data/quests.json"]
  end

  subgraph Edge["Cloudflare Pages 部署层"]
    SPA["React 19 SPA (dist/)"]
    GEO["Edge Function: functions/api/geo.js (/api/geo)"]
  end

  subgraph Client["客户端浏览器"]
    UI["HoYoCodeHub 界面"]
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

## 项目目录结构

```text
HoYoCodeHub/
├── .github/
│   └── workflows/
│       ├── release.yml              # v* Tag 触发或手动打包发布 HoYoCodeHub-vX.Y.Z-dist.zip
│       └── sync-codes.yml           # 每 3 小时自动同步兑换码与 Discord 任务
├── data/
│   ├── manual-codes.json            # 手动补充／覆写／强制失效兑换码规则（最高优先级）
│   └── manual-quests.json           # 手动补充／覆写／强制结束 Discord 任务规则（最高优先级）
├── docs/
│   ├── README.zh-HK.md              # 繁體中文（香港・書面語）
│   ├── README.zh-TW.md              # 繁體中文（台灣）
│   ├── README.zh-CN.md              # 简体中文
│   ├── README.en.md                 # English
│   ├── README.ja.md                 # 日本語
│   └── README.ko.md                 # 한국어
├── functions/
│   └── api/
│       └── geo.js                   # Cloudflare Pages Function（读取 CF 国家代码）
├── public/
│   ├── assets/images/               # 7 款游戏官方图标 (game-*.png)
│   ├── data/
│   │   ├── codes.json               # 同步管线生成的兑换码数据集
│   │   └── quests.json              # 同步管线生成的 Discord 任务数据集
│   ├── favicon.svg
│   └── icons.svg
├── scripts/
│   ├── lib/
│   │   ├── merge-codes.mjs          # 兑换码解析、奖励标准化、合并与去重核心
│   │   └── merge-quests.mjs         # 任务游戏匹配、CDN HTTPS 解析、合并与变动检测
│   ├── sync-codes.mjs               # 拉取 hoyo-codes 与 hoyoverse-api 并写入 codes.json
│   └── sync-quests.mjs              # 拉取 discordquest 与 aamiaa 并写入 quests.json
├── src/
│   ├── components/                  # HomePage、GameTabs、CodeCard、QuestsPage、QuestCard、ActiveQuestBanner、Header、Footer、DynamicIslandBar、LanguagePopover、GuideModal、BackupModal、FilterBar、MobileFilterSheet、MobileMenuSheet、AnimatedNumber
│   ├── config/                      # games.ts、locales.ts、motion.ts
│   ├── data/
│   │   ├── locales/                 # 7 语系字典 (yue-HK / zh-HK / zh-TW / zh-CN / en / ja / ko)
│   │   ├── i18n.ts
│   │   └── rewards.ts
│   ├── hooks/                       # useCodes、useQuests、useRedeemed、useCompletedQuests、usePreferences
│   ├── styles/                      # tokens.css、global.css
│   ├── utils/                       # apiStatus.ts、date.ts、geo.ts、routing.ts
│   ├── App.tsx
│   ├── main.tsx
│   └── types.ts
├── tests/
│   ├── frontend-utils.test.ts       # 路由、API 状态与备份验证单元测试
│   ├── i18n-geo.test.ts             # 7 语系键值一致性与 IP 地区映射测试
│   ├── merge-codes.test.mjs         # 兑换码合并管线测试
│   └── merge-quests.test.mjs        # Discord 任务合并管线测试
├── index.html
├── package.json
├── tsconfig.json
├── tsconfig.app.json
├── tsconfig.node.json
├── vite.config.ts
└── README.md                        # 主说明文档（香港粤语）
```

---

## 本地开发与 `npm` 命令一览

先安装项目依赖（建议使用 Node.js 22）：

```bash
npm install
```

| 命令 | 实际执行内容 | 用途说明 |
| --- | --- | --- |
| `npm run dev` | `vite` | 启动本地开发服务器 |
| `npm run build` | `tsc -b && vite build` | TypeScript 类型检查与 Vite 正式构建，输出至 `dist/` |
| `npm run lint` | `oxlint` | 执行代码静态检查 |
| `npm test` | `vitest run` | 运行全部单元测试（合并逻辑、路由、i18n、地区检测、备份验证） |
| `npm run preview` | `vite preview` | 在本地预览 `dist/` 构建产物 |
| `npm run sync` | `node scripts/sync-codes.mjs && node scripts/sync-quests.mjs` | 同步兑换码与 Discord 任务两组数据集 |
| `npm run sync:codes` | `node scripts/sync-codes.mjs` | 仅同步 `public/data/codes.json` |
| `npm run sync:quests` | `node scripts/sync-quests.mjs` | 仅同步 `public/data/quests.json` |
| `npm run sync:dry` | `node scripts/sync-codes.mjs --dry-run` | 预览兑换码同步结果（不写入文件） |
| `npm run sync:quests:dry` | `node scripts/sync-quests.mjs --dry-run` | 预览 Discord 任务同步结果（不写入文件） |

---

## 手动新增与覆写规则指南

手动规则拥有**最高优先级**。修改以下任意 JSON 文件并推送至 `main` 分支后，GitHub Actions 会自动重新合并并更新 `public/data/`。

支持的 7 个游戏标识：`genshin`、`hsr`、`zzz`、`petit-planet`、`hi3`、`tot`、`hna`。

### 1. 兑换码覆写：`data/manual-codes.json`

请注意字段名为 **`"game"`**；`forceExpire` 支持 `{ "game": "...", "code": "..." }` 对象或纯字符串序号。

```json
{
  "_comment": "手动补充或覆写兑换码规则（最高优先级）。",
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

### 2. Discord 任务覆写：`data/manual-quests.json`

请注意任务规则使用 **`"gameId"`**（与兑换码的 `"game"` 不同），任务编号使用 **`"id"`**；`forceExpire` 支持纯字符串任务 ID 或 `{ "id": "..." }`。

```json
{
  "_comment": "手动补充、覆写或强制下架 Discord 任务规则（最高优先级）。",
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
        "zhCN": "手动补充任务备注",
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

## GitHub Actions 自动化与自动发布

### 1. 数据同步工作流：[`.github/workflows/sync-codes.yml`](../.github/workflows/sync-codes.yml)
- **定时执行**：每 3 小时（UTC `0 */3 * * *`）自动运行 `node scripts/sync-codes.mjs` 和 `node scripts/sync-quests.mjs`。
- **变更触发**：推送修改 `data/manual-codes.json`、`data/manual-quests.json`、`scripts/sync-*.mjs` 或 `scripts/lib/merge-*.mjs` 时立即重新合并。
- **手动触发**：前往 GitHub Repository → **Actions → Sync HoYoverse Codes & Quests → Run workflow**。
- **避免冗余提交**：自动忽略 `updatedAt` 与 API 延迟毫秒浮动，仅在存在实质变动时提交（提交信息：`chore(data): sync HoYoverse codes and Discord Quests`）。

### 2. 自动打包发布工作流：[`.github/workflows/release.yml`](../.github/workflows/release.yml)
- **触发条件**：推送 `v*` 格式的 Git Tag，或通过 `workflow_dispatch` 手动填入 `tag`（例如 `v1.1.0`）。
- **自动化流程**：在 Node.js 22 环境执行 `npm ci && npm run build`，将 `dist/` 打包为 `HoYoCodeHub-vX.Y.Z-dist.zip`（内含根文件夹 `HoYoCodeHub-vX.Y.Z-dist/`），再使用内置 `GITHUB_TOKEN` 创建或更新 GitHub Release 并上传压缩包。
- **版本下载**：前往 [GitHub Releases](https://github.com/myai21022/HoYoCodeHub/releases) 下载开箱即用的构建包：
  - **`v1.0.0`**：收录 7 款 HoYoverse 游戏、统一官方图标、双源 Discord 任务追踪、7 语系 i18n、Cloudflare Pages IP 自动检测及无边框渐变 Header／Footer。
  - **`v1.1.0`**：新增首页 Apple Bento 实时仪表盘、双层游戏图标景深环境动画与羽化无缝 Icon Marquee，并全面更新 7 语系项目文档。

---

## Cloudflare Pages 部署指南

本项目针对 Cloudflare Pages 完整适配，连接仓库即可同时启用静态站点与边缘地区检测功能：

1. 登录 Cloudflare Dashboard → **Workers & Pages → Create → Pages → Connect to Git**，选择本仓库。
2. 填写构建配置：
   - **Framework preset**：`React (Vite)`
   - **Build command**：`npm run build`
   - **Build output directory**：`dist`
   - **Environment variables**：添加 `NODE_VERSION` = `22`
3. 点击 **Save and Deploy** 即可完成部署。Cloudflare Pages 会**自动识别并部署 `functions/api/geo.js`** 为 `/api/geo` Edge Function，读取 `request.cf.country` / `CF-IPCountry`（返回 JSON `{ "country": "CN", "source": "cloudflare" }`，并设置 `Cache-Control: no-store, max-age=0`）。

> 由于 `vite.config.ts` 已设置 `base: './'`，本项目同样可部署至 Vercel、Netlify 或 GitHub Pages。若托管环境未提供 `/api/geo` Function，前端会自动降级依次查询 `api.country.is` → `get.geojs.io` → 默认 `yue-HK`。

---

## 免责声明与隐私承诺

- **非官方玩家项目**：HoYoCodeHub 为社区玩家维护的非官方开源工具，与 HoYoverse / miHoYo / Cognosphere 及 Discord **没有任何隶属或合作关系**。
- **零隐私数据收集**：本站**绝不会**要求用户登录、输入或上传任何 HoYoverse 账号、密码、UID、Token 或 Cookie。
- **仅限本地存储**：所有“已兑换”与“已完成任务”记录均仅保存在设备浏览器的 `localStorage`；IP 地区检测结果仅在 `sessionStorage` 中暂存两字母国家代码，不设任何后端追踪数据库。
- **权利保留**：所有游戏名称、官方图标、商标、兑换码及任务奖励内容的相关权利均归 HoYoverse / Cognosphere 及 Discord 所有，实际发放结果以官方公告和游戏内为准。
