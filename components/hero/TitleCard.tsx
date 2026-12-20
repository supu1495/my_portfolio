// 最初の画面の左側：肩書き、見出し、座右の銘、プロフィール欄（要件定義書 3.1。試作の .title-card）
// 文言はすべて data/profile.ts から読む
import { Fragment } from "react";
import { PROFILE } from "@/data/profile";

export function TitleCard() {
  const { role, grad, heading, motto, credits } = PROFILE;

  return (
    // 960px 以上は左の列の 2〜4 行目をまたぎ、下にそろえる
    <div className="mt-2.5 pc:col-start-1 pc:row-span-3 pc:row-start-2 pc:mt-0 pc:self-end">
      <div className="font-mono text-[11px] tracking-[0.12em] text-accent">
        {role}
        <span className="ml-3 border-l border-line pl-3 tracking-[0.08em] text-sub">{grad}</span>
      </div>

      {/* 重ねた 2 つは飾り（版ずれの輪郭と塗り）なので、読み上げの対象から外す。見た目は globals.css の .title-mark */}
      <h1 className="title-mark">
        {heading}
        <span className="ol" aria-hidden="true">
          {heading}
        </span>
        <span className="lt" aria-hidden="true">
          {heading}
        </span>
      </h1>

      <div className="mt-3.5 font-mono text-[11px] text-sub">{motto.label}</div>
      <div className="mt-0.5 flex items-baseline gap-3">
        <span className="font-head text-[44px] leading-[1.2] font-extrabold pc:text-[52px]">{motto.word}</span>
        <span className="font-mono text-[11px] tracking-[0.3em] text-sub">{motto.reading}</span>
      </div>
      {/* 区切りごとに inline-block にして、言葉の途中で折り返さないようにする */}
      <p className="mt-2.5 font-head text-[15px] leading-[1.9] font-semibold pc:text-[17px]">
        {motto.gloss.map((phrase) => (
          <span key={phrase} className="inline-block">
            {phrase}
          </span>
        ))}
      </p>

      <dl className="mt-[22px] grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-[12.5px] pc:mt-7 pc:gap-x-[18px] pc:gap-y-2 pc:text-[13.5px]">
        {credits.map(({ label, value }) => (
          <Fragment key={label}>
            {/* 試作は薄い文字の色だが、コントラストが AA に届かないため補助の文字の色にする（4.1） */}
            <dt className="pt-0.5 font-mono text-[10.5px] tracking-[0.08em] text-sub">{label}</dt>
            <dd className="text-sub">{value}</dd>
          </Fragment>
        ))}
      </dl>
    </div>
  );
}
