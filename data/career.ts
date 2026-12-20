// Career の経歴（要件定義書 3.4）。インターンは社名を伏せ、種別タグと「学び」の一言だけを書く

/** 一言は text か learned のどちらか片方。learned の前の「学び」のラベルは部品が付ける */
export type CareerItem = {
  when: string;
  title: string;
  /** 種別タグ */
  tags?: readonly string[];
  /** いま続いている項目 */
  current?: true;
} & ({ text: string; learned?: never } | { learned: string; text?: never });

/** 古い順に並べる */
export const CAREER: readonly CareerItem[] = [
  {
    when: "2024.04",
    title: "東京工科大学 コンピュータサイエンス学部 入学",
    text: "授業で大きく 3 つを学ぶ：プログラミング（C・C#・Java・Python・R）、コンピュータサイエンスの基礎、アルゴリズムと AI",
  },
  {
    when: "2026.02",
    title: "Vocal Analyzer の開発を始める",
    text: "5月に初版。10月から開発を再開",
  },
  {
    when: "2026.08",
    title: "短期インターン",
    tags: ["4日間", "4人チーム開発"],
    learned: "作るものを決める段階で、期間内に作り切れるかを確かめて共有すること",
  },
  {
    when: "2026.09",
    title: "短期インターン",
    tags: ["6日間", "問題解決型"],
    learned: "利用者の業務を想定すると、理解の解像度が上がる",
  },
  {
    when: "2026.10 – 12",
    title: "長期インターン",
    tags: ["Web アプリ開発", "PHP / FuelPHP"],
    learned: "issue ごとにブランチと PR を分け、レビューを受けて進める実務の流れ",
  },
];
