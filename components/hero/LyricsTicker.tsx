// SongPlayer の中で使う、ブラウザで動く部品（'use client' は SongPlayer.tsx にだけ付ける）
// 歌詞テロップ（要件定義書 3.1・F-02。試作の .lyrics と「歌詞テロップ」）。
// 上段に偶数行、下段に奇数行を置き（上段は左寄せ、下段は右寄せ）、いまの行を左から青く色づける。
// 時刻は SongPlayer が update(t) で渡す。フレーズ k の音が判定ラインを通る間に、k 行目が色づく。
// 包む要素は作らず、歌詞欄と「1 / 6・もう一度」の 2 つが section の grid の子になる（960px 以上は右の列の 3・4 行目）。
//
// 読み上げ：歌詞の 6 行は .lyrics-static の <p> として常に HTML にあり、上から順に読まれる。
// 「視差効果を減らす」がオンのときと JavaScript が無いときは、この 6 行を見える形で静止して並べ、テロップと操作は隠す（globals.css の still）。
// 2 行のテロップは見た目だけのもの（aria-hidden）で、それを包む <button> が「次の歌詞へ」の操作になる（Enter・Space でも押せる）。
// 毎フレーム変わる値（色づいた幅 --w、塗り終わりの data-done）は、React を通さず ref から書き換える（style 属性を HTML に出さないため）
import { useCallback, useEffect, useImperativeHandle, useLayoutEffect, useRef, useState, type Ref } from "react";
import { TIMELINE, phraseIndexAt, phraseProgress } from "@/lib/song-timeline";

/** SongPlayer から呼ぶ口 */
export type LyricsHandle = {
  /** 時刻 t（秒）に合わせて、行を切り替え、色づける */
  update(t: number): void;
  /** 画面内にあるかを見張る要素 */
  element(): HTMLElement | null;
};

type LyricsTickerProps = {
  ref?: Ref<LyricsHandle>;
  /** 歌詞をタップしたとき：次の行の頭まで時計を進める */
  onNext(): void;
  /** 「もう一度」：時計を歌い出しに戻す */
  onReplay(): void;
};

const { phrases } = TIMELINE;

export function LyricsTicker({ ref, onNext, onReplay }: LyricsTickerProps) {
  // いまの行（0〜5）。変わるのは 1 周（約 25 秒）に 6 回だけなので state に持つ
  const [line, setLine] = useState(0);
  const pair = line - (line % 2);

  const areaRef = useRef<HTMLDivElement>(null);
  const topRef = useRef<HTMLSpanElement>(null);
  const bottomRef = useRef<HTMLSpanElement>(null);
  // 画面に出ている行（描き終わったあとに更新する）と、言葉の区切りが行の幅の何割にあるか
  const shownLineRef = useRef(0);
  const fracRef = useRef<number[] | null>(null);

  // いまの行で、言葉の区切りの位置を実際の文字幅で測る（英数字は仮名より細いため）。
  // 測れないとき（隠れていて幅が 0 など）は null にし、文字数の割合で代わりにする
  const measure = useCallback(() => {
    const k = shownLineRef.current;
    const el = k % 2 === 0 ? topRef.current : bottomRef.current;
    const textEl = el?.querySelector(".lyric-text");
    const node = textEl?.firstChild;
    const full = textEl?.getBoundingClientRect().width ?? 0;
    if (!node || node.nodeType !== Node.TEXT_NODE || full === 0) {
      fracRef.current = null;
      return;
    }
    const range = document.createRange();
    const frac = [0];
    for (const chunk of phrases[k].chunks) {
      range.setStart(node, 0);
      range.setEnd(node, chunk.c1);
      frac.push(range.getBoundingClientRect().width / full);
    }
    fracRef.current = frac;
  }, []);

  // 行が変わって描き終わったら、色づきを最初からにし、区切りを測り直す。
  // 下段の行に進んだときは、上段の行を塗り終わった状態にする
  useLayoutEffect(() => {
    shownLineRef.current = line;
    for (const el of [topRef.current, bottomRef.current]) {
      if (!el) continue;
      el.style.setProperty("--w", "0%");
      delete el.dataset.done;
    }
    if (line % 2 === 1 && topRef.current) topRef.current.dataset.done = "";
    measure();
  }, [line, measure]);

  // 大きさが変わったときと、フォントを読み終えたときも測り直す（フォントは後から届くことがあるため）
  useEffect(() => {
    const area = areaRef.current;
    if (!area) return;
    let alive = true;
    const ro = new ResizeObserver(() => measure());
    ro.observe(area);
    document.fonts.ready.then(() => {
      if (alive) measure();
    });
    return () => {
      alive = false;
      ro.disconnect();
    };
  }, [measure]);

  const update = useCallback((t: number) => {
    const k = phraseIndexAt(TIMELINE, t);
    if (k !== shownLineRef.current) {
      // 行の切り替えは React に任せ、色づけは描き終わった次のフレームから
      setLine(k);
      return;
    }
    const el = k % 2 === 0 ? topRef.current : bottomRef.current;
    if (!el) return;
    const p = phraseProgress(TIMELINE, k, t, fracRef.current ?? undefined);
    el.style.setProperty("--w", `${(p * 100).toFixed(1)}%`);
    if (p >= 1) el.dataset.done = "";
    else delete el.dataset.done;
  }, []);

  useImperativeHandle(ref, () => ({ update, element: () => areaRef.current }), [update]);

  const top = phrases[pair]?.text ?? "";
  const bottom = phrases[pair + 1]?.text ?? "";

  return (
    <>
      <div ref={areaRef} className="mt-[18px] pc:col-start-2 pc:row-start-3">
        {/* 歌詞（自己紹介）の 6 行。ふだんは見えないが読み上げられる */}
        <div className="lyrics-static">
          {phrases.map(({ text }) => (
            <p key={text}>{text}</p>
          ))}
        </div>
        <button type="button" className="lyrics" aria-label="次の歌詞へ" onClick={onNext}>
          <span ref={topRef} className="lyric lyric-top" aria-hidden="true">
            <span className="lyric-text">
              {top}
              <span className="lyric-fill">{top}</span>
            </span>
          </span>
          <span ref={bottomRef} className="lyric lyric-bottom" aria-hidden="true">
            <span className="lyric-text">
              {bottom}
              <span className="lyric-fill">{bottom}</span>
            </span>
          </span>
        </button>
      </div>

      {/* 試作は薄い文字の色だが、読ませる文字なので補助の文字の色にする（4.1）。
          「1 / 6」は見た目のテロップの位置なので読み上げさせない */}
      {/* 静止表示のとき（「視差効果を減らす」がオン・JavaScript が無い）は、操作できないので隠す */}
      <div className="flex items-center justify-between font-mono text-[10.5px] tracking-[0.05em] text-sub still:hidden pc:col-start-2 pc:row-start-4">
        <span aria-hidden="true">{`${line + 1} / ${phrases.length}`}</span>
        {/* 押せる高さを 44px にする（7 章）。inline-flex では ↺ のあとの空白が詰まるので、gap で半角 1 文字分あける。
            ↺ は記号の名前が読まれるので、読み上げから外す */}
        <button type="button" className="inline-flex min-h-11 items-center gap-[1ch] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent" onClick={onReplay}>
          <span aria-hidden="true">↺</span> もう一度
        </button>
      </div>
    </>
  );
}
