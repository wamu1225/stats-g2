// 1.1・1.2・2.1・3.1 の図（はじめに作った6枚）。文字を11px以上にするため、viewBox の幅を300にそろえました。
// App（React）と静的HTML（scripts/prerender.ts）の両方が、figures.ts の FIGURE_TABLE を通してここから描きます。

import { fig, tx, ln, dot, svg } from './figureKit';

function boxplot(): string {
  const gray = '#475569';
  const leader = '#cbd5e1';
  const q = '#0b5a54';
  const mark = (x: number, s: string, color: string, bold = false) => tx(x, 102, s, { anchor: 'middle', color, bold });
  return svg(112, '箱ひげ図：最小値・Q1・中央値・Q3・最大値と外れ値。箱の長さがIQR',
    ln(28, 60, 78, 60, gray, 1.5) + ln(168, 60, 218, 60, gray, 1.5) +
    ln(28, 47, 28, 73, gray, 1.5) + ln(218, 47, 218, 73, gray, 1.5) +
    `<rect x="78" y="40" width="90" height="40" fill="#0f766e" fill-opacity="0.14" stroke="#0f766e" stroke-width="1.6" />` +
    ln(118, 40, 118, 80, q, 2.6) +
    `<circle cx="268" cy="60" r="4" fill="none" stroke="#dc2626" stroke-width="1.6" />` +
    ln(78, 30, 168, 30, '#94a3b8', 1) + ln(78, 30, 78, 36, '#94a3b8', 1) + ln(168, 30, 168, 36, '#94a3b8', 1) +
    tx(123, 22, 'IQR = Q₃ − Q₁', { anchor: 'middle', color: '#334155', bold: true, size: 12.5 }) +
    ln(28, 75, 28, 89, leader, 1) + ln(78, 82, 78, 89, leader, 1) + ln(118, 82, 118, 89, leader, 1) +
    ln(168, 82, 168, 89, leader, 1) + ln(218, 75, 218, 89, leader, 1) + ln(268, 66, 268, 89, leader, 1) +
    mark(28, '最小値', '#64748b') + mark(78, 'Q₁', q, true) + mark(118, '中央値', q, true) +
    mark(168, 'Q₃', q, true) + mark(218, '最大値', '#64748b') + mark(268, '外れ値', '#b91c1c'));
}

// 正の歪度と負の歪度で、最頻値・中央値・平均の並び順が逆になることを2枚で見せる
function skewshape(): string {
  const tmax = 7, LAMBDA = 1.3;
  const shape = (t: number) => (t <= 0 ? 0 : t * t * Math.exp(-LAMBDA * t));
  const tMode = 2 / LAMBDA;
  const NINT = 200, dtInt = tmax / NINT;
  let area = 0, weighted = 0, cum = 0;
  const cumAt: number[] = [];
  for (let i = 0; i <= NINT; i++) {
    const t = i * dtInt;
    const f = shape(t);
    area += f * dtInt;
    weighted += t * f * dtInt;
    cum += f * dtInt;
    cumAt.push(cum);
  }
  const tMean = weighted / area;
  let tMedian = tmax;
  for (let i = 0; i <= NINT; i++) {
    if (cumAt[i] >= area / 2) { tMedian = i * dtInt; break; }
  }
  const fmax = shape(tMode);
  const NDRAW = 28, dt = tmax / NDRAW;
  const pw = 138, ph = 78, baseY = 112;
  const panel = (mirror: boolean, originX: number) => {
    const px = (t: number) => originX + (mirror ? (tmax - t) / tmax : t / tmax) * pw;
    const py = (f: number) => baseY - (f / fmax) * ph;
    let curve = '';
    for (let i = 0; i <= NDRAW; i++) { const t = i * dt; curve += `${px(t).toFixed(1)},${py(shape(t)).toFixed(1)} `; }
    let out = `<polygon points="${px(0).toFixed(1)},${baseY} ${curve}${px(tmax).toFixed(1)},${baseY}" fill="#0f766e" fill-opacity="0.12" /><polyline points="${curve.trim()}" fill="none" stroke="#0f766e" stroke-width="2.2" />${ln(originX, baseY, originX + pw, baseY, '#94a3b8', 1)}`;
    const marks = [
      { t: tMode, label: '最頻値', color: '#0f766e', dy: 0 },
      { t: tMedian, label: '中央値', color: '#334155', dy: 15 },
      { t: tMean, label: '平均', color: '#b91c1c', dy: 30 },
    ];
    for (const m of marks) {
      const topY = Math.min(py(shape(m.t)), baseY - 4);
      out += ln(px(m.t), topY, px(m.t), baseY, m.color, 1.4, '3 2') + tx(px(m.t), baseY + 16 + m.dy, m.label, { anchor: 'middle', color: m.color, bold: true });
    }
    return out;
  };
  return svg(166, '正の歪度と負の歪度：最頻値・中央値・平均の並び順が逆転する',
    panel(false, 6) + tx(75, 14, '正の歪度（右に裾）', { anchor: 'middle', color: '#334155', bold: true, size: 12.5 }) +
    panel(true, 156) + tx(225, 14, '負の歪度（左に裾）', { anchor: 'middle', color: '#334155', bold: true, size: 12.5 }));
}

function lorenz(): string {
  const x0 = 44, x1 = 272, yBot = 228, yTop = 22;
  const px = (p: number) => x0 + p * (x1 - x0);
  const py = (v: number) => yBot - v * (yBot - yTop);
  const L = (p: number) => Math.pow(p, 2.2);
  let area = `${px(0)},${py(0)} ${px(1)},${py(1)}`;
  for (let p = 1; p >= -0.0001; p -= 0.0625) { const q = Math.max(0, p); area += ` ${px(q).toFixed(1)},${py(L(q)).toFixed(1)}`; }
  let curve = '';
  for (let p = 0; p <= 1.0001; p += 0.0625) { const q = Math.min(1, p); curve += `${px(q).toFixed(1)},${py(L(q)).toFixed(1)} `; }
  return svg(262, 'ローレンツ曲線とジニ係数：完全平等線と曲線の間の面積が格差',
    tx(44, 14, '所得（累積 %）') +
    ln(44, 22, 44, 228, '#9ca3af', 1) + ln(44, 228, 272, 228, '#9ca3af', 1) +
    `<polygon points="${area}" fill="#0f766e" fill-opacity="0.14" />` +
    ln(44, 228, 272, 22, '#9ca3af', 1.2, '4 3') +
    `<polyline points="${curve.trim()}" fill="none" stroke="#0f766e" stroke-width="2.4" />` +
    tx(196, 44, '完全平等線', { anchor: 'middle' }) +
    tx(152, 164, 'S', { anchor: 'middle', color: '#0f766e', bold: true, size: 14 }) +
    tx(216, 192, 'ローレンツ曲線', { anchor: 'middle', color: '#0f766e', bold: true }) +
    tx(158, 250, '人口（累積 %）', { anchor: 'middle' }));
}

function correlation(): string {
  const panels = [
    { cx: 20, cy: 38, label: '強い正の相関', r: 'r ≈ +0.9', kind: 'pos' },
    { cx: 164, cy: 38, label: '相関なし', r: 'r ≈ 0', kind: 'zero' },
    { cx: 20, cy: 150, label: '強い負の相関', r: 'r ≈ −0.9', kind: 'neg' },
    { cx: 164, cy: 150, label: '非線形（U字）', r: 'r ≈ 0', kind: 'nonlin' },
  ];
  const W = 116, H = 58;
  let seed = 7;
  const rnd = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
  let out = '';
  for (const p of panels) {
    out += tx(p.cx + W / 2, p.cy - 23, p.label, { anchor: 'middle', color: '#33302c', bold: true, size: 12.5 });
    out += tx(p.cx + W / 2, p.cy - 7, p.r, { anchor: 'middle', color: '#0f766e', bold: true });
    out += ln(p.cx, p.cy, p.cx, p.cy + H, '#c9c3ba', 1) + ln(p.cx, p.cy + H, p.cx + W, p.cy + H, '#c9c3ba', 1);
    const n = 15;
    // 「相関なし」は、乱数の点から x で説明できる分を引いて r を 0 にする
    let zero: number[][] = [];
    if (p.kind === 'zero') {
      const raw = Array.from({ length: n }, () => [0.05 + 0.9 * rnd(), rnd()]);
      const mx = raw.reduce((a, q) => a + q[0], 0) / n;
      const my = raw.reduce((a, q) => a + q[1], 0) / n;
      const b = raw.reduce((a, q) => a + (q[0] - mx) * (q[1] - my), 0) / raw.reduce((a, q) => a + (q[0] - mx) ** 2, 0);
      const res = raw.map((q) => q[1] - my - b * (q[0] - mx));
      const k = 0.45 / Math.max(...res.map(Math.abs));
      zero = raw.map((q, i) => [q[0], 0.5 + res[i] * k]);
    }
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1);
      let x = t, y = 0;
      if (p.kind === 'pos') { y = t + (rnd() - 0.5) * 0.65; }
      else if (p.kind === 'neg') { y = 1 - t + (rnd() - 0.5) * 0.65; }
      else if (p.kind === 'zero') { [x, y] = zero[i]; }
      else { y = 4 * (t - 0.5) * (t - 0.5) + (rnd() - 0.5) * 0.14; }
      x = Math.max(0.02, Math.min(0.98, x));
      y = Math.max(0.03, Math.min(0.97, y));
      out += dot(p.cx + 8 + x * (W - 14), p.cy + 5 + (1 - y) * (H - 8), 2.4, '#0f766e', 0.65);
    }
  }
  return svg(214, '相関係数の4パターン：強い正・相関なし・強い負・非線形（U字でr≈0）', out);
}

function venn(): string {
  const big = (x: number, s: string, color: string) => tx(x, 62, s, { anchor: 'middle', color, bold: true, size: 17 });
  return svg(172, '加法定理のベン図：A∪B は A と B を足して重なり A∩B を引く',
    `<circle cx="118" cy="84" r="64" fill="#0f766e" fill-opacity="0.16" stroke="#0f766e" stroke-width="1.8" /><circle cx="182" cy="84" r="64" fill="#dd5b2a" fill-opacity="0.14" stroke="#dd5b2a" stroke-width="1.8" />` +
    big(78, 'A', '#0b5a54') + big(222, 'B', '#b8461c') +
    tx(150, 80, 'A∩B', { anchor: 'middle', color: '#33302c', bold: true }) +
    tx(150, 96, '（重なり）', { anchor: 'middle' }) +
    tx(150, 166, 'P(A∪B) ＝ P(A) ＋ P(B) − P(A∩B)', { anchor: 'middle', color: '#33302c', bold: true, size: 12.5 }));
}

// 二項分布 B(10, 0.3)
function binomial(): string {
  const nB = 10, pB = 0.3;
  const logFact = (m: number) => { let v = 0; for (let i = 2; i <= m; i++) v += Math.log(i); return v; };
  const pmf = (k: number) => Math.exp(logFact(nB) - logFact(k) - logFact(nB - k) + k * Math.log(pB) + (nB - k) * Math.log(1 - pB));
  const bars = Array.from({ length: nB + 1 }, (_, k) => ({ k, p: pmf(k) }));
  const maxP = Math.max(...bars.map((b) => b.p));
  const x0 = 12, y0 = 18, plotW = 276, plotH = 112, bw = plotW / (nB + 1), mean = nB * pB;
  const rects = bars.map((b) => {
    const h = (b.p / maxP) * plotH, bx = x0 + b.k * bw + bw * 0.16, near = Math.abs(b.k - mean) <= 0.5;
    return `<rect x="${bx.toFixed(1)}" y="${(y0 + 8 + plotH - h).toFixed(1)}" width="${(bw * 0.68).toFixed(1)}" height="${h.toFixed(1)}" rx="2" fill="#0f766e" fill-opacity="${near ? 0.95 : 0.4}" />` + tx(bx + bw * 0.34, y0 + 8 + plotH + 15, String(b.k), { anchor: 'middle' });
  }).join('');
  return svg(176, '二項分布 B(10,0.3) の確率分布：k=3付近が最も高い棒グラフ',
    tx(150, 13, '二項分布 B(n=10, p=0.3)：成功回数 k の確率', { anchor: 'middle', color: '#33302c', bold: true }) +
    rects + ln(x0, y0 + 8 + plotH, x0 + plotW, y0 + 8 + plotH, '#c9c3ba', 1) +
    tx(150, 170, '成功回数 k（この例では 3 が最も出やすい）', { anchor: 'middle' }));
}

export const BASIC_FIGURES: Record<string, string> = {
  boxplot: fig(boxplot(), '箱ひげ図の読み方。箱の左端が Q₁、右端が Q₃ で、箱の長さが四分位範囲 IQR ＝ Q₃−Q₁（中央50%の散らばり）です。箱の中の線が中央値です。ひげは Q₁−1.5×IQR ／ Q₃+1.5×IQR のフェンス内にある最小値・最大値まで伸び、その外側の点（赤）が外れ値候補として識別されます。'),
  skewshape: fig(skewshape(), '正の歪度（右に長い裾）では、裾に引っ張られる平均が最も右へ動き、最頻値＜中央値＜平均の順に並びます。負の歪度ではこの並びが左右反転し、平均＜中央値＜最頻値になります。「歪度の符号＝平均が引っ張られる方向」と覚えると迷いません。'),
  lorenz: fig(lorenz(), 'ローレンツ曲線は「累積人口比率（横）」に対する「累積所得比率（縦）」を描きます。全員が同じ所得なら対角線（完全平等線）と一致し、格差があるほど曲線は下へ垂れ下がります。ジニ係数はこのすき間の面積 S の2倍（G ＝ 2S）で、0 に近いほど平等・1 に近いほど不平等を表します。'),
  correlation: fig(correlation(), '散布図と相関係数 r の対応。点が右上がりに揃うほど r は +1 に、右下がりに揃うほど −1 に近づきます。散らばって傾向がなければ r ≈ 0 です。ただし右下の U 字のように、はっきりした関係があっても r が測るのは<strong>線形</strong>の傾きだけなので r ≈ 0 になります。r=0 は「線形関係がない」であって「無関係」ではありません。'),
  venn: fig(venn(), '「A または B」（A∪B）の確率は、A と B をそのまま足すと重なり A∩B を<strong>二重に数えて</strong>しまいます。だから重なりの分 P(A∩B) を1回引きます。これが加法定理です。A と B が排反（重なりなし＝A∩B が空）なら引く分がゼロなので、単純な足し算になります。'),
  binomial: fig(binomial(), 'n＝10 回試して成功確率 p＝0.3 のときの「成功回数 k」の分布。棒の高さが各 k の起こりやすさ P(X＝k) です。平均 np＝3 のあたりが最も高く、そこから離れるほど低くなります。p＝0.3 は 0.5 より小さいので左右対称にならず、右にやや裾を引きます（p＝0.5 なら左右対称です）。'),
};
