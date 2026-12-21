// SongPlayer の中で使う、ブラウザで動く部品（'use client' は SongPlayer.tsx にだけ付ける）
// 音程バー（要件定義書 3.1・F-01・F-09。試作の .pitch と「採点バー」）。
// お手本のバーが右から流れ、青い声の線が判定ラインまでをなぞる。時刻は SongPlayer が draw(t) で渡す。
// 色は CSS 変数から読み、端末のライト・ダークが切り替わったら読み直して描き直す（再読み込みなし）
import { useCallback, useEffect, useImperativeHandle, useRef, type Ref } from "react";
import { TIMELINE, hzOf, voiceAt } from "@/lib/song-timeline";

/** SongPlayer から呼ぶ口 */
export type PitchHandle = {
  /** 時刻 t（秒）の 1 枚を描く */
  draw(t: number): void;
  /** 画面内にあるかを見張る要素 */
  element(): HTMLElement | null;
};

type Colors = { acc: string; rgb: string; bar: string; line: string };

// 見た目の値は試作と同じ
const PPS = 70; // 1 秒あたりに流れる幅（px）
const JUDGE = 0.32; // 判定ラインの位置（幅に対する割合。3.1.1）
const LO = -1.5; // 描く音の高さの範囲（半音）
const HI = 15.5;
const PAD_Y = 8; // 上下の余白（px）
const BAR_H = 6; // 音程バーの高さ（px）

function paint(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, c: Colors) {
  const { notes, total } = TIMELINE;
  const judgeX = Math.round(w * JUDGE);
  const top = PAD_Y;
  const bot = h - PAD_Y;
  const yOf = (n: number) => bot - ((n - LO) / (HI - LO)) * (bot - top);

  ctx.clearRect(0, 0, w, h);

  // お手本の音程バー（右から流れてくる）。前後の周も描いて、つなぎ目で途切れないようにする
  for (let k = -1; k <= 2; k++) {
    const base = Math.floor(t / total) * total + k * total;
    for (const { pitch, start, dur } of notes) {
      if (pitch === null) continue;
      const x0 = judgeX + (base + start - t) * PPS;
      const x1 = x0 + dur * PPS - 3;
      if (x1 < 0 || x0 > w) continue;
      // 判定ラインを通り過ぎたバーは差し色を薄く、これからのバーはグレー
      ctx.fillStyle = x1 < judgeX ? `rgba(${c.rgb},.35)` : c.bar;
      ctx.beginPath();
      ctx.roundRect(x0, yOf(pitch) - BAR_H / 2, x1 - x0, BAR_H, 3.5);
      ctx.fill();
    }
  }

  // 判定ライン
  ctx.fillStyle = c.line;
  ctx.fillRect(judgeX, 0, 1, h);

  // 歌った声の線（判定ラインより左）。休符の所で線を切る
  ctx.strokeStyle = c.acc;
  ctx.lineWidth = 2.2;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  let pen = false;
  for (let x = 0; x <= judgeX; x += 2) {
    const v = voiceAt(TIMELINE, t - (judgeX - x) / PPS);
    if (v === null) {
      pen = false;
      continue;
    }
    if (pen) ctx.lineTo(x, yOf(v));
    else {
      ctx.moveTo(x, yOf(v));
      pen = true;
    }
  }
  ctx.stroke();

  // いま判定ラインにある声の点
  const v = voiceAt(TIMELINE, t);
  if (v !== null) {
    ctx.fillStyle = c.acc;
    ctx.beginPath();
    ctx.arc(judgeX, yOf(v), 4, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** 周波数の表示。無音（休符）のときは「— Hz」 */
function hzText(t: number): string {
  const v = voiceAt(TIMELINE, t);
  return v === null ? "— Hz" : `${hzOf(v).toFixed(1)} Hz`;
}

export function PitchCanvas({ ref }: { ref?: Ref<PitchHandle> }) {
  const boxRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const hzRef = useRef<HTMLElement>(null);
  // 描くための材料。レンダーには使わないので ref に持つ
  const ctxRef = useRef<CanvasRenderingContext2D | null>(null);
  const colorsRef = useRef<Colors | null>(null);
  const sizeRef = useRef({ w: 0, h: 0 });
  const lastTRef = useRef<number | null>(null);

  // 時刻 t の 1 枚を描く。使うのは ref だけなので、関数は作り直さない
  const draw = useCallback((t: number) => {
    lastTRef.current = t;
    const canvas = canvasRef.current;
    const ctx = ctxRef.current;
    const colors = colorsRef.current;
    const { w, h } = sizeRef.current;
    if (!canvas || !ctx || !colors || w === 0 || h === 0) return;
    // 画素の数を表示の大きさ × 画素密度に合わせる（ブラウザの拡大でも密度が変わる）
    const dpr = window.devicePixelRatio || 1;
    const pw = Math.round(w * dpr);
    const ph = Math.round(h * dpr);
    if (canvas.width !== pw || canvas.height !== ph) {
      canvas.width = pw;
      canvas.height = ph;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    paint(ctx, w, h, t, colors);
    // 文字が変わったときだけ書き換える
    const hz = hzRef.current;
    const text = hzText(t);
    if (hz && hz.textContent !== text) hz.textContent = text;
  }, []);

  useImperativeHandle(ref, () => ({ draw, element: () => boxRef.current }), [draw]);

  // 色と大きさを読む。どちらかが変わったら、最後に描いた時刻で描き直す（止まっているときも）
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    ctxRef.current = canvas.getContext("2d");

    const redraw = () => {
      if (lastTRef.current !== null) draw(lastTRef.current);
    };
    const readColors = () => {
      const css = getComputedStyle(canvas);
      const get = (name: string) => css.getPropertyValue(name).trim();
      colorsRef.current = { acc: get("--accent"), rgb: get("--accent-rgb"), bar: get("--bar"), line: get("--line") };
    };
    readColors();

    // ライト・ダークの切り替え（F-09）
    const scheme = window.matchMedia("(prefers-color-scheme: dark)");
    const onScheme = () => {
      readColors();
      redraw();
    };
    scheme.addEventListener("change", onScheme);

    // 表示の大きさ（960px をまたぐと高さも 96px ↔ 132px に変わる）
    const ro = new ResizeObserver(([entry]) => {
      sizeRef.current = { w: entry.contentRect.width, h: entry.contentRect.height };
      redraw();
    });
    ro.observe(canvas);

    return () => {
      scheme.removeEventListener("change", onScheme);
      ro.disconnect();
    };
  }, [draw]);

  return (
    // 960px 以上は右の列の 2 行目に置き、下にそろえる。スマホ・タブレットは残りの高さの下端に寄せる
    <div ref={boxRef} className="mt-auto pt-[26px] pc:col-start-2 pc:row-start-2 pc:mt-0 pc:self-end pc:pt-0">
      <div className="border-y border-line">
        <canvas ref={canvasRef} aria-hidden="true" className="block h-24 w-full pc:h-[132px]" />
      </div>
      {/* 試作は薄い文字の色だが、読ませる文字なので補助の文字の色にする（4.1） */}
      <div className="mt-1.5 flex justify-between font-mono text-[10.5px] tracking-[0.06em] text-sub">
        <span>自作ツールのピッチ検出（イメージ）</span>
        {/* 毎フレーム変わる数字は読み上げさせない */}
        <b ref={hzRef} aria-hidden="true" className="font-normal text-accent tabular-nums">
          — Hz
        </b>
      </div>
    </div>
  );
}
