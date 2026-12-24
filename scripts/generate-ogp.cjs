// 共有画像 public/ogp.png（1200×630）を、トップと同じ見た目（丸ゴシック・方眼のドット・分布曲線の題字）で作ります。
// 作り直すとき： node scripts/generate-ogp.cjs（Playwright と Google Fonts への接続が要ります）
const path = require('node:path');
let chromium;
try { ({ chromium } = require('playwright')); } catch { ({ chromium } = require('/opt/node22/lib/node_modules/playwright')); }

const html = `<!doctype html><html lang="ja"><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Zen+Maru+Gothic:wght@500;700;900&display=swap" rel="stylesheet">
<style>
  body{margin:0;width:1200px;height:630px;overflow:hidden;font-family:'Zen Maru Gothic',sans-serif;
    background:#faf8f4 radial-gradient(rgba(15,118,110,.16) 2.2px,transparent 2.2px) 0 0/36px 36px;position:relative}
  .mast{position:absolute;left:84px;top:70px;display:flex;align-items:center;gap:30px}
  h1{margin:0;font-size:104px;font-weight:900;color:#141210;line-height:1.1;letter-spacing:-2px}
  h1 span{color:#0f766e}
  .sub{margin:8px 0 0;font-size:34px;font-weight:700;letter-spacing:10px;color:#615d59}
  .banner{position:absolute;left:84px;right:84px;top:324px;height:210px;box-sizing:border-box;padding:46px 46px;
    border:3px solid #0f766e;border-radius:28px;box-shadow:10px 10px 0 rgba(15,118,110,.12);
    background:radial-gradient(rgba(15,118,110,.12) 2.2px,transparent 2.2px) 0 0/34px 34px,linear-gradient(180deg,#fff 0%,#effbf8 100%)}
  .lead{margin:0;white-space:nowrap;font-size:39px;font-weight:700;color:#115e56}
  .chips{display:flex;gap:16px;margin-top:28px}
  .chip{font-size:27px;font-weight:700;color:#0f766e;background:#fff;border:2px solid rgba(15,118,110,.3);border-radius:999px;padding:6px 24px}
  .url{position:absolute;right:84px;bottom:30px;font-size:28px;font-weight:700;color:#615d59}
</style></head><body>
<div class="mast">
  <svg width="170" height="170" viewBox="0 0 40 40" fill="none" style="color:#0f766e">
    <path d="M4 31 C 12 31, 15 9, 20 9 C 25 9, 28 31, 36 31" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>
    <line x1="3" y1="34" x2="37" y2="34" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
    <circle cx="20" cy="9" r="1.9" fill="#dd5b2a"/>
  </svg>
  <div><h1>統計検定 <span>2級</span></h1><p class="sub">学習リファレンス</p></div>
</div>
<div class="banner">
  <p class="lead">図解と逆引き診断で、2級の全範囲をやさしく攻略。</p>
  <div class="chips"><span class="chip">6章 19分野</span><span class="chip">図解つき</span><span class="chip">逆引き診断</span><span class="chip">全範囲クイズ</span></div>
</div>
<div class="url">study-apps.com</div>
</body></html>`;

(async () => {
  const proxy = process.env.HTTPS_PROXY ? { proxy: { server: process.env.HTTPS_PROXY } } : {};
  const browser = await chromium.launch(proxy);
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  await page.setContent(html, { waitUntil: 'networkidle' });
  const ok = await page.evaluate(async () => {
    await document.fonts.ready;
    return [...document.fonts].some((f) => f.family.includes('Zen Maru') && f.status === 'loaded');
  });
  if (!ok) throw new Error('Zen Maru Gothic を読み込めませんでした');
  await page.screenshot({ path: path.join(__dirname, '..', 'public', 'ogp.png') });
  await browser.close();
})();
