// フォントの読み込み（要件定義書 4.2）
// next/font はビルド時にフォントを取得して out/ に含めるため、閲覧時に Google へは通信しない（6.1・7章）。
// 日本語フォントは重いので、太さを要件定義書の範囲に絞る。
import { DM_Mono, Shippori_Mincho_B1, Zen_Kaku_Gothic_New } from "next/font/google";

// タイトル・見出し・一文
export const headFont = Shippori_Mincho_B1({
  weight: ["600", "800"],
  // 日本語は文字の範囲ごとに分割されて届くため、先読みはせず、使う範囲だけを読ませる
  preload: false,
  display: "swap",
  fallback: ["serif"],
  variable: "--font-shippori",
});

// 本文・歌詞テロップ
export const bodyFont = Zen_Kaku_Gothic_New({
  weight: ["400", "500", "700", "900"],
  preload: false,
  display: "swap",
  fallback: ["sans-serif"],
  variable: "--font-zen-kaku",
});

// 数字・ラベル・英字
export const monoFont = DM_Mono({
  weight: ["400", "500"],
  subsets: ["latin"],
  display: "swap",
  fallback: ["monospace"],
  variable: "--font-dm-mono",
});
