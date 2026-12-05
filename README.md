# supu-portfolio

Supu のポートフォリオ（supu361.dev）。スマホ優先の 1 ページの静的サイトです。

## 設計資料

- [`docs/requirements.md`](docs/requirements.md) … 要件定義書（内容・機能・受け入れ条件・技術・セキュリティ・進め方）
- [`docs/prototype.html`](docs/prototype.html) … 試作 HTML（見た目・動き・文言の正本）

## 技術

- TypeScript / Next.js 16（App Router、`output: 'export'` の静的書き出し）
- Tailwind CSS v4（色とフォントは `app/globals.css` の `@theme` で定義）
- フォントは `next/font` で自分のサイトから配信
- 配信は Cloudflare Workers の静的アセット、アクセス解析は Cloudflare Web Analytics

## 開発

```bash
npm install
npm run dev      # 開発サーバー（http://localhost:3000）
npm run build    # 静的ファイルを out/ に書き出す
npm run lint     # ESLint
npx tsc --noEmit # 型チェック
```

## 配信

`npm run build` で書き出した `out/` を、Cloudflare Workers の静的アセットとして配信します。配信の設定（`wrangler.jsonc` など）は、要件定義書 9.1 の「Cloudflare への配信」の段階で追加します。
