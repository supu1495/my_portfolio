// Works・Skills・Career・Contact に共通の枠（試作の .sec と .sec-h）
// スマホ・タブレットは見出しの下に中身を置き、960px 以上は左に見出し（スクロールで追従）、右に中身を置く（要件定義書 4.3）
import type { ReactNode } from "react";

type SectionProps = {
  /** ナビの行き先になる id */
  id: string;
  number: string;
  title: string;
  /** 見出しに添える日本語の副題 */
  sub: string;
  children?: ReactNode;
};

export function Section({ id, number, title, sub, children }: SectionProps) {
  return (
    <section
      id={id}
      className="pt-[34px] pb-2 pc:grid pc:grid-cols-[200px_minmax(0,1fr)] pc:gap-x-[clamp(40px,5vw,72px)] pc:pt-[72px] pc:pb-4"
    >
      <div className="flex items-baseline gap-2.5 border-b border-ink pb-2.5 pc:sticky pc:top-[calc(var(--nav-h)+24px)] pc:flex-col pc:items-start pc:gap-1 pc:self-start pc:border-t pc:border-b-0 pc:pt-3 pc:pb-0">
        <span className="font-mono text-[11px] tracking-[0.08em] text-accent">{number}</span>
        <h2 className="font-head text-[25px] leading-[1.2] font-extrabold pc:text-[32px]">{title}</h2>
        {/* 試作は薄い文字の色だが、コントラストが AA に届かないため補助の文字の色にする（4.1） */}
        <span className="ml-auto font-mono text-[11px] tracking-[0.1em] text-sub pc:ml-0">{sub}</span>
      </div>
      <div>{children}</div>
    </section>
  );
}
