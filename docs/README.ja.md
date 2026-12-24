[繁體中文（香港・廣東話）](../README.md) · [繁體中文（香港・書面語）](README.zh-HK.md) · [繁體中文（台灣）](README.zh-TW.md) · [简体中文](README.zh-CN.md) · [English](README.en.md) · [日本語](README.ja.md) · [한국어](README.ko.md)

# HoYoCodeHub — HoYoverse 交換コード & Discord クエスト総合ハブ

[![Live Demo](https://img.shields.io/badge/Live%20Demo-hoyocodehub.flareup.cc.cd-c59b38?style=flat-square&logo=cloudflarepages&logoColor=white)](https://hoyocodehub.flareup.cc.cd/#/home)
![Version](https://img.shields.io/badge/Version-v1.1.0-17181c?style=flat-square)
![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=17181c)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=flat-square&logo=vite&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-7.1-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Motion](https://img.shields.io/badge/Motion-v15-FF4D4F?style=flat-square)
![Games](https://img.shields.io/badge/Games-7-C89B3C?style=flat-square)
![Languages](https://img.shields.io/badge/Languages-7-5865F2?style=flat-square)
![Cloudflare Pages](https://img.shields.io/badge/Cloudflare%20Pages-Edge%20Geo-F38020?style=flat-square&logo=cloudflarepages&logoColor=white)

Apple ネイティブアプリに着想を得た操作感で設計された、**React 19 + Vite 8 + TypeScript + Motion v15** 製の静的 Web アプリです。HoYoverse の全 **7 タイトル** における公式**交換コード**と **Discord クエスト**を一元管理します。**GitHub Actions による 3 時間ごとの自動同期パイプライン**と手動オーバーライド機構を備えており、バックエンド不要・CORS 問題なしで **Cloudflare Pages**（エッジ IP 地域判定対応）へすぐにデプロイできます。

> **ライブデモ（Live Demo）**: [https://hoyocodehub.flareup.cc.cd/#/home](https://hoyocodehub.flareup.cc.cd/#/home)
>
> リリースビルド（`v1.0.0` および `v1.1.0`）は [GitHub Releases](https://github.com/myai21022/HoYoCodeHub/releases) ページで公開されています。

---

## 対応ゲーム一覧（全 7 タイトル）

各タイトルごとに専用カラーパレット（`html[data-game="..."]`）と地域別公式交換ページ URL（[`src/config/games.ts`](../src/config/games.ts) で管理）を備えています。

| ゲーム ID | タイトル | 主なガチャ石・通貨 | 引き換え方式 | 公式ページ URL（日本語 / 多言語対応） | データソース |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `genshin` | **原神** | 原石 | Web 自動入力（`?code=`） | `https://genshin.hoyoverse.com/ja/gift`（`zh-tw` / `en` / `ko`） | `hoyo-codes`, `hoyoverse-api`, `Discord Quests` |
| `hsr` | **崩壊：スターレイル** | 星玉 | Web 自動入力（`?code=`） | `https://hsr.hoyoverse.com/gift` | `hoyo-codes`, `hoyoverse-api`, `Discord Quests` |
| `zzz` | **ゼンレスゾーンゼロ** | ポリクローム | Web 自動入力（`&code=`） | `https://zenless.hoyoverse.com/redemption/gift?lang=ja-jp`（`zh-tw` / `zh-cn` / `en-us` / `ko-kr`） | `hoyo-codes`, `hoyoverse-api`, `Discord Quests` |
| `petit-planet` | **プチプラネット（星布谷地）** | ルカの芽 / 海笛 | Web 自動入力（`?code=`） | `https://planet.hoyoverse.com/ja-jp/redeem`（`zh-tw` / `zh-cn` / `en-us` / `ko-kr`） | `hoyo-codes`, `hoyoverse-api`, `Discord Quests` |
| `hi3` | **崩壊3rd** | 水晶 | ゲーム内引き換え専用 | `https://honkaiimpact3.hoyoverse.com/jp/ja-jp/home`（`tw/zh-tw` / `global/zh-cn` / `global/en-us` / `kr/ko-kr`） | `hoyoverse-api`, `Discord Quests` |
| `tot` | **未定事件簿** | ステラウェハ | Web 貼り付け（自動コピーして開く） | `https://tot.hoyoverse.com/gift/` | `hoyoverse-api`, `Discord Quests` |
| `hna` | **崩壊：ネクサスアニマ** | 2027年春予定 | 2027年春配信予定（Coming Soon） | `https://hna.hoyoverse.com/ja-jp`（`zh-tw` / `zh-cn` / `en-us` / `ko-kr`） | `Discord Quests`（タイトル照合）/ 配信後対応 |

---

## 主な機能（`v1.1.0`）

- **ホーム Hero「Apple Bento ライブダッシュボード」**：アニメーション付き進捗リング、未受取の主なガチャ石チップのリアルタイム集計、**新着・まもなく終了**コードのワンクリックコピー、開催中 **Discord クエストのスポットライトカード**を 1 画面に集約。
- **2 レイヤー Apple スタイル・ゲームアイコンアニメーション**：背景端の被写界深度ぼかしアイコンと、両端フェード付きのシームレスな 7 タイトル **Icon Marquee**（ホバー一時停止・ガラス調ツールチップ対応）を実装し、`prefers-reduced-motion` に配慮。
- **ボーダーレス漸進ぼかしヘッダー＆シームレスグラデーションフッター**：硬い境界線を排したすりガラス調スティッキーヘッダー（`backdrop-filter: blur(18px) saturate(160%)`）と、ライト（`#f6f5f0` → `#e9e6dc`）／ダーク中性チャコール（`#12151a` → `#080a0d`）のシームレスなグラデーションフッター。
- **Apple モーションシステム（`motion/react` v15）**：
  - OS 設定に連動する `<MotionConfig reducedMotion="user">`
  - 「有効コード／終了済み」を滑らかに切り替える iOS セグメントコントロールと方向性トランジション
  - 72 時間以内の新着コードに斜めの光沢が走る Specular Shimmer
  - Apple リマインダー風の手描きチェックマーク（`pathLength`）、スパークル粒子バースト、取り消し線アニメーション
  - 期限切れカード向けの控えめなバウンス演出と「EXPIRED / 終了」スタンプ落下アニメーション
  - 公式交換ページを開いた後にワンタップで交換済みにできる下部 **Dynamic Island** プロンプト
  - 背景奥行きスケール付きの **iOS シート**モーダル
- **HoYoverse Discord クエスト自動トラッカー**：
  - 専用ハッシュルート（`#/quests`、`#/quests/<game>`）と閉じられる `ActiveQuestBanner` を搭載
  - 報酬種別フィルタ（`all`、`in-game-code`、`orbs`、`collectible`）、多言語報酬テキスト検索、プラットフォーム・達成時間ごとにグループ化されたタスクチップ（Desktop / Mobile / PlayStation / Xbox / Switch）
  - アカウントごとの交換コード引き換え案内、展開式報酬詳細、Discord・公式交換ページへの直リンクを提供
- **7 言語 i18n＆IP 地域自動判定**：
  - `yue-HK`（デフォルト・`HK` / `MO`）、`zh-HK`、`zh-TW`（`TW`）、`zh-CN`（`CN`）、`en`（海外既定）、`ja`（`JP`）、`ko`（`KR`）に対応し、各言語に最適なフォントスタックを適用
  - Cloudflare Pages Function [`functions/api/geo.js`](../functions/api/geo.js)（`/api/geo`）→ `https://api.country.is/` → `https://get.geojs.io/v1/ip/country.json` → `yue-HK` の順で自動判定し、`sessionStorage`（`hoyocodehub:geo:v1`）にキャッシュ
- **ローカル進捗管理＆JSON バックアップ**：
  - 交換済みコード（`hoyocodehub:redeemed:v1`）と完了済み Discord クエスト（`hoyocodehub:completed-quests:v1`）をブラウザの `localStorage` のみに保存
  - 後方互換性のある JSON エクスポート／インポート（`BackupPayload` 形式および旧 `RedeemedMap` 形式の両対応）、マージ／上書きモード、ゲーム別・全件リセットに対応
- **ミニマルなモバイル＆レスポンシブ UX**：
  - デスクトップ／モバイル全体でスクロールバーを非表示にしたネイティブアプリライクな表示
  - 1 行に収まる 8 項目 **Apple Icon Dock**（「すべて」＋ 7 タイトル）、`.mobile-page-switch` ピル（「交換コード」／「クエスト」）、モバイルメニューシート内の iOS 設定風ドリルダウン言語選択 UI

---

## アーキテクチャとデータパイプライン

```mermaid
flowchart LR
    subgraph Upstream["公開 API フィード"]
        A1["hoyo-codes.seria.moe"]
        A2["hoyoverse-api (ennead.cc / satrawi.com)"]
        A3["api.discordquest.com"]
        A4["aamiaa/discord-api-diff"]
    end

    subgraph Manual["手動オーバーライド（最優先）"]
        M1["data/manual-codes.json"]
        M2["data/manual-quests.json"]
    end

    subgraph CI["GitHub Actions（3 時間ごと UTC）"]
        S1["scripts/sync-codes.mjs"]
        S2["scripts/sync-quests.mjs"]
    end

    subgraph StaticData["静的 JSON データセット"]
        D1["public/data/codes.json"]
        D2["public/data/quests.json"]
    end

    subgraph Edge["クライアント・Cloudflare Pages"]
        SPA["React 19 SPA (Vite 8 + Motion v15)"]
        GEO["functions/api/geo.js (/api/geo)"]
        LS[("ブラウザ localStorage")]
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

- `scripts/sync-codes.mjs` は `hoyo-codes`（`genshin`、`hsr`、`zzz`、`petit-planet`）と `hoyoverse-api`（`genshin`、`hsr`、`zzz`、`petit-planet`、`hi3`、`tot`、`api.satrawi.com` フォールバック付き）を統合し、各タイトル最大 60 件の期限切れ履歴を保持しつつ `data/manual-codes.json` を最優先で反映します。
- `scripts/sync-quests.mjs` は Discord Application ID（`genshin`、`hsr`、`zzz`、`petit-planet`）、Android パッケージ ID（`com.hoyoverse.planet`）、およびタイトル・パブリッシャー名から全 7 タイトルの HoYoverse クエストを正確に抽出し、終了済みクエストも永続的にアーカイブします。
- どちらのスクリプトも外部 npm 依存ゼロの Node.js 22 で動作し、実質的な差分がない場合は不要なコミットを作成しません。

---

## ディレクトリ構成

```text
HoYoCodeHub/
├── .github/
│   └── workflows/
│       ├── release.yml              # v* タグ push 時に HoYoCodeHub-vX.Y.Z-dist.zip を自動公開
│       └── sync-codes.yml           # 3 時間ごとのコード & Discord クエスト自動同期
├── data/
│   ├── manual-codes.json            # 交換コードの手動追加・上書き・強制失効（最優先）
│   └── manual-quests.json           # Discord クエストの手動追加・上書き・強制終了（最優先）
├── docs/
│   ├── README.zh-HK.md              # 繁體中文（香港・書面語）
│   ├── README.zh-TW.md              # 繁體中文（台灣）
│   ├── README.zh-CN.md              # 简体中文
│   ├── README.en.md                 # English
│   ├── README.ja.md                 # 日本語
│   └── README.ko.md                 # 한국어
├── functions/
│   └── api/
│       └── geo.js                   # Cloudflare Pages Function (/api/geo)
├── public/
│   ├── assets/images/               # 公式ゲームアイコン 7 種（連続角丸 22.5%）
│   ├── data/
│   │   ├── codes.json               # 同期済み交換コードデータ
│   │   └── quests.json              # 同期済み Discord クエストデータ
│   ├── favicon.svg
│   └── icons.svg
├── scripts/
│   ├── lib/
│   │   ├── merge-codes.mjs          # コード解析・重複排除・マージ純粋関数
│   │   └── merge-quests.mjs         # クエスト照合・正規化・マージ純粋関数
│   ├── sync-codes.mjs               # コード同期スクリプト（--dry-run 対応）
│   └── sync-quests.mjs              # クエスト同期スクリプト（--dry-run 対応）
├── src/
│   ├── components/                  # HomePage, Header, Footer, GameTabs, CodeCard, QuestCard, Sheets…
│   ├── config/                      # games.ts, locales.ts, motion.ts
│   ├── data/                        # i18n.ts, rewards.ts, locales/*.ts（7 言語）
│   ├── hooks/                       # useCodes, useQuests, useRedeemed, useCompletedQuests, usePreferences
│   ├── styles/                      # tokens.css（ライト/ダーク・7 ゲーム配色）, global.css
│   ├── utils/                       # apiStatus.ts, date.ts, geo.ts, routing.ts
│   ├── App.tsx
│   ├── main.tsx
│   └── types.ts
├── tests/
│   ├── frontend-utils.test.ts       # ルーティング、日付、交換 URL、バックアップ検証テスト
│   ├── i18n-geo.test.ts             # 7 言語整合性＆地域判定フォールバックテスト
│   ├── merge-codes.test.mjs         # コード解析・マージロジックテスト
│   └── merge-quests.test.mjs        # クエスト照合・報酬抽出・マージテスト
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts                   # base: './' および Vitest Node 設定
└── README.md                        # メイン README（繁體中文・香港広東話）
```

---

## ローカル開発と npm スクリプト

**Node.js 22** を推奨します。

```bash
npm install
npm run dev
```

| スクリプト | コマンド | 内容 |
| :--- | :--- | :--- |
| `dev` | `vite` | ローカル Vite 開発サーバーを起動 |
| `build` | `tsc -b && vite build` | TypeScript 型チェックを実行し、`dist/` に本番用静的ファイルをビルド |
| `lint` | `oxlint` | `oxlint` による静的解析・リントを実行 |
| `test` | `vitest run` | `tests/` 配下の Vitest ユニットテストをすべて実行 |
| `preview` | `vite preview` | ビルド済み `dist/` 出力をローカルでプレビュー |
| `sync` | `node scripts/sync-codes.mjs && node scripts/sync-quests.mjs` | 交換コードと Discord クエストの両方を `public/data/` に同期 |
| `sync:codes` | `node scripts/sync-codes.mjs` | 交換コードを `public/data/codes.json` に同期 |
| `sync:quests` | `node scripts/sync-quests.mjs` | Discord クエストを `public/data/quests.json` に同期 |
| `sync:dry` | `node scripts/sync-codes.mjs --dry-run` | ファイルを書き換えずにコード同期結果をプレビュー |
| `sync:quests:dry` | `node scripts/sync-quests.mjs --dry-run` | ファイルを書き換えずにクエスト同期結果をプレビュー |

---

## 手動オーバーライドガイド

手動設定ファイルはマージ時に**最優先**されます。編集してプッシュすると、GitHub Actions が自動的に `public/data/codes.json` または `public/data/quests.json` を再計算します。

両ファイル共通で指定できるゲーム識別子：`genshin`、`hsr`、`zzz`、`petit-planet`、`hi3`、`tot`、`hna`。

### 1. [`data/manual-codes.json`](../data/manual-codes.json)

`addOrOverride` には **`game`** キーを使用します（`forceExpire` はコード文字列または `{ "game", "code" }` オブジェクトに対応）。

```json
{
  "_comment": "手動による交換コード追加・上書き（最優先）。",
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
        "en": "Version event limited-time code",
        "ja": "イベント期間限定コード"
      }
    }
  ],
  "forceExpire": [
    { "game": "hsr", "code": "OLDCODE123" }
  ]
}
```

`note` 内で利用可能な言語キー：`zh`、`en`、`yueHK`、`zhHK`、`zhTW`、`zhCN`、`ja`、`ko`。

### 2. [`data/manual-quests.json`](../data/manual-quests.json)

`addOrOverride` には **`gameId`** キーを使用します（`game` ではない点に注意）。`forceExpire` はクエスト ID 文字列または `{ "id" }` オブジェクトに対応します。

```json
{
  "_comment": "手動による Discord クエスト追加・上書き（最優先）。",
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
      "ctaUrl": "https://genshin.hoyoverse.com/ja/gift",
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
          "redemptionLink": "https://genshin.hoyoverse.com/ja/gift",
          "redemptionInstructions": "ゲーム内または公式交換ページで引き換えてください。",
          "expiresAt": "2027-02-15T23:59:59.000Z",
          "inGameItems": ["Primogem ×30"]
        }
      ],
      "note": {
        "ja": "手動追加された Discord クエスト"
      }
    }
  ],
  "forceExpire": [
    { "id": "9876543210987654321" }
  ]
}
```

---

## GitHub Actions 自動化と自動リリース

### 定期データ同期 — [`.github/workflows/sync-codes.yml`](../.github/workflows/sync-codes.yml)

- 毎日 **3 時間ごと**（`cron: '0 */3 * * *'`、UTC）に自動実行
- **Actions → Sync HoYoverse Codes & Quests → Run workflow** から手動実行も可能
- `data/manual-codes.json`、`data/manual-quests.json`、`scripts/sync-codes.mjs`、`scripts/sync-quests.mjs`、`scripts/lib/merge-codes.mjs`、`scripts/lib/merge-quests.mjs` の変更 push 時にも自動実行
- `public/data/codes.json` または `public/data/quests.json` に実質的な変更がある場合のみコミットを実行

### 自動リリースビルド — [`.github/workflows/release.yml`](../.github/workflows/release.yml)

- `v*` 形式のセマンティックバージョニングタグの push、または `workflow_dispatch`（`tag` 入力）で起動
- Node.js 22 上で `npm ci && npm run build` を実行し、`dist/` を `HoYoCodeHub-vX.Y.Z-dist.zip` にパッケージして GitHub Release を作成・更新（`--generate-notes` / `--clobber`）
- `v1.0.0` や `v1.1.0` のビルド成果物は [GitHub Releases](https://github.com/myai21022/HoYoCodeHub/releases) からダウンロードできます

---

## Cloudflare Pages デプロイ手順

[`vite.config.ts`](../vite.config.ts) は `base: './'` に設定され、ハッシュルーティング（`#/home`、`#/codes/<game>`、`#/quests/<game>`）を採用しているため任意の静的ホスティングで動作します。エッジ IP 判定を活かすには **Cloudflare Pages** がおすすめです。

| 設定項目 | 値 |
| :--- | :--- |
| フレームワークプリセット | `React (Vite)` |
| ビルドコマンド | `npm run build` |
| ビルド出力ディレクトリ | `dist` |
| 環境変数 | `NODE_VERSION=22` |
| エッジ地域判定 Function | [`functions/api/geo.js`](../functions/api/geo.js) が自動的に `/api/geo` としてデプロイ |

`/api/geo` が利用できない環境では、`https://api.country.is/` → `https://get.geojs.io/v1/ip/country.json` → `yue-HK` の順で自動フォールバックします。

---

## 免責事項・プライバシー方針

- **非公式ファンプロジェクト**：HoYoCodeHub は有志による個人制作ツールであり、HoYoverse・miHoYo・Cognosphere および Discord とは一切関係ありません。
- **ログイン・個人情報収集ゼロ**：ログイン情報、パスワード、アクセストークン、トラッキング Cookie は一切収集しません。交換履歴・完了済みクエスト・テーマ・言語設定はお使いのブラウザの `localStorage` にのみ保存されます（地域コードの一時キャッシュに `sessionStorage` を使用）。
- **権利帰属と正確性**：ゲームタイトル・アイコン・商標等の権利は各公式権利者に帰属します。交換コードの有効性やクエスト報酬の受け取り結果は、必ずゲーム内および Discord 公式の情報を正としてご確認ください。
