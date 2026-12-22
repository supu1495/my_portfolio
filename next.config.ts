import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // 静的書き出し：next build で out/ に HTML・CSS・JS を書き出す（要件定義書 6.1）
  output: "export",
  // 静的書き出しでは画像最適化のサーバーが無いため、画像はそのまま配信する（要件定義書 6.2）
  images: { unoptimized: true },
  experimental: {
    // 依存の更新は Dependabot の PR を本人が判断して取り込むため、AI 向けのアップグレードの知らせを止める
    agentUpgrade: false,
  },
  // Tailwind CSS v4 を Turbopack のローダーで読み込む
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
