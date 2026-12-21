// 旋律の時計（要件定義書 3.1・3.1.1・F-01）
// 音程バーと歌詞テロップが同じ時計を見るので、歌詞をタップすると音程バーも同じ時刻に進む。
// 作った時点では 0 秒で止まっている。performance.now() は play() などを呼んだときに初めて読むので、
// レンダー中に作ってもサーバーの HTML とブラウザの最初の描画は変わらない。時刻を進めるのは画面に出たあと（useEffect の中）で play() を呼ぶ。
// 返す秒数は 1 周（約 25 秒）で折り返さない。折り返しは lib/song-timeline.ts の側で行う

export type SongClock = {
  /** いまの時刻（秒） */
  time(): number;
  /** 時刻を sec 秒に合わせる。動いているときはそこから進み続ける */
  seek(sec: number): void;
  /** いまの時刻で止める */
  pause(): void;
  /** 止めた時刻から進める */
  play(): void;
  readonly playing: boolean;
};

/** now はミリ秒を返す関数。ふだんは performance.now を使う */
export function createSongClock(now: () => number = () => performance.now()): SongClock {
  let playing = false;
  // 止まっているときの時刻（秒）
  let pausedAt = 0;
  // 動いているとき、0 秒だった瞬間の now()（ミリ秒）
  let origin = 0;

  const time = () => (playing ? (now() - origin) / 1000 : pausedAt);

  return {
    time,
    seek(sec) {
      if (playing) origin = now() - sec * 1000;
      else pausedAt = sec;
    },
    pause() {
      if (!playing) return;
      pausedAt = time();
      playing = false;
    },
    play() {
      if (playing) return;
      origin = now() - pausedAt * 1000;
      playing = true;
    },
    get playing() {
      return playing;
    },
  };
}
