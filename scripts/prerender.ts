import * as fs from 'fs';
import * as path from 'path';
import katex from 'katex';
import { modules, chapterNames } from '../src/data/modules';
import { glossary, glossaryAreas } from '../src/data/glossary';
import { ABOUT_HTML, PRIVACY_HTML, PAGE_UPDATED, jpDate } from '../src/data/pages';
import { FIGURE_TABLE } from '../src/data/figures';
import { buildUsecaseHtml } from '../src/data/usecaseGuide';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { ExamGuide } from '../src/components/ExamGuide';

const DIST_DIR = path.resolve(process.cwd(), 'dist');
const INDEX_HTML_PATH = path.join(DIST_DIR, 'index.html');
const BASE_URL = 'https://study-apps.com/stats-g2';

// KaTeXでサーバーサイド描画（2026-08-04・O-2-6再監査：本サイトだけ$...$を削除する旧実装が残っていた）。
// stats-pre1/stats-g3と同じオプション・クラス名を使い、ハイドレーション後との見た目の一致を狙う。
function renderMath(formula: string, block: boolean): string {
  try {
    const html = katex.renderToString(formula, { displayMode: block, throwOnError: false, output: 'htmlAndMathml' });
    return block ? `<div class="math-block-container" style="margin:1rem 0"><div class="katex-display">${html}</div></div>` : `<span class="katex-inline">${html}</span>`;
  } catch {
    return formula;
  }
}

// クイズ問題文/選択肢内の$...$を実描画（2026-08-04・O-2-6再監査：クイズ抜粋だけ数式が未対応だった）。
function renderInlineMath(text: string): string {
  const tokens = text.split(/(\$\$[\s\S]+?\$\$|\$[^$\n]+\$)/g);
  return tokens
    .map((t) => {
      if (t.startsWith('$$') && t.endsWith('$$') && t.length >= 4) return renderMath(t.slice(2, -2), true);
      if (t.startsWith('$') && t.endsWith('$') && t.length >= 2) return renderMath(t.slice(1, -1), false);
      return t;
    })
    .join('');
}

// App.tsx内のJSX図（[[key]]でReact専用に描画されるSVG）を静的HTMLでも表示する（2026-07-30・O-2-6続報）。
// 固定座標・固定数式（seeded PRNGを含め props/state非依存）のもののみ複製。
// [[interactive:TYPE]]（真の動的スライダー）は対象外のまま（下のFIGURESに無いキーは従来どおり除去）。
function mulberryRnd(seed: number) {
  let s = seed;
  return () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
}
function samplingSvg(): string {
  const panels = [{ title: '単純無作為', cx: 8 }, { title: '層化', cx: 116 }, { title: 'クラスター', cx: 224 }];
  const pw = 96, py = 24, ph = 96;
  const rnd = mulberryRnd(3);
  let out = '';
  panels.forEach((p) => {
    out += `<text x="${p.cx + pw / 2}" y="16" text-anchor="middle" font-size="12" font-weight="700" fill="#33302c">${p.title}</text>`;
    out += `<rect x="${p.cx}" y="${py}" width="${pw}" height="${ph}" rx="6" fill="none" stroke="#c9c3ba" stroke-width="1" />`;
    if (p.title === '層化') { for (let b = 0; b < 3; b++) out += `<rect x="${p.cx}" y="${py + b * (ph / 3)}" width="${pw}" height="${ph / 3}" fill="${b % 2 ? '#0f766e' : '#dd5b2a'}" fill-opacity="0.06" />`; }
    if (p.title === 'クラスター') {
      for (let c = 0; c < 4; c++) { const gx = p.cx + 6 + (c % 2) * (pw / 2 - 2); const gy = py + 8 + Math.floor(c / 2) * (ph / 2 - 4); if (c === 1 || c === 2) out += `<rect x="${gx - 3}" y="${gy - 3}" width="40" height="38" rx="4" fill="#0f766e" fill-opacity="0.14" stroke="#0f766e" stroke-width="1.2" />`; }
    }
    for (let i = 0; i < 28; i++) {
      const dx = p.cx + 8 + rnd() * (pw - 16);
      const dy = py + 8 + rnd() * (ph - 16);
      let picked = false;
      if (p.title === '単純無作為') picked = rnd() < 0.28;
      else if (p.title === '層化') picked = rnd() < 0.28;
      else picked = (dx > p.cx + 6 && dx < p.cx + 6 + 40 && dy > py + 8 && dy < py + 8 + 38) || (dx > p.cx + pw / 2 + 2 && dy > py + ph / 2 - 1);
      out += `<circle cx="${dx.toFixed(1)}" cy="${dy.toFixed(1)}" r="2.4" fill="${picked ? '#0f766e' : '#c9c3ba'}" />`;
    }
  });
  return `<svg viewBox="0 0 328 140" role="img" aria-label="標本抽出法：単純無作為・層化・クラスターの違い" class="g2-fig-svg">${out}<text x="164" y="134" text-anchor="middle" font-size="12" fill="#615d59">濃い点＝標本に選ばれた個体</text></svg>`;
}
function timeseriesSvgG2(): string {
  const N = 48, x0 = 30, y0 = 16, plotW = 288, plotH = 116;
  const rnd = mulberryRnd(7);
  const raw: number[] = [];
  for (let t = 0; t < N; t++) raw.push(1 + 0.04 * t + 0.6 * Math.sin((2 * Math.PI * t) / 12) + (rnd() - 0.5) * 0.7);
  // 項数12の中心化移動平均（両端の項は半分の重み）。前後6点がそろう t だけを使います
  const ma: { t: number; v: number }[] = [];
  for (let t = 6; t < N - 6; t++) { let s = (raw[t - 6] + raw[t + 6]) / 2; for (let j = -5; j <= 5; j++) s += raw[t + j]; ma.push({ t, v: s / 12 }); }
  const all = raw.concat(ma.map(p => p.v)), mn = Math.min(...all), mx = Math.max(...all);
  const sx = (t: number) => x0 + (t / (N - 1)) * plotW;
  const sy = (v: number) => y0 + plotH - ((v - mn) / (mx - mn)) * plotH;
  const rawPoly = raw.map((v, t) => `${sx(t).toFixed(1)},${sy(v).toFixed(1)}`).join(' ');
  const maPoly = ma.map(({ t, v }) => `${sx(t).toFixed(1)},${sy(v).toFixed(1)}`).join(' ');
  const dots = raw.map((v, t) => `<circle cx="${sx(t)}" cy="${sy(v)}" r="1.7" fill="#8a857e" />`).join('');
  return `<svg viewBox="0 0 328 182" role="img" aria-label="時系列：ぎざぎざの生データと、なめらかな移動平均のトレンド線" class="g2-fig-svg">
    <line x1="${x0}" y1="${y0 + plotH}" x2="${x0 + plotW}" y2="${y0 + plotH}" stroke="#c9c3ba" stroke-width="1" />
    <polyline points="${rawPoly}" fill="none" stroke="#b7b1a8" stroke-width="1.3" />${dots}
    <polyline points="${maPoly}" fill="none" stroke="#0f766e" stroke-width="2.8" />
    <line x1="${x0}" y1="${y0 + plotH + 16}" x2="${x0 + 18}" y2="${y0 + plotH + 16}" stroke="#b7b1a8" stroke-width="1.3" />
    <text x="${x0 + 22}" y="${y0 + plotH + 19}" font-size="12" fill="#615d59">生データ（ノイズ）</text>
    <line x1="${x0 + 150}" y1="${y0 + plotH + 16}" x2="${x0 + 168}" y2="${y0 + plotH + 16}" stroke="#0f766e" stroke-width="2.8" />
    <text x="${x0 + 172}" y="${y0 + plotH + 19}" font-size="12" fill="#0b5a54">移動平均＝トレンド</text>
  </svg>`;
}
function zscoreSvg(): string {
  const gauss = (cx: number, hw: number, yb: number, ph: number) => { let pts = ''; for (let t = -3; t <= 3.0001; t += 0.25) { const x = cx + t * (hw / 3); const y = yb - ph * Math.exp(-(t * t) / 2); pts += `${x.toFixed(1)},${y.toFixed(1)} `; } return pts.trim(); };
  const yb = 96, ph = 60, hw = 66, mathCx = 96, engCx = 264;
  const markX = (cx: number, z: number) => cx + z * (hw / 3);
  const zticks = [-2, -1, 0, 1, 2].map((z) => { const x = 180 + z * 56; return `<line x1="${x}" y1="166" x2="${x}" y2="174" stroke="#8a857e" stroke-width="1" /><text x="${x}" y="186" text-anchor="middle" font-size="9" fill="#8a857e">${z > 0 ? `+${z}` : z}</text>`; }).join('');
  return `<svg viewBox="0 0 360 232" role="img" aria-label="標準化：平均と散らばりの違う数学と英語の得点を、共通のz尺度に載せて比較する" class="g2-fig-svg">
    <line x1="22" y1="${yb}" x2="170" y2="${yb}" stroke="#c9c3ba" stroke-width="1" /><line x1="190" y1="${yb}" x2="338" y2="${yb}" stroke="#c9c3ba" stroke-width="1" />
    <polyline points="${gauss(mathCx, hw, yb, ph)}" fill="#0f766e" fill-opacity="0.08" stroke="#0f766e" stroke-width="1.8" />
    <polyline points="${gauss(engCx, hw, yb, ph)}" fill="#dd5b2a" fill-opacity="0.08" stroke="#dd5b2a" stroke-width="1.8" />
    <text x="${mathCx}" y="20" text-anchor="middle" font-size="10.5" font-weight="700" fill="#0b5a54">数学</text><text x="${mathCx}" y="33" text-anchor="middle" font-size="9" fill="#615d59">平均60・SD10</text>
    <text x="${engCx}" y="20" text-anchor="middle" font-size="10.5" font-weight="700" fill="#b8461c">英語</text><text x="${engCx}" y="33" text-anchor="middle" font-size="9" fill="#615d59">平均70・SD5</text>
    <text x="${mathCx}" y="${yb + 12}" text-anchor="middle" font-size="8.5" fill="#8a857e">60</text><text x="${engCx}" y="${yb + 12}" text-anchor="middle" font-size="8.5" fill="#8a857e">70</text>
    <line x1="${markX(mathCx, 2)}" y1="${yb}" x2="${markX(mathCx, 2)}" y2="${yb - ph * Math.exp(-2)}" stroke="#0b5a54" stroke-width="1.4" stroke-dasharray="3 2" />
    <circle cx="${markX(mathCx, 2)}" cy="${yb}" r="3.2" fill="#0f766e" /><text x="${markX(mathCx, 2) + 2}" y="${yb - 6}" text-anchor="start" font-size="9.5" font-weight="700" fill="#0b5a54">80点</text>
    <line x1="${markX(engCx, 1)}" y1="${yb}" x2="${markX(engCx, 1)}" y2="${yb - ph * Math.exp(-0.5)}" stroke="#b8461c" stroke-width="1.4" stroke-dasharray="3 2" />
    <circle cx="${markX(engCx, 1)}" cy="${yb}" r="3.2" fill="#dd5b2a" /><text x="${markX(engCx, 1) + 2}" y="${yb - 6}" text-anchor="start" font-size="9.5" font-weight="700" fill="#b8461c">75点</text>
    <text x="180" y="132" text-anchor="middle" font-size="10" fill="#615d59">↓ z ＝ (得点 − 平均) ÷ SD で同じ物差しに ↓</text>
    <line x1="40" y1="170" x2="320" y2="170" stroke="#8a857e" stroke-width="1.4" />${zticks}
    <text x="324" y="173" text-anchor="start" font-size="9" fill="#8a857e">z</text>
    <circle cx="${180 + 2 * 56}" cy="170" r="4" fill="#0f766e" /><text x="${180 + 2 * 56}" y="158" text-anchor="middle" font-size="9.5" font-weight="700" fill="#0b5a54">数学 z=2</text>
    <circle cx="${180 + 1 * 56}" cy="170" r="4" fill="#dd5b2a" /><text x="${180 + 1 * 56}" y="158" text-anchor="middle" font-size="9.5" font-weight="700" fill="#b8461c">英語 z=1</text>
    <text x="180" y="210" text-anchor="middle" font-size="10.5" font-weight="700" fill="#33302c">同じ土俵なら 数学80(z=2) の方が相対的に上</text>
  </svg>`;
}
const FIGURES: Record<string, string> = {
  'sampling': `<figure class="g2-figure">${samplingSvg()}<figcaption class="g2-fig-cap"><strong>単純無作為抽出</strong>は母集団全体から等確率でばらばらに選ぶ。<strong>層化抽出</strong>は母集団を似た者どうしの層（例：年代）に分け、各層から選ぶことで偏りを抑える。<strong>クラスター抽出</strong>は母集団を集団（例：学校・地区）に分け、選ばれた集団を丸ごと調べる（コストは低いが精度は下がりやすい）。</figcaption></figure>`,
  'timeseries': `<figure class="g2-figure">${timeseriesSvgG2()}<figcaption class="g2-fig-cap">生データ（灰）は短期のノイズで上下にぎざぎざ揺れて、長期の傾向が見えにくい。周期12の季節の波をもつ月次データの作り物の例です。項数12の中心化移動平均（ティール）を取ると、季節の波とノイズがならされて、右肩上がりのトレンドが見えます。両端の6点ずつは前後のデータがそろわないので、線がありません。窓の幅を広げるほど平滑になるが、直近の変化への反応は遅くなる。</figcaption></figure>`,
  'zscore': `<figure class="g2-figure">${zscoreSvg()}<figcaption class="g2-fig-cap">平均も散らばりも違う数学（平均60・SD10）と英語（平均70・SD5）は、素点のままでは比べられない。各得点を z ＝ (得点 − 平均) ÷ SD に変換すると、どちらも「平均0・SD1」の共通の物差しに載る。数学80点は平均から2SD上（z=2）、英語75点は1SD上（z=1）なので、相対的には数学の方が上だとわかる。</figcaption></figure>`,
};

// 動く図（[[interactive:*]]）は、スクリプトの動かない環境や検索エンジン向けに、何が見える図かを短い文で置き換える。
const INTERACTIVE_NOTE: Record<string, string> = {
  normal: '【動く図（ブラウザ版で表示）】標本サイズ n のスライダーで、標本平均を標準化した分布が標準正規分布 N(0,1) に近づく様子を見る図です。',
  't-tail': '【動く図（ブラウザ版で表示）】自由度のスライダーで、t分布の裾の厚さが変わる図です。自由度が大きくなるほど標準正規分布に重なります。',
  't-test': '【動く図（ブラウザ版で表示）】自由度15のt分布に、工場の例の t＝1.5 と両側5%の臨界値 ±2.131 を重ねた図です。自由度と有意水準を変えられます。',
  regression: '【動く図（ブラウザ版で表示）】相関の強さのスライダーで、30点の散布図と最小二乗直線が変わり、その30点から計算した標本の r と R²（単回帰では r の2乗）が表示される図です。',
  chi2: '【動く図（ブラウザ版で表示）】自由度のスライダーで、カイ二乗分布の形が変わる図です。自由度が小さいと山が左に寄って右の裾が長く、大きくなるほど山が右へ移って左右対称に近づきます。',
  f: '【動く図（ブラウザ版で表示）】分子と分母の自由度のスライダーで、F分布の形が変わる図です。右の裾が長い非対称な分布で、自由度が大きくなるほど1のまわりに集まります。',
};

const esc = (t: string) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// 本文の1行を HTML にする。数式を先に取り出して、太字の中に数式があっても崩れないようにする
function inlineHtml(text: string): string {
  const math: string[] = [];
  const held = text.replace(/\$\$[\s\S]+?\$\$|\$[^$\n]+\$/g, (m) => {
    math.push(m.startsWith('$$') ? renderMath(m.slice(2, -2), true) : renderMath(m.slice(1, -1), false));
    return `\u0000${math.length - 1}\u0000`;
  });
  return esc(held)
    .replace(/\*\*([\s\S]+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\[([^\]\n]+)\]\(([^)\n]+)\)/g, '<a href="$2" style="color:#2563eb">$1</a>')
    .replace(/\u0000(\d+)\u0000/g, (_m, i) => math[Number(i)]);
}

// 本文の記法を、見出し・箇条書き・図のある HTML にする（画面の parseContent と同じ並び）。頁の題が h1 なので節は h2
function contentHtml(text: string): string {
  const out: string[] = [];
  let list: string[] = [];
  const flush = () => { if (list.length) out.push(`<ul style="padding-left:20px">${list.join('')}</ul>`); list = []; };
  for (const line of text.split('\n')) {
    const t = line.trim();
    if (t.startsWith('- ')) { list.push(`<li>${inlineHtml(t.slice(2))}</li>`); continue; }
    flush();
    if (!t) continue;
    if (/^-{3,}$/.test(t)) continue;
    const h = t.match(/^(#{2,4})\s+(.*)$/);
    if (h) { const lv = Math.max(2, h[1].length - 1); out.push(`<h${lv} style="font-size:${lv === 2 ? '1.25' : '1.05'}rem;margin:32px 0 10px">${inlineHtml(h[2])}</h${lv}>`); continue; }
    const fig = t.match(/^\[\[([a-z0-9-]+)\]\]$/);
    if (fig) { out.push(FIGURES[fig[1]] || FIGURE_TABLE[fig[1]] || ''); continue; }
    const inter = t.match(/^\[\[interactive:([a-z0-9-]+)\]\]$/);
    if (inter) { out.push(`<p style="color:#555;font-size:0.9rem">${INTERACTIVE_NOTE[inter[1]] ?? ''}</p>`); continue; }
    if (t.startsWith('⚠️')) { out.push(`<h3 style="font-size:1.05rem;margin:24px 0 8px">${inlineHtml(t.slice(2).trim())}</h3>`); continue; }
    const mark = t.match(/^(🎯|📖)\s*([\s\S]*)$/u);
    if (mark) { out.push(`<p style="border-left:3px solid #2563eb;background:#f8fafc;padding:10px 12px">${inlineHtml(mark[2])}</p>`); continue; }
    out.push(t.startsWith('$$') ? inlineHtml(t) : `<p>${inlineHtml(t)}</p>`);
  }
  flush();
  return out.join('\n');
}

console.log('--- Starting Static Site Generation (SSG) Pre-rendering ---');

if (!fs.existsSync(INDEX_HTML_PATH)) {
  console.error('Error: dist/index.html not found. Run "npm run build" first.');
  process.exit(1);
}

const templateHtml = fs.readFileSync(INDEX_HTML_PATH, 'utf-8');

// ── ルートindex.htmlに静的コンテンツを注入 ──────────
const moduleListHtml = modules.map(m =>
  `<li style="margin-bottom:12px"><a href="/stats-g2/${m.id}/" style="color:#2563eb;font-weight:600;text-decoration:none">${m.title}</a><br><span style="color:#555;font-size:0.9rem">${m.description}</span></li>`
).join('\n');

const rootStaticContent = `<div style="background:#eff6ff;border-bottom:1px solid #bfdbfe;padding:10px 16px;font-size:0.88rem;text-align:center;margin-bottom:16px;border-radius:6px;max-width:860px;margin-left:auto;margin-right:auto"><a href="https://study-apps.com/" style="color:#1e3a8a;text-decoration:none;font-weight:600">← study-apps.com 学習サイト集トップへ</a></div><article id="static-fallback" style="font-family:sans-serif;line-height:1.7;max-width:860px;margin:0 auto;padding:24px 16px">
  <h1 style="font-size:1.8rem;font-weight:700;border-bottom:2px solid #2563eb;padding-bottom:8px;margin-bottom:16px">統計検定 2級 学習リファレンス</h1>
  <p style="color:#444;margin-bottom:24px">統計検定2級の範囲を、図、最後まで解いた計算例、公的統計のデータで学べる学習サイトです。19のモジュールに、それぞれ10問の確認クイズがあります。</p>
  <h2 style="font-size:1.3rem;font-weight:700;margin-bottom:12px">学習モジュール一覧</h2>
  <ul style="list-style:none;padding:0">
${moduleListHtml}
  </ul>
  <nav style="margin-top:32px;border-top:1px solid #ddd;padding-top:16px;display:flex;gap:16px;flex-wrap:wrap">
    <a href="/stats-g2/glossary/" style="color:#2563eb">用語集</a>
    <a href="/stats-g2/guide/" style="color:#2563eb">試験ガイドと公式集</a>
    <a href="/stats-g2/usecase/" style="color:#2563eb">検定・分布の使い分けガイド</a>
    <a href="/stats-g2/about/" style="color:#2563eb">サイトについて</a>
    <a href="/stats-g2/privacy/" style="color:#2563eb;font-size:0.85rem">プライバシーポリシー</a>
  </nav>
  <p style="font-size:0.8rem;color:#888;margin-top:20px;border-top:1px solid #eee;padding-top:12px">※本サイトは個人による学習支援サイトであり、統計質保証推進協会・日本統計学会の公式サイトではありません。</p>
</article>`;

let rootIndexHtml = templateHtml.replace('<div id="root"></div>', `<div id="root">${rootStaticContent}</div>`);
const homeJsonLd = JSON.stringify({
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  'name': '統計検定 2級 学習リファレンス',
  'url': `${BASE_URL}/`,
  'description': '確率・確率分布・推定・検定・回帰分析をインタラクティブな図と数式で解説する統計検定2級対策サイト。',
  'inLanguage': 'ja'
});
rootIndexHtml = rootIndexHtml.replace('</head>', `<script type="application/ld+json">${homeJsonLd}</script>\n  </head>`);
fs.writeFileSync(INDEX_HTML_PATH, rootIndexHtml);

const subDirTemplateHtml = templateHtml
  .replace(/href="\.\/assets\//g, 'href="../assets/')
  .replace(/src="\.\/assets\//g, 'src="../assets/')
  .replace(/href="\.\/favicon.svg"/g, 'href="../favicon.svg"')
  .replace(/href="\.\/icons.svg"/g, 'href="../icons.svg"');

let generatedCount = 0;

for (const mod of modules) {
  const modDir = path.join(DIST_DIR, mod.id);
  if (!fs.existsSync(modDir)) {
    fs.mkdirSync(modDir, { recursive: true });
  }

  // 08-04・KaTeX SSR導入後はKaTeXのHTML出力が非常に冗長（1数式で数百字）なため、
  // 数式が多いモジュールでは旧来の8000字上限で本文後半が切り捨てられる実害が判明。
  // stats-pre1/stats-g3は同種の本文（mdToHtml）に上限を設けていない＝それに合わせて撤廃。
  const seoText = contentHtml(mod.content);
  const pageUrl = `${BASE_URL}/${mod.id}/`;
  const pageTitle = `${mod.title} | 統計検定 2級 学習リファレンス`;

  // クイズスニペット（最初の3問・静的HTMLにも本文として出す）
  const quizSnippet = mod.quiz.slice(0, 3).map((q, qi) => {
    const correctAnswer = q.options[q.correctAnswer];
    const qText = renderInlineMath(q.question).replace(/\*\*(.*?)\*\*/g, '$1');
    const aText = renderInlineMath(correctAnswer).replace(/\*\*(.*?)\*\*/g, '$1');
    return `<div style="margin-bottom:12px;padding:12px;background:#f8fafc;border-radius:6px;border-left:3px solid #2563eb">
  <p style="margin:0 0 6px;font-weight:600;color:#1e3a5f">Q${qi + 1}. ${qText}</p>
  <p style="margin:0;color:#444;font-size:0.92rem">A. ${aText}</p>
</div>`;
  }).join('\n');
  const quizSnippetHtml = `<section style="margin-top:28px">
  <h2 style="font-size:1.1rem;font-weight:700;margin-bottom:12px;color:#1e3a5f">確認クイズ（抜粋）</h2>
  ${quizSnippet}
  <p style="margin-top:12px;font-size:0.9rem;color:#555">残りの7問は、画面のクイズで解けます。</p>
</section>`;

  let modHtml = subDirTemplateHtml
    .replace('<title>統計検定 2級 学習リファレンス</title>', `<title>${pageTitle}</title>`)
    .replace('<meta name="description" content="統計検定2級の合格を目指す学習リファレンス。確率・確率分布・推定・検定・回帰分析をインタラクティブな図と数式で解説。" />', `<meta name="description" content="${mod.description}" />`)
    .replace('<meta property="og:title" content="統計検定 2級 学習リファレンス" />', `<meta property="og:title" content="${pageTitle}" />`)
    .replace('<meta property="og:description" content="確率・確率分布・推定・検定・回帰分析をインタラクティブな図と数式で解説する2級対策サイト。" />', `<meta property="og:description" content="${mod.description}" />`)
    .replace('<meta property="og:url" content="https://study-apps.com/stats-g2/" />', `<meta property="og:url" content="${pageUrl}" />`)
    .replace('<link rel="canonical" href="https://study-apps.com/stats-g2/" />', `<link rel="canonical" href="${pageUrl}" />`)
    .replace('<meta name="twitter:title" content="統計検定 2級 学習リファレンス" />', `<meta name="twitter:title" content="${pageTitle}" />`)
    .replace('<meta name="twitter:description" content="統計検定2級の合格を目指す学習リファレンス。確率・確率分布・推定・検定・回帰分析をインタラクティブな図と数式でわかりやすく解説。" />', `<meta name="twitter:description" content="${mod.description}" />`);

  const metaHtml = `<div style="margin-top:28px;border-top:1px solid #ddd;padding-top:12px;font-size:0.88rem;color:#555">${mod.sources ? `<h2 style="font-size:1rem;margin:0 0 6px">数字の出典</h2><ul style="padding-left:20px;margin:0 0 8px">${mod.sources.map((x) => `<li>${esc(x.use)}：<a href="${esc(x.url)}" style="color:#2563eb">${esc(x.name)}</a>（${esc(x.asof)}）</li>`).join('')}</ul>` : ''}<p style="margin:0">更新日：${jpDate(mod.updatedAt)}</p></div>`;
  const at = modules.indexOf(mod);
  const near = (m: (typeof modules)[number] | undefined, l: string) => (m ? `<a href="/stats-g2/${m.id}/" style="color:#2563eb">${l}：${m.title}</a>` : '');

  const seoContentHtml = `<div style="background:#eff6ff;border-bottom:1px solid #bfdbfe;padding:10px 16px;font-size:0.88rem;text-align:center;margin-bottom:16px;border-radius:6px;max-width:860px;margin-left:auto;margin-right:auto"><a href="https://study-apps.com/" style="color:#1e3a8a;text-decoration:none;font-weight:600">← study-apps.com 学習サイト集トップへ</a></div><article id="static-fallback" style="font-family:sans-serif;line-height:1.7;max-width:860px;margin:0 auto;padding:24px 16px">
  <nav style="margin-bottom:16px"><a href="/stats-g2/" style="color:#2563eb;text-decoration:none">← 学習リファレンス ホーム</a></nav>
  <h1 style="font-size:1.6rem;font-weight:700;border-bottom:2px solid #2563eb;padding-bottom:8px;margin-bottom:12px">${mod.title}</h1>
  <p style="color:#555;margin-bottom:20px;font-size:1.05rem">${mod.description}</p>
  <div style="color:#333">${seoText}</div>
  ${metaHtml}
  ${quizSnippetHtml}
  <nav style="margin-top:32px;border-top:1px solid #ddd;padding-top:16px;display:flex;gap:8px 20px;flex-wrap:wrap">
    ${near(modules[at - 1], '前')} ${near(modules[at + 1], '次')}
    <a href="/stats-g2/" style="color:#2563eb;text-decoration:none">← ホームへ戻る</a>
  </nav>
  <p style="font-size:0.8rem;color:#888;margin-top:20px;border-top:1px solid #eee;padding-top:12px">※本サイトは個人による学習支援サイトであり、統計質保証推進協会・日本統計学会の公式サイトではありません。</p>
</article>`;

  modHtml = modHtml.replace('<div id="root"></div>', `<div id="root">${seoContentHtml}</div>`);
  // O-2-10（2026-08-05）：下層ページにBreadcrumbListが欠落していた（LearningResourceのみ）。
  // stats-pre1の実装パターンに合わせ、ホーム→章→モジュールの3階層を追加。
  const modJsonLd = JSON.stringify([
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      'itemListElement': [
        { '@type': 'ListItem', 'position': 1, 'name': 'ホーム', 'item': `${BASE_URL}/` },
        { '@type': 'ListItem', 'position': 2, 'name': chapterNames[mod.chapter] ?? `第${mod.chapter}章`, 'item': `${BASE_URL}/` },
        { '@type': 'ListItem', 'position': 3, 'name': mod.title, 'item': pageUrl }
      ]
    },
    {
      '@context': 'https://schema.org',
      '@type': 'LearningResource',
      'name': mod.title,
      'description': mod.description,
      'url': pageUrl,
      'inLanguage': 'ja',
      'learningResourceType': 'Article',
      'dateModified': mod.updatedAt,
      'provider': { '@type': 'Organization', 'name': 'study-apps.com', 'url': 'https://study-apps.com' }
    }
  ]);
  modHtml = modHtml.replace('</head>', `<script type="application/ld+json">${modJsonLd}</script>\n  </head>`);

  fs.writeFileSync(path.join(modDir, 'index.html'), modHtml);
  generatedCount++;
}

const titleOf = (id: string) => modules.find((m) => m.id === id)!.title;
const glossaryTermsHtml = glossaryAreas.map((area, ai) =>
  `<h2 style="font-size:1.25rem;margin:32px 0 12px">${area}</h2>\n${glossary.filter((t) => t.area === ai).map((t) =>
    `<section id="glossary-${t.id}" style="margin-bottom:16px;padding-bottom:16px;border-bottom:1px solid #eee">
    <h3 style="font-size:1rem;color:#1e3a5f;margin:0">${t.term}</h3>
    <p style="margin:6px 0 0;color:#444">${inlineHtml(t.explanation)}</p>${t.formula ? `\n    <div style="margin:8px 0;overflow-x:auto">${renderMath(t.formula, false)}</div>` : ''}
    <p style="margin:6px 0 0;font-size:0.9rem">${t.modules.map((id) => `<a href="/stats-g2/${id}/" style="color:#2563eb;margin-right:12px">${titleOf(id)}</a>`).join('')}</p>
  </section>`).join('\n')}`
).join('\n');

// 試験ガイドは画面と同じ部品（ExamGuide）から作る。文面を2か所に持つと、片方だけ古くなるため。
// 画面では上にサイト名の h1 があるので見出しは h2 から。静的HTMLでは1段ずつ上げて、題を h1 にする。
const raiseHeadings = (html: string) => html.replace(/<(\/?)h([2-6])\b/g, (_m, c, n) => `<${c}h${Number(n) - 1}`);
const examGuideHtml = raiseHeadings(renderToStaticMarkup(createElement(ExamGuide)));

const TOP_BAR = '<div style="background:#eff6ff;border-bottom:1px solid #bfdbfe;padding:10px 16px;font-size:0.88rem;text-align:center;margin-bottom:16px;border-radius:6px;max-width:860px;margin-left:auto;margin-right:auto"><a href="https://study-apps.com/" style="color:#1e3a8a;text-decoration:none;font-weight:600">← study-apps.com 学習サイト集トップへ</a></div>';
const simplePage = (title: string, updated: string, html: string) => `${TOP_BAR}<article id="static-fallback" style="font-family:sans-serif;line-height:1.7;max-width:860px;margin:0 auto;padding:24px 16px">
  <nav style="margin-bottom:16px"><a href="/stats-g2/" style="color:#2563eb;text-decoration:none">← ホームへ戻る</a></nav>
  <h1 style="font-size:1.6rem;font-weight:700;border-bottom:2px solid #2563eb;padding-bottom:8px;margin-bottom:8px">${title}</h1>
  <p style="color:#555;font-size:0.9rem;margin-bottom:24px">最終更新：${jpDate(updated)}</p>
${raiseHeadings(html)}
  <p style="margin-top:32px"><a href="/stats-g2/" style="color:#2563eb">← ホームへ戻る</a></p>
</article>`;

const staticPageContents: Record<string, { title: string; description: string; bodyHtml: string }> = {
  glossary: {
    title: '用語集',
    description: '統計検定2級の出題範囲の用語を、短い計算例と、混同しやすい語との違いつきで説明します。関係するモジュールへのリンクもあります。',
    bodyHtml: `<div style="background:#eff6ff;border-bottom:1px solid #bfdbfe;padding:10px 16px;font-size:0.88rem;text-align:center;margin-bottom:16px;border-radius:6px;max-width:860px;margin-left:auto;margin-right:auto"><a href="https://study-apps.com/" style="color:#1e3a8a;text-decoration:none;font-weight:600">← study-apps.com 学習サイト集トップへ</a></div><article id="static-fallback" style="font-family:sans-serif;line-height:1.7;max-width:860px;margin:0 auto;padding:24px 16px">
  <nav style="margin-bottom:16px"><a href="/stats-g2/" style="color:#2563eb;text-decoration:none">← ホームへ戻る</a></nav>
  <h1 style="font-size:1.6rem;font-weight:700;border-bottom:2px solid #2563eb;padding-bottom:8px;margin-bottom:20px">用語集</h1>
  <p style="color:#555;margin-bottom:24px">2級の<a href="https://www.toukei-kentei.jp/hubfs/files/grade_range/grade2_hani_20181214.pdf" style="color:#2563eb">出題範囲表</a>（2018年12月14日版）の項目と、その計算に使う語を合わせて${glossary.length}項目載せています。それぞれに短い計算例か、混同しやすい語との違いを書きました。更新日：${jpDate(PAGE_UPDATED.glossary)}</p>
${glossaryTermsHtml}
</article>`
  },
  guide: {
    title: '試験ガイド',
    description: '統計検定2級の試験時間と合格基準、当日の持ち物、合格率の推移、出題範囲とモジュールの対応、全分野の公式集をまとめています。',
    bodyHtml: `<div style="background:#eff6ff;border-bottom:1px solid #bfdbfe;padding:10px 16px;font-size:0.88rem;text-align:center;margin-bottom:16px;border-radius:6px;max-width:860px;margin-left:auto;margin-right:auto"><a href="https://study-apps.com/" style="color:#1e3a8a;text-decoration:none;font-weight:600">← study-apps.com 学習サイト集トップへ</a></div><article id="static-fallback" style="font-family:sans-serif;line-height:1.7;max-width:860px;margin:0 auto;padding:24px 16px">
  <nav style="margin-bottom:16px"><a href="/stats-g2/" style="color:#2563eb;text-decoration:none">← ホームへ戻る</a></nav>
${examGuideHtml}

  <p style="margin-top:16px"><a href="/stats-g2/" style="color:#2563eb">← ホームへ戻る</a></p>
</article>`
  },
  usecase: {
    title: '検定・分布の使い分けガイド',
    description: '統計検定2級の範囲で、どんなデータ・問いにどの確率分布／推定・検定／回帰・分散分析を使うかを状況から逆引きできる早見表。二項・正規分布、t検定・カイ二乗検定・ANOVA・回帰の選び方を整理。',
    bodyHtml: buildUsecaseHtml('/stats-g2')
  },
  about: {
    title: 'サイトについて',
    description: '統計検定2級 学習リファレンスについて。サイトの目的・コンテンツ構成・利用方法を説明します。',
    bodyHtml: simplePage('サイトについて', PAGE_UPDATED.about, ABOUT_HTML)
  },
  privacy: {
    title: 'プライバシーポリシー',
    description: '統計検定2級 学習リファレンスのプライバシーポリシー。個人情報の取り扱いについて説明します。',
    bodyHtml: simplePage('プライバシーポリシー', PAGE_UPDATED.privacy, PRIVACY_HTML)
  }
};

for (const [page, config] of Object.entries(staticPageContents)) {
  const pageDir = path.join(DIST_DIR, page);
  if (!fs.existsSync(pageDir)) {
    fs.mkdirSync(pageDir, { recursive: true });
  }

  const pageUrl = `${BASE_URL}/${page}/`;
  const pageTitle = `${config.title} | 統計検定 2級 学習リファレンス`;

  let pageHtml = subDirTemplateHtml
    .replace('<title>統計検定 2級 学習リファレンス</title>', `<title>${pageTitle}</title>`)
    .replace('<meta name="description" content="統計検定2級の合格を目指す学習リファレンス。確率・確率分布・推定・検定・回帰分析をインタラクティブな図と数式で解説。" />', `<meta name="description" content="${config.description}" />`)
    .replace('<meta property="og:title" content="統計検定 2級 学習リファレンス" />', `<meta property="og:title" content="${pageTitle}" />`)
    .replace('<meta property="og:description" content="確率・確率分布・推定・検定・回帰分析をインタラクティブな図と数式で解説する2級対策サイト。" />', `<meta property="og:description" content="${config.description}" />`)
    .replace('<meta property="og:url" content="https://study-apps.com/stats-g2/" />', `<meta property="og:url" content="${pageUrl}" />`)
    .replace('<link rel="canonical" href="https://study-apps.com/stats-g2/" />', `<link rel="canonical" href="${pageUrl}" />`)
    .replace('<meta name="twitter:title" content="統計検定 2級 学習リファレンス" />', `<meta name="twitter:title" content="${pageTitle}" />`)
    .replace('<meta name="twitter:description" content="統計検定2級の合格を目指す学習リファレンス。確率・確率分布・推定・検定・回帰分析をインタラクティブな図と数式でわかりやすく解説。" />', `<meta name="twitter:description" content="${config.description}" />`);

  pageHtml = pageHtml.replace('<div id="root"></div>', `<div id="root">${config.bodyHtml}</div>`);

  const pageJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: config.title,
    description: config.description,
    url: pageUrl,
    inLanguage: 'ja',
    isPartOf: { '@type': 'WebSite', name: '統計検定 2級 学習リファレンス', url: `${BASE_URL}/` },
  };
  pageHtml = pageHtml.replace('</head>', `<script type="application/ld+json">${JSON.stringify(pageJsonLd)}</script>\n  </head>`);

  fs.writeFileSync(path.join(pageDir, 'index.html'), pageHtml);
  generatedCount++;
}

// ── sitemap.xml ──────────────────────────────────
// lastmod は中身を最後に変えた日。画面に出す更新日と同じ値（モジュールは m.updatedAt、ほかの頁は PAGE_UPDATED）を使う。

const moduleUrls = modules.map(m =>
  `  <url>\n    <loc>${BASE_URL}/${m.id}/</loc>\n    <lastmod>${m.updatedAt}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>0.8</priority>\n  </url>`
).join('\n');

const staticPages = ['glossary', 'guide', 'usecase', 'about', 'privacy'] as const;
const staticUrls = staticPages.map(p =>
  `  <url>\n    <loc>${BASE_URL}/${p}/</loc>\n    <lastmod>${PAGE_UPDATED[p]}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>0.6</priority>\n  </url>`
).join('\n');

const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${BASE_URL}/</loc>
    <lastmod>${PAGE_UPDATED.home}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
  </url>
${moduleUrls}
${staticUrls}
</urlset>`;

fs.writeFileSync(path.join(DIST_DIR, 'sitemap.xml'), sitemapXml);

// ── Legacy URL redirects (renamed modules) ────────
const legacyRedirects: { oldId: string; newId: string; hash?: string }[] = [
  { oldId: '4.4-proportion', newId: '4.4-two-sample' },
  { oldId: '4.3-two-sample', newId: '4.4-two-sample' },
  { oldId: 'cheatsheet', newId: 'guide', hash: '#formulas' }, // 公式集は試験ガイドへまとめた（2026-12-26）
];
for (const { oldId, newId, hash = '' } of legacyRedirects) {
  const legacyDir = path.join(DIST_DIR, oldId);
  if (!fs.existsSync(legacyDir)) fs.mkdirSync(legacyDir, { recursive: true });
  const newUrl = `${BASE_URL}/${newId}/`;
  fs.writeFileSync(path.join(legacyDir, 'index.html'), `<!doctype html>
<html lang="ja"><head>
<meta charset="UTF-8" />
<meta name="robots" content="noindex, follow" />
<link rel="canonical" href="${newUrl}" />
<meta http-equiv="refresh" content="0;url=${newUrl}${hash}" />
<title>ページが移動しました | 統計検定 2級 学習リファレンス</title>
<script>window.location.replace('${newUrl}${hash}');</script>
</head><body><p><a href="${newUrl}${hash}">こちらのページへ移動しました</a></p></body></html>`);
}

// ── Update deployed-ids.json ────────────────────────
// Records which module IDs are now live. The validator uses this to
// catch accidental removals before the next deploy.
const deployedIdsPath = path.join(process.cwd(), 'scripts', 'deployed-ids.json');
const deployedIdsData = {
  lastDeployedAt: new Date().toISOString().split('T')[0],
  ids: modules.map(m => m.id),
};
fs.writeFileSync(deployedIdsPath, JSON.stringify(deployedIdsData, null, 2) + '\n');

console.log(`✅ Generated ${generatedCount} static HTML files successfully!`);
console.log(`✅ Generated sitemap.xml with ${modules.length + staticPages.length + 1} URLs.`);

// 共有画像は public/ogp.png（scripts/generate-ogp.cjs で作る）。build が dist にそのまま写します。
