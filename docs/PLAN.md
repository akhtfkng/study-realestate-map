# 不動産取引価格マップ 実装計画

## プロジェクト概要

国土交通省「不動産情報ライブラリAPI」を使い、都道府県・市区町村・時期を指定して不動産取引価格を検索し、一覧と地図で可視化する Next.js アプリ。

- **目的**: 学習 + 公開
- **スタック**: Next.js 16.2.4 (App Router) / React 19 / TypeScript / Tailwind CSS v4 / Vercel
- **API**: [不動産情報ライブラリ XIT001](https://www.reinfolib.mlit.go.jp/help/apiManual/) — 認証方式: リクエストヘッダー `Ocp-Apim-Subscription-Key`

---

## ディレクトリ構成

```
study-realestate-map/
├── app/
│   ├── layout.tsx              # ルートレイアウト
│   ├── page.tsx                # メインページ（検索 + 一覧 + 地図）
│   ├── globals.css
│   ├── loading.tsx             # ページレベルローディング
│   └── api/
│       ├── properties/
│       │   └── route.ts        # 国交省APIプロキシ（APIキーをサーバー側で保持）
│       └── geocode/
│           └── route.ts        # ジオコーディングプロキシ
├── components/
│   ├── SearchForm/
│   │   ├── index.tsx           # 検索フォーム全体
│   │   ├── PrefectureSelect.tsx
│   │   ├── CitySelect.tsx      # 都道府県選択後に動的ロード
│   │   └── PeriodSelect.tsx    # 年・四半期選択
│   ├── ResultList/
│   │   ├── index.tsx           # 検索結果一覧
│   │   └── PropertyCard.tsx    # 1件分の取引情報カード
│   └── MapView/
│       ├── index.tsx           # Leaflet地図（dynamic importでSSR無効化）
│       └── PropertyPin.tsx     # 地図上のマーカー + ポップアップ
├── lib/
│   ├── api/
│   │   ├── reinfolib.ts        # 国交省APIクライアント（サーバー専用）
│   │   └── geocode.ts          # 国土地理院ジオコーディング
│   ├── constants/
│   │   ├── prefectures.ts      # 都道府県コード一覧
│   │   └── cities/             # 都道府県別市区町村コード（JSON）
│   │       ├── 13.json         # 例: 東京都
│   │       └── ...
│   └── types/
│       └── property.ts         # 型定義（APIレスポンス・内部型）
├── mocks/
│   └── properties.json         # モックデータ（APIキーなし開発用）
├── docs/
│   └── PLAN.md                 # この文書
├── .env.local.example          # 環境変数テンプレート
└── ...
```

---

## 実装フェーズ

### フェーズ 1: 基盤構築（土台づくり）

**ゴール**: アプリが起動し、モックデータを使って開発できる状態にする

**作業内容**:
1. `lib/types/property.ts` — APIレスポンスの型定義
2. `mocks/properties.json` — 実際のAPIレスポンスを模したモックデータ作成（10〜20件）
3. `lib/constants/prefectures.ts` — 都道府県コード一覧（47都道府県）
4. `lib/constants/cities/` — 主要都道府県の市区町村コード（開発初期は東京都のみでOK）
5. `app/api/properties/route.ts` — Route Handler実装（`USE_MOCK=true` の場合はモックデータを返す）
6. `.env.local.example` — 環境変数テンプレート作成・`.env.local` を `.gitignore` に追加確認

---

### フェーズ 2: 検索UIと一覧表示

**ゴール**: フォームで条件を選んで検索結果を一覧表示できる

**作業内容**:
1. `components/SearchForm/` — 都道府県・市区町村・年・四半期のセレクトボックス
   - 都道府県を選ぶと市区町村が動的に絞り込まれる
2. `components/ResultList/` — 検索結果を表形式またはカード形式で表示
   - 表示項目: 種類・所在地・取引価格・面積・建築年・取引時期
3. `app/page.tsx` — 検索フォームと結果一覧をつなぐクライアントコンポーネント
   - `fetch` で `/api/properties` を叩く
   - ローディング・エラー状態の表示

---

### フェーズ 3: 地図表示（メインの機能）

**ゴール**: 検索結果を地図上にピンで表示し、クリックで詳細を確認できる

**作業内容**:
1. `lib/api/geocode.ts` — 住所→座標変換（国土地理院API使用、APIキー不要）
2. `app/api/geocode/route.ts` — ジオコーディングプロキシ（CORSを避けるため）
3. `components/MapView/` — Leaflet地図コンポーネント
   - `dynamic(() => import(...), { ssr: false })` でSSRを無効化（Leaflet必須）
   - 各取引のピン表示
   - ピンをクリックするとポップアップで価格・面積を表示
4. `app/page.tsx` 更新 — 一覧と地図を並べた2カラムレイアウト

**注意点**: XIT001のレスポンスに座標情報は含まれない。住所文字列（大まかな地名レベル）をジオコーディングして座標を取得する。精度は丁目レベル程度に留まる。

---

### フェーズ 4: 実API接続・品質向上・Vercel公開

**ゴール**: 実際のAPIキーで動き、公開できる品質にする

**作業内容**:
1. `USE_MOCK=false` にして実APIと接続確認
2. レート制限対策（連続リクエストへの遅延処理）
3. エラーハンドリング強化（APIエラー・ジオコーディング失敗時のフォールバック）
4. レスポンシブデザイン調整（スマホでは地図と一覧をタブ切り替えに）
5. `next.config.ts` に `images` ドメイン設定（必要なら）
6. Vercel にデプロイ・環境変数設定

---

## 使用ライブラリの候補と選定理由

| 用途 | ライブラリ | 選定理由 |
|------|----------|---------|
| 地図表示 | **React Leaflet** (`leaflet` + `react-leaflet`) | OSS・無料・OpenStreetMap使用でAPIキー不要。Next.jsでの採用実績が多く、SSR無効化パターンが確立されている。今回の用途（ピン表示・ポップアップ）に十分 |
| ジオコーディング | **国土地理院API** | 完全無料・APIキー不要・日本語住所の変換精度が高い。政府系サービスなので安定性も高い |
| 市区町村データ | **静的JSONファイル** (自前) | 外部APIへの依存を減らすため。総務省の標準地域コードを元にした市区町村コード一覧を静的ファイルとして持つ |
| 状態管理 | **React useState / useReducer** | 規模が小さいのでZustand等の外部ライブラリは不要 |

---

## APIキーなしで開発を進めるためのモック戦略

### 環境変数による切り替え

```
# .env.local
USE_MOCK=true
REINFOLIB_API_KEY=（後で設定）
```

### Route Handler の実装方針

```typescript
// app/api/properties/route.ts
export async function GET(request: Request) {
  if (process.env.USE_MOCK === 'true') {
    // mocks/properties.json を返す
    return Response.json(mockData)
  }
  // 実際のAPIを叩く
  const res = await fetch('https://www.reinfolib.mlit.go.jp/ex-api/external/XIT001?...', {
    headers: { 'Ocp-Apim-Subscription-Key': process.env.REINFOLIB_API_KEY! }
  })
  return Response.json(await res.json())
}
```

### モックデータの作り方

- 公式サイトのAPIドキュメントに記載されているサンプルレスポンスを参考に作成
- 東京都内の実在する地名を使い、価格・面積は架空の値にする
- 地図表示テスト用に緯度・経度が異なる複数件を含める（ただしAPIレスポンスには座標なし、モック時は別途ジオコーディング済みの座標を付与）

---

## 考慮すべきリスクと注意点

### 技術的リスク

| リスク | 内容 | 対策 |
|--------|------|------|
| 座標情報なし | XIT001のレスポンスに緯度・経度が含まれない | 国土地理院APIで住所をジオコーディング。ただし住所が大まかなため、精度は丁目レベルに留まる |
| Leaflet の SSR 非互換 | Leaflet は `window` オブジェクトを使うためサーバーサイドで動かない | `dynamic(() => import('./MapView'), { ssr: false })` で回避 |
| ジオコーディングのAPIコール数 | 検索結果が多い場合、1件ずつジオコーディングすると国土地理院APIへのリクエストが大量になる | 結果を表示しながら非同期でジオコーディング（`Promise.allSettled` で並列処理 + 失敗しても一覧は表示） |
| Next.js 16 の変更点 | v16 は破壊的変更を含む可能性がある | `node_modules/next/dist/docs/` のガイドを実装前に確認済み（特にキャッシュ動作、`use cache` ディレクティブ） |

### 運用・申請リスク

| リスク | 内容 | 対策 |
|--------|------|------|
| APIキー申請の待ち時間 | 申請から発行まで5営業日程度かかる | フェーズ1〜3はモックで開発を進め、フェーズ4でAPIキー接続 |
| レート制限 | 具体的な数値は非公開 | リクエスト間に適度な間隔を置く。429エラー時はリトライロジックを実装 |
| データの精度 | 住所は大まかな地名（番地レベルではない）のみ含まれる | ユーザーに「位置は大まかな表示です」と明示する |
| 最新年度データの欠損 | 直近年度はデータ整備中でエラーが返ることがある | 年度選択の上限を「2年前まで」にするなどの制限を設ける |

---

## 環境変数テンプレート

```bash
# .env.local.example
REINFOLIB_API_KEY=your_api_key_here
USE_MOCK=true
```

---

## 参考リンク

- [不動産情報ライブラリAPI マニュアル](https://www.reinfolib.mlit.go.jp/help/apiManual/)
- [XIT001 不動産価格情報取得API](https://www.reinfolib.mlit.go.jp/help/apiManual/xit001/)
- [国土地理院 住所検索API](https://msearch.gsi.go.jp/address-search/AddressSearch)
- [React Leaflet ドキュメント](https://react-leaflet.js.org/)
- [Next.js App Router ドキュメント (local)](../node_modules/next/dist/docs/01-app/index.md)
