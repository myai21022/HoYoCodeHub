# HoYoCodeHub — HoYoverse 兌換碼收集站

一個參考 Apple 原生 App 互動質感設計嘅 **React 19 + Vite + TypeScript + Motion** 靜態網站，集中收集四款 HoYoverse 遊戲嘅官方兌換碼：

- **原神（Genshin Impact）**
- **崩壞：星穹鐵道（Honkai: Star Rail）**
- **絕區零（Zenless Zone Zero）**
- **星布谷地（Petit Planet）**

內建 **GitHub Actions 每 3 小時自動同步管線**，整合 `seriaati/hoyo-codes` 同 `torikushiii/hoyoverse-api` 公開 API，並支援手動覆寫規則檔 `data/manual-codes.json`，免伺服器、無 CORS 問題，亦可一鍵部署至 Cloudflare Pages、Vercel、Netlify 或 GitHub Pages。

---

## 主要功能 / Features

- **四款遊戲專屬色盤＋共享滑動分頁（`layoutId`）**：切換遊戲時動態平滑轉變全站主題色與標題柔焦過渡，並以 iOS 風格滾動數字計數器顯示尚有幾組未領碼。
- **Apple 風格動效系統（`motion/react` v15）**：
  - iOS Segmented Control 彈性滑塊切換「有效兌換碼／已失效紀錄」，配合方向性推進過渡
  - 有效新碼（72 小時內）斜向微光掠過（Specular Shimmer）
  - Apple Reminders 風格打勾手繪勾號（`pathLength`）＋ 微粒子綻放 ＋ 刪除線平滑劃過
  - 失效兌換碼專屬低回彈歸檔動態與「EXPIRED / 已失效」印章落印動畫
  - 底部靈動島（Dynamic Island）浮動提示條：跳轉官方兌換頁後一按即標記「已兌換」
  - iOS Sheet 景深彈窗（主畫面微微後退縮放 `scale: 0.985`），支援自動跟隨系統「減少動態效果（`prefers-reduced-motion`）」
- **一鍵複製 ＋ 自動填入官方兌換頁**：自動帶入 `?code=` 參數及對應繁中／英文語系；同時提供「複製全部未領碼」。
- **本地進度追蹤與 JSON 備份**：瀏覽器 `localStorage` 自動記住已兌換狀態，支援匯出／匯入 `.json`（合併或覆蓋模式）及按遊戲重置。
- **繁體中文（預設）／英文切換 ＋ 淺色／深色模式**。

---

## 本地開發指令 / Local Development

```bash
npm install
npm run dev        # 啟動開發伺服器
npm test           # 執行 Vitest 單元測試（資料合併、連結產生、獎勵翻譯、備份驗證）
npm run build      # TypeScript 型別檢查與 Vite 正式打包
npm run preview    # 預覽正式建置輸出
npm run sync:dry   # 預覽 API 同步結果（不寫入檔案）
npm run sync       # 手動執行同步並更新 public/data/codes.json
```

---

## 手動新增或覆寫兌換碼 / Manual Overrides

編輯 `data/manual-codes.json` 並 Push 上 GitHub，Actions 會自動重新合併至 `public/data/codes.json`（手動設定擁有最高優先權）：

```json
{
  "addOrOverride": [
    {
      "game": "genshin",
      "code": "EXAMPLECODE",
      "status": "active",
      "rewards": ["Primogem ×100", "Mora ×50,000"],
      "expiresAt": "2027-01-15T15:59:00.000Z",
      "regional": false,
      "note": {
        "zh": "前瞻直播限時兌換碼",
        "en": "Special Program livestream code"
      }
    }
  ],
  "forceExpire": [
    { "game": "hsr", "code": "OLDCODE123" }
  ]
}
```

支援的 `game` 識別值：`genshin`、`hsr`、`zzz`、`petit-planet`。

---

## GitHub Actions 自動同步

Workflow 位於 [`.github/workflows/sync-codes.yml`](.github/workflows/sync-codes.yml)：
- 每 3 小時（UTC `0 */3 * * *`）自動執行
- 支援於 GitHub Repository 的 **Actions → Sync HoYoverse Codes → Run workflow** 手動觸發
- 修改 `data/manual-codes.json` 時自動觸發重算
- 僅在 `public/data/codes.json` 有實質內容變動時才會 Commit，避免產生多餘紀錄

---

## 部署指引 / Deployment

`vite.config.ts` 已設定 `base: './'`，輸出純靜態檔案至 `dist/`：
- **Cloudflare Pages / Vercel / Netlify**：連接此 Repo，Build command 填 `npm run build`，Output directory 填 `dist`。
- **GitHub Pages**：日後若將 Repo 改為 Public（或使用支援之方案），可加入標準 Pages Deploy Workflow 上傳 `dist/`。

---

## 免責聲明 / Disclaimer

本網站為玩家個人整理工具，與 HoYoverse / miHoYo 無關。所有遊戲兌換碼與獎勵內容以遊戲官方實際發放結果為準。
