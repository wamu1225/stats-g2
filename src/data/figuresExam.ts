// 3.4〜6.2 の節の図（計画10〜20）。figures.ts の FIGURE_TABLE にまとめて入れます。
// 図の中の数値は、本文の数値かここで計算した値です。
import { TEAL, ORANGE, ORANGE_TEXT, INK, GRAY, MUTED, tx, head, ln, dot, box, svg, fig, pts, path, areaPath, npdf, rng, gauss, arrow } from './figureKit';

// ───── 3.4 標本分布と中心極限定理 ─────

// 節1：30人の身長から5人を選ぶ調査を10回。平均は毎回違う
function sampleMeansSvg(): string {
  const r = rng(34);
  const heights = Array.from({ length: 30 }, () => Math.round(170 + 6 * gauss(r)));
  const mu = heights.reduce((a, b) => a + b, 0) / 30;
  // 抽出の乱数は別にする（10回の平均が母平均の上下に5個ずつ散る組）
  const rp = rng(13);
  const picks = Array.from({ length: 10 }, () => {
    const idx = heights.map((_, i) => i);
    for (let i = 0; i < 5; i++) {
      const j = i + Math.floor(rp() * (30 - i));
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
      ln(X(mu), 36, X(mu), 112, INK, 1.4, '4 3') +
      ln(X(mu), 174, X(mu), 244, INK, 1.4, '4 3') +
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
      ln(X(0), 30, X(0), 128, INK, 1, '3 3') +
      ln(X(0), 172, X(0), 266, INK, 1, '3 3') +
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

// ───── 4.4 2標本の検定 ─────

// 節1：2つの群の分布と、標本平均の差
function twoSampleSvg(): string {
  const base = 126;
  const curve = (cx: number, color: string) => {
    const X = (v: number) => cx + v * 22;
    const Y = (d: number) => base - d * 84;
    const f = (v: number) => Math.exp(-(v * v) / 2);
    return areaPath(f, -3, 3, X, Y, color, 0.12) + path(`M${pts(f, -3, 3, X, Y, 60)}`, color, 2) + ln(cx, base - 84, cx, base, color, 1.4, '3 2');
  };
  const a = 108;
  const b = 192;
  return svg(
    192,
    '2標本の平均の差：A群とB群の分布が重なる中で、平均の差 x̄1−x̄2 が偶然より大きいかを検定する',
    curve(a, TEAL) + curve(b, ORANGE) + ln(20, base, 280, base) +
      tx(a, 26, 'A群', { anchor: 'middle', color: TEAL, bold: true }) +
      tx(b, 26, 'B群', { anchor: 'middle', color: ORANGE_TEXT, bold: true }) +
      tx(a, base + 18, 'x̄₁', { anchor: 'middle', color: TEAL, bold: true, size: 13 }) +
      tx(b, base + 18, 'x̄₂', { anchor: 'middle', color: ORANGE_TEXT, bold: true, size: 13 }) +
      ln(a, 154, b, 154, INK, 1.4) + ln(a, 149, a, 159, INK, 1.4) + ln(b, 149, b, 159, INK, 1.4) +
      tx(150, 180, '平均の差 x̄₁ − x̄₂', { anchor: 'middle', color: INK, bold: true, size: 13 }),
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

// ───── 4.3 データ収集法と実験計画 ─────

// 節1：自分で選ぶ（観察）と、くじで分ける（実験）。橙の点は喫煙者
function observeExperimentSvg(): string {
  const group = (x: number, y: number, smokers: number, title: string) =>
    box(x, y, 126, 82, GRAY, 0.07, true, 6) +
    tx(x + 63, y + 18, title, { anchor: 'middle', color: INK, bold: true }) +
    Array.from({ length: 10 }, (_, i) => dot(x + 23 + (i % 5) * 20, y + 37 + Math.floor(i / 5) * 18, 6, i < smokers ? ORANGE : GRAY)).join('') +
    tx(x + 63, y + 76, `喫煙者 ${smokers}人`, { anchor: 'middle', color: ORANGE_TEXT, bold: true });
  return svg(
    372,
    '20人のうち喫煙者は8人。上は観察研究で、飲酒するかは本人が選ぶため、飲酒する10人に喫煙者が7人、飲まない10人に1人と偏る。下は実験研究で、くじで2群に分けると喫煙者は4人ずつに均される',
    head(18, '観察研究：飲むかは本人しだい', ORANGE_TEXT) +
      group(14, 28, 7, '飲酒する10人') +
      group(160, 28, 1, '飲まない10人') +
      tx(150, 132, '肺がんの差が出ても、', { anchor: 'middle', color: INK }) +
      tx(150, 150, '飲酒のせいか喫煙のせいか分けられない', { anchor: 'middle', color: INK, bold: true }) +
      ln(10, 166, 290, 166, GRAY, 1, '3 3') +
      head(190, '実験研究：くじで分ける', TEAL) +
      tx(150, 212, '（例：新薬と偽薬の試験の参加者20人）', { anchor: 'middle' }) +
      group(14, 224, 4, '新薬の10人') +
      group(160, 224, 4, '偽薬の10人') +
      tx(150, 330, '喫煙も、調べていない要因も、', { anchor: 'middle', color: INK }) +
      tx(150, 348, '平均的には両群に同じだけ入る', { anchor: 'middle', color: TEAL, bold: true }) +
      tx(150, 368, '点1つが1人、橙が喫煙者', { anchor: 'middle' }),
  );
}

// 節3：日当たりの違う畑で、肥料A・Bをどう割り付けるか
function fieldDesignSvg(): string {
  const plot = (x: number, y: number, f: string) =>
    box(x, y, 56, 36, f === 'A' ? TEAL : ORANGE, 0.25, true, 4) + tx(x + 28, y + 24, f, { anchor: 'middle', size: 15, bold: true, color: INK });
  const land = (y: number, rows: string[], title: (i: number) => string) =>
    rows
      .map((r, i) => {
        const top = y + i * 64;
        return (
          box(8, top, 284, 58, i === 0 ? '#f2b705' : GRAY, i === 0 ? 0.16 : 0.16, false, 6) +
          tx(16, top + 24, title(i), { color: INK, bold: true }) +
          tx(16, top + 42, i === 0 ? '日当たり良' : '日当たり悪') +
          r.split('').map((f, j) => plot(96 + j * 48 + j * 0, top + 11, f).replace(/width="56"/, 'width="44"').replace(`x="${96 + j * 48 + 28}"`, `x="${96 + j * 48 + 22}"`)).join('')
        );
      })
      .join('');
  return svg(
    400,
    '日当たりの良い畑と悪い畑に肥料AとBを割り付ける2通り。悪い例は良い側が全部A、悪い側が全部Bで、差が肥料か日当たりか分かりません。良い例は2つのブロックそれぞれにAとBを2区画ずつ置き、ブロック内の順はくじで決める',
    head(18, '✕ 日当たりと肥料が重なる', ORANGE_TEXT) +
      land(28, ['AAAA', 'BBBB'], () => '畑') +
      tx(150, 170, '収穫の差が肥料か日当たりか分からない', { anchor: 'middle', color: ORANGE_TEXT, bold: true }) +
      head(202, '○ 3原則で割り付ける', TEAL) +
      land(212, ['BAAB', 'ABBA'], (i) => `ブロック${i + 1}`) +
      tx(8, 356, '反復：A も B も複数の区画に使う', { color: INK }) +
      tx(8, 375, '無作為化：ブロック内の場所はくじで決める', { color: INK }) +
      tx(8, 394, '局所管理：日当たりが同じ所をブロックに', { color: INK }),
  );
}

// ───── 4.4 2母集団の推定・検定 ─────

// 節2：2群の点と平均の差。差を、差の標準誤差で割ったものが t
function twoGroupTSvg(): string {
  const X = (v: number) => 56 + (v - 3) * 26;
  const row = (y: number, vals: number[], color: string, name: string) => {
    const m = vals.reduce((a, b) => a + b, 0) / vals.length;
    return tx(8, y + 4, name, { color, bold: true }) + vals.map((v) => dot(X(v), y, 6, color, 0.8)).join('') + ln(X(m), y - 16, X(m), y + 16, color, 2.5) + tx(X(m), y - 21, `平均${m}`, { anchor: 'middle', color, bold: true });
  };
  return svg(
    298,
    'A群4、5、6、7、8と、B群7、8、9、10、11の点。平均は6と9で差は3。合併した分散は2.5、差の標準誤差は1で、tは−3、自由度8',
    head(18, '2群の点と平均（各5人）') +
      row(62, [4, 5, 6, 7, 8], TEAL, 'A群') +
      row(118, [7, 8, 9, 10, 11], ORANGE_TEXT, 'B群') +
      ln(X(3) - 4, 142, X(11) + 8, 142) +
      [3, 5, 7, 9, 11].map((v) => tx(X(v), 158, String(v), { anchor: 'middle' })).join('') +
      tx(8, 184, '分子：平均の差 ＝ 6 − 9 ＝ −3', { color: INK, bold: true }) +
      tx(8, 210, '各群の不偏分散はどちらも 2.5 → s<tspan dy="3">p</tspan><tspan dy="-3">²＝2.5</tspan>', { color: INK }) +
      tx(8, 236, '分母：√(2.5 × (1/5 ＋ 1/5)) ＝ 1.0', { color: INK, bold: true }) +
      tx(8, 266, 't ＝ −3 ÷ 1.0 ＝ −3.0', { color: ORANGE_TEXT, bold: true, size: 14 }) +
      tx(8, 290, '自由度 5＋5−2 ＝ 8', { color: INK }),
  );
}

// 節3：同じ5人の投薬前後。線で結ぶと全員が下がっていることが分かる
function pairedSvg(): string {
  const before = [150, 140, 160, 130, 170];
  const after = [145, 136, 152, 127, 165];
  const Y = (v: number) => 52 + (175 - v) * 3.4;
  const paired = before.map((b, i) => ln(84, Y(b), 216, Y(after[i]), TEAL, 2) + dot(84, Y(b), 4.5, INK) + dot(216, Y(after[i]), 4.5, TEAL) + tx(74, Y(b) + 4, String(b), { anchor: 'end' }) + tx(226, Y(after[i]) + 4, `${after[i]}（差${b - after[i]}）`)).join('');
  return svg(
    344,
    '同じ5人の血圧の投薬前後を線で結んだ図。全員が3から8下がっている。差の平均は5で、差をとった1標本t検定はtが約5.98。別々の10人とみなすと、個人差が大きいためtは約0.52になる',
    head(18, '同じ5人の血圧（線が1人）') +
      paired +
      tx(84, 236, '投薬前', { anchor: 'middle', color: INK, bold: true }) +
      tx(216, 236, '投薬後', { anchor: 'middle', color: TEAL, bold: true }) +
      ln(10, 250, 290, 250, GRAY, 1, '3 3') +
      tx(8, 272, '○ 対応あり：差 5,4,8,3,5 だけを見る', { color: TEAL, bold: true }) +
      tx(8, 292, '　t ＝ 5 ÷ (1.87/√5) ≈ 5.98（自由度4）', { color: INK }) +
      tx(8, 316, '✕ 別々の10人とみなす（個人差が混ざる）', { color: ORANGE_TEXT, bold: true }) +
      tx(8, 336, '　t ＝ 5 ÷ 9.63 ≈ 0.52', { color: INK }),
  );
}

// 節4：支持率の差 0.15 と 95%信頼区間。0 を含まない
function propDiffSvg(): string {
  const bar = (y: number, v: number, name: string, color: string) =>
    tx(8, y + 17, name, { color: INK, bold: true }) + box(60, y, v * 300, 24, color, 0.4) + tx(66, y + 17, v.toFixed(2), { color: INK, bold: true });
  const X = (v: number) => 40 + v * 750;
  return svg(
    254,
    'A地域の支持率0.60とB地域の0.45の棒と、合併した比率0.525の線。差0.15の95%信頼区間は0.013から0.287で、0を含まない',
    head(18, '支持率（各100人）') +
      bar(32, 0.6, 'A地域', TEAL) +
      bar(64, 0.45, 'B地域', ORANGE) +
      ln(60 + 0.525 * 300, 26, 60 + 0.525 * 300, 96, INK, 1.6, '4 3') +
      tx(60 + 0.525 * 300, 112, '合併 0.525（検定の分母用）', { anchor: 'middle', color: INK }) +
      head(146, '差 A−B の95%信頼区間') +
      ln(X(0.013), 182, X(0.287), 182, TEAL, 7) +
      ln(X(0.15), 172, X(0.15), 192, INK, 2) +
      ln(20, 208, 290, 208) +
      [0, 0.1, 0.2, 0.3].map((v) => ln(X(v), 208, X(v), 212) + tx(X(v), 225, v.toFixed(1), { anchor: 'middle' })).join('') +
      ln(X(0), 158, X(0), 208, ORANGE, 2, '4 3') +
      tx(X(0.15), 167, '0.013 〜 0.287', { anchor: 'middle', color: TEAL, bold: true }) +
      tx(X(0), 246, '差0', { anchor: 'middle', color: ORANGE_TEXT, bold: true }),
  );
}

const fpdf = (x: number, a: number, b: number) => {
  const gam = (n: number): number => (n <= 1 ? 1 : (n - 1) * gam(n - 1));
  const B = (gam(a / 2) * gam(b / 2)) / gam((a + b) / 2);
  return x <= 0 ? 0 : Math.sqrt(((a * x) ** a * b ** b) / (a * x + b) ** (a + b)) / (x * B);
};

// 節5：F(10, 10)。大きい方を分子にしたとき、比べるのは上側2.5%点
function fTestSvg(): string {
  const X = (v: number) => 16 + v * 53;
  const base = 172;
  const Y = (d: number) => base - d * 170;
  const f = (v: number) => fpdf(v, 10, 10);
  return svg(
    290,
    '自由度10と10のF分布。F=3.0は上側5%点の2.98より大きいが、上側2.5%点の3.72より小さい。両側5%の検定なので棄却しない',
    head(18, 'F(10, 10)：s₁²＝24、s₂²＝8、各11個') +
      areaPath(f, 3.72, 5, X, Y, ORANGE, 0.75) +
      path(`M${pts(f, 0.02, 5, X, Y, 140)}`, INK, 1.8) +
      ln(10, base, 290, base) +
      [0, 1, 2, 3, 4, 5].map((v) => ln(X(v), base, X(v), base + 4) + tx(X(v), base + 17, String(v), { anchor: 'middle' })).join('') +
      ln(X(3), 92, X(3), base, TEAL, 2.4) +
      ln(X(3.72), 112, X(3.72), base, ORANGE, 2.4, '5 3') +
      tx(X(3) - 4, 86, 'F＝3.0', { anchor: 'end', color: TEAL, bold: true }) +
      tx(X(3.72) + 3, 106, '2.5%点', { color: ORANGE_TEXT, bold: true }) +
      tx(X(3.72) + 3, 122, '3.72', { color: ORANGE_TEXT, bold: true }) +
      tx(150, 214, '両側5%の検定 → 2.5%点 3.72 と比べる', { anchor: 'middle', color: ORANGE_TEXT, bold: true }) +
      tx(150, 236, '3.0 < 3.72 なので棄却できない', { anchor: 'middle', color: INK, bold: true }) +
      tx(150, 262, '上側5%点は 2.98。これと比べてしまうと', { anchor: 'middle' }) +
      tx(150, 280, '実際の有意水準が10%になる', { anchor: 'middle' }),
  );
}

// ───── 5.1 回帰分析 ─────

const HOURS = [1, 2, 3, 4, 5];
const SCORES = [50, 56, 59, 66, 69];
const yhat = (x: number) => 45.6 + 4.8 * x;

// 節1：5人の散布図と直線。傾きと残差
function regLineSvg(): string {
  const X = (v: number) => 40 + v * 46;
  const Y = (v: number) => 236 - (v - 44) * 7;
  return svg(
    298,
    '勉強時間1から5時間と点数50、56、59、66、69の散布図に直線y=45.6+4.8xを引いた図。切片は45.6、1時間増えると4.8点上がる。点と直線の縦の差が誤差にあたる',
    head(18, '点数の予測値 ＝ 45.6 ＋ 4.8 × 時間') +
      ln(40, 236, 290, 236) + ln(40, 36, 40, 236) +
      [1, 2, 3, 4, 5].map((v) => ln(X(v), 236, X(v), 240) + tx(X(v), 253, String(v), { anchor: 'middle' })).join('') +
      [50, 60, 70].map((v) => ln(36, Y(v), 40, Y(v)) + tx(32, Y(v) + 4, String(v), { anchor: 'end' })).join('') +
      tx(290, 270, '勉強時間（時間）', { anchor: 'end' }) +
      tx(8, 36, '点') +
      ln(X(0), Y(yhat(0)), X(5.3), Y(yhat(5.3)), TEAL, 2.4) +
      HOURS.map((x, i) => ln(X(x), Y(SCORES[i]), X(x), Y(yhat(x)), ORANGE, 3) + dot(X(x), Y(SCORES[i]), 3.5, INK) + tx(X(x) - 6, Y(SCORES[i]) - 7, ['−0.4', '＋0.8', '−1.0', '＋1.2', '−0.6'][i], { anchor: 'end', color: ORANGE_TEXT, bold: true })).join('') +
      dot(X(0), Y(45.6), 4, TEAL) + tx(52, Y(45.6) + 8, '切片 45.6', { color: TEAL, bold: true }) +
      ln(X(3), Y(60), X(4), Y(60), INK, 1.4, '3 3') + ln(X(4), Y(60), X(4), Y(64.8), INK, 1.4, '3 3') +
      tx(X(3.5) + 9, Y(60) + 18, '＋1時間', { anchor: 'middle', color: INK }) +
      tx(X(4) + 6, Y(61.5), '＋4.8点', { color: INK, bold: true }) +
      tx(150, 292, '橙の数字＝点と直線のずれ（残差）', { anchor: 'middle', color: ORANGE_TEXT, bold: true }),
  );
}

// 節3：全体の平方和を、回帰で説明できる分と残差に分ける
function r2SplitSvg(): string {
  const X = (v: number) => 40 + v * 46;
  const Y = (v: number) => 224 - (v - 44) * 6.4;
  const pointSegs = HOURS.map((x, i) => {
    const fit = yhat(x);
    return (
      ln(X(x) - 3, Y(60), X(x) - 3, Y(fit), TEAL, 4) +
      ln(X(x) + 8, Y(fit), X(x) + 8, Y(SCORES[i]), ORANGE, 5) +
      dot(X(x), Y(SCORES[i]), 3.5, INK)
    );
  }).join('');
  return svg(
    368,
    '5人の点の平均60からのずれを、平均から直線までの分と直線から点までの残差に分けた図。全体の平方和234は、回帰の230.4と残差の3.6に分かれ、決定係数は230.4÷234で約0.985',
    head(18, '平均からのずれを2つに分ける') +
      ln(40, Y(60), 290, Y(60), INK, 1.4, '5 3') +
      tx(290, Y(60) + 17, '平均 60', { anchor: 'end', color: INK }) +
      ln(X(0.5), Y(yhat(0.5)), X(5.3), Y(yhat(5.3)), GRAY, 1.6) +
      pointSegs +
      ln(40, 224, 290, 224) +
      [1, 2, 3, 4, 5].map((v) => tx(X(v), 241, String(v), { anchor: 'middle' })).join('') +
      tx(150, 260, '青緑＝回帰で説明／橙＝残差', { anchor: 'middle' }) +
      head(286, '二乗して5人分を足すと') +
      box(8, 296, 280, 24, TEAL, 0.55) +
      box(283.7, 296, 4.3, 24, ORANGE, 1, false) +
      tx(16, 313, '回帰 230.4', { color: '#ffffff', bold: true }) +
      tx(290, 338, '残差 3.6', { anchor: 'end', color: ORANGE_TEXT, bold: true }) +
      tx(8, 338, '全体 234', { color: INK, bold: true }) +
      tx(150, 362, 'R² ＝ 230.4 ÷ 234 ≈ 0.985', { anchor: 'middle', color: TEAL, bold: true, size: 13.5 }),
  );
}

// 節4：2つの説明変数の相関が強いと、係数の推定が大きくぶれる（y ＝ x1 ＋ x2 ＋ 誤差 を40回くり返す）
function multicolSvg(): string {
  const run = (rho: number, seed: number) => {
    const r = rng(seed);
    const n = 30;
    const x1 = Array.from({ length: n }, () => gauss(r));
    const x2 = x1.map((a) => rho * a + Math.sqrt(1 - rho * rho) * gauss(r));
    const mean = (v: number[]) => v.reduce((a, b) => a + b, 0) / n;
    const c = (a: number[], b: number[]) => { const ma = mean(a), mb = mean(b); return a.reduce((s, v, i) => s + (v - ma) * (b[i] - mb), 0); };
    const s11 = c(x1, x1), s22 = c(x2, x2), s12 = c(x1, x2);
    const coefs = Array.from({ length: 40 }, () => {
      const y = x1.map((a, i) => a + x2[i] + 1.5 * gauss(r));
      const s1y = c(x1, y), s2y = c(x2, y), det = s11 * s22 - s12 * s12;
      return [(s22 * s1y - s12 * s2y) / det, (s11 * s2y - s12 * s1y) / det];
    });
    return { x1, x2, coefs };
  };
  const panel = (cx: number, d: ReturnType<typeof run>, color: string) => {
    const sx = (v: number) => cx + Math.max(-2.6, Math.min(2.6, v)) * 22;
    const sy = (v: number) => 110 - Math.max(-2.6, Math.min(2.6, v)) * 22;
    const bx = (v: number) => cx + (v - 1) * 34;
    const by = (v: number) => 282 - (v - 1) * 34;
    return (
      box(cx - 62, 48, 124, 124, GRAY, 0.04) +
      d.x1.map((v, i) => dot(sx(v), sy(d.x2[i]), 2.8, color)).join('') +
      box(cx - 62, 220, 124, 124, GRAY, 0.04) +
      ln(cx - 62, by(1), cx + 62, by(1), GRAY, 1, '3 3') +
      ln(bx(1), 220, bx(1), 344, GRAY, 1, '3 3') +
      d.coefs.map(([a, b]) => dot(Math.max(cx - 60, Math.min(cx + 60, bx(a))), Math.max(222, Math.min(342, by(b))), 2.8, color, 0.85)).join('') +
      ln(bx(1) - 6, by(1), bx(1) + 6, by(1), INK, 2) + ln(bx(1), by(1) - 6, bx(1), by(1) + 6, INK, 2)
    );
  };
  return svg(
    386,
    '左は相関のない2つの説明変数、右は相関0.95の2つの説明変数。下は同じ調査を40回くり返したときの2つの偏回帰係数の推定値。右は真の値の1から大きく外れ、左上から右下の細長い帯に散らばる',
    tx(76, 18, '相関 0', { anchor: 'middle', color: TEAL, bold: true, size: 13 }) +
      tx(224, 18, '相関 0.95', { anchor: 'middle', color: ORANGE_TEXT, bold: true, size: 13 }) +
      tx(150, 38, '説明変数 X₁（横）と X₂（縦）', { anchor: 'middle' }) +
      tx(150, 195, 'X₁の係数（横）と X₂の係数（縦）の推定値', { anchor: 'middle', color: INK, bold: true }) +
      tx(150, 213, '40回くり返した', { anchor: 'middle' }) +
      panel(76, run(0, 5), TEAL) +
      panel(224, run(0.95, 5), ORANGE) +
      tx(150, 364, '＋は真の値（β₁＝β₂＝1）', { anchor: 'middle' }) +
      tx(150, 382, '相関が強いと、係数が大きくぶれる', { anchor: 'middle', color: ORANGE_TEXT, bold: true }),
  );
}

// ───── 5.2 カイ二乗検定 ─────

// 節2：2×2表の観測度数と期待度数、各マスの寄与の棒
function chi2CellsSvg(): string {
  const table = (x: number, title: string, vals: number[], color: string) =>
    tx(x + 74, 40, title, { anchor: 'middle', color, bold: true }) +
    ['購入', '未購入'].map((h, j) => tx(x + 66 + j * 52, 58, h, { anchor: 'middle' })).join('') +
    ['男性', '女性'].map((h, i) => tx(x + 34, 84 + i * 36, h, { anchor: 'end' }) + [0, 1].map((j) => box(x + 40 + j * 52, 64 + i * 36, 52, 32, color, 0.12) + tx(x + 66 + j * 52, 85 + i * 36, String(vals[i * 2 + j]), { anchor: 'middle', color: INK, bold: true, size: 13.5 })).join('')).join('');
  const names = ['男性・購入', '男性・未購入', '女性・購入', '女性・未購入'];
  const diff = ['+5', '−5', '−5', '+5'];
  const bars = names
    .map((n, i) => tx(8, 178 + i * 26, n, { color: INK }) + box(100, 165 + i * 26, 40, 17, ORANGE, 0.6) + tx(146, 178 + i * 26, `(${diff[i]})²÷25 ＝ 1.0`, { color: INK }))
    .join('');
  return svg(
    336,
    '観測度数は男性の購入30・未購入20、女性の購入20・未購入30。期待度数はどれも25。4つのマスの寄与はそれぞれ1.0で、合計のカイ二乗は4.0。自由度1の上側5%点3.84を超える',
    head(18, 'ずれを期待度数で割ってから足す') +
      table(0, '観測度数 O', [30, 20, 20, 30], TEAL) +
      table(150, '期待度数 E', [25, 25, 25, 25], GRAY) +
      head(154, 'マスごとの (O−E)²÷E') +
      bars +
      ln(8, 272, 292, 272, INK, 1.4) +
      tx(8, 296, 'χ² ＝ 1.0 × 4 ＝ 4.0', { color: ORANGE_TEXT, bold: true, size: 14 }) +
      tx(8, 320, '4.0 > 3.84（自由度1の5%点）→ 関連あり', { color: INK, bold: true }),
  );
}

// 節3：割合の差が同じでも、n が大きいほど χ² は大きくなる。V は変わらない
function chi2EffectSvg(): string {
  const rows = [
    { n: 50, chi: 2 },
    { n: 100, chi: 4 },
    { n: 1000, chi: 40 },
  ];
  const X = (v: number) => 14 + v * 6.4;
  return svg(
    292,
    '購入率が男性60%、女性40%のまま人数を変えると、カイ二乗は50人で2.0、100人で4.0、1000人で40。5%点3.84を超えるのは100人と1000人。連関係数Vはどれも0.2',
    head(18, '購入率は男性60%、女性40%のまま') +
      rows
        .map((r, i) => {
          const y = 52 + i * 62;
          const sig = r.chi > 3.84;
          return (
            tx(14, y, `全部で${r.n}人：χ² ＝ ${r.chi.toFixed(1)}（${sig ? '有意' : '有意でない'}）`, { color: INK, bold: true }) +
            box(14, y + 8, r.chi * 6.4, 16, sig ? ORANGE : GRAY, 0.65) +
            ln(X(3.84), y + 4, X(3.84), y + 28, INK, 1.6, '4 3') +
            tx(14, y + 42, 'クラメールの V ＝ 0.2', { color: TEAL, bold: true })
          );
        })
        .join('') +
      tx(14, 244, '点線＝有意の境目（5%点 3.84）', { color: INK }) +
      tx(150, 270, 'χ² は人数に比例して大きくなる', { anchor: 'middle', color: ORANGE_TEXT, bold: true }) +
      tx(150, 288, 'V（関連の強さ）は人数で変わらない', { anchor: 'middle', color: TEAL, bold: true }),
  );
}

// ───── 5.3 時系列データの処理 ─────

// 節1：1.1倍→0.9倍→1.2倍を、幾何平均と算術平均の一定成長と比べる
function geoMeanSvg(): string {
  const X = (t: number) => 34 + t * 62;
  const Y = (v: number) => 196 - (v - 95) * 5.4;
  const g = 1.188 ** (1 / 3);
  const a = 1 + 0.2 / 3;
  const series = [
    { v: [100, 110, 99, 118.8], color: INK, dash: '', w: 2.4 },
    { v: [100, 100 * g, 100 * g * g, 100 * g ** 3], color: TEAL, dash: '', w: 2.4 },
    { v: [100, 100 * a, 100 * a * a, 100 * a ** 3], color: ORANGE, dash: '5 3', w: 2.4 },
  ];
  return svg(
    322,
    '100から始めて1.1倍、0.9倍、1.2倍と変わると118.8になる。毎年5.9%（幾何平均）で伸ばすと同じ118.8に着き、毎年6.7%（算術平均）で伸ばすと121.4で行き過ぎる',
    head(18, '100 が 1.1倍→0.9倍→1.2倍') +
      [100, 110, 120].map((v) => ln(34, Y(v), 222, Y(v), GRAY, 0.6, '2 4') + tx(28, Y(v) + 4, String(v), { anchor: 'end' })).join('') +
      series.map((s) => path('M' + s.v.map((v, t) => `${X(t).toFixed(1)} ${Y(v).toFixed(1)}`).join(' L'), s.color, s.w).replace('/>', s.dash ? ` stroke-dasharray="${s.dash}" />` : '/>') + s.v.map((v, t) => dot(X(t), Y(v), 3.5, s.color)).join('')).join('') +
      tx(X(3) + 8, Y(121.4) - 2, '121.4', { color: ORANGE_TEXT, bold: true }) +
      tx(X(3) + 8, Y(118.8) + 10, '118.8', { color: INK, bold: true }) +
      tx(X(1) - 4, Y(110) - 8, '110', { anchor: 'end', color: INK }) +
      tx(X(2), Y(99) + 18, '99', { anchor: 'middle', color: INK }) +
      [0, 1, 2, 3].map((t) => tx(X(t), 222, `${t}年`, { anchor: 'middle' })).join('') +
      ln(8, 248, 30, 248, INK, 2.4) + tx(36, 252, '実際の値', { color: INK }) +
      ln(8, 272, 30, 272, TEAL, 2.4) + tx(36, 276, '毎年 ＋5.9%（幾何平均）→ 118.8', { color: TEAL, bold: true }) +
      ln(8, 296, 30, 296, ORANGE, 2.4, '5 3') + tx(36, 300, '毎年 ＋6.7%（算術平均）→ 121.4', { color: ORANGE_TEXT, bold: true }) +
      tx(36, 318, '行き過ぎる', { color: ORANGE_TEXT }),
  );
}

// 節3：季節性のある系列と上昇トレンドの系列の、ラグごとの自己相関
function correlogramSvg(): string {
  const r = rng(53);
  const n = 72;
  const seasonal = Array.from({ length: n }, (_, t) => Math.sin((2 * Math.PI * t) / 12) + 0.3 * gauss(r));
  const trend = Array.from({ length: n }, (_, t) => t / 12 + 0.5 * gauss(r));
  const acf = (x: number[]) => {
    const m = x.reduce((a, b) => a + b, 0) / x.length;
    const den = x.reduce((a, b) => a + (b - m) ** 2, 0);
    return Array.from({ length: 24 }, (_, i) => x.slice(i + 1).reduce((a, v, t) => a + (v - m) * (x[t] - m), 0) / den);
  };
  const seriesPlot = (x: number[], top: number, color: string) => {
    const lo = Math.min(...x), hi = Math.max(...x);
    return path('M' + x.map((v, t) => `${(30 + (t / (n - 1)) * 258).toFixed(1)} ${(top + 40 - ((v - lo) / (hi - lo)) * 40).toFixed(1)}`).join(' L'), color, 1.8);
  };
  const bars = (vals: number[], zero: number, color: string, hi: number[]) =>
    ln(30, zero, 290, zero) +
    ln(30, zero - 48, 30, zero + 48) +
    tx(25, zero - 44, '1', { anchor: 'end' }) + tx(25, zero + 4, '0', { anchor: 'end' }) + tx(25, zero + 52, '−1', { anchor: 'end' }) +
    vals.map((v, i) => box(34 + i * 10.6, v >= 0 ? zero - v * 48 : zero, 7, Math.abs(v) * 48, color, hi.includes(i + 1) ? 1 : 0.45, false)).join('') +
    [1, 6, 12, 18, 24].map((k) => tx(37.5 + (k - 1) * 10.6, zero + 66, String(k), { anchor: 'middle' })).join('');
  const a = acf(seasonal);
  const b = acf(trend);
  return svg(
    474,
    `上は周期12の季節性がある月次データと、その自己相関の棒。ラグ6で負（${a[5].toFixed(2)}）、ラグ12で正（${a[11].toFixed(2)}）と波打つ。下は右上がりのトレンドがあるデータで、自己相関はラグ1で${b[0].toFixed(2)}から、ゆっくり小さくなる`,
    head(18, '① 季節性のある月次データ（6年分）', TEAL) +
      seriesPlot(seasonal, 28, TEAL) +
      tx(38, 92, '自己相関 r<tspan dy="3">k</tspan>', { color: INK }) +
      bars(a, 146, TEAL, [6, 12]) +
      tx(290, 228, 'ラグ k（か月）', { anchor: 'end' }) +
      head(254, '② 右上がりのデータ', ORANGE_TEXT) +
      seriesPlot(trend, 264, ORANGE) +
      tx(38, 328, '自己相関 r<tspan dy="3">k</tspan>', { color: INK }) +
      bars(b, 382, ORANGE, []) +
      tx(290, 464, 'ラグ k', { anchor: 'end' }),
  );
}

// ───── 5.4 分散分析 ─────

// 節1：独立な検定を m 回くり返すときに、1回以上誤って棄却する確率
function multipleTestSvg(): string {
  const X = (m: number) => 34 + m * 16.4;
  const Y = (p: number) => 196 - p * 250;
  const f = (m: number) => 1 - 0.95 ** m;
  const marks = [
    { g: 2, m: 1 },
    { g: 3, m: 3 },
    { g: 4, m: 6 },
    { g: 5, m: 10 },
    { g: 6, m: 15 },
  ];
  return svg(
    306,
    '有意水準5%の検定を何回もくり返すと、少なくとも1回誤って棄却する確率が積み上がる。3群は3回で約14%、4群は6回で約26%、5群は10回で約40%、6群は15回で約54%（独立と仮定した目安）',
    head(18, '1回以上まちがえる確率 ＝ 1−(0.95のm乗)') +
      [0, 0.2, 0.4, 0.6].map((v) => ln(34, Y(v), 290, Y(v), GRAY, v === 0 ? 1.2 : 0.6, v === 0 ? '' : '2 4') + tx(30, Y(v) + 4, `${v * 100}%`, { anchor: 'end' })).join('') +
      ln(34, Y(0.05), 290, Y(0.05), ORANGE, 1.4, '4 3') +
      tx(290, Y(0.05) - 6, '狙いは5%', { anchor: 'end', color: ORANGE_TEXT, bold: true }) +
      path(`M${pts(f, 0, 15, X, Y, 60)}`, TEAL, 2.4) +
      marks.map((k) => dot(X(k.m), Y(f(k.m)), 4.5, TEAL) + (k.m === 3 || k.m === 15
          ? tx(k.m === 15 ? 292 : X(k.m) + 6, Y(f(k.m)) + 19, `${Math.round(f(k.m) * 100)}%`, { anchor: k.m === 15 ? 'end' : 'start', color: INK, bold: true })
          : tx(X(k.m) - 3, Y(f(k.m)) - 9, `${Math.round(f(k.m) * 100)}%`, { anchor: 'end', color: INK, bold: true }))).join('') +
      [1, 3, 6, 10, 15].map((m) => ln(X(m), Y(0), X(m), Y(0) + 4) + tx(X(m), Y(0) + 17, String(m), { anchor: 'middle' })).join('') +
      tx(290, Y(0) + 34, '検定の回数 m', { anchor: 'end' }) +
      tx(8, 256, '群の数と総当たりの回数：', { color: INK, bold: true }) +
      tx(8, 276, '2群→1回、3群→3回、4群→6回、', { color: INK }) +
      tx(8, 296, '5群→10回、6群→15回', { color: INK }),
  );
}

// 節3：交互作用がない（線が平行）と、ある（線が交わる）
function interactionSvg(): string {
  const panel = (top: number, a: [number, number], b: [number, number]) => {
    const Y = (v: number) => top + 104 - (v - 4) * 9;
    const line = (v: [number, number], color: string, name: string) =>
      ln(86, Y(v[0]), 204, Y(v[1]), color, 2.6) + dot(86, Y(v[0]), 4.5, color) + dot(204, Y(v[1]), 4.5, color) + tx(214, Y(v[1]) + 4, name, { color: color === ORANGE ? ORANGE_TEXT : color, bold: true });
    return (
      ln(50, top + 110, 260, top + 110) +
      ln(50, top + 4, 50, top + 110) +
      tx(44, top + 14, '収穫', { anchor: 'end' }) +
      line(a, TEAL, '肥料A') +
      line(b, ORANGE, '肥料B') +
      tx(86, top + 126, '水やり1回', { anchor: 'middle' }) +
      tx(204, top + 126, '水やり2回', { anchor: 'middle' })
    );
  };
  return svg(
    362,
    '肥料と水やり回数の2要因の図。上は2本の線が平行で、水やりを増やした効果はどちらの肥料でも同じ（交互作用なし）。下は線が平行でなく、水やりを増やすと肥料Aは大きく伸びて肥料Bは少し下がる（交互作用あり）',
    head(18, '交互作用なし：線が平行') +
      panel(30, [7, 11], [9, 13]) +
      head(196, '交互作用あり：線が平行でない', ORANGE_TEXT) +
      panel(212, [7, 14], [10, 9]) +
      tx(150, 358, '一方の効果が、もう一方の水準で変わる', { anchor: 'middle', color: INK, bold: true }),
  );
}

// ───── 6.1 データの種類と公的統計 ─────

// 節1：質的変数はグループ分け。量的変数は、とびとびの値（離散）か切れ目のない値（連続）
function variableTypesSvg(): string {
  const groups = [['A型', TEAL], ['B型', ORANGE], ['O型', GRAY], ['AB型', INK]];
  const X = (v: number) => 30 + v * 48;
  return svg(
    352,
    '変数の2大分類。質的変数は血液型のようにどのグループかを表し、順番や大きさがありません。量的変数のうち離散型は来客数のようにとびとびの値、連続型は身長のように間のどんな値もとれる',
    head(18, '質的変数：どのグループか') +
      groups.map(([name, c], i) => box(14 + i * 70, 30, 62, 34, c, 0.14, true, 6) + tx(45 + i * 70, 52, name, { anchor: 'middle', color: INK, bold: true })).join('') +
      tx(14, 84, '例：血液型、都道府県。大小や差はない') +
      ln(10, 102, 290, 102, GRAY, 1, '3 3') +
      head(128, '量的変数（離散型）：とびとびの値', TEAL) +
      ln(X(0) - 12, 166, X(5) + 12, 166) +
      [0, 1, 2, 3, 4, 5].map((v) => dot(X(v), 166, 6, TEAL) + tx(X(v), 189, String(v), { anchor: 'middle' })).join('') +
      tx(14, 213, '例：来客数。2人と3人の間の値はない') +
      ln(10, 231, 290, 231, GRAY, 1, '3 3') +
      head(257, '量的変数（連続型）：切れ目がない', ORANGE_TEXT) +
      ln(X(0) - 12, 294, X(5) + 12, 294, ORANGE, 7) +
      [165, 166, 167, 168, 169, 170].map((v, i) => ln(X(i), 288, X(i), 301, INK, 1.2) + tx(X(i), 317, String(v), { anchor: 'middle' })).join('') +
      tx(14, 342, '例：身長。167.3cm も 167.31cm もある'),
  );
}

// 節3：全員を調べる全数調査と、一部を調べる標本調査
function censusSampleSvg(): string {
  const picked = new Set([3, 8, 17, 22, 26, 34, 41, 45]);
  const grid = (x0: number, all: boolean, color: string) =>
    Array.from({ length: 48 }, (_, i) => dot(x0 + (i % 6) * 19, 76 + Math.floor(i / 6) * 17, 5.5, all || picked.has(i) ? color : '#d6d2cc')).join('');
  return svg(
    318,
    '左の全数調査は対象の全員を調べる。国勢調査が例で5年ごと、標本誤差はないが費用と時間が大きい。右の標本調査は一部を選んで全体を推し量る。家計調査は約9000世帯を毎月調べる。効率はよいが標本誤差がある',
    tx(64, 20, '全数調査', { anchor: 'middle', color: TEAL, bold: true, size: 14 }) +
      tx(64, 44, '全員を調べる', { anchor: 'middle', color: INK }) +
      tx(226, 20, '標本調査', { anchor: 'middle', color: ORANGE_TEXT, bold: true, size: 14 }) +
      tx(226, 44, '一部を選んで調べる', { anchor: 'middle', color: INK }) +
      grid(17, true, TEAL) +
      grid(179, false, ORANGE) +
      tx(64, 230, '国勢調査', { anchor: 'middle', color: INK, bold: true }) +
      tx(64, 250, '5年ごと', { anchor: 'middle' }) +
      tx(226, 230, '家計調査', { anchor: 'middle', color: INK, bold: true }) +
      tx(226, 250, '約9000世帯を毎月', { anchor: 'middle' }) +
      ln(150, 56, 150, 300, GRAY, 1, '3 3') +
      tx(64, 278, '○ 標本誤差なし', { anchor: 'middle', color: TEAL, bold: true }) +
      tx(64, 298, '✕ 費用と時間', { anchor: 'middle' }) +
      tx(226, 278, '○ 安くて速い', { anchor: 'middle', color: TEAL, bold: true }) +
      tx(226, 298, '✕ 標本誤差あり', { anchor: 'middle' }),
  );
}

// ───── 6.2 統計ソフトウェア ─────

// 節2：分析の5ステップ
function analysisFlowSvg(): string {
  const steps = [
    ['① 読み込み・確認', '欠損値、外れ値、データ型、件数'],
    ['② 探索的データ分析（EDA）', 'ヒストグラム、散布図、要約統計量'],
    ['③ 仮説の設定と検定', 't検定、カイ二乗検定、分散分析など'],
    ['④ モデルの構築', '回帰分析、分散分析モデルなど'],
    ['⑤ 解釈と報告', 'p値と一緒に効果量・信頼区間'],
  ];
  return svg(
    354,
    '分析の5ステップ。①データの読み込みと確認、②探索的データ分析、③仮説の設定と検定、④モデルの構築、⑤結果の解釈と報告',
    steps
      .map(([title, sub], i) => {
        const y = 6 + i * 70;
        const c = i < 2 ? TEAL : i < 4 ? INK : ORANGE;
        return (
          box(14, y, 272, 52, c, 0.09, true, 8) +
          tx(150, y + 22, title, { anchor: 'middle', color: INK, bold: true, size: 13.5 }) +
          tx(150, y + 42, sub, { anchor: 'middle' }) +
          (i < 4 ? arrow(150, y + 53, 150, y + 69) : '')
        );
      })
      .join(''),
  );
}

// 節3：回帰の出力表に番号を付けて読み方を示す（5.1 の5人の例）
function regOutputSvg(): string {
  const cols = [62, 134, 190, 236, 290];
  const row = (y: number, v: string[], bold = false) =>
    v.map((t, i) => tx(i === 0 ? 8 : cols[i], y, t, { anchor: i === 0 ? 'start' : 'end', color: INK, bold })).join('');
  const mark = (x: number, y: number, n: string) => dot(x, y, 9, ORANGE) + tx(x, y + 4.5, String('①②③④'.indexOf(n) + 1), { anchor: 'middle', color: '#ffffff', bold: true, size: 12.5 });
  const note = (y: number, n: string, a: string, b: string) => mark(17, y - 4, n) + tx(32, y, a, { color: INK, bold: true }) + tx(32, y + 18, b);
  return svg(
    362,
    '回帰分析の出力表の例。勉強時間の行は係数4.8、標準誤差0.346、t値13.9、p値0.0008。決定係数は0.985。①係数は1時間増えると4.8点上がること、②標準誤差は推定のぶれ、③t値とp値は係数が0かの検定、④決定係数は当てはまり',
    head(18, '回帰の出力表（5人の勉強時間と点数）') +
      mark(cols[1] - 16, 40, '①') + mark(cols[2] - 18, 40, '②') + mark(262, 40, '③') +
      tx(cols[1], 68, 'Estimate', { anchor: 'end' }) + tx(cols[2], 68, 'Std.Err', { anchor: 'end' }) + tx(cols[3], 68, 't', { anchor: 'end' }) + tx(cols[4], 68, 'p-value', { anchor: 'end' }) +
      ln(6, 76, 294, 76, INK, 1.2) +
      row(96, ['切片', '45.6', '1.149', '39.7', '0.00004']) +
      box(4, 107, 292, 24, ORANGE, 0.14, false, 4) +
      row(124, ['時間', '4.8', '0.346', '13.9', '0.0008'], true) +
      ln(6, 138, 294, 138, INK, 1.2) +
      tx(8, 160, 'R² ＝ 0.985', { color: INK, bold: true }) + mark(104, 156, '④') +
      note(196, '①', '係数：1時間増えると約4.8点', '効果の大きさ。まず符号と大きさを読む') +
      note(240, '②', '標準誤差：係数のぶれの大きさ', '小さいほど精度がよい') +
      note(284, '③', 't＝4.8÷0.346 と p値', 'p＜0.05 なら係数は0でないと判断') +
      note(328, '④', 'R²：点数の変動の約98.5%を説明', '当てはまりの良さ'),
  );
}

// 5.2 節1：サイコロ60回の観測度数と、期待度数10回の線
function chi2DiceSvg(): string {
  const obs = [15, 8, 12, 11, 9, 5];
  const X = (i: number) => 24 + i * 45;
  const Y = (v: number) => 170 - v * 7.5;
  return svg(
    272,
    'サイコロを60回振った結果。1から6の目が15、8、12、11、9、5回で、期待度数はどれも10回。ずれの2乗を10で割って足すとカイ二乗は6.0で、自由度5の5%点11.07より小さい',
    head(18, '60回振った結果と、期待の10回') +
      obs.map((v, i) => box(X(i), Y(v), 32, 170 - Y(v), TEAL, 0.45) + tx(X(i) + 16, v < 10 ? Y(v) + 16 : Y(v) - 6, String(v), { anchor: 'middle', color: INK, bold: true }) + tx(X(i) + 16, 188, `${i + 1}の目`, { anchor: 'middle' }) + tx(X(i) + 16, 208, ((v - 10) ** 2 / 10).toFixed(1), { anchor: 'middle', color: ORANGE_TEXT, bold: true })).join('') +
      ln(14, 170, 292, 170) +
      ln(14, Y(10), 292, Y(10), ORANGE, 2, '5 3') +
      tx(150, 230, '橙の数字＝(O−10)²÷10', { anchor: 'middle' }) +
      tx(150, 254, '合計 χ² ＝ 6.0 ＜ 11.07（棄却できない）', { anchor: 'middle', color: INK, bold: true }),
  );
}

// 6.2 節4：AIC ＝ あてはまりの悪さ ＋ 複雑さのペナルティ
function aicSvg(): string {
  const models = [
    { name: 'モデルA', k: 2, fit: 210 },
    { name: 'モデルB', k: 3, fit: 200 },
    { name: 'モデルC', k: 6, fit: 198 },
  ];
  const W = (v: number) => (v - 180) * 5.4;
  return svg(
    262,
    '3つのモデルのAIC。Aは悪さ210とペナルティ4で214、Bは200と6で206、Cは198と12で210。当てはまりが最も良いのはCだが、AICが最も小さいのはB',
    head(18, 'AIC ＝ −2lnL ＋ 2k（小さいほど良い）') +
      models
        .map((m, i) => {
          const y = 46 + i * 58;
          const best = i === 1;
          return (
            tx(8, y, `${m.name}（k＝${m.k}）：${m.fit} ＋ ${2 * m.k} ＝ ${m.fit + 2 * m.k}${best ? '　← 最小' : ''}`, { color: best ? ORANGE_TEXT : INK, bold: true }) +
            box(8, y + 9, W(m.fit), 20, GRAY, 0.45) +
            box(8 + W(m.fit), y + 9, 2 * m.k * 5.4, 20, ORANGE, 0.75)
          );
        })
        .join('') +
      box(8, 224, 12, 12, GRAY, 0.45) + tx(26, 235, '−2lnL（当てはまりの悪さ）', { color: INK }) +
      box(8, 244, 12, 12, ORANGE, 0.75) + tx(26, 255, '2k（ペナルティ）', { color: INK }) +
      tx(292, 255, '棒の左端は180', { anchor: 'end' }),
  );
}

// ───── 点検の指摘で足した図（2026-12-25） ─────

// 1.2 節2：分布の形を4つ
function distShapesSvg(): string {
  const panel = (x: number, y: number, title: string, hs: number[], color: string) =>
    tx(x + 68, y, title, { anchor: 'middle', color: INK, bold: true }) +
    hs.map((h, i) => box(x + 4 + i * (128 / hs.length), y + 70 - h, 128 / hs.length - 1.5, h, color, 0.6, false)).join('') +
    ln(x, y + 70, x + 136, y + 70);
  return svg(
    188,
    '分布の形の4つの小さなヒストグラム。右に裾が長い、左に裾が長い、左右対称、山が2つの双峰',
    panel(6, 16, '右に裾が長い', [30, 56, 44, 30, 20, 13, 9, 6, 4], TEAL) +
      panel(158, 16, '左に裾が長い', [4, 6, 9, 13, 20, 30, 44, 56, 30], TEAL) +
      panel(6, 110, '左右対称（ベル型）', [5, 12, 27, 46, 56, 46, 27, 12, 5], TEAL) +
      panel(158, 110, '双峰（山が2つ）', [14, 40, 52, 26, 10, 24, 48, 38, 12], ORANGE),
  );
}

// 1.2 節3：x̄ と ȳ の線で4区画に分け、ずれの積の符号を色で示す
const COV_POINTS: [number, number][] = [[1, 2], [2, 3], [3, 2], [3, 4], [4, 7], [5, 4], [5, 6], [6, 5], [7, 8], [8, 6], [8, 9], [9, 8]];
function covSignSvg(): string {
  const mx = COV_POINTS.reduce((a, p) => a + p[0], 0) / COV_POINTS.length;
  const my = COV_POINTS.reduce((a, p) => a + p[1], 0) / COV_POINTS.length;
  const X = (v: number) => 30 + v * 26;
  const Y = (v: number) => 268 - v * 24;
  const quad = (x1: number, x2: number, y1: number, y2: number, c: string) => box(X(x1), Y(y2), X(x2) - X(x1), Y(y1) - Y(y2), c, 0.12, false);
  return svg(
    318,
    '12個の点の散布図を、xの平均とyの平均の2本の線で4区画に分けた図。右上と左下はずれの積が正、左上と右下は負。点の多くが右上と左下にあるので共分散は正になる',
    quad(mx, 10, my, 10, TEAL) + quad(0, mx, 0, my, TEAL) + quad(0, mx, my, 10, ORANGE) + quad(mx, 10, 0, my, ORANGE) +
      ln(30, 268, 292, 268) + ln(30, 22, 30, 268) +
      ln(X(mx), 22, X(mx), 268, INK, 1.4, '4 3') + ln(30, Y(my), 290, Y(my), INK, 1.4, '4 3') +
      COV_POINTS.map(([x, y]) => dot(X(x), Y(y), 4.5, (x - mx) * (y - my) > 0 ? TEAL : ORANGE)).join('') +
      tx(286, 40, '積は＋', { anchor: 'end', color: TEAL, bold: true, size: 13 }) +
      tx(36, 40, '積は−', { color: ORANGE_TEXT, bold: true, size: 13 }) +
      tx(36, 260, '積は＋', { color: TEAL, bold: true, size: 13 }) +
      tx(286, 260, '積は−', { anchor: 'end', color: ORANGE_TEXT, bold: true, size: 13 }) +
      tx(X(mx), 284, 'x の平均', { anchor: 'middle', color: INK }) +
      tx(36, Y(my) + 16, 'y の平均', { color: INK }) +
      tx(292, 300, 'x', { anchor: 'end' }) + tx(12, 26, 'y') +
      tx(150, 314, '右上がりなら「＋」の区画の点が多い', { anchor: 'middle', color: INK, bold: true }),
  );
}

// 4.1 節2：95%信頼区間を20回作る（σ＝10、n＝100、母平均50）
function ciTwentySvg(): string {
  const mu = 50;
  const half = 1.96 * (10 / Math.sqrt(100));
  const r = rng(8);
  const means = Array.from({ length: 20 }, () => mu + (10 / Math.sqrt(100)) * gauss(r));
  const X = (v: number) => 150 + (v - mu) * 36;
  const rows = means
    .map((m, i) => {
      const y = 46 + i * 11.5;
      const miss = Math.abs(m - mu) > half;
      return ln(X(m - half), y, X(m + half), y, miss ? ORANGE : TEAL, miss ? 3.6 : 2.2) + dot(X(m), y, miss ? 3.6 : 2.6, miss ? ORANGE : TEAL);
    })
    .join('');
  return svg(
    324,
    '母平均50の母集団から標本を20回取り、そのたびに95%信頼区間を作った図。19本は母平均の線をまたぎ、1本だけが外れている',
    head(18, '同じ方法で区間を20回作る') +
      rows +
      ln(X(mu), 32, X(mu), 276, INK, 1.4, '4 3') +
      ln(14, 276, 286, 276) +
      [47, 48, 49, 50, 51, 52, 53].map((v) => ln(X(v), 276, X(v), 280) + tx(X(v), 293, String(v), { anchor: 'middle' })).join('') +
      tx(150, 316, '橙の1本だけが母平均50を含まない', { anchor: 'middle', color: ORANGE_TEXT, bold: true }),
  );
}
// 4.1 節3：標準正規分布と自由度4の t 分布
function tVsNormalSvg(): string {
  const X = (v: number) => 150 + v * 32;
  const base = 188;
  const Y = (d: number) => base - d * 360;
  const t4 = (v: number) => tpdf(v, 4);
  const z = (v: number) => npdf(v, 0, 1);
  return svg(
    272,
    '標準正規分布と自由度4のt分布を重ねた図。t分布は裾が厚く、両側5%の境目は正規分布が±1.96、自由度4のt分布が±2.78',
    head(18, '裾の厚さと、両側5%の境目') +
      path(`M${pts(z, -4.3, 4.3, X, Y, 140)}`, INK, 1.6) +
      path(`M${pts(t4, -4.3, 4.3, X, Y, 140)}`, TEAL, 2.4) +
      ln(10, base, 290, base) +
      [-1.96, 1.96].map((v) => ln(X(v), 74, X(v), base + 4, INK, 1.4, '4 3')).join('') +
      [-2.776, 2.776].map((v) => ln(X(v), 110, X(v), base + 4, TEAL, 2, '6 3')).join('') +
      tx(X(1.96) - 3, base + 18, '1.96', { anchor: 'middle', color: INK, bold: true }) +
      tx(X(-1.96) + 3, base + 18, '−1.96', { anchor: 'middle', color: INK, bold: true }) +
      tx(X(2.776) + 4, base + 18, '2.78', { color: TEAL, bold: true }) +
      tx(X(-2.776) - 4, base + 18, '−2.78', { anchor: 'end', color: TEAL, bold: true }) +
      ln(14, 236, 38, 236, INK, 1.6) + tx(44, 240, '標準正規分布（境目 ±1.96）', { color: INK }) +
      ln(14, 258, 38, 258, TEAL, 2.4) + tx(44, 262, 't分布 自由度4（境目 ±2.78）', { color: TEAL, bold: true }),
  );
}

// 4.2 節4：両側検定と片側検定の棄却域
function oneTwoSidedSvg(): string {
  const X = (v: number) => 150 + v * 34;
  const f = (v: number) => npdf(v, 0, 1);
  const panel = (base: number, two: boolean) => {
    const Y = (d: number) => base - d * 190;
    const c = two ? 1.96 : 1.645;
    return (
      (two ? areaPath(f, -4, -c, X, Y, ORANGE, 0.75) : '') +
      areaPath(f, c, 4, X, Y, ORANGE, 0.75) +
      path(`M${pts(f, -4, 4, X, Y, 120)}`, INK, 1.6) +
      ln(10, base, 290, base) +
      (two ? [-c, c] : [c]).map((v) => ln(X(v), base - 34, X(v), base, ORANGE, 1.6, '4 3') + tx(X(v), base + 19, v > 0 ? String(v) : `−${-v}`, { anchor: 'middle', color: ORANGE_TEXT, bold: true })).join('') +
      tx(X(0), base + 18, '0', { anchor: 'middle' }) +
      tx(294, base - 40, two ? '右に2.5%' : '右に5%', { anchor: 'end', color: ORANGE_TEXT, bold: true }) +
      (two ? tx(6, base - 40, '左に2.5%', { color: ORANGE_TEXT, bold: true }) : '')
    );
  };
  return svg(
    268,
    '有意水準5%の棄却域。両側検定はプラスマイナス1.96の外側に2.5%ずつ、右片側検定は1.645より右に5%',
    head(18, '両側検定（H₁：等しくない）') + panel(112, true) + head(154, '右片側検定（H₁：大きい）') + panel(246, false),
  );
}

// 4.4 節1：x̄₁、x̄₂、差の分布を同じ横軸で
function diffDistSvg(): string {
  const X = (v: number) => 14 + (v + 0.5) * 16.6;
  const panel = (base: number, m: number, sd: number, color: string) => {
    const Y = (d: number) => base - d * 150;
    const f = (v: number) => npdf(v, m, sd);
    return areaPath(f, -0.5, 16, X, Y, color, 0.2) + path(`M${pts(f, -0.5, 16, X, Y, 160)}`, color, 2) + ln(10, base, 290, base) + ln(X(m), base - 150 * f(m), X(m), base, color, 1.2, '3 3');
  };
  return svg(
    320,
    '標本平均1の分布は中心12、標本平均2の分布は中心8で、どちらも標準誤差1。差の分布は中心4で、標準誤差は約1.41になり、2つより低く広い',
    head(18, 'x̄₁ の分布（中心12、SE＝1）', TEAL) + panel(94, 12, 1, TEAL) +
      head(118, 'x̄₂ の分布（中心8、SE＝1）', ORANGE_TEXT) + panel(194, 8, 1, ORANGE) +
      head(218, '差 x̄₁−x̄₂ の分布（中心4、SE≈1.41）') + panel(294, 4, Math.SQRT2, INK) +
      [0, 4, 8, 12, 16].map((v) => tx(X(v), 311, String(v), { anchor: 'middle' })).join(''),
  );
}

// 5.1：残差プロットの良い例と悪い例
function residualPlotsSvg(): string {
  const r = rng(51);
  const n = 36;
  const xs = Array.from({ length: n }, (_, i) => 0.3 + (9.4 * i) / (n - 1));
  const good = xs.map(() => 0.8 * gauss(r));
  const curved = xs.map((x) => 0.13 * (x - 5) ** 2 - 1.1 + 0.25 * gauss(r));
  const funnel = xs.map((x) => (0.08 + 0.17 * x) * gauss(r));
  const panel = (top: number, title: string, es: number[], color: string) => {
    const mid = top + 52;
    return (
      head(top + 4, title, color === TEAL ? TEAL : ORANGE_TEXT) +
      ln(30, top + 12, 30, top + 92) +
      ln(30, mid, 290, mid, INK, 1.2, '4 3') +
      tx(24, mid + 4, '0', { anchor: 'end' }) +
      es.map((e, i) => dot(36 + xs[i] * 26, Math.max(top + 14, Math.min(top + 92, mid - e * 17)), 3, color, 0.85)).join('')
    );
  };
  return svg(
    336,
    '横軸が予測値、縦軸が残差の図3枚。良い例は0のまわりに偏りなく散らばる。U字型は曲がりがあり線形性が疑われる。ファンネル型は右ほど広がり等分散性が疑われる',
    panel(12, '良い：0のまわりに無作為', good, TEAL) +
      panel(116, 'U字型：線形性が疑わしい', curved, ORANGE) +
      panel(220, '広がる形：等分散性が疑わしい', funnel, ORANGE) +
      tx(290, 332, '横軸＝予測値、縦軸＝残差', { anchor: 'end' }),
  );
}

// 5.1：回帰の出力表（5人の例）
function regCoefTable(): string {
  const cell = (tag: string, t: string, i: number) => `<${tag} style="padding:6px 5px;border-bottom:${tag === 'th' ? `2px solid ${TEAL}` : '1px solid #e8e7e5'};font-size:13px;text-align:${i === 0 ? 'left' : 'right'};white-space:nowrap">${t}</${tag}>`;
  const row = (tag: string, cs: string[]) => `<tr>${cs.map((c, i) => cell(tag, c, i)).join('')}</tr>`;
  return `<div style="overflow-x:auto"><table style="border-collapse:collapse;margin:0 auto;color:${INK}"><thead>${row('th', ['', '係数', '標準誤差', 't値', 'p値'])}</thead><tbody>${row('td', ['切片', '45.6', '1.149', '39.7', '約0.00004'])}${row('td', ['勉強時間', '4.8', '0.346', '13.9', '約0.0008'])}</tbody></table></div>`;
}

// 3.4 節4：ばらつきを調べるときの2つの分布
function chiFShapesSvg(): string {
  const lgam = (z: number): number => (z === 1 ? 0 : z === 0.5 ? Math.log(Math.sqrt(Math.PI)) : Math.log(z - 1) + lgam(z - 1));
  const chi = (x: number) => (x <= 0 ? 0 : Math.exp(1.5 * Math.log(x) - x / 2 - 2.5 * Math.log(2) - lgam(2.5)));
  const fd = (x: number) => (x <= 0 ? 0 : Math.exp(lgam(7.5) - lgam(2.5) - lgam(5) + 2.5 * Math.log(0.5) + 1.5 * Math.log(x) - 7.5 * Math.log(1 + 0.5 * x)));
  const panel = (base: number, f: (x: number) => number, max: number, k: number, ticks: number[], color: string) => {
    const X = (v: number) => 20 + (v / max) * 264;
    const Y = (d: number) => base - d * k;
    return areaPath(f, 0, max, X, Y, color, 0.18) + path(`M${pts(f, 0, max, X, Y, 140)}`, color, 2) + ln(20, base, 288, base) + ticks.map((v) => ln(X(v), base, X(v), base + 4) + tx(X(v), base + 17, String(v), { anchor: 'middle' })).join('');
  };
  return svg(
    316,
    'ばらつきを調べるときの分布の形。上は自由度5のカイ二乗分布、下は自由度5と10のF分布。どちらも0以上の値だけをとり、右の裾が長い',
    head(18, '1つの集団の分散は想定どおり？', TEAL) + tx(6, 36, 'カイ二乗分布（自由度5）', { color: TEAL, bold: true }) +
      panel(130, chi, 16, 520, [0, 5, 10, 15], TEAL) +
      head(176, '2つの集団の分散は同じ？', ORANGE_TEXT) + tx(6, 194, 'F分布（自由度5と10）', { color: ORANGE_TEXT, bold: true }) +
      panel(292, fd, 5, 110, [0, 1, 2, 3, 4, 5], ORANGE) +
      tx(294, 250, '同じなら1の付近', { anchor: 'end' }),
  );
}

// 5.4 節2：12個の収穫量と、群間・群内のずれ
function anovaDotsSvg(): string {
  const groups = [
    { name: '肥料A', vals: [9, 10, 11, 10], mean: 10 },
    { name: '肥料B', vals: [12, 14, 14, 16], mean: 14 },
    { name: '肥料C', vals: [11, 12, 12, 13], mean: 12 },
  ];
  const Y = (v: number) => 252 - (v - 8) * 24;
  const body = groups
    .map((g, gi) => {
      const x0 = 70 + gi * 80;
      const between = g.mean === 12 ? '' : ln(x0 - 22, Y(12), x0 - 22, Y(g.mean), TEAL, 4);
      const within = g.vals.map((v, i) => {
        const x = x0 - 8 + i * 12;
        return (v === g.mean ? '' : ln(x, Y(g.mean), x, Y(v), ORANGE, 2.6)) + dot(x, Y(v), 3.8, INK);
      }).join('');
      return between + ln(x0 - 28, Y(g.mean), x0 + 36, Y(g.mean), TEAL, 2.2) + within + tx(x0 + 6, 270, g.name, { anchor: 'middle', color: INK, bold: true }) + tx(x0 + 6, 287, `平均${g.mean}`, { anchor: 'middle', color: TEAL, bold: true });
    })
    .join('');
  return svg(
    346,
    '肥料A、B、Cの収穫量12個の点。全体平均12の線と、群平均10、14、12の線。群平均と全体平均の差が群間、各点と群平均の差が群内のずれ',
    head(18, '収穫量のずれを2つに分ける') +
      ln(34, 36, 34, 254) +
      [8, 10, 12, 14, 16].map((v) => ln(30, Y(v), 34, Y(v)) + tx(26, Y(v) + 4, String(v), { anchor: 'end' })).join('') +
      ln(34, Y(12), 292, Y(12), INK, 1.4, '5 3') +
      tx(292, 40, '点線＝全体平均12', { anchor: 'end', color: INK }) +
      body +
      ln(14, 312, 32, 312, TEAL, 4) + tx(38, 316, '群間：群平均 − 全体平均', { color: TEAL, bold: true }) +
      ln(14, 334, 32, 334, ORANGE, 3) + tx(38, 338, '群内：各点 − 群平均', { color: ORANGE_TEXT, bold: true }),
  );
}

export const EXAM_FIGURES: Record<string, string> = {
  'f-dist-shapes': fig(distShapesSvg(), '裾が長く伸びている側の名前で呼びます。山が右に寄っていても、左へ裾が伸びていれば「左に裾が長い」です。'),
  'f-cov-sign': fig(covSignSvg(), '2本の点線は x と y の平均です。右上と左下の点は (xᵢ−x̄)(yᵢ−ȳ) が正、左上と右下の点は負になります。この12点は正の区画に多く集まるので、足し合わせた共分散は正になります。'),
  'f-ci-twenty': fig(ciTwentySvg(), '母標準偏差10、n＝100、区間は x̄±1.96 の計算例です。区間の位置は標本ごとに変わり、母平均は動きません。20回のうち何本外れるかも毎回変わり、長い目で見ると約5%です。'),
  'f-t-vs-normal': fig(tVsNormalSvg(), '自由度4（n＝5）の例です。s を使うぶん不確かさが増えるので、95%信頼区間の係数は1.96より大きい2.78になります。'),
  'f-one-two-sided': fig(oneTwoSidedSvg(), '同じ有意水準5%でも、片側検定は5%を片方に集めるので境目が内側（1.645）になります。対立仮説の向きは、データを見る前に決めます。'),
  'f-diff-dist': fig(diffDistSvg(), '独立な2つの標本平均の差は、分散が足し算になります。SE は √(1²+1²)≈1.41 で、差の山は3つの中でいちばん広く低くなります（数値は説明用の例）。'),
  'f-residual-plots': fig(residualPlotsSvg(), '作ったデータの例です。残差に形が残っていたら、直線のモデルで取りきれていないものがあります。'),
  'f-reg-coef': fig(regCoefTable(), '勉強時間と点数の5人の例の出力表です。'),
  'f-spread-shapes': fig(chiFShapesSvg(), 'どちらも分散（2乗の量）をもとにするので0以上の値だけをとり、右の裾が長い形になります。形は自由度で変わります。'),
  'f-anova-points': fig(anovaDotsSvg(), '緑の太い縦線が大きく、橙の線が小さいほど、群の違いがはっきりします。肥料Cは群平均が全体平均と同じ12なので、群間のずれは0です。縦軸は収穫量です。'),
  'f-two-sample': fig(twoSampleSvg(), '2群のデータは分布が重なっているので、標本平均の差 x̄₁ − x̄₂ があっても「たまたま」かもしれません。2標本の検定は、この差が<strong>標本のばらつき（標準誤差）から予想される揺らぎより大きいか</strong>を調べ、母平均に本当に差があるか（μ₁ ≠ μ₂）を判断します。重なりが大きく差が小さいほど、有意と言いにくくなります。'),
  'f-sample-means': fig(sampleMeansSvg(), '同じ30人から選んでも、選ばれる5人が変われば平均も変わります。この平均の散らばり方が標本分布です。平均をとると高い人と低い人が打ち消し合うので、一人ひとりの身長より狭い範囲に集まります。'),
  'f-standard-error': fig(standardErrorSvg(), 'どちらも母平均を中心にした山（面積1）です。標本の大きさを4倍にすると、横幅が半分になり、高さは2倍になります（母標準偏差10の例）。'),
  'f-binom-continuity': fig(normalApproxSvg(), '棒1本は幅1の区間（25なら24.5〜25.5）にあたります。「25回以下」の棒を全部含むには、曲線も25.5まで塗ります。これが連続修正です。'),
  'f-estimator-targets': fig(targetsSvg(), '不偏性は「点の集まりの中心が真の値にあるか」で、ばらつきの大きさとは別の性質です。標本を増やすとばらつきが小さくなり、真の値のまわりに集まっていくのが一致性です。'),
  'f-prop-ci': fig(propCiSvg(), '支持率60%の例です。n＝100でも区間の下限は0.504で、0.5をわずかに上回ります。n を4倍にするごとに区間の幅は半分になります（比率は0.6のままとした場合）。'),
  'f-p-value': fig(pValueSvg(), '工場の例（n＝16、x̄＝103g、s＝8g）です。差がなくても、|t| が1.5以上になることは約15%の割合で起きます。'),
  'f-power': fig(powerSvg(), '次の節の工場の例で、σ＝8g が分かっている場合の両側5%の検定として描いています（境目は100±1.96×σ/√n の上側。下側の棄却域に落ちる確率はごくわずかです）。n を増やすと2つの山が離れて見え、α を変えずに β が小さくなります。'),
  'f-observe-experiment': fig(observeExperimentSvg(), '喫煙者8人を含む20人を2群に分ける例です。自分で選ぶと喫煙が飲酒と一緒に偏りますが、くじなら誰がどちらに入るかが本人の性質と無関係になります。図は均等に分かれた場合で、実際の1回のくじでは多少の偏りが出ます。'),
  'f-field-design': fig(fieldDesignSvg(), '肥料はAとBの2種類です。上の割り付けは何区画あっても日当たりの差が消えません。下はどちらのブロックにもAとBが同じ数だけあるので、ブロックの差を取り除いて比べられます。'),
  'f-two-group-t': fig(twoGroupTSvg(), '差の3を、差の標準誤差1.0で割ると t＝−3 です。自由度8の両側5%点は約2.31なので、この例では平均に差があると判断します。'),
  'f-paired': fig(pairedSvg(), '自由度4の両側5%点は約2.78です。1人ずつの差をとると個人差（130〜170）が打ち消されて、下がったことがはっきりします。'),
  'f-prop-diff': fig(propDiffSvg(), '上は観測した支持率、下は差の信頼区間です。区間が0より右にあるので、検定の結論（差がある）と合います。信頼区間の幅には各群の比率を、検定の分母には合併した比率を使います。'),
  'f-f-test': fig(fTestSvg(), '大きい方の分散を分子にすると、左側の棄却域が右側にまとまります。そのため両側5%の検定でも、右側の面積は2.5%（橙）です。'),
  'f-reg-line': fig(regLineSvg(), 'このあと出力表の節で使う5人の例です。直線は、残差（点と直線の縦のずれ）の2乗の合計がいちばん小さくなる位置に引かれます。'),
  'f-r2-split': fig(r2SplitSvg(), '同じ5人の例です。直線を使わず全員を平均の60点と予測したときのずれ（全体234）のうち、直線で230.4が説明でき、残るのは3.6だけです。'),
  'f-multicollinearity': fig(multicolSvg(), '説明変数どうしがほぼ同じ動きをすると、「X₁の効き」と「X₂の効き」を分けられなくなります。片方が大きく推定されると、もう片方が小さく推定されます（30人分のデータを作った計算例）。'),
  'f-chi2-cells': fig(chi2CellsSvg(), 'どのマスも期待度数25から5だけずれているので、寄与は1.0ずつです。2乗するので、多すぎるマスも少なすぎるマスも同じだけ χ² を増やします。'),
  'f-chi2-effect': fig(chi2EffectSvg(), '上の例の割合を保ったまま人数だけを変えた計算です。「有意」は偶然とは考えにくいという意味で、関連の強さは V で見ます。'),
  'f-geometric-mean': fig(geoMeanSvg(), '毎年の成長率は +10%、−10%、+20% です。3年後の値に一致するのは幾何平均の率を毎年かけた場合だけで、算術平均の率だと 121.4 まで伸びてしまいます。'),
  'f-correlogram': fig(correlogramSvg(), '濃い棒はラグ6と12です。季節性があると、半周期ずれで負、1周期ずれで正になり、棒が波打ちます。トレンドがあると正の値が続き、ゆっくり下がります（説明用に作ったデータ）。'),
  'f-multiple-tests': fig(multipleTestSvg(), '検定どうしが独立だと仮定した計算です。実際には同じデータを使うので値は少しずれますが、回数を重ねるほど誤りが増える向きは変わりません。分散分析は、全群が等しいかを1回で検定します。'),
  'f-interaction': fig(interactionSvg(), '線の傾きは「水やりを増やした効果」です。2本の傾きが同じなら肥料と水やりは別々に効き、傾きが違えば組み合わせで考える必要があります。交わらなくても、平行でなければ交互作用の可能性があります（数値は説明用の例）。'),
  'f-variable-types': fig(variableTypesSvg(), '最初に見るのは「分類か数値か」、数値ならさらに「数えるものか測るものか」です。質的変数に番号を振っても、その番号の平均に意味はありません。'),
  'f-census-sample': fig(censusSampleSvg(), '点1つが調査の対象1件です。標本調査は、選ばれなかった対象（灰）の分まで推し量るので、選び方による誤差が出ます。'),
  'f-analysis-flow': fig(analysisFlowSvg(), '検定やモデルの前に、①と②でデータそのものを確かめます。②で見つけたパターンを同じデータで検定しないように、仮説は分析の前に決めます。'),
  'f-reg-output': fig(regOutputSvg(), '回帰分析の章の5人の例を、ソフトの出力に近い形にしたものです。列の名前はソフトによって少し違いますが、読む順は同じです。'),
  'f-chi2-dice': fig(chi2DiceSvg(), '棒が点線（期待の10回）から離れるほど χ² への寄与が大きくなります。1と6の目だけで合計6.0のうち5.0を占めていますが、この程度は公平なサイコロでも起こります。'),
  'f-aic': fig(aicSvg(), 'Cは当てはまりがいちばん良いものの、母数が多いぶんのペナルティでBに負けます（数値は説明用の例）。'),
};
