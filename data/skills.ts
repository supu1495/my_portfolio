// Skills の凡例と 6 つの枠（要件定義書 3.3）

/** 行の頭に付く青いアイコン。work = 実務（かばん）、personal = 個人開発（電球）の 2 種類だけ */
export type SkillUse = "work" | "personal";

/** 使った場所 → 技術名。place が無い行は技術名だけ、use が無い行は青いアイコンなし */
export type SkillRow = {
  place?: { label: string; use?: SkillUse };
  techs: readonly string[];
};

/** icon は見出しのアイコンの名前（SVG は部品が持つ）。help は「?」の説明で、上の 3 枠だけに付く */
export type SkillBox = {
  title: string;
  /** 見出しの専門用語の、やさしい言い換え。見出しの後ろに（ ）で出す。かっこは部品が付ける */
  plainWords?: string;
  rows: readonly SkillRow[];
} & (
  | { icon: "screen" | "server" | "database"; help: string }
  | { icon: "sparkle" | "book" | "sprout"; help?: never }
);

/** 凡例。この順に並べる */
export const SKILL_LEGEND: readonly { use: SkillUse; label: string }[] = [
  { use: "work", label: "実務（インターン）" },
  { use: "personal", label: "個人開発" },
];

/** 上の 4 枠は「何をどこで使ったか」、下の 2 枠は「どう身につけたか」。この順に並べる */
export const SKILLS: readonly SkillBox[] = [
  {
    icon: "screen",
    title: "フロントエンド",
    plainWords: "画面・見た目",
    help: "利用者が直接見て操作する部分を作る技術。",
    rows: [
      { place: { label: "Vocal Analyzer", use: "personal" }, techs: ["TypeScript", "React", "Vite"] },
    ],
  },
  {
    icon: "server",
    title: "バックエンド",
    plainWords: "サーバー・処理",
    help: "画面から届いたデータを受け取って処理し、結果を返す仕組み。歌声の分析もここで行う。",
    rows: [
      { place: { label: "長期インターン", use: "work" }, techs: ["PHP", "FuelPHP"] },
      {
        place: { label: "Vocal Analyzer", use: "personal" },
        techs: ["Python", "FastAPI", "Celery", "Redis", "Crepe", "librosa", "Demucs"],
      },
    ],
  },
  {
    icon: "database",
    title: "データベース・インフラ",
    plainWords: "保存と公開",
    help: "アプリのデータを保管し、外から使える状態で動かし続ける土台の技術。",
    rows: [
      {
        place: { label: "Vocal Analyzer", use: "personal" },
        techs: ["PostgreSQL", "SQLAlchemy", "Docker Compose", "Cloudflare Tunnel"],
      },
    ],
  },
  {
    icon: "sparkle",
    title: "生成 AI ツール",
    plainWords: "開発で使用",
    rows: [
      { place: { label: "長期インターン", use: "work" }, techs: ["Cursor"] },
      { place: { label: "個人開発", use: "personal" }, techs: ["Claude Code"] },
    ],
  },
  {
    icon: "book",
    title: "授業",
    rows: [{ techs: ["Python", "Java", "C", "C#", "R"] }],
  },
  {
    icon: "sprout",
    title: "学習中",
    rows: [{ place: { label: "当サイトで使用" }, techs: ["Next.js", "Tailwind CSS"] }],
  },
];
