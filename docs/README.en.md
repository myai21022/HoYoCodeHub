[繁體中文（香港・廣東話）](../README.md) · [繁體中文（香港・書面語）](README.zh-HK.md) · [繁體中文（台灣）](README.zh-TW.md) · [简体中文](README.zh-CN.md) · [English](README.en.md) · [日本語](README.ja.md) · [한국어](README.ko.md)

# HoYoCodeHub — HoYoverse Redemption Codes & Discord Quests Hub

[![Live Demo](https://img.shields.io/badge/Live%20Demo-hoyocodehub.flareup.cc.cd-c59b38?style=flat-square&logo=cloudflarepages&logoColor=white)](https://hoyocodehub.flareup.cc.cd/#/home)
![Version](https://img.shields.io/badge/Version-v1.1.0-17181c?style=flat-square)
![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=17181c)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=flat-square&logo=vite&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-7.1-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Motion](https://img.shields.io/badge/Motion-v15-FF4D4F?style=flat-square)
![Games](https://img.shields.io/badge/Games-7-C89B3C?style=flat-square)
![Languages](https://img.shields.io/badge/Languages-7-5865F2?style=flat-square)
![Cloudflare Pages](https://img.shields.io/badge/Cloudflare%20Pages-Edge%20Geo-F38020?style=flat-square&logo=cloudflarepages&logoColor=white)

A static **React 19 + Vite 8 + TypeScript + Motion v15** web app crafted with Apple-inspired interaction polish. It aggregates official **redemption codes** and **Discord Quests** across all **7 HoYoverse titles**, powered by a **zero-server GitHub Actions pipeline** that syncs every 3 hours with manual override rules—no backend required, no CORS issues, and ready for instant deployment on **Cloudflare Pages** (with Edge IP geo-detection).

> **Live Demo**: [https://hoyocodehub.flareup.cc.cd/#/home](https://hoyocodehub.flareup.cc.cd/#/home)
>
> Latest release builds are published on the [GitHub Releases](https://github.com/myai21022/HoYoCodeHub/releases) page (covering `v1.0.0` and `v1.1.0`).

---

## 7-Game Coverage

Every game features its own adaptive color palette (`html[data-game="..."]`), localized official redemption portal URL (configured in [`src/config/games.ts`](../src/config/games.ts)), and redemption flow:

| Game ID | Title | Primary Currency | Redemption Mode | Official Portal URL (EN / Localized) | Upstream Sources |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `genshin` | **Genshin Impact** | Primogems | Web prefill (`?code=`) | `https://genshin.hoyoverse.com/en/gift` (`zh-tw` / `ja` / `ko`) | `hoyo-codes`, `hoyoverse-api`, `Discord Quests` |
| `hsr` | **Honkai: Star Rail** | Stellar Jade | Web prefill (`?code=`) | `https://hsr.hoyoverse.com/gift` | `hoyo-codes`, `hoyoverse-api`, `Discord Quests` |
| `zzz` | **Zenless Zone Zero** | Polychrome | Web prefill (`&code=`) | `https://zenless.hoyoverse.com/redemption/gift?lang=en-us` (`zh-tw` / `zh-cn` / `ja-jp` / `ko-kr`) | `hoyo-codes`, `hoyoverse-api`, `Discord Quests` |
| `petit-planet` | **Petit Planet** | Lucasprout / Whistle | Web prefill (`?code=`) | `https://planet.hoyoverse.com/en-us/redeem` (`zh-tw` / `zh-cn` / `ja-jp` / `ko-kr`) | `hoyo-codes`, `hoyoverse-api`, `Discord Quests` |
| `hi3` | **Honkai Impact 3rd** | Crystals | In-game redemption only | `https://honkaiimpact3.hoyoverse.com/global/en-us/home` (`tw/zh-tw` / `global/zh-cn` / `jp/ja-jp` / `kr/ko-kr`) | `hoyoverse-api`, `Discord Quests` |
| `tot` | **Tears of Themis** | S-Chips | Web paste (auto-copy & open) | `https://tot.hoyoverse.com/gift/` | `hoyoverse-api`, `Discord Quests` |
| `hna` | **Honkai: Nexus Anima** | Coming Spring 2027 | Coming Soon (Spring 2027 launch) | `https://hna.hoyoverse.com/en-us` (`zh-tw` / `zh-cn` / `ja-jp` / `ko-kr`) | `Discord Quests` (text match) / launch-ready |

---

## Feature Overview (`v1.1.0`)

- **Home Hero Apple Bento Live Dashboard**: Live overview featuring an animated completion progress ring, real-time unclaimed primary pull currency chips across active codes, a **Latest & Expiring Soon** 1-click copy list, and a live **Discord Quest spotlight card**.
- **Dual-Layer Apple Game Icon Animations**: Combines atmospheric blurred depth-of-field edge icons with a feathered, seamless floating 7-game **Icon Marquee** featuring hover pause and frosted-glass tooltips, all honoring `prefers-reduced-motion`.
- **Borderless Progressive-Blur Header & Seamless Gradient Footer**: Feathered sticky header (`backdrop-filter: blur(18px) saturate(160%)`) with zero hard hairline borders, paired with a neutral gradient footer—Light mode (`#f6f5f0` → `#e9e6dc`) and neutral charcoal Dark mode (`#12151a` → `#080a0d`).
- **Apple Motion System (`motion/react` v15)**:
  - Global `<MotionConfig reducedMotion="user">` respecting OS motion preferences
  - Elastic iOS Segmented Control for switching Active Codes / Expired Archive with directional transitions
  - Diagonal **Specular Shimmer** highlight on newly discovered codes (within 72 hours)
  - Apple Reminders-style drawn checkmark (`pathLength`), 6-way sparkle burst, and smooth strikethrough
  - Low-bounce archive motion with rotated **EXPIRED / Ended** stamp animation
  - Bottom **Dynamic Island** prompt to mark codes as redeemed right after opening the official portal
  - Layered **iOS Sheet** modals with subtle background depth scaling
- **HoYoverse Discord Quests Auto-Tracker**:
  - Dedicated hash routes (`#/quests` and `#/quests/<game>`) plus an in-page dismissible `ActiveQuestBanner`
  - Reward-kind filtering (`all`, `in-game-code`, `orbs`, `collectible`), search across localized rewards, and grouped platform/duration task chips (e.g., Play / Stream / Watch / Activity across Desktop, Mobile, PlayStation, Xbox, Switch)
  - Expandable reward details with per-account code instructions and direct Discord & official redemption portal links
- **7-Language i18n & IP Geo Auto-Detection**:
  - Supports `yue-HK` (default; `HK` / `MO`), `zh-HK`, `zh-TW` (`TW`), `zh-CN` (`CN`), `en` (international fallback), `ja` (`JP`), and `ko` (`KR`), with authentic regional font stacks
  - Automatic detection fallback chain cached in `sessionStorage` (`hoyocodehub:geo:v1`): Cloudflare Pages Function [`functions/api/geo.js`](../functions/api/geo.js) (`/api/geo`) → `https://api.country.is/` → `https://get.geojs.io/v1/ip/country.json` → `yue-HK`
- **Local Progress Tracking & JSON Backup**:
  - Persists redeemed codes (`hoyocodehub:redeemed:v1`) and completed Discord Quests (`hoyocodehub:completed-quests:v1`) strictly in browser `localStorage`
  - Backward-compatible JSON export/import (supports both wrapped `BackupPayload` and raw `RedeemedMap` JSON) with **Merge** and **Replace** modes, plus per-game or full reset
- **Minimalist Mobile & Responsive UX**:
  - Hidden scrollbars across desktop and mobile for a native app feel
  - Single-row 8-item **Apple Icon Dock** (`All` + 7 games), compact `.mobile-page-switch` pill (`Codes` / `Quests`), and an iOS Settings-style drill-down language picker inside the mobile menu sheet

---

## Architecture & Data Pipeline

```mermaid
flowchart LR
    subgraph Upstream["Upstream Public Feeds"]
        A1["hoyo-codes.seria.moe"]
        A2["hoyoverse-api (ennead.cc / satrawi.com)"]
        A3["api.discordquest.com"]
        A4["aamiaa/discord-api-diff"]
    end

    subgraph Manual["Manual Overrides (Highest Priority)"]
        M1["data/manual-codes.json"]
        M2["data/manual-quests.json"]
    end

    subgraph CI["GitHub Actions (Every 3 Hours UTC)"]
        S1["scripts/sync-codes.mjs"]
        S2["scripts/sync-quests.mjs"]
    end

    subgraph StaticData["Static JSON Datasets"]
        D1["public/data/codes.json"]
        D2["public/data/quests.json"]
    end

    subgraph Edge["Client & Cloudflare Pages"]
        SPA["React 19 SPA (Vite 8 + Motion v15)"]
        GEO["functions/api/geo.js (/api/geo)"]
        LS[("Browser localStorage")]
    end

    A1 --> S1
    A2 --> S1
    M1 --> S1
    A3 --> S2
    A4 --> S2
    M2 --> S2
    S1 --> D1
    S2 --> D2
    D1 --> SPA
    D2 --> SPA
    GEO --> SPA
    SPA <--> LS
```

- `scripts/sync-codes.mjs` merges `hoyo-codes` (`genshin`, `hsr`, `zzz`, `petit-planet`) and `hoyoverse-api` (`genshin`, `hsr`, `zzz`, `petit-planet`, `hi3`, `tot` with `api.satrawi.com` fallback), preserving up to 60 expired entries per game and honoring `data/manual-codes.json`.
- `scripts/sync-quests.mjs` matches HoYoverse quests via Discord Application IDs (`genshin`, `hsr`, `zzz`, `petit-planet`), Android package ID (`com.hoyoverse.planet`), and explicit title/publisher patterns across all 7 games, keeping historical quests archived indefinitely.
- Both scripts run on zero external npm dependencies using Node.js 22 and skip commits when no substantial changes occur.

---

## Project Directory Structure

```text
HoYoCodeHub/
├── .github/
│   └── workflows/
│       ├── release.yml              # Build & upload HoYoCodeHub-vX.Y.Z-dist.zip on v* tags
│       └── sync-codes.yml           # 3-hour cron sync for codes & Discord Quests
├── data/
│   ├── manual-codes.json            # Highest-priority code overrides & force-expire list
│   └── manual-quests.json           # Highest-priority quest overrides & force-expire list
├── docs/
│   ├── README.zh-HK.md              # Traditional Chinese (Hong Kong written)
│   ├── README.zh-TW.md              # Traditional Chinese (Taiwan)
│   ├── README.zh-CN.md              # Simplified Chinese
│   ├── README.en.md                 # English
│   ├── README.ja.md                 # Japanese
│   └── README.ko.md                 # Korean
├── functions/
│   └── api/
│       └── geo.js                   # Cloudflare Pages Function (/api/geo)
├── public/
│   ├── assets/images/               # 7 official game icons (22.5% continuous radius)
│   ├── data/
│   │   ├── codes.json               # Synced redemption codes dataset
│   │   └── quests.json              # Synced Discord Quests dataset
│   ├── favicon.svg
│   └── icons.svg
├── scripts/
│   ├── lib/
│   │   ├── merge-codes.mjs          # Pure code parser, deduplicator & merger
│   │   └── merge-quests.mjs         # Pure quest matcher, normalizer & merger
│   ├── sync-codes.mjs               # Code sync CLI (--dry-run supported)
│   └── sync-quests.mjs              # Quest sync CLI (--dry-run supported)
├── src/
│   ├── components/                  # HomePage, Header, Footer, GameTabs, CodeCard, QuestCard, Sheets…
│   ├── config/                      # games.ts, locales.ts, motion.ts
│   ├── data/                        # i18n.ts, rewards.ts, locales/*.ts (7 languages)
│   ├── hooks/                       # useCodes, useQuests, useRedeemed, useCompletedQuests, usePreferences
│   ├── styles/                      # tokens.css (light/dark & 7-game palettes), global.css
│   ├── utils/                       # apiStatus.ts, date.ts, geo.ts, routing.ts
│   ├── App.tsx
│   ├── main.tsx
│   └── types.ts
├── tests/
│   ├── frontend-utils.test.ts       # Routing, dates, redeem URLs, backup validation
│   ├── i18n-geo.test.ts             # 7-language parity & geo fallback detection
│   ├── merge-codes.test.mjs         # Code parsing & merge rules
│   └── merge-quests.test.mjs        # Quest matching, reward extraction & merge rules
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts                   # base: './' & Vitest node config
└── README.md                        # Flagship README (Traditional Chinese — HK Cantonese)
```

---

## Local Development & npm Scripts

Requires **Node.js 22**.

```bash
npm install
npm run dev
```

| Script | Command | Description |
| :--- | :--- | :--- |
| `dev` | `vite` | Start the local Vite development server |
| `build` | `tsc -b && vite build` | Run TypeScript project type-checking and build static output to `dist/` |
| `lint` | `oxlint` | Lint source files with `oxlint` |
| `test` | `vitest run` | Run all Vitest unit tests under `tests/` |
| `preview` | `vite preview` | Preview the production `dist/` bundle locally |
| `sync` | `node scripts/sync-codes.mjs && node scripts/sync-quests.mjs` | Sync both redemption codes and Discord Quests into `public/data/` |
| `sync:codes` | `node scripts/sync-codes.mjs` | Sync redemption codes into `public/data/codes.json` |
| `sync:quests` | `node scripts/sync-quests.mjs` | Sync Discord Quests into `public/data/quests.json` |
| `sync:dry` | `node scripts/sync-codes.mjs --dry-run` | Dry-run code sync without writing `public/data/codes.json` |
| `sync:quests:dry` | `node scripts/sync-quests.mjs --dry-run` | Dry-run quest sync without writing `public/data/quests.json` |

---

## Manual Overrides Guide

Manual files hold the **highest priority** during merging. Pushing edits to either file automatically triggers GitHub Actions to recompute `public/data/codes.json` or `public/data/quests.json`.

Supported game IDs across both files: `genshin`, `hsr`, `zzz`, `petit-planet`, `hi3`, `tot`, `hna`.

### 1. [`data/manual-codes.json`](../data/manual-codes.json)

Uses the **`game`** key inside `addOrOverride` (and accepts either code strings or `{ "game", "code" }` objects in `forceExpire`):

```json
{
  "_comment": "Manual code additions/overrides (highest priority).",
  "addOrOverride": [
    {
      "game": "genshin",
      "code": "EXAMPLECODE",
      "status": "active",
      "rewards": ["Primogem ×40", "Mora ×20,000", "Hero's Wit ×3"],
      "permanent": false,
      "regional": false,
      "firstSeenAt": "2027-01-01T00:00:00.000Z",
      "expiresAt": "2027-01-15T15:59:00.000Z",
      "note": {
        "zh": "版本活動限時兌換碼",
        "en": "Version event limited-time code"
      }
    }
  ],
  "forceExpire": [
    { "game": "hsr", "code": "OLDCODE123" }
  ]
}
```

Optional localized keys inside `note`: `zh`, `en`, `yueHK`, `zhHK`, `zhTW`, `zhCN`, `ja`, `ko`.

### 2. [`data/manual-quests.json`](../data/manual-quests.json)

Uses the **`gameId`** key (note: `gameId`, not `game`) inside `addOrOverride`, and accepts quest ID strings or `{ "id" }` objects in `forceExpire`:

```json
{
  "_comment": "Manual Discord Quest overrides (highest priority).",
  "addOrOverride": [
    {
      "id": "1234567890123456789",
      "gameId": "genshin",
      "title": "Example Version Discord Quest",
      "gameTitle": "Genshin Impact",
      "publisher": "HoYoverse",
      "status": "active",
      "startsAt": "2027-01-01T00:00:00.000Z",
      "expiresAt": "2027-01-15T23:59:59.000Z",
      "rewardsExpireAt": "2027-02-15T23:59:59.000Z",
      "discordUrl": "https://discord.com/quests/1234567890123456789",
      "ctaUrl": "https://genshin.hoyoverse.com/en/gift",
      "heroImageUrl": null,
      "tasks": [
        { "type": "PLAY_ON_DESKTOP", "targetSeconds": 900 }
      ],
      "rewards": [
        {
          "kind": "in-game-code",
          "name": "Reward Bundle + Primogems ×30",
          "orbQuantity": null,
          "premiumOrbQuantity": null,
          "assetUrl": null,
          "isVideoAsset": false,
          "redemptionLink": "https://genshin.hoyoverse.com/en/gift",
          "redemptionInstructions": "Redeem in-game or on the official portal.",
          "expiresAt": "2027-02-15T23:59:59.000Z",
          "inGameItems": ["Primogem ×30"]
        }
      ],
      "note": {
        "en": "Manually added Discord Quest campaign"
      }
    }
  ],
  "forceExpire": [
    { "id": "9876543210987654321" }
  ]
}
```

---

## GitHub Actions Automation & Releases

### Scheduled Data Sync — [`.github/workflows/sync-codes.yml`](../.github/workflows/sync-codes.yml)

- Runs automatically every **3 hours** (`cron: '0 */3 * * *'`, UTC)
- Supports manual triggering via **Actions → Sync HoYoverse Codes & Quests → Run workflow**
- Automatically re-runs on pushes touching `data/manual-codes.json`, `data/manual-quests.json`, `scripts/sync-codes.mjs`, `scripts/sync-quests.mjs`, `scripts/lib/merge-codes.mjs`, or `scripts/lib/merge-quests.mjs`
- Commits `public/data/codes.json` and `public/data/quests.json` only when substantial content changes are detected

### Automated Release Bundles — [`.github/workflows/release.yml`](../.github/workflows/release.yml)

- Triggered on any semver tag push matching `v*` or manually via `workflow_dispatch` with the `tag` input
- Runs `npm ci && npm run build` on Node.js 22, packages `dist/` into `HoYoCodeHub-vX.Y.Z-dist.zip`, and creates or updates the GitHub Release (with `--generate-notes` / `--clobber`)
- Download pre-built bundles (including `v1.0.0` and `v1.1.0`) from [GitHub Releases](https://github.com/myai21022/HoYoCodeHub/releases)

---

## Cloudflare Pages Deployment

Because [`vite.config.ts`](../vite.config.ts) sets `base: './'` and uses hash routing (`#/home`, `#/codes/<game>`, `#/quests/<game>`), HoYoCodeHub deploys cleanly to any static host, with **Cloudflare Pages** recommended for built-in edge IP geolocation:

| Setting | Value |
| :--- | :--- |
| Framework preset | `React (Vite)` |
| Build command | `npm run build` |
| Build output directory | `dist` |
| Environment variable | `NODE_VERSION=22` |
| Edge Geo Function | Automatically deployed from [`functions/api/geo.js`](../functions/api/geo.js) as `/api/geo` |

If `/api/geo` is unavailable (e.g., on static hosts without Functions), the client transparently falls back to `https://api.country.is/` → `https://get.geojs.io/v1/ip/country.json` → `yue-HK`.

---

## Disclaimer & Privacy Commitment

- **Unofficial fan project**: HoYoCodeHub is an independent community-maintained tool and is **not** affiliated with, endorsed by, or sponsored by HoYoverse, miHoYo, Cognosphere, or Discord.
- **Zero account data collection**: No login, passwords, HoYoverse tokens, or tracking cookies are ever collected. Redeemed codes, completed quests, theme, and language preferences live exclusively in your browser's `localStorage` (with a temporary `sessionStorage` entry for the detected country code).
- **Official rights & accuracy**: All game titles, icons, trademarks, and character assets belong to their respective official rights holders. Actual code validity, quest eligibility, and reward delivery are always governed by official in-game and Discord results.
