# Market Dashboard — Vercel デプロイ手順

リアルタイム株価データを Yahoo Finance から取得して表示するダッシュボードです。  
Vercel のサーバーレス関数がプロキシとして動作し、ブラウザの CORS 制限を回避します。

---

## フォルダ構成

```
market-dashboard/
├── api/
│   ├── quote.js      ← 現在値・出来高を取得するプロキシ
│   └── history.js    ← チャート用の価格履歴を取得するプロキシ
├── public/
│   └── index.html    ← ダッシュボード本体
├── vercel.json       ← Vercel の設定
├── package.json
└── README.md
```

---

## デプロイ手順（5分で完了）

### ステップ 1 — GitHub にリポジトリを作成

1. https://github.com/new にアクセス
2. リポジトリ名を入力（例：`market-dashboard`）
3. **Private** を選択して作成

### ステップ 2 — ファイルをアップロード

このフォルダの中身をそのまま GitHub にプッシュ、または  
GitHub の画面から「Upload files」でドラッグ＆ドロップ。

```bash
git init
git add .
git commit -m "initial commit"
git remote add origin https://github.com/YOUR_NAME/market-dashboard.git
git push -u origin main
```

### ステップ 3 — Vercel にデプロイ

1. https://vercel.com にアクセス（GitHub アカウントでログイン）
2. 「New Project」→ 作成した GitHub リポジトリを選択
3. 設定は変更不要。そのまま「Deploy」をクリック
4. 1〜2 分待つと URL が発行される（例：`https://market-dashboard-xxx.vercel.app`）

### ステップ 4 — 動作確認

発行された URL にアクセスすると、リアルタイムデータが表示されます。

動作テスト用エンドポイント：
- `https://YOUR-URL.vercel.app/api/quote?symbols=SPY,QQQ,^VIX`
- `https://YOUR-URL.vercel.app/api/history?symbol=^GSPC&range=1mo`

---

## ローカル開発

```bash
npm install -g vercel
vercel dev
# → http://localhost:3000 で起動
```

---

## データソース

| 銘柄 | 説明 |
|------|------|
| RSP  | S&P 500 等加重 ETF |
| QQQE | NASDAQ 100 等加重 ETF |
| IWM  | Russell 2000 |
| DIA  | Dow Jones ETF |
| QQQ  | NASDAQ 100 ETF |
| BTC-USD | Bitcoin |
| ^VIX | 恐怖指数 |
| ^GSPC | S&P 500 指数 |
| ^IXIC | NASDAQ 指数 |
| VUG / VTV / VYM / SPY / MDY / MTUM | ファクター比較用 |

データは Yahoo Finance の非公式 API から取得。60 秒ごとに自動更新。

---

## 注意事項

- Yahoo Finance の非公式 API のため、将来的に仕様変更の可能性あり
- 株式市場の取引時間外はデータが更新されない場合がある
- 取得データは参考情報であり、投資判断の根拠には使用しないこと
