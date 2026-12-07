// 仮のページ：配色とフォントが効いているかを確かめるためのもの。
// 最初の画面（About）の issue で差し替える。文言は試作（docs/prototype.html）から借りている。

const swatches = [
  { name: "bg", className: "bg-bg" },
  { name: "surface", className: "bg-surface" },
  { name: "surface-2", className: "bg-surface-2" },
  { name: "ink", className: "bg-ink" },
  { name: "sub", className: "bg-sub" },
  { name: "faint", className: "bg-faint" },
  { name: "line", className: "bg-line" },
  { name: "accent", className: "bg-accent" },
  { name: "bar", className: "bg-bar" },
];

export default function Home() {
  return (
    <main className="mx-auto max-w-[560px] px-(--pad) pt-[calc(var(--safe-t)+18px)] pb-[calc(var(--safe-b)+24px)] tab:max-w-[760px] pc:max-w-[1120px]">
      <p className="text-right font-mono text-[11px] tracking-[0.08em] text-sub">
        supu361.dev
      </p>

      <h1 className="mt-6 font-head text-[clamp(76px,23vw,120px)] leading-[1.05] font-extrabold tracking-[0.04em]">
        我逢人
      </h1>
      <p className="mt-1 font-mono text-[11px] tracking-[0.3em] text-sub">がほうじん</p>
      <p className="mt-4 font-head text-[15px] leading-[1.9] font-semibold">
        すべての出逢いが、いまの私をつくっている。
      </p>

      <p className="mt-6 text-[clamp(18px,5vw,23px)] font-black text-accent">
        はじめまして、Supu です。
      </p>

      <ul className="mt-8 grid grid-cols-3 gap-2 tab:grid-cols-5 pc:grid-cols-9">
        {swatches.map((s) => (
          <li key={s.name} className="border border-line">
            <div className={`h-10 ${s.className}`} />
            <p className="px-2 py-1 font-mono text-[10.5px] text-sub">{s.name}</p>
          </li>
        ))}
      </ul>
    </main>
  );
}
export const typeCheckProbe: number = "x";
