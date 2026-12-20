// Works の作品（要件定義書 3.2）。カードと詳細ウィンドウの文言
import type { HttpsUrl, Placeholder } from "./types";

/** 画像か動画。src は public/ からのパス、alt は何が写っているかの説明。まだ無いものは placeholder に書く */
export type Media = { src: `/${string}`; alt: string } | { placeholder: Placeholder };

export type Work = {
  id: string;
  /** 番号。カードでは「01」、詳細ウィンドウでは「WORK 01」と出す */
  number: string;
  /** 種別。カードと、詳細ウィンドウの見出し・TYPE で使う */
  kind: string;
  title: string;
  /** 「代表作」のラベルを付ける */
  featured?: true;
  card: {
    /** 開始年 */
    since: string;
    summary: string;
    /** 主な技術 */
    stack: readonly string[];
    /** ビジュアル枠。wave は動く波形 */
    visual: "wave" | Media;
  };
  detail: {
    video: Media;
    screenshots: readonly [Media, Media];
    period: string;
    status: string;
    why: string;
    what: string;
    how: readonly string[];
    /** NOW・NEXT */
    nowNext: string;
    /** 使用技術タグ */
    tags: readonly string[];
    /** 「GitHub でコードを見る」の行き先 */
    repoUrl: HttpsUrl;
  };
};

/** この順に並べる */
export const WORKS: readonly Work[] = [
  {
    id: "work-1",
    number: "01",
    kind: "個人開発",
    title: "Vocal Analyzer",
    featured: true,
    card: {
      since: "2026–",
      summary: "カラオケの採点に感じた違和感から作った、歌声分析 Web アプリ。音程・リズム・歌唱技法を分析して可視化します。",
      stack: ["React", "FastAPI", "Crepe"],
      visual: "wave",
    },
    detail: {
      video: { placeholder: "〔操作の様子を録画した短い動画〕" },
      screenshots: [{ placeholder: "〔SCREENSHOT 1〕" }, { placeholder: "〔SCREENSHOT 2〕" }],
      period: "2026.02 –",
      status: "改善中",
      why: "2年間練習を重ねてカラオケで90点を超えたものの、採点は音程やリズムの正確さが中心で、歌に込めた想いまでは映しきれないと感じました。似たサービスが見つからなかったので、自分で作ることにしました。",
      what: "歌声を録音・アップロードすると、音程・リズム・ビブラートなどの技法を分析してスコアで返します。結果はユーザーごとに保存し、ダッシュボードで推移を見られます。",
      how: [
        "音声処理のライブラリがそろう Python / FastAPI でバックエンドを構成。Crepe でピッチ検出、librosa で特徴量抽出、Demucs でボーカル分離",
        "分析は重いので Celery + Redis で非同期化し、ユーザーを待たせない作りに",
        "録音データは保存せず、分析後に削除（著作権とプライバシーへの配慮）",
        "実装は生成 AI を活用。機能の分解・判断・動作確認は自分で行い、機能ごとに issue を分けて進めています",
      ],
      nowNext: "録音から分析・結果表示までは動作しています。いまは分析の精度を最優先に、リズムとピッチ評価の不具合を修正中。将来は、歌に込めた感情を別の軸で数値化することに挑戦したいと考えています。",
      tags: [
        "React",
        "TypeScript",
        "Vite",
        "Python",
        "FastAPI",
        "PostgreSQL",
        "SQLAlchemy",
        "Celery",
        "Redis",
        "Crepe",
        "librosa",
        "Demucs",
        "Docker Compose",
        "Cloudflare Tunnel",
      ],
      repoUrl: "https://github.com/supu1495/vocal-analyzer",
    },
  },
  // 2 件目は作品が未決なので、すべて仮置き（要件定義書 9.3）
  {
    id: "work-2",
    number: "02",
    kind: "個人開発",
    title: "〔プロジェクト 2〕",
    card: {
      since: "〔開始年〕",
      summary: "〔何を作ったかを一文で〕",
      stack: ["〔使用技術〕"],
      visual: { placeholder: "〔画像 or 短い動画〕" },
    },
    detail: {
      video: { placeholder: "〔操作の様子を録画した短い動画〕" },
      screenshots: [{ placeholder: "〔SCREENSHOT 1〕" }, { placeholder: "〔SCREENSHOT 2〕" }],
      period: "〔期間〕",
      status: "〔状態〕",
      why: "〔作った動機〕",
      what: "〔何を作ったか〕",
      how: ["〔技術選定の理由・工夫〕"],
      nowNext: "〔いまの状態と今後〕",
      tags: ["〔技術〕", "〔技術〕"],
      repoUrl: "https://github.com/supu1495/〔リポジトリ名〕",
    },
  },
];
