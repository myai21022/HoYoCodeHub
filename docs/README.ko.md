[繁體中文（香港・廣東話）](../README.md) · [繁體中文（香港・書面語）](README.zh-HK.md) · [繁體中文（台灣）](README.zh-TW.md) · [简体中文](README.zh-CN.md) · [English](README.en.md) · [日本語](README.ja.md) · [한국어](README.ko.md)

# HoYoCodeHub — HoYoverse 리딤코드 & Discord 퀘스트 허브

[![Live Demo](https://img.shields.io/badge/Live%20Demo-hoyocodehub.flareup.cc.cd-c59b38?style=flat-square&logo=cloudflarepages&logoColor=white)](https://hoyocodehub.flareup.cc.cd/#/home)
![Version](https://img.shields.io/badge/Version-v1.1.0-17181c?style=flat-square)
![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=17181c)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=flat-square&logo=vite&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-7.1-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Motion](https://img.shields.io/badge/Motion-v15-FF4D4F?style=flat-square)
![Games](https://img.shields.io/badge/Games-7-C89B3C?style=flat-square)
![Languages](https://img.shields.io/badge/Languages-7-5865F2?style=flat-square)
![Cloudflare Pages](https://img.shields.io/badge/Cloudflare%20Pages-Edge%20Geo-F38020?style=flat-square&logo=cloudflarepages&logoColor=white)

Apple 네이티브 앱의 인터랙션 감성을 참고해 설계한 **React 19 + Vite 8 + TypeScript + Motion v15** 정적 웹 앱입니다. HoYoverse의 **7개 게임** 공식 **리딤코드**와 **Discord 퀘스트**를 한곳에 모아 제공하며, **GitHub Actions 3시간 주기 자동 동기화 파이프라인**과 수동 덮어쓰기 규칙을 지원해 별도 서버나 CORS 문제 없이 **Cloudflare Pages**(엣지 IP 지역 감지 포함)에 손쉽게 배포할 수 있습니다.

> **라이브 데모 (Live Demo)**: [https://hoyocodehub.flareup.cc.cd/#/home](https://hoyocodehub.flareup.cc.cd/#/home)
>
> 배포용 릴리스 번들(`v1.0.0`, `v1.1.0`)은 [GitHub Releases](https://github.com/myai21022/HoYoCodeHub/releases) 페이지에서 확인할 수 있습니다.

---

## 지원 게임 목록 (7종)

모든 게임에는 전용 컬러 팔레트(`html[data-game="..."]`)와 언어별 공식 교환 페이지 URL([`src/config/games.ts`](../src/config/games.ts) 기준)이 적용되어 있습니다.

| 게임 ID | 타이틀 | 핵심 뽑기 재화 | 교환 방식 | 공식 포털 URL (한국어 / 다국어) | 수집 소스 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `genshin` | **원신** | 원석 | 웹 자동 입력 (`?code=`) | `https://genshin.hoyoverse.com/ko/gift` (`zh-tw` / `en` / `ja`) | `hoyo-codes`, `hoyoverse-api`, `Discord Quests` |
| `hsr` | **붕괴: 스타레일** | 성옥 | 웹 자동 입력 (`?code=`) | `https://hsr.hoyoverse.com/gift` | `hoyo-codes`, `hoyoverse-api`, `Discord Quests` |
| `zzz` | **젠레스 존 제로** | 폴리크롬 | 웹 자동 입력 (`&code=`) | `https://zenless.hoyoverse.com/redemption/gift?lang=ko-kr` (`zh-tw` / `zh-cn` / `en-us` / `ja-jp`) | `hoyo-codes`, `hoyoverse-api`, `Discord Quests` |
| `petit-planet` | **쁘띠플래닛 (星布谷地)** | 루아 / 바다 휘슬 | 웹 자동 입력 (`?code=`) | `https://planet.hoyoverse.com/ko-kr/redeem` (`zh-tw` / `zh-cn` / `en-us` / `ja-jp`) | `hoyo-codes`, `hoyoverse-api`, `Discord Quests` |
| `hi3` | **붕괴3rd** | 수정 | 게임 내 교환 전용 | `https://honkaiimpact3.hoyoverse.com/kr/ko-kr/home` (`tw/zh-tw` / `global/zh-cn` / `global/en-us` / `jp/ja-jp`) | `hoyoverse-api`, `Discord Quests` |
| `tot` | **미해결사건부** | 미림 칩 | 웹 붙여넣기 (자동 복사 후 열기) | `https://tot.hoyoverse.com/gift/` | `hoyoverse-api`, `Discord Quests` |
| `hna` | **붕괴: 넥서스 아니마** | 2027년 봄 예정 | 출시 예정 (2027년 봄) | `https://hna.hoyoverse.com/ko-kr` (`zh-tw` / `zh-cn` / `en-us` / `ja-jp`) | `Discord Quests` (제목 매칭) / 출시 후 지원 |

---

## 주요 기능 (`v1.1.0`)

- **홈 Hero Apple Bento 라이브 대시보드**: 애니메이션 진행률 링, 미수령 핵심 뽑기 재화 실시간 칩 집계, **최신 및 마감 임박** 코드 원클릭 복사, 진행 중인 **Discord 퀘스트 스포트라이트 카드**를 한눈에 제공합니다.
- **이중 레이어 Apple 게임 아이콘 애니메이션**: 화면 가장자리의 피사계 심도 블러 아이콘과 양끝이 부드럽게 페이드되는 **7개 게임 Icon Marquee**(마우스 호버 일시정지·글래스 툴팁 지원)를 결합했으며, `prefers-reduced-motion`을 지원합니다.
- **보더리스 프로그레시브 블러 헤더 & 심리스 그라데이션 푸터**: 경계선을 없앤 스티키 블러 헤더(`backdrop-filter: blur(18px) saturate(160%)`)와 라이트(`#f6f5f0` → `#e9e6dc`) / 다크 뉴트럴 차콜(`#12151a` → `#080a0d`) 그라데이션 푸터를 적용했습니다.
- **Apple 모션 시스템 (`motion/react` v15)**:
  - 시스템 모션 감소 설정을 따르는 전역 `<MotionConfig reducedMotion="user">`
  - 유효 코드 / 종료 기록을 방향감 있게 전환하는 iOS 세그먼트 컨트롤
  - 72시간 이내 신규 코드에 적용되는 사선 스페큘러 쉬머(Specular Shimmer) 효과
  - Apple 미리 알림 스타일의 체크마크 드로잉(`pathLength`), 스파클 버스트, 취소선 애니메이션
  - 만료 코드 전용 저반동 아카이브 전환과 **EXPIRED / 종료됨** 스탬프 낙인 애니메이션
  - 공식 페이지로 이동한 뒤 한 번에 교환 완료를 기록하는 하단 **Dynamic Island** 프롬프트
  - 배경 깊이감 스케일이 적용된 **iOS 시트** 모달
- **HoYoverse Discord 퀘스트 자동 트래커**:
  - 전용 해시 라우트(`#/quests`, `#/quests/<game>`)와 닫기 가능한 `ActiveQuestBanner` 제공
  - 보상 유형 필터(`all`, `in-game-code`, `orbs`, `collectible`), 다국어 보상 검색, 플랫폼·소요 시간별 그룹화된 태스크 칩(Desktop / Mobile / PlayStation / Xbox / Switch)
  - 계정당 1회 완료 안내, 펼침형 보상 상세 정보, Discord 및 공식 교환 페이지 바로가기 지원
- **7개 언어 i18n & IP 지역 자동 감지**:
  - `yue-HK`(기본값·`HK` / `MO`), `zh-HK`, `zh-TW`(`TW`), `zh-CN`(`CN`), `en`(해외 기본값), `ja`(`JP`), `ko`(`KR`) 지원 및 언어권별 맞춤 폰트 스택 적용
  - Cloudflare Pages Function [`functions/api/geo.js`](../functions/api/geo.js)(`/api/geo`) → `https://api.country.is/` → `https://get.geojs.io/v1/ip/country.json` → `yue-HK` 순으로 감지 후 `sessionStorage`(`hoyocodehub:geo:v1`)에 캐시
- **로컬 진행도 추적 & JSON 백업**:
  - 교환한 코드(`hoyocodehub:redeemed:v1`)와 완료한 Discord 퀘스트(`hoyocodehub:completed-quests:v1`)를 브라우저 `localStorage`에만 저장
  - 하위 호환 JSON 내보내기/가져오기(`BackupPayload` 및 기존 `RedeemedMap` 형식 모두 지원), 병합/덮어쓰기 모드, 게임별·전체 초기화 제공
- **미니멀 모바일 & 반응형 UX**:
  - 데스크톱과 모바일 전반에서 스크롤바를 숨겨 네이티브 앱과 유사한 화면 구성
  - 한 줄 8개 항목 **Apple Icon Dock**(전체 + 7개 게임), `.mobile-page-switch` 전환 바(리딤코드 / 퀘스트), 모바일 메뉴 시트 내 iOS 설정 스타일 드릴다운 언어 선택 UI

---

## 아키텍처 및 데이터 파이프라인

```mermaid
flowchart LR
    subgraph Upstream["공개 API 피드"]
        A1["hoyo-codes.seria.moe"]
        A2["hoyoverse-api (ennead.cc / satrawi.com)"]
        A3["api.discordquest.com"]
        A4["aamiaa/discord-api-diff"]
    end

    subgraph Manual["수동 덮어쓰기 (최우선)"]
        M1["data/manual-codes.json"]
        M2["data/manual-quests.json"]
    end

    subgraph CI["GitHub Actions (3시간마다 UTC)"]
        S1["scripts/sync-codes.mjs"]
        S2["scripts/sync-quests.mjs"]
    end

    subgraph StaticData["정적 JSON 데이터셋"]
        D1["public/data/codes.json"]
        D2["public/data/quests.json"]
    end

    subgraph Edge["클라이언트 & Cloudflare Pages"]
        SPA["React 19 SPA (Vite 8 + Motion v15)"]
        GEO["functions/api/geo.js (/api/geo)"]
        LS[("브라우저 localStorage")]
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

- `scripts/sync-codes.mjs`는 `hoyo-codes`(`genshin`, `hsr`, `zzz`, `petit-planet`)와 `hoyoverse-api`(`genshin`, `hsr`, `zzz`, `petit-planet`, `hi3`, `tot`, `api.satrawi.com` 폴백 지원)를 병합해 게임당 최대 60개의 만료 기록을 보관하고 `data/manual-codes.json`을 최우선으로 반영합니다.
- `scripts/sync-quests.mjs`는 Discord Application ID(`genshin`, `hsr`, `zzz`, `petit-planet`), Android 패키지 ID(`com.hoyoverse.planet`), 제목/퍼블리셔 패턴으로 7개 게임의 HoYoverse 퀘스트를 필터링하며 종료된 퀘스트도 지속적으로 아카이브합니다.
- 두 스크립트 모두 외부 npm 의존성 없이 Node.js 22에서 직접 실행되며, 실질적인 변경이 없을 때는 불필요한 커밋을 만들지 않습니다.

---

## 디렉터리 구조

```text
HoYoCodeHub/
├── .github/
│   └── workflows/
│       ├── release.yml              # v* 태그 push 시 HoYoCodeHub-vX.Y.Z-dist.zip 자동 배포
│       └── sync-codes.yml           # 3시간 주기 코드 & Discord 퀘스트 동기화
├── data/
│   ├── manual-codes.json            # 리딤코드 수동 추가·덮어쓰기·강제 만료 (최우선)
│   └── manual-quests.json           # Discord 퀘스트 수동 추가·덮어쓰기·강제 종료 (최우선)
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
│   ├── assets/images/               # 공식 게임 아이콘 7종 (22.5% 연속 곡률)
│   ├── data/
│   │   ├── codes.json               # 동기화된 리딤코드 데이터셋
│   │   └── quests.json              # 동기화된 Discord 퀘스트 데이터셋
│   ├── favicon.svg
│   └── icons.svg
├── scripts/
│   ├── lib/
│   │   ├── merge-codes.mjs          # 코드 파싱·중복 제거·병합 순수 함수
│   │   └── merge-quests.mjs         # 퀘스트 매칭·정규화·병합 순수 함수
│   ├── sync-codes.mjs               # 코드 동기화 스크립트 (--dry-run 지원)
│   └── sync-quests.mjs              # 퀘스트 동기화 스크립트 (--dry-run 지원)
├── src/
│   ├── components/                  # HomePage, Header, Footer, GameTabs, CodeCard, QuestCard, Sheets…
│   ├── config/                      # games.ts, locales.ts, motion.ts
│   ├── data/                        # i18n.ts, rewards.ts, locales/*.ts (7개 언어)
│   ├── hooks/                       # useCodes, useQuests, useRedeemed, useCompletedQuests, usePreferences
│   ├── styles/                      # tokens.css (라이트/다크 & 7개 게임 팔레트), global.css
│   ├── utils/                       # apiStatus.ts, date.ts, geo.ts, routing.ts
│   ├── App.tsx
│   ├── main.tsx
│   └── types.ts
├── tests/
│   ├── frontend-utils.test.ts       # 라우팅, 날짜, 교환 URL, 백업 검증 테스트
│   ├── i18n-geo.test.ts             # 7개 언어 정합성 & 지역 감지 폴백 테스트
│   ├── merge-codes.test.mjs         # 코드 파싱 및 병합 규칙 테스트
│   └── merge-quests.test.mjs        # 퀘스트 매칭, 보상 추출 및 병합 테스트
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts                   # base: './' 및 Vitest Node 설정
└── README.md                        # 메인 README (繁體中文・홍콩 광둥어)
```

---

## 로컬 개발 및 npm 스크립트

**Node.js 22** 환경을 권장합니다.

```bash
npm install
npm run dev
```

| 스크립트 | 실행 명령 | 설명 |
| :--- | :--- | :--- |
| `dev` | `vite` | 로컬 Vite 개발 서버 실행 |
| `build` | `tsc -b && vite build` | TypeScript 타입 검사 후 `dist/`에 정적 빌드 생성 |
| `lint` | `oxlint` | `oxlint`로 코드 린트 검사 실행 |
| `test` | `vitest run` | `tests/` 아래 모든 Vitest 단위 테스트 실행 |
| `preview` | `vite preview` | 빌드된 `dist/` 결과물을 로컬에서 미리보기 |
| `sync` | `node scripts/sync-codes.mjs && node scripts/sync-quests.mjs` | 리딤코드와 Discord 퀘스트를 모두 `public/data/`에 동기화 |
| `sync:codes` | `node scripts/sync-codes.mjs` | 리딤코드를 `public/data/codes.json`에 동기화 |
| `sync:quests` | `node scripts/sync-quests.mjs` | Discord 퀘스트를 `public/data/quests.json`에 동기화 |
| `sync:dry` | `node scripts/sync-codes.mjs --dry-run` | 파일 수정 없이 리딤코드 동기화 결과 미리보기 |
| `sync:quests:dry` | `node scripts/sync-quests.mjs --dry-run` | 파일 수정 없이 Discord 퀘스트 동기화 결과 미리보기 |

---

## 수동 덮어쓰기 가이드

수동 설정 파일은 병합 시 **최우선 순위**를 가집니다. 수정 후 push하면 GitHub Actions가 자동으로 `public/data/codes.json` 또는 `public/data/quests.json`을 다시 생성합니다.

두 파일에서 공통으로 지원하는 게임 ID: `genshin`, `hsr`, `zzz`, `petit-planet`, `hi3`, `tot`, `hna`.

### 1. [`data/manual-codes.json`](../data/manual-codes.json)

`addOrOverride` 항목에서는 **`game`** 키를 사용합니다(`forceExpire`에는 코드 문자열 또는 `{ "game", "code" }` 객체를 넣을 수 있습니다).

```json
{
  "_comment": "리딤코드 수동 추가·덮어쓰기 규칙 (최우선 순위).",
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
        "ko": "버전 이벤트 기간 한정 코드"
      }
    }
  ],
  "forceExpire": [
    { "game": "hsr", "code": "OLDCODE123" }
  ]
}
```

`note`에 사용할 수 있는 언어 키: `zh`, `en`, `yueHK`, `zhHK`, `zhTW`, `zhCN`, `ja`, `ko`.

### 2. [`data/manual-quests.json`](../data/manual-quests.json)

`addOrOverride` 항목에서는 **`gameId`** 키를 사용합니다(`game`이 아님에 유의). `forceExpire`에는 퀘스트 ID 문자열 또는 `{ "id" }` 객체를 사용할 수 있습니다.

```json
{
  "_comment": "Discord 퀘스트 수동 추가·덮어쓰기 규칙 (최우선 순위).",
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
      "ctaUrl": "https://genshin.hoyoverse.com/ko/gift",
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
          "redemptionLink": "https://genshin.hoyoverse.com/ko/gift",
          "redemptionInstructions": "게임 내 또는 공식 교환 페이지에서 수령하세요.",
          "expiresAt": "2027-02-15T23:59:59.000Z",
          "inGameItems": ["Primogem ×30"]
        }
      ],
      "note": {
        "ko": "수동으로 추가된 Discord 퀘스트"
      }
    }
  ],
  "forceExpire": [
    { "id": "9876543210987654321" }
  ]
}
```

---

## GitHub Actions 자동화 및 릴리스

### 정기 데이터 동기화 — [`.github/workflows/sync-codes.yml`](../.github/workflows/sync-codes.yml)

- **3시간마다**(`cron: '0 */3 * * *'`, UTC) 자동 실행
- **Actions → Sync HoYoverse Codes & Quests → Run workflow**에서 수동 실행 지원
- `data/manual-codes.json`, `data/manual-quests.json`, `scripts/sync-codes.mjs`, `scripts/sync-quests.mjs`, `scripts/lib/merge-codes.mjs`, `scripts/lib/merge-quests.mjs` 변경 push 시 자동 재계산
- `public/data/codes.json` 또는 `public/data/quests.json`에 실질적인 변경이 있을 때만 커밋

### 자동 릴리스 번들 — [`.github/workflows/release.yml`](../.github/workflows/release.yml)

- `v*` 태그 push 또는 `workflow_dispatch`(`tag` 입력)로 자동 실행
- Node.js 22 환경에서 `npm ci && npm run build` 후 `dist/`를 `HoYoCodeHub-vX.Y.Z-dist.zip`으로 압축해 GitHub Release를 생성/업데이트(`--generate-notes` / `--clobber`)
- `v1.0.0` 및 `v1.1.0` 빌드 아카이브는 [GitHub Releases](https://github.com/myai21022/HoYoCodeHub/releases)에서 내려받을 수 있습니다

---

## Cloudflare Pages 배포 가이드

[`vite.config.ts`](../vite.config.ts)에서 `base: './'`를 사용하고 해시 라우팅(`#/home`, `#/codes/<game>`, `#/quests/<game>`)을 지원하므로 모든 정적 호스팅에 배포할 수 있으며, 엣지 IP 지역 감지를 위해 **Cloudflare Pages**를 권장합니다.

| 항목 | 설정값 |
| :--- | :--- |
| 프레임워크 프리셋 | `React (Vite)` |
| 빌드 명령 | `npm run build` |
| 출력 디렉터리 | `dist` |
| 환경 변수 | `NODE_VERSION=22` |
| 엣지 지역 감지 함수 | [`functions/api/geo.js`](../functions/api/geo.js)가 `/api/geo`로 자동 배포 |

`/api/geo`를 사용할 수 없는 환경에서는 `https://api.country.is/` → `https://get.geojs.io/v1/ip/country.json` → `yue-HK` 순으로 자동 폴백합니다.

---

## 면책 조항 및 개인정보 보호 약속

- **비공식 팬 프로젝트**: HoYoCodeHub는 개인/커뮤니티가 정리하는 비공식 도구이며, HoYoverse·miHoYo·Cognosphere 및 Discord와 무관합니다.
- **계정·개인정보 수집 제로**: 로그인, 비밀번호, 토큰, 추적 쿠키를 일절 수집하지 않습니다. 교환 완료 기록, 퀘스트 완료 상태, 테마 및 언어 설정은 오직 사용자의 브라우저 `localStorage`에만 저장됩니다(국가 코드 임시 캐시에는 `sessionStorage` 사용).
- **저작권 및 정확성**: 모든 게임 명칭, 아이콘, 상표권 및 자산의 권리는 각 공식 권리자에게 있습니다. 리딤코드 유효 여부와 퀘스트 보상 지급 결과는 항상 게임 내 및 Discord 공식 기준을 따릅니다.
