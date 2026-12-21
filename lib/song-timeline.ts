// SONG（data/song.ts）から、音程バーの並びと、行・言葉のまとまりごとの時間を作る（要件定義書 3.1・F-01）
// 画面の部品から切り離した計算だけを置く。音程バー・歌詞テロップ・入りの演出が同じ結果を使う。
// 時刻 t は旋律の時計の秒数（lib/song-clock.ts）。1 周を超えた値や負の値も受け取り、1 周の中に折り返して扱う
import { SONG, TEMPO, type Phrase } from "@/data/song";

/** 音程バー 1 本。pitch は半音（0 = C4）、null は休符。start・dur は秒 */
export type Note = { pitch: number | null; start: number; dur: number };

/** 言葉のまとまり 1 つの時間と、行の中での文字の位置（c0 から c1 の手前まで） */
export type ChunkTiming = { text: string; start: number; end: number; c0: number; c1: number };

/** 歌詞 1 行（フレーズ）の時間。len は行の文字数 */
export type PhraseTiming = { text: string; start: number; end: number; len: number; chunks: ChunkTiming[] };

export type Timeline = { notes: Note[]; phrases: PhraseTiming[]; total: number };

/** SONG から音程バーの並び・行ごとの時間・1 周の長さを作る。tempo は 1 拍の秒数 */
export function buildTimeline(song: readonly Phrase[], tempo: number): Timeline {
  const notes: Note[] = [];
  const phrases: PhraseTiming[] = [];
  let clock = 0;

  for (const { chunks, rest } of song) {
    const phrase: PhraseTiming = { text: "", start: clock, end: clock, len: 0, chunks: [] };
    for (const [text, pitch, beats] of chunks) {
      const dur = beats * tempo;
      notes.push({ pitch, start: clock, dur });
      // 文字数は UTF-16 の単位で数える。歌詞テロップが Range で文字の幅を測るときの位置と合わせるため
      phrase.chunks.push({ text, start: clock, end: clock + dur, c0: phrase.len, c1: phrase.len + text.length });
      phrase.text += text;
      phrase.len += text.length;
      clock += dur;
    }
    phrase.end = clock;
    phrases.push(phrase);
    // 行のあとの休符
    const restDur = rest * tempo;
    notes.push({ pitch: null, start: clock, dur: restDur });
    clock += restDur;
  }

  return { notes, phrases, total: clock };
}

/** この曲の時間。全体で約 25 秒 */
export const TIMELINE: Timeline = buildTimeline(SONG, TEMPO);

/** 時刻を 1 周の中（0 以上 total 未満）に折り返す */
export function wrapTime(tl: Timeline, t: number): number {
  return ((t % tl.total) + tl.total) % tl.total;
}

/** 時刻 t に鳴っている音の番号と、その音の中での進み具合（0〜1） */
export function noteAt(tl: Timeline, t: number): { index: number; local: number } {
  const tm = wrapTime(tl, t);
  for (let i = 0; i < tl.notes.length; i++) {
    const { start, dur } = tl.notes[i];
    if (tm < start + dur) return { index: i, local: (tm - start) / dur };
  }
  return { index: 0, local: 0 };
}

/**
 * 歌った声の高さ（半音）。休符のあいだは null。
 * 音の頭で前の音からずり上げ、伸ばしているところでビブラートをかけ、全体を少し揺らす（試作と同じ式）
 */
export function voiceAt(tl: Timeline, t: number): number | null {
  const { index, local } = noteAt(tl, t);
  const pitch = tl.notes[index].pitch;
  if (pitch === null) return null;
  const prev = tl.notes[index - 1]?.pitch ?? pitch;
  const g = Math.min(1, local * 5);
  const glide = prev + (pitch - prev) * (1 - Math.pow(1 - g, 3));
  const vibrato = local > 0.4 ? Math.sin(t * 33) * 0.25 * (local - 0.4) : 0;
  return glide + vibrato + Math.sin(t * 5.3) * 0.08;
}

/** 半音（0 = C4）を周波数（Hz）にする */
export function hzOf(semitone: number): number {
  return 261.63 * Math.pow(2, semitone / 12);
}

/** 時刻 t がどの行にあるか。行のあとの休符の間は、その行のまま */
export function phraseIndexAt(tl: Timeline, t: number): number {
  const tm = wrapTime(tl, t);
  let k = 0;
  for (let j = 0; j < tl.phrases.length; j++) if (tm >= tl.phrases[j].start) k = j;
  return k;
}

/** 次の行の頭（最後の行のあとは 1 周目の頭）まで、あと何秒か。歌詞をタップしたときに時計を進める量 */
export function secondsToNextPhrase(tl: Timeline, t: number): number {
  const tm = wrapTime(tl, t);
  const next = tl.phrases.find((p) => p.start > tm + 0.01);
  return (next ? next.start : tl.total) - tm;
}

/**
 * 行 k が、時刻 t までに行の幅の何割まで色づいているか（0〜1）。
 * いま判定ラインにある言葉のまとまりの中では、時間に沿って伸ばす。
 * frac は言葉の区切りが行の幅の何割にあるかを実際の文字幅で測ったもの（frac[0] = 0、frac[j + 1] = j 番目のまとまりの終わり）。
 * 測れていないときは文字数の割合で代わりにする
 */
export function phraseProgress(tl: Timeline, k: number, t: number, frac?: readonly number[]): number {
  const tm = wrapTime(tl, t);
  const phrase = tl.phrases[k];
  for (let j = 0; j < phrase.chunks.length; j++) {
    const c = phrase.chunks[j];
    const a = frac?.[j] ?? c.c0 / phrase.len;
    const b = frac?.[j + 1] ?? c.c1 / phrase.len;
    if (tm < c.start) return a;
    if (tm < c.end) return a + ((b - a) * (tm - c.start)) / (c.end - c.start);
  }
  return 1;
}
