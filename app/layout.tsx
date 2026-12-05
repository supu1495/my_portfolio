import type { Metadata, Viewport } from "next";
import { bodyFont, headFont, monoFont } from "./fonts";
import "./globals.css";

// ページタイトル・説明文（要件定義書 5.1）
export const metadata: Metadata = {
  title: "supu-portfolio",
  description: "Supu のポートフォリオ",
  // 検索には載せない（1 章・7 章）。リンク先をたどることは禁止しない。
  // 配信時の X-Robots-Tag ヘッダーは Cloudflare への配信の段階で public/_headers に入れる
  robots: { index: false, follow: true },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  // 画面の端（Dynamic Island・ホームバーのまわり）まで描き、
  // globals.css の env(safe-area-inset-*) で中身を内側に寄せる（4.3）
  viewportFit: "cover",
  // ブラウザ上部の色を背景色に合わせる。値は globals.css の --bg と同じにしておくこと
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f3f2ef" },
    { media: "(prefers-color-scheme: dark)", color: "#0d0d0e" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="ja"
      className={`${headFont.variable} ${bodyFont.variable} ${monoFont.variable}`}
    >
      <body>{children}</body>
    </html>
  );
}
