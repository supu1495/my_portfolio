// 最初の画面（About）の文言（要件定義書 3.1）

export type Profile = {
  /** 右上の表記 */
  site: string;
  /** 肩書き */
  role: string;
  /** 卒業年。肩書きの横に置く */
  grad: string;
  /** 見出し（h1） */
  heading: string;
  /** 座右の銘。label は上に添える見出し、gloss は副題で、折り返してよい位置で分けてある */
  motto: { label: string; word: string; reading: string; gloss: readonly string[] };
  /** プロフィール欄 */
  credits: readonly { label: string; value: string }[];
};

export const PROFILE: Profile = {
  site: "supu361.dev",
  role: "STUDENT DEVELOPER",
  grad: "28卒",
  heading: "Supu",
  motto: {
    label: "座右の銘",
    word: "我逢人",
    reading: "がほうじん",
    gloss: ["―すべての出逢いが、", "いまの私を", "つくっている。―"],
  },
  credits: [
    { label: "所属", value: "東京工科大学 CS学部 3年" },
    { label: "個人開発", value: "Web アプリ（Python / TypeScript）" },
    { label: "好き", value: "カラオケ・Mrs. GREEN APPLE・藤井風" },
  ],
};
