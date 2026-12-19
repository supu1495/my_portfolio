// ビルド後に動かすスクリプト（issue #5・要件定義書 8.1）
// out/ の HTML からインラインスクリプトを集めて SHA-256 を計算し、
// out/_headers の CSP にある目印をそのハッシュの並びに置き換える。
// 静的書き出しでは nonce が使えないため、'unsafe-inline' の代わりにハッシュで許可する。
// 依存パッケージは使わず、Node 標準のモジュールだけで書く。
import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const OUT_DIR = "out";
const HEADERS_FILE = join(OUT_DIR, "_headers");
// public/_headers の CSP に書いてある目印。ここをハッシュの並びに置き換える
const PLACEHOLDER = "'__INLINE_SCRIPT_HASHES__'";
// Cloudflare の _headers は 1 行 2,000 文字まで（行頭の空白・ヘッダー名を含む）
const LINE_LIMIT = 2000;
const LINE_WARN = 1800;

// JavaScript として実行される type の値。これ以外（application/json など）は実行されず CSP の対象外
const JS_TYPES = new Set([
  "",
  "module",
  "text/javascript",
  "application/javascript",
]);

function fail(message) {
  console.error(`[csp-hash] エラー: ${message}`);
  process.exit(1);
}

// 属性の文字列から、指定した属性があるか・その値を取り出す
function getAttr(attrs, name) {
  const match = new RegExp(
    `(?:^|\\s)${name}(?:\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s"'>]+)))?(?=\\s|$)`,
    "i",
  ).exec(attrs);
  if (!match) return null;
  return match[1] ?? match[2] ?? match[3] ?? "";
}

function sha256(text) {
  return `'sha256-${createHash("sha256").update(text, "utf8").digest("base64")}'`;
}

if (!existsSync(OUT_DIR)) fail(`${OUT_DIR}/ がありません。先に next build を実行してください`);

const htmlFiles = readdirSync(OUT_DIR, { recursive: true })
  .map(String)
  .filter((file) => file.endsWith(".html"))
  .sort();
if (htmlFiles.length === 0) fail(`${OUT_DIR}/ に HTML がありません`);

const hashes = new Set();
const styleReport = [];

for (const file of htmlFiles) {
  const html = readFileSync(join(OUT_DIR, file), "utf8");

  // インラインスクリプトを集める。本文は加工しない（ブラウザはタグの間の文字列をそのままハッシュにする）
  const scriptPattern = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi;
  let matched = 0;
  let inline = 0;
  for (const [, attrs, body] of html.matchAll(scriptPattern)) {
    matched += 1;
    if (getAttr(attrs, "src") !== null) continue; // 外部ファイルは 'self' で許可される
    const type = (getAttr(attrs, "type") ?? "").trim().toLowerCase();
    if (!JS_TYPES.has(type)) continue;
    inline += 1;
    hashes.add(sha256(body));
  }

  // 正規表現で取りこぼしていないかを、開きタグの数と照らして確かめる
  const opened = (html.match(/<script\b/gi) ?? []).length;
  if (opened !== matched) {
    fail(`${file}: <script の数（${opened}）と取り出せた数（${matched}）が合いません`);
  }

  // style-src を決める材料として、<style> 要素と style 属性の場所を数える
  const lines = html.split("\n");
  const locate = (pattern) => {
    const found = [];
    lines.forEach((line, i) => {
      for (const m of line.matchAll(pattern)) {
        found.push({ line: i + 1, column: m.index + 1, text: m[0].slice(0, 80) });
      }
    });
    return found;
  };
  const styleElements = locate(/<style\b[^>]*>/gi);
  const styleAttrs = locate(/\sstyle\s*=\s*("[^"]*"|'[^']*')/gi);
  styleReport.push({ file, inline, styleElements, styleAttrs });
}

if (!existsSync(HEADERS_FILE)) fail(`${HEADERS_FILE} がありません（public/_headers がコピーされていません）`);
const headers = readFileSync(HEADERS_FILE, "utf8");
const occurrences = headers.split(PLACEHOLDER).length - 1;
if (occurrences !== 1) {
  fail(`${HEADERS_FILE} の目印 ${PLACEHOLDER} は 1 か所のはずですが、${occurrences} か所あります`);
}

// 並べ替えて、中身が同じなら毎回同じ出力にする
const hashList = [...hashes].sort();
if (hashList.length === 0) fail("インラインスクリプトが 1 つも見つかりません（抽出の失敗を疑ってください）");
const updated = headers.replace(PLACEHOLDER, hashList.join(" "));

const cspLine = updated.split("\n").find((line) => /^\s*Content-Security-Policy\s*:/i.test(line));
for (const line of updated.split("\n")) {
  if (line.length > LINE_LIMIT) {
    fail(`${HEADERS_FILE} に ${LINE_LIMIT} 文字を超える行があります（${line.length} 文字）: ${line.slice(0, 60)}…`);
  }
}

writeFileSync(HEADERS_FILE, updated);

console.log(`[csp-hash] HTML ${htmlFiles.length} 件・ハッシュ ${hashList.length} 件を ${HEADERS_FILE} に書き込みました`);
if (cspLine) {
  const length = cspLine.length;
  console.log(`[csp-hash] CSP の行の文字数: ${length} / ${LINE_LIMIT}`);
  if (length > LINE_WARN) {
    console.warn(`[csp-hash] 警告: CSP の行が ${LINE_WARN} 文字を超えました。上限に近づいています`);
  }
}

console.log("[csp-hash] スタイルの報告（style-src の判断用）");
for (const { file, inline, styleElements, styleAttrs } of styleReport) {
  console.log(`  ${file}: インラインスクリプト ${inline}・<style> ${styleElements.length}・style 属性 ${styleAttrs.length}`);
  for (const { line, column, text } of [...styleElements, ...styleAttrs]) {
    console.log(`    ${line}:${column} ${text}`);
  }
}
