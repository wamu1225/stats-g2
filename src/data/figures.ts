// 図の表（計画1件目・2026-12-06）です。本文に [[f-名前]] と書くと、App（React）と
// 静的HTML（scripts/prerender.ts）の両方が、ここから同じ図を描きます。
// 図を足すときは、ここに1つ書くだけです。App.tsx・prerender.ts は触りません。
// 値は <figure class="g2-figure"> の HTML 文字列です（SVG は g2-fig-svg、注は g2-fig-cap）。
// 見た目は既存の図（箱ひげ図など）の色と文字の大きさに合わせます（文字は11px以上）。

export const FIGURE_TABLE: Record<string, string> = {};

export const FIGURE_TAG = /\[\[f-[a-z0-9-]+\]\]/;

export function figureHtml(tag: string): string {
  const key = tag.slice(2, -2);
  return FIGURE_TABLE[key] ?? '';
}
