// 404 ページ（要件定義書 F-10・5.1：一言とトップへのリンク）
// ビルドで out/404.html になり、wrangler.jsonc の not_found_handling: "404-page" で
// 存在しない URL に 404 のステータスで返される。
// 試作に 404 ページは無いため、見た目は globals.css の色と余白だけで最小限にしている。
import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto max-w-[560px] px-(--pad) pt-[calc(var(--safe-t)+18vh)] pb-[calc(var(--safe-b)+24px)]">
      <p className="font-mono text-[11px] tracking-[0.3em] text-sub">404</p>
      {/* 読み上げで、このページが何かを最初に伝えるため、一言を見出しにする */}
      <h1 className="mt-4 font-head text-[15px] leading-[1.9] font-semibold">
        ページが見つかりませんでした。
      </h1>
      <p className="mt-6">
        <Link
          href="/"
          className="text-[14px] text-accent underline underline-offset-4"
        >
          トップへ戻る
        </Link>
      </p>
    </main>
  );
}
