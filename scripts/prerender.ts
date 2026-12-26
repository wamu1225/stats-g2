import * as fs from 'fs';
import * as path from 'path';
import katex from 'katex';
import { modules, chapterNames } from '../src/data/modules';
import { comprehensiveQuizQuestions } from '../src/data/comprehensiveQuiz';
import { ABOUT_HTML, PRIVACY_HTML, PAGE_UPDATED, FOOTER_NOTE, FOOTER_LINKS, SERIES_LINKS, jpDate } from '../src/data/pages';
import { FIGURE_TABLE } from '../src/data/figures';
import { AD_FREE, BASE_URL, MOVED, PAGES, metaOf, type PageKey } from '../src/data/meta';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { ExamGuide } from '../src/components/ExamGuide';

const DIST_DIR = path.resolve(process.cwd(), 'dist');
const INDEX_HTML_PATH = path.join(DIST_DIR, 'index.html');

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
      return esc(t);
    })
    .join('');
}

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
    if (fig) { out.push(FIGURE_TABLE[fig[1]] || ''); continue; }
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

const TOP_BAR = '<div style="background:#eff6ff;border-bottom:1px solid #bfdbfe;padding:10px 16px;font-size:0.88rem;text-align:center;margin-bottom:16px;border-radius:6px;max-width:860px;margin-left:auto;margin-right:auto"><a href="https://study-apps.com/" style="color:#1e3a8a;text-decoration:none;font-weight:600">← 統計検定の学習サイト（3級・2級・準1級）の一覧へ</a></div>';

// 頁の下の欄。画面の footer と同じ文とリンク
const footerLink = (l: { label: string; href: string }) => `<a href="${l.href}" style="color:#2563eb">${l.label}</a>`;
const FOOTER = `<footer style="font-size:0.8rem;color:#615d59;margin-top:24px;border-top:1px solid #ddd;padding-top:12px">
    <p style="margin:0 0 8px">${FOOTER_NOTE}</p>
    <p style="margin:0 0 4px;display:flex;flex-wrap:wrap;gap:4px 16px">${[{ label: 'サイトについて', href: '/stats-g2/about/' }, { label: 'プライバシーポリシー', href: '/stats-g2/privacy/' }, ...FOOTER_LINKS].map(footerLink).join(' ')}</p>
    <p style="margin:0;display:flex;flex-wrap:wrap;gap:4px 16px">${SERIES_LINKS.map(footerLink).join(' ')}</p>
  </footer>`;

// 広告のコードを取り除く（操作だけの頁と、運営の説明の頁に使う）
const withoutAds = (html: string) => {
  const out = html.replace(/\s*<script async src="https:\/\/pagead2\.googlesyndication\.com\/[^"]*"\s+crossorigin="anonymous"><\/script>/, '');
  if (out === html || out.includes('googlesyndication')) throw new Error('広告のコードを外せません。index.html の書き方を確かめてください');
  return out;
};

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

const rootStaticContent = `${TOP_BAR}<article id="static-fallback" style="font-family:sans-serif;line-height:1.7;max-width:860px;margin:0 auto;padding:24px 16px">
  <h1 style="font-size:1.8rem;font-weight:700;border-bottom:2px solid #2563eb;padding-bottom:8px;margin-bottom:16px">統計検定 2級 学習リファレンス</h1>
  <p style="color:#444;margin-bottom:24px">統計検定2級の範囲を、図、最後まで解いた計算例、公的統計のデータで学べる学習サイトです。19のモジュールに、それぞれ10問の確認クイズがあります。</p>
  <h2 style="font-size:1.3rem;font-weight:700;margin-bottom:12px">学習モジュール一覧</h2>
  <ul style="list-style:none;padding:0">
${moduleListHtml}
  </ul>
  <nav style="margin-top:32px;border-top:1px solid #ddd;padding-top:16px;display:flex;gap:16px;flex-wrap:wrap">
    <a href="/stats-g2/guide/" style="color:#2563eb">試験ガイドと検定の選び方</a>
    <a href="/stats-g2/quiz/" style="color:#2563eb">全範囲クイズ</a>
  </nav>
  ${FOOTER}
</article>`;

let rootIndexHtml = withMeta('', templateHtml).replace('<div id="root"></div>', `<div id="root">${rootStaticContent}</div>`);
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

/** 題・説明・canonical などを、頁ごとの値（src/data/meta.ts）に差し替える。1つでも見つからなければ止める */
function withMeta(key: string, template: string): string {
  const m = metaOf(key);
  const attr = (v: string) => esc(v).replace(/"/g, '&quot;');
  const rules: [RegExp, string][] = [
    [/<title>[^<]*<\/title>/, `<title>${esc(m.title)}</title>`],
    [/<link rel="canonical" href="[^"]*" \/>/, `<link rel="canonical" href="${m.url}" />`],
    [/<meta property="og:url" content="[^"]*" \/>/, `<meta property="og:url" content="${m.url}" />`],
    ...['property="og:title"', 'name="twitter:title"'].map((k): [RegExp, string] => [new RegExp(`<meta ${k} content="[^"]*" />`), `<meta ${k} content="${attr(m.title)}" />`]),
    ...['name="description"', 'property="og:description"', 'name="twitter:description"'].map((k): [RegExp, string] => [new RegExp(`<meta ${k} content="[^"]*" />`), `<meta ${k} content="${attr(m.description)}" />`]),
  ];
  let html = template;
  for (const [re, to] of rules) {
    if (!re.test(html)) throw new Error(`index.html に ${re} が見つかりません`);
    html = html.replace(re, () => to);
  }
  return m.noindex ? html.replace('</title>', '</title>\n    <meta name="robots" content="noindex, follow" />') : html;
}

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

  // クイズスニペット（最初の3問・静的HTMLにも本文として出す）
  const quizSnippet = mod.quiz.slice(0, 3).map((q, qi) => {
    const inline = (s: string) => renderInlineMath(s).replace(/\*\*(.*?)\*\*/g, '$1');
    return `<div style="margin-bottom:12px;padding:12px;background:#f8fafc;border-radius:6px;border-left:3px solid #2563eb">
  <p style="margin:0 0 6px;font-weight:600;color:#1e3a5f">Q${qi + 1}. ${inline(q.question)}</p>
  <ol style="margin:0 0 8px;padding-left:24px;color:#444;font-size:0.92rem">${q.options.map((o) => `<li>${inline(o)}</li>`).join('')}</ol>
  <details><summary style="font-size:0.92rem">答えと解説</summary><p style="margin:6px 0 0;color:#444;font-size:0.92rem"><strong>正解は${q.correctAnswer + 1}番。</strong>${inline(q.explanation)}</p></details>
</div>`;
  }).join('\n');
  const quizSnippetHtml = `<section style="margin-top:28px">
  <h2 style="font-size:1.1rem;font-weight:700;margin-bottom:12px;color:#1e3a5f">確認クイズ（抜粋）</h2>
  ${quizSnippet}
  <p style="margin-top:12px;font-size:0.9rem;color:#555">残りの7問は、画面のクイズで解けます。</p>
</section>`;

  let modHtml = withMeta(mod.id, subDirTemplateHtml);

  const metaHtml = `<div style="margin-top:28px;border-top:1px solid #ddd;padding-top:12px;font-size:0.88rem;color:#555">${mod.sources ? `<h2 style="font-size:1rem;margin:0 0 6px">数字の出典</h2><ul style="padding-left:20px;margin:0 0 8px">${mod.sources.map((x) => `<li>${esc(x.use)}：<a href="${esc(x.url)}" style="color:#2563eb">${esc(x.name)}</a>（${esc(x.asof)}）</li>`).join('')}</ul>` : ''}<p style="margin:0">更新日：${jpDate(mod.updatedAt)}</p></div>`;
  const at = modules.indexOf(mod);
  const near = (m: (typeof modules)[number] | undefined, l: string) => (m ? `<a href="/stats-g2/${m.id}/" style="color:#2563eb">${l}：${m.title}</a>` : '');

  const seoContentHtml = `${TOP_BAR}<article id="static-fallback" style="font-family:sans-serif;line-height:1.7;max-width:860px;margin:0 auto;padding:24px 16px">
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
  ${FOOTER}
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

// 試験ガイドは画面と同じ部品（ExamGuide）から作る。文面を2か所に持つと、片方だけ古くなるため。
const examGuideHtml = renderToStaticMarkup(createElement(ExamGuide));

const simplePage = (title: string, updated: string, html: string) => `${TOP_BAR}<article id="static-fallback" style="font-family:sans-serif;line-height:1.7;max-width:860px;margin:0 auto;padding:24px 16px">
  <nav style="margin-bottom:16px"><a href="/stats-g2/" style="color:#2563eb;text-decoration:none">← ホームへ戻る</a></nav>
  <h1 style="font-size:1.6rem;font-weight:700;border-bottom:2px solid #2563eb;padding-bottom:8px;margin-bottom:8px">${title}</h1>
  <p style="color:#555;font-size:0.9rem;margin-bottom:24px">最終更新：${jpDate(updated)}</p>
${html}
  <p style="margin-top:32px"><a href="/stats-g2/" style="color:#2563eb">← ホームへ戻る</a></p>
  ${FOOTER}
</article>`;

// 全範囲クイズの問いと答え。画面では1問ずつ順番を変えて出す（noindex、sitemap には載せない）
const quizHtml = `${TOP_BAR}<article id="static-fallback" style="font-family:sans-serif;line-height:1.7;max-width:860px;margin:0 auto;padding:24px 16px">
  <nav style="margin-bottom:16px"><a href="/stats-g2/" style="color:#2563eb;text-decoration:none">← ホームへ戻る</a></nav>
  <h1 style="font-size:1.6rem;font-weight:700;border-bottom:2px solid #2563eb;padding-bottom:8px;margin-bottom:8px">全範囲クイズ</h1>
  <p style="color:#555;margin-bottom:24px">19モジュールのすべてから20問を出します。</p>
  <ol style="padding-left:24px">
${comprehensiveQuizQuestions.map((q) => `    <li style="margin-bottom:24px">
      <p style="margin:0 0 6px;font-weight:600">${renderInlineMath(q.question)}</p>
      <ul style="padding-left:20px;margin:0 0 6px">${q.options.map((o) => `<li>${renderInlineMath(o)}</li>`).join('')}</ul>
      <details><summary>答えと解説</summary><p style="margin:6px 0">${renderInlineMath(q.options[q.correctAnswer])}</p><p style="margin:6px 0">${renderInlineMath(q.explanation)}</p><p style="margin:6px 0"><a href="/stats-g2/${q.moduleId}/" style="color:#2563eb">${q.moduleTitle}</a></p></details>
    </li>`).join('\n')}
  </ol>
  ${FOOTER}
</article>`;

const staticPageContents: Record<PageKey, string> = {
  guide: `${TOP_BAR}<article id="static-fallback" style="font-family:sans-serif;line-height:1.7;max-width:860px;margin:0 auto;padding:24px 16px">
  <nav style="margin-bottom:16px"><a href="/stats-g2/" style="color:#2563eb;text-decoration:none">← ホームへ戻る</a></nav>
${examGuideHtml}

  <p style="margin-top:16px"><a href="/stats-g2/" style="color:#2563eb">← ホームへ戻る</a></p>
  ${FOOTER}
</article>`,
  quiz: quizHtml,
  about: simplePage(PAGES.about.title, PAGE_UPDATED.about, ABOUT_HTML),
  privacy: simplePage(PAGES.privacy.title, PAGE_UPDATED.privacy, PRIVACY_HTML),
};

for (const [page, bodyHtml] of Object.entries(staticPageContents) as [PageKey, string][]) {
  const pageDir = path.join(DIST_DIR, page);
  if (!fs.existsSync(pageDir)) {
    fs.mkdirSync(pageDir, { recursive: true });
  }


  let pageHtml = withMeta(page, AD_FREE.includes(page) ? withoutAds(subDirTemplateHtml) : subDirTemplateHtml);

  pageHtml = pageHtml.replace('<div id="root"></div>', `<div id="root">${bodyHtml}</div>`);

  const pageJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: PAGES[page].title,
    description: PAGES[page].description,
    url: `${BASE_URL}/${page}/`,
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

const staticPages = ['guide', 'about', 'privacy'] as const; // 全範囲クイズは noindex なので載せない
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
  // 公式集・用語集・使い分けガイドは試験ガイドへまとめた（2026-12-26）
  ...Object.entries(MOVED).map(([oldId, to]) => ({ oldId, newId: to.split('/')[0], hash: to.split('/')[1] })),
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
