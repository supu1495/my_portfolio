"use client";

// 最初の画面の右側：音程バーと歌詞テロップ（要件定義書 3.1・F-01・F-02・4.4）
// 旋律の時計（lib/song-clock.ts）と描画の繰り返しを、ここで 1 つだけ持つ。
// 包む要素は作らず、中の部品が section の grid の子になる（960px 以上は右の列の 2〜4 行目）。
// 描くのは「画面内にある」かつ「タブが表示中」のときだけ。「視差効果を減らす」がオンのときは動かさず、1 枚だけ描く
import { useEffect, useRef, useState } from "react";
import { createSongClock } from "@/lib/song-clock";
import { PitchCanvas, type PitchHandle } from "./PitchCanvas";

/** 動きを止めるときに描く時刻（秒）。試作と同じ */
const STILL_TIME = 2.6;

export function SongPlayer() {
  // 時計は作った時点では 0 秒で止まっている。進め始めるのは画面に出たあと（下の useEffect）
  const [clock] = useState(createSongClock);
  const pitchRef = useRef<PitchHandle>(null);

  useEffect(() => {
    const pitch = pitchRef.current;
    if (!pitch) return;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    // いま画面内にある、見張っている要素
    const shown = new Set<Element>();
    let raf = 0;

    const render = (t: number) => {
      pitch.draw(t);
    };
    const frame = () => {
      render(clock.time());
      raf = requestAnimationFrame(frame);
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };
    // 動かすかどうかを決め直す。条件のどれかが変わるたびに呼ぶ
    const update = () => {
      if (motion.matches) {
        stop();
        render(STILL_TIME);
        return;
      }
      const run = shown.size > 0 && !document.hidden;
      if (run && raf === 0) raf = requestAnimationFrame(frame);
      else if (!run && raf !== 0) stop();
    };

    // 時計は画面外・タブ非表示の間も進める（試作どおり）。止めるのは描画だけ
    clock.play();

    const io = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) shown.add(entry.target);
        else shown.delete(entry.target);
      }
      update();
    });
    const target = pitch.element();
    if (target) io.observe(target);
    document.addEventListener("visibilitychange", update);
    motion.addEventListener("change", update);
    update();

    return () => {
      stop();
      io.disconnect();
      document.removeEventListener("visibilitychange", update);
      motion.removeEventListener("change", update);
      clock.pause();
    };
  }, [clock]);

  return <PitchCanvas ref={pitchRef} />;
}
