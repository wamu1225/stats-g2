// 図の表（計画1件目・2026-12-06）です。本文に [[f-名前]] と書くと、App（React）と
// 静的HTML（scripts/prerender.ts）の両方が、ここから同じ図を描きます。
// 図を足すときは、ここに1つ書くだけです。App.tsx・prerender.ts は触りません。
// 値は <figure class="g2-figure"> の HTML 文字列です（SVG は g2-fig-svg、注は g2-fig-cap）。
// 見た目は既存の図（箱ひげ図など）の色と文字の大きさに合わせます（文字は11px以上）。


const TEAL = '#0f766e';
const ORANGE = '#dd5b2a';
const INK = '#33302c';
const GRAY = '#8a857e';

// 1.1 節1：右に裾の長い年収10人の点と、最頻値・中央値・平均の3本の縦線
function centerLinesSvg(): string {
  const incomes = [250, 300, 300, 350, 400, 450, 500, 600, 900, 2000];
  const x = (v: number) => 20 + v * 0.152;
  const axisY = 128;
  const seen = new Map<number, number>();
  const dots = incomes
    .map((v) => {
      const k = seen.get(v) ?? 0;
      seen.set(v, k + 1);
      const cy = axisY - 6 - k * 10;
      return `<circle cx="${x(v).toFixed(1)}" cy="${cy}" r="4.5" fill="${INK}" />`;
    })
    .join('');
  const line = (v: number, top: number, color: string) =>
    `<line x1="${x(v).toFixed(1)}" y1="${top}" x2="${x(v).toFixed(1)}" y2="${axisY}" stroke="${color}" stroke-width="2" />`;
  const ticks = [0, 500, 1000, 1500, 2000]
    .map(
      (v) =>
        `<line x1="${x(v)}" y1="${axisY}" x2="${x(v)}" y2="${axisY + 4}" stroke="${GRAY}" /><text x="${x(v)}" y="${axisY + 17}" text-anchor="middle" font-size="11" fill="#615d59">${v}</text>`,
    )
    .join('');
  return `<svg viewBox="0 0 360 168" role="img" aria-label="年収10人の点と3本の線：最頻値300万円、中央値425万円、平均605万円。2000万円の1人が平均だけを右へ引っ張る" class="g2-fig-svg">
    ${line(605, 22, TEAL)}${line(425, 40, INK)}${line(300, 58, ORANGE)}
    <line x1="14" y1="${axisY}" x2="346" y2="${axisY}" stroke="${GRAY}" stroke-width="1.5" />
    ${ticks}${dots}
    <text x="${x(605) + 5}" y="30" font-size="11.5" font-weight="700" fill="${TEAL}">平均 605</text>
    <text x="${x(425) - 5}" y="48" text-anchor="end" font-size="11.5" font-weight="700" fill="${INK}">中央値 425</text>
    <text x="${x(300) - 5}" y="66" text-anchor="end" font-size="11.5" font-weight="700" fill="${ORANGE}">最頻値 300</text>
    <text x="${x(2000) - 4}" y="${axisY - 24}" text-anchor="end" font-size="11" fill="#615d59">2000万円の1人</text>
    <text x="346" y="162" text-anchor="end" font-size="11" fill="#615d59">年収（万円）</text>
  </svg>`;
}

// 1.1 節2：5人の偏差を一辺とする正方形の面積が、分散の材料になる
function varianceSquaresSvg(): string {
  const vals = [3, 5, 7, 9, 11];
  const mean = 7;
  const px = (v: number) => 60 + (v - 3) * 30;
  const axisY = 52;
  const k = 10;
  const segs = vals
    .filter((v) => v !== mean)
    .map((v) => {
      const mid = (px(v) + px(mean)) / 2;
      const d = v - mean;
      return `<line x1="${px(v)}" y1="${axisY}" x2="${px(mean)}" y2="${axisY}" stroke="${TEAL}" stroke-width="3" /><text x="${mid}" y="${axisY - 8}" text-anchor="middle" font-size="11" font-weight="700" fill="${TEAL}">${d > 0 ? '+' : '−'}${Math.abs(d)}</text>`;
    })
    .join('');
  const dots = vals.map((v) => `<circle cx="${px(v)}" cy="${axisY}" r="5" fill="${INK}" /><text x="${px(v)}" y="${axisY + 20}" text-anchor="middle" font-size="11" fill="#615d59">${v}</text>`).join('');
  const squares = vals
    .map((v) => {
      const d = Math.abs(v - mean);
      const side = d * k;
      if (d === 0) return `<text x="${px(v)}" y="122" text-anchor="middle" font-size="11" fill="#615d59">0</text>`;
      return `<rect x="${px(v) - side / 2}" y="102" width="${side}" height="${side}" fill="${ORANGE}" fill-opacity="0.22" stroke="${ORANGE}" stroke-width="1.5" /><text x="${px(v)}" y="${102 + side / 2 + 4}" text-anchor="middle" font-size="11" font-weight="700" fill="#8a3412">${d * d}</text>`;
    })
    .join('');
  return `<svg viewBox="0 0 360 202" role="img" aria-label="5人の点数3・5・7・9・11の偏差を一辺とする正方形：面積は16・4・0・4・16で合計40。n−1の4で割ると分散10" class="g2-fig-svg">
    <line x1="${px(mean)}" y1="26" x2="${px(mean)}" y2="${axisY + 8}" stroke="${INK}" stroke-width="1.5" stroke-dasharray="3 3" />
    <text x="${px(mean)}" y="20" text-anchor="middle" font-size="11.5" font-weight="700" fill="${INK}">平均 7</text>
    ${segs}${dots}
    <text x="14" y="92" font-size="11" fill="#615d59">偏差を一辺にした正方形（数字は面積）</text>
    ${squares}
    <text x="180" y="174" text-anchor="middle" font-size="11.5" font-weight="700" fill="${INK}">面積の合計 16＋4＋0＋4＋16 ＝ 40</text>
    <text x="180" y="194" text-anchor="middle" font-size="11.5" font-weight="700" fill="${ORANGE}">分散 ＝ 40 ÷ (5−1) ＝ 10　標準偏差 ≈ 3.2</text>
  </svg>`;
}

const fig = (svg: string, cap: string) => `<figure class="g2-figure">${svg}<figcaption class="g2-fig-cap">${cap}</figcaption></figure>`;

export const FIGURE_TABLE: Record<string, string> = {
  'f-center-lines': fig(centerLinesSvg(), '年収（万円）10人の例。最頻値は300、中央値は425、平均は605。2000万円の1人が平均だけを右へ大きく引き上げます。'),
  'f-variance-squares': fig(varianceSquaresSvg(), '点数 3・5・7・9・11 の5人。各人の偏差を一辺とする正方形の面積を足し、n−1 で割ったものが不偏分散です。'),
};

export const FIGURE_TAG = /\[\[f-[a-z0-9-]+\]\]/;

export function figureHtml(tag: string): string {
  const key = tag.slice(2, -2);
  return FIGURE_TABLE[key] ?? '';
}
