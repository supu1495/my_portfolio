// Contact の案内と連絡先（要件定義書 3.5）
import type { HttpsUrl } from "./types";

export type Contact = {
  /** 案内の一文 */
  message: string;
  /** アドレスだけを書く。mailto: は部品が付ける */
  email: string;
  /** service はアイコンの名前（SVG は部品が持つ） */
  links: readonly { service: "github" | "x" | "zenn"; label: string; url: HttpsUrl }[];
};

// メールアドレスとユーザー名は未決なので仮置き（要件定義書 9.3）
export const CONTACT: Contact = {
  message: "インターンやお仕事のお誘い、技術の話など、お気軽にどうぞ。",
  email: "〔メールアドレス〕",
  links: [
    { service: "github", label: "GitHub", url: "https://github.com/supu1495" },
    { service: "x", label: "X", url: "https://x.com/supu_361" },
    { service: "zenn", label: "Zenn", url: "https://zenn.dev/supu361" },
  ],
};
