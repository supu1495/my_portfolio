// 1 ページの本体。上から About（最初の画面）→ Works → Skills → Career → Contact → フッターの順に並べる（要件定義書 3 章）
import { Section } from "@/components/Section";
import { SongPlayer } from "@/components/hero/SongPlayer";
import { TitleCard } from "@/components/hero/TitleCard";
import { PROFILE } from "@/data/profile";

export default function Home() {
  return (
    <>
      {/* 最初の画面（3.1）。スマホ・タブレットは 1 列で画面の高さいっぱい。
          960px 以上は 2 列 4 行にし、1 行目の全幅に右上の表記、左の 2〜4 行目に TitleCard、
          右の 2〜4 行目に上から音程バー・歌詞・「もう一度」を置く（試作の grid-template-areas と同じ配置） */}
      <section
        id="about"
        className="wrap flex min-h-[calc(100svh-var(--nav-h)-var(--safe-b))] flex-col pt-[calc(var(--safe-t)+18px)] pb-[18px] pc:grid pc:min-h-[min(100svh,880px)] pc:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] pc:grid-rows-[auto_1fr_auto_auto] pc:gap-x-[clamp(40px,5vw,80px)] pc:pt-[calc(var(--nav-h)+28px)] pc:pb-14"
      >
        <div className="text-right font-mono text-[11px] tracking-[0.08em] text-sub pc:col-span-2">
          {PROFILE.site}
        </div>
        <TitleCard />
        {/* 音程バーと歌詞。同じ時計で動くので、1 つのクライアント部品にまとめる */}
        <SongPlayer />
      </section>

      <main className="wrap">
        <Section id="works" number="01" title="Works" sub="制作物" />
        <Section id="skills" number="02" title="Skills" sub="技術" />
        <Section id="career" number="03" title="Career" sub="経歴" />
        <Section id="contact" number="04" title="Contact" sub="連絡先" />
      </main>

      {/* 中身はフッターの issue で入れる（3.6） */}
      <footer className="wrap" />
    </>
  );
}
