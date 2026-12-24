// 3.4〜6.2 の節の図（計画10〜20）。figures.ts の FIGURE_TABLE にまとめて入れます。
// 図の中の数値は、本文の数値かここで計算した値です。
import { TEAL, ORANGE, ORANGE_TEXT, INK, GRAY, MUTED, tx, head, ln, dot, box, svg, fig, pts, path, areaPath, npdf, rng, gauss } from './figureKit';

// ───── 3.4 標本分布と中心極限定理 ─────

// 節1：30人の身長から5人を選ぶ調査を10回。平均は毎回違う
function sampleMeansSvg(): string {
  const r = rng(34);
  const heights = Array.from({ length: 30 }, () => Math.round(170 + 6 * gauss(r)));
  const mu = heights.reduce((a, b) => a + b, 0) / 30;
  const picks = Array.from({ length: 10 }, () => {
    const idx = heights.map((_, i) => i);
    for (let i = 0; i < 5; i++) {
      const j = i + Math.floor(r() * (30 - i));
      [idx[i], idx[j]] = [idx[j], idx[i]];
    }
    return idx.slice(0, 5);
  });
  const means = picks.map((p) => p.reduce((a, i) => a + heights[i], 0) / 5);
  const lo = Math.min(...heights) - 1;
  const hi = Math.max(...heights) + 1;
  const X = (v: number) => 34 + ((v - lo) / (hi - lo)) * 250;
  const stack = (vals: number[], base: number, color: (i: number) => string) => {
    const seen = new Map<number, number>();
    return vals
      .map((v, i) => {
        const k = Math.round(X(v) / 7);
        const c = seen.get(k) ?? 0;
        seen.set(k, c + 1);
        return dot(k * 7, base - 5 - c * 8, 3.6, color(i));
      })
      .join('');
  };
  const axis = (base: number) => {
    const ticks = [160, 165, 170, 175, 180, 185].filter((v) => v > lo && v < hi);
    return ln(24, base, 292, base) + ticks.map((v) => ln(X(v), base, X(v), base + 4) + tx(X(v), base + 17, String(v), { anchor: 'middle' })).join('');
  };
  const first = new Set(picks[0]);
  const min = Math.min(...means);
  const max = Math.max(...means);
  return svg(
    316,
    `30人の身長の点と、5人を無作為に選ぶ調査を10回くり返した標本平均10個の点。母平均は約${mu.toFixed(1)}cm、標本平均は${min.toFixed(1)}から${max.toFixed(1)}cmまで散らばり、散らばりは30人の身長より狭い`,
    head(18, 'クラス30人の身長（母集団）') +
      tx(294, 38, '橙＝1回目の5人', { anchor: 'end', color: ORANGE_TEXT, bold: true }) +
      stack(heights, 112, (i) => (first.has(i) ? ORANGE : GRAY)) +
      axis(112) +
      head(164, '5人の平均を10回分（標本平均）') +
      stack(means, 244, (i) => (i === 0 ? ORANGE : TEAL)) +
      axis(244) +
      ln(X(mu), 36, X(mu), 244, INK, 1.4, '4 3') +
      tx(X(mu) + 4, 56, `母平均 ${mu.toFixed(1)}`, { color: INK, bold: true }) +
      tx(294, 280, '（cm）', { anchor: 'end' }) +
      tx(150, 306, `標本平均は ${min.toFixed(1)}〜${max.toFixed(1)}cm に散らばる`, { anchor: 'middle', color: TEAL, bold: true, size: 12.5 }),
  );
}

// 節3：σ=10。n を4倍にすると、標本平均の山の幅（SE）が半分になる
function standardErrorSvg(): string {
  const X = (v: number) => 150 + v * 9;
  const Y = (b: number) => (d: number) => b - d * 190;
  const panel = (base: number, se: number, color: string) =>
    areaPath((v) => npdf(v, 0, se), -14, 14, X, Y(base), color, 0.2) +
    path(`M${pts((v) => npdf(v, 0, se), -14, 14, X, Y(base), 140)}`, color, 2.2) +
    ln(14, base, 286, base) +
    ln(X(-se), base + 8, X(se), base + 8, color, 3);
  return svg(
    290,
    '母標準偏差10の母集団から取った標本平均の分布。n=25では標準誤差2、n=100では標準誤差1で、山の幅が半分になり高さは2倍',
    head(18, 'n ＝ 25：SE ＝ 10/√25 ＝ 2', TEAL) +
      panel(120, 2, TEAL) +
      tx(X(2) + 8, 132, '±1SE（±2）', { color: TEAL, bold: true }) +
      head(162, 'n ＝ 100：SE ＝ 10/√100 ＝ 1', ORANGE_TEXT) +
      panel(258, 1, ORANGE) +
      tx(X(1) + 8, 270, '±1SE（±1）', { color: ORANGE_TEXT, bold: true }) +
      ln(X(0), 30, X(0), 266, INK, 1, '3 3') +
      tx(X(0), 286, '母平均 μ', { anchor: 'middle', color: INK }),
  );
}

// 節5：B(100, 0.3) の棒と N(30, 21)。P(X≤25) は 25.5 で区切る
function normalApproxSvg(): string {
  const pmf: number[] = [];
  let p = 0.7 ** 100;
  for (let k = 0; k <= 100; k++) {
    pmf.push(p);
    p *= ((100 - k) / (k + 1)) * (0.3 / 0.7);
  }
  const sd = Math.sqrt(21);
  const X = (v: number) => 14 + (v - 15.5) * 9.4;
  const base = 138;
  const Y = (d: number) => base - d * 1100;
  const bars = pmf
    .map((v, k) => (k < 16 || k > 44 ? '' : box(X(k - 0.5), Y(v), 9.4, base - Y(v), k <= 25 ? ORANGE : TEAL, k <= 25 ? 0.6 : 0.2)))
    .join('');
  const X2 = (v: number) => 150 + (v - 25.5) * 62;
  const base2 = 318;
  const Y2 = (d: number) => base2 - d * 1350;
  const zoom = [24, 25, 26, 27]
    .map((k) => box(X2(k - 0.5), Y2(pmf[k]), 62, base2 - Y2(pmf[k]), k <= 25 ? ORANGE : TEAL, k <= 25 ? 0.55 : 0.2) + tx(X2(k), base2 + 16, String(k), { anchor: 'middle' }))
    .join('');
  return svg(
    392,
    '二項分布B(100,0.3)の棒グラフに正規分布N(30,21)の曲線を重ねた図。25以下の棒の面積は0.163。25の棒は24.5から25.5まであるので、曲線は25.5で区切ると0.163、25で区切ると0.138になる',
    head(18, 'B(100, 0.3) の棒と N(30, 21) の曲線') +
      bars +
      path(`M${pts((v) => npdf(v, 30, sd), 16, 44, X, Y, 140)}`, INK, 1.8) +
      ln(8, base, 292, base) +
      [20, 25, 30, 35, 40].map((v) => tx(X(v), base + 16, String(v), { anchor: 'middle' })).join('') +
      tx(10, 66, '25回以下', { color: ORANGE_TEXT, bold: true }) +
      tx(10, 82, '約0.163', { color: ORANGE_TEXT, bold: true }) +
      head(186, '境目を拡大：25の棒は25.5まである') +
      zoom +
      path(`M${pts((v) => npdf(v, 30, sd), 23.5, 27.5, X2, Y2, 60)}`, INK, 1.8) +
      ln(26, base2, 274, base2) +
      ln(X2(25), 214, X2(25), base2, GRAY, 1.8, '4 3') +
      ln(X2(25.5), 200, X2(25.5), base2, ORANGE, 2.4) +
      tx(X2(25) - 5, 224, '25で区切る', { anchor: 'end' }) +
      tx(X2(25.5) + 5, 212, '25.5で区切る', { color: ORANGE_TEXT, bold: true }) +
      tx(150, 362, '25で区切ると 約0.138（半分欠ける）', { anchor: 'middle' }) +
      tx(150, 382, '25.5で区切ると 約0.163（正確 0.1631）', { anchor: 'middle', color: ORANGE_TEXT, bold: true }),
  );
}

// ───── 4.1 推定 ─────

// 節1：推定をくり返した点の集まりを的に見立てる
function targetsSvg(): string {
  const r = rng(41);
  const base = Array.from({ length: 14 }, () => [gauss(r), gauss(r)]);
  const mx = base.reduce((a, b) => a + b[0], 0) / base.length;
  const my = base.reduce((a, b) => a + b[1], 0) / base.length;
  const unit = base.map(([x, y]) => [x - mx, y - my]);
  const target = (cx: number, cy: number, bias: number, spread: number, color: string) =>
    [46, 30, 15].map((rad) => `<circle cx="${cx}" cy="${cy}" r="${rad}" fill="none" stroke="${GRAY}" stroke-width="1" />`).join('') +
    ln(cx - 5, cy, cx + 5, cy, INK, 1.8) +
    ln(cx, cy - 5, cx, cy + 5, INK, 1.8) +
    unit.map(([x, y]) => dot(cx + bias * 22 + x * spread, cy - bias * 16 + y * spread, 3, color, 0.85)).join('');
  return svg(
    336,
    '4つの的。中心が母数の真の値、点が推定をくり返した結果。不偏なら点の中心が的の中心に重なり、偏りがあると点の集まりがずれる。分散が小さいほど点がまとまる',
    tx(78, 18, '偏りなし（不偏）', { anchor: 'middle', color: TEAL, bold: true, size: 12.5 }) +
      tx(222, 18, '偏りあり', { anchor: 'middle', color: ORANGE_TEXT, bold: true, size: 12.5 }) +
      tx(6, 42, 'ばらつき小', { color: INK, bold: true }) +
      target(78, 96, 0, 6, TEAL) +
      target(222, 96, 1, 6, ORANGE) +
      tx(6, 186, 'ばらつき大', { color: INK, bold: true }) +
      target(78, 240, 0, 17, TEAL) +
      target(222, 240, 1, 17, ORANGE) +
      tx(150, 310, '中心の＋が真の値、点1つが1回の推定値', { anchor: 'middle' }) +
      tx(150, 328, '不偏＝点の中心が＋に重なる', { anchor: 'middle', color: TEAL, bold: true }),
  );
}

// 節4：p̂=0.6 の95%信頼区間は n を4倍にするごとに幅が半分
function propCiSvg(): string {
  const X = (v: number) => 26 + (v - 0.45) * 960;
  const rows = [100, 400, 1600].map((n, i) => {
    const h = 1.96 * Math.sqrt(0.24 / n);
    const y = 66 + i * 54;
    return (
      tx(6, y - 14, `n＝${n}：${(0.6 - h).toFixed(3)}〜${(0.6 + h).toFixed(3)}（±${h.toFixed(3)}）`, { color: INK, bold: true }) +
      ln(X(0.6 - h), y, X(0.6 + h), y, i === 0 ? ORANGE : TEAL, 7) +
      ln(X(0.6), y - 8, X(0.6), y + 8, INK, 2) +
      ln(X(0.5), y - 9, X(0.5), y + 22, ORANGE, 1.6, '4 3')
    );
  });
  return svg(
    246,
    '標本比率0.6の95%信頼区間。nが100なら0.504から0.696、400なら0.552から0.648、1600なら0.576から0.624。どれも過半数の0.5より上で、nを4倍にするごとに幅は半分',
    head(18, 'p̂ ＝ 0.6 の95%信頼区間') +
      rows.join('') +
      ln(14, 204, 290, 204) +
      [0.5, 0.6, 0.7].map((v) => ln(X(v), 204, X(v), 208) + tx(X(v), 221, v.toFixed(1), { anchor: 'middle' })).join('') +
      tx(X(0.5), 240, '過半数の境目', { anchor: 'middle', color: ORANGE_TEXT, bold: true }),
  );
}

// ───── 4.2 仮説検定 ─────

const tpdf = (x: number, df: number) => {
  const lg = (z: number): number => {
    const c = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, 0.1208650973866179e-2, -0.5395239384953e-5];
    let y = z;
    let tmp = z + 5.5;
    tmp -= (z + 0.5) * Math.log(tmp);
    let ser = 1.000000000190015;
    for (const k of c) ser += k / ++y;
    return -tmp + Math.log((2.5066282746310005 * ser) / z);
  };
  return Math.exp(lg((df + 1) / 2) - lg(df / 2)) / Math.sqrt(df * Math.PI) * (1 + (x * x) / df) ** (-(df + 1) / 2);
};

// 節1：工場の例。H0 が正しいときの t の分布と、t=1.5 より外側の面積（p値）
function pValueSvg(): string {
  const X = (v: number) => 150 + v * 34;
  const base = 186;
  const Y = (d: number) => base - d * 330;
  const f = (v: number) => tpdf(v, 15);
  return svg(
    302,
    'H0が正しいと仮定したときの自由度15のt分布。観測値t=1.5より外側の両側の面積がp値で約0.154。有意水準5%の棄却域は±2.131より外側',
    head(18, 'H₀：μ＝100g が正しいときの t の分布') +
      areaPath(f, -4, -1.5, X, Y, ORANGE, 0.5) +
      areaPath(f, 1.5, 4, X, Y, ORANGE, 0.5) +
      path(`M${pts(f, -4, 4, X, Y, 120)}`, INK, 1.8) +
      ln(10, base, 290, base) +
      ln(X(1.5), 76, X(1.5), base, ORANGE, 2) +
      ln(X(-1.5), 76, X(-1.5), base, ORANGE, 2, '4 3') +
      tx(X(1.5) + 5, 72, '観測値', { color: ORANGE_TEXT, bold: true }) +
      tx(X(1.5) + 5, 88, 't＝1.5', { color: ORANGE_TEXT, bold: true }) +
      tx(X(-1.5) - 5, 88, '−1.5', { anchor: 'end', color: ORANGE_TEXT }) +
      [-2.131, 0, 2.131].map((v) => ln(X(v), base, X(v), base + 5, INK, 1.5) + tx(X(v), base + 18, v === 0 ? '0' : (v > 0 ? '2.131' : '−2.131'), { anchor: 'middle' })).join('') +
      ln(X(2.131), base + 30, 290, base + 30, INK, 3) +
      ln(10, base + 30, X(-2.131), base + 30, INK, 3) +
      tx(150, base + 34, '太線＝棄却域（5%）', { anchor: 'middle', color: INK }) +
      tx(150, 260, '橙の面積 ＝ p値 ≈ 0.154', { anchor: 'middle', color: ORANGE_TEXT, bold: true, size: 13 }) +
      tx(150, 282, '0.154 > 0.05 なので棄却できない', { anchor: 'middle', color: INK, bold: true }),
  );
}

// 節2：σ=8 が分かっているとして、μ=100 と μ=104 の標本平均の分布を重ねる
function powerSvg(): string {
  const X = (v: number) => 80 + (v - 100) * 20;
  const panel = (base: number, se: number) => {
    const crit = 100 + 1.96 * se;
    const Y = (d: number) => base - d * 175;
    const h0 = (v: number) => npdf(v, 100, se);
    const h1 = (v: number) => npdf(v, 104, se);
    return (
      areaPath(h1, 96.5, crit, X, Y, GRAY, 0.4) +
      areaPath(h1, crit, 110.5, X, Y, TEAL, 0.3) +
      areaPath(h0, crit, 110.5, X, Y, ORANGE, 0.75) +
      path(`M${pts(h0, 96.5, 110.5, X, Y, 140)}`, INK, 1.6) +
      path(`M${pts(h1, 96.5, 110.5, X, Y, 140)}`, TEAL, 2) +
      ln(10, base, 290, base) +
      ln(X(crit), base - 82, X(crit), base, ORANGE, 2, '4 3') +
      [100, 104, 108].map((v) => tx(X(v), base + 16, String(v), { anchor: 'middle' })).join('')
    );
  };
  return svg(
    388,
    '帰無仮説の平均100と本当の平均104の標本平均の分布を重ねた図。n=16では検出力0.52、第2種の誤り0.48。n=64では山が細くなり検出力0.98、第2種の誤り0.02。第1種の誤りはどちらも右側で0.025',
    head(18, '本当は μ＝104g のとき（σ＝8）') +
      head(44, 'n ＝ 16：検出力 1−β ≈ 0.52', TEAL) +
      panel(160, 2) +
      tx(X(100) - 16, 82, 'H₀', { anchor: 'end', color: INK, bold: true }) +
      tx(X(104) + 16, 82, '真の分布', { color: TEAL, bold: true }) +
      head(208, 'n ＝ 64：検出力 1−β ≈ 0.98', TEAL) +
      panel(322, 1) +
      box(10, 348, 12, 12, TEAL, 0.3) + tx(26, 359, '検出力（正しく棄却）', { color: INK }) +
      box(166, 348, 12, 12, GRAY, 0.4) + tx(182, 359, 'β（第2種の誤り）', { color: INK }) +
      box(10, 370, 12, 12, ORANGE, 0.75) + tx(26, 381, 'α のうち右側の分（0.025）', { color: INK }) +
      tx(290, 381, '橙の点線＝境目', { anchor: 'end' }),
  );
}

export const EXAM_FIGURES: Record<string, string> = {
  'f-sample-means': fig(sampleMeansSvg(), '同じ30人から選んでも、選ばれる5人が変われば平均も変わります。この平均の散らばり方が標本分布です。平均をとると高い人と低い人が打ち消し合うので、一人ひとりの身長より狭い範囲に集まります。'),
  'f-standard-error': fig(standardErrorSvg(), 'どちらも母平均を中心にした山（面積1）です。標本の大きさを4倍にすると、横幅が半分になり、高さは2倍になります（母標準偏差10の例）。'),
  'f-binom-continuity': fig(normalApproxSvg(), '棒1本は幅1の区間（25なら24.5〜25.5）にあたります。「25回以下」の棒を全部含むには、曲線も25.5まで塗ります。これが連続修正です。'),
  'f-estimator-targets': fig(targetsSvg(), '不偏性は「点の集まりの中心が真の値にあるか」で、ばらつきの大きさとは別の性質です。標本を増やすとばらつきが小さくなり、真の値のまわりに集まっていくのが一致性です。'),
  'f-prop-ci': fig(propCiSvg(), '支持率60%の例です。n＝100でも区間の下限は0.504で、0.5をわずかに上回ります。n を4倍にするごとに区間の幅は半分になります（比率は0.6のままとした場合）。'),
  'f-p-value': fig(pValueSvg(), '§3 の工場の例（n＝16、x̄＝103g、s＝8g）です。差がなくても、|t| が1.5以上になることは約15%の割合で起きます。'),
  'f-power': fig(powerSvg(), '§3 の工場の例で、σ＝8g が分かっている場合の両側5%の検定として描いています（境目は100±1.96×σ/√n の上側。下側の棄却域に落ちる確率はごくわずかです）。n を増やすと2つの山が離れて見え、α を変えずに β が小さくなります。'),
};
