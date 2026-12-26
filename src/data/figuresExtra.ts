// 標本抽出と時系列の図、1.2・3.2・3.3 の実データと計算例の図です。figures.ts の FIGURE_TABLE にまとめて入れます。
import { TEAL, ORANGE, ORANGE_TEXT, INK, GRAY, tx, head, ln, dot, box, svg, fig, path, pts, npdf, rng, gauss, n1 } from './figureKit';
import { table } from './figuresData';

const PALE = '#c9c3ba';

/** 枠の中に n 個の点を、重ならないように置く */
function scatterIn(r: () => number, x: number, y: number, w: number, h: number, n: number, gap: number): [number, number][] {
  const out: [number, number][] = [];
  for (let tries = 0; out.length < n && tries < 4000; tries++) {
    const p: [number, number] = [x + r() * w, y + r() * h];
    if (out.every(([a, b]) => Math.hypot(a - p[0], b - p[1]) > gap)) out.push(p);
  }
  return out;
}

// 4.3 節2：3つの抽出法。どれも28個から選ぶ。クラスターは、選んだ2つの枠の中を全部調べる
function samplingSvg(): string {
  const r = rng(43);
  const y0 = 26;
  const S = 92;
  const xs = [3, 104, 205];
  const frame = (x: number) => box(x, y0, S, S, GRAY, 0.03, true, 5);
  const put = (p: [number, number], picked: boolean) => dot(p[0], p[1], 2.9, picked ? TEAL : PALE);
  const simple = scatterIn(r, xs[0] + 7, y0 + 7, S - 14, S - 14, 28, 9).map((p, i) => put(p, i < 9)).join('');
  const strata = [0, 1, 2]
    .map((k) => {
      const y = y0 + (k * S) / 3;
      const n = k === 0 ? 10 : 9;
      return box(xs[1], y, S, S / 3, k % 2 ? TEAL : ORANGE, 0.08, false) + (k ? ln(xs[1], y, xs[1] + S, y, GRAY, 1, '3 3') : '') + scatterIn(r, xs[1] + 7, y + 6, S - 14, S / 3 - 12, n, 8).map((p, i) => put(p, i < 3)).join('');
    })
    .join('');
  const clusters = [0, 1, 2, 3]
    .map((k) => {
      const x = xs[2] + 4 + (k % 2) * 43;
      const y = y0 + 4 + Math.floor(k / 2) * 43;
      const on = k === 1 || k === 2;
      return box(x, y, 41, 41, on ? TEAL : GRAY, on ? 0.14 : 0.02, true, 4) + scatterIn(r, x + 6, y + 6, 29, 29, 7, 8).map((p) => put(p, on)).join('');
    })
    .join('');
  return svg(
    146,
    '3つの標本抽出法。単純無作為抽出は全体からばらばらに9個、層化抽出は3つの層のそれぞれから3個ずつ、クラスター抽出は4つの集団のうち選んだ2つの集団の点をすべて選ぶ。濃い点が標本',
    ['単純無作為', '層化', 'クラスター'].map((t, i) => tx(xs[i] + S / 2, 17, t, { anchor: 'middle', color: INK, bold: true })).join('') +
      xs.map(frame).join('') +
      simple +
      strata +
      clusters +
      tx(150, 138, '濃い点＝標本に選ばれた個体', { anchor: 'middle' }),
  );
}

// 5.3 節2：周期12の季節の波をもつ作り物の月次データ48か月と、項数12の中心化移動平均
function timeseriesSvg(): string {
  let seed = 7;
  const rnd = () => {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  };
  const raw = Array.from({ length: 48 }, (_, t) => 1 + 0.04 * t + 0.6 * Math.sin((2 * Math.PI * t) / 12) + (rnd() - 0.5) * 0.7);
  const ma: [number, number][] = [];
  for (let t = 6; t < 42; t++) {
    let s = (raw[t - 6] + raw[t + 6]) / 2;
    for (let j = -5; j <= 5; j++) s += raw[t + j];
    ma.push([t, s / 12]);
  }
  const mn = Math.min(...raw);
  const mx = Math.max(...raw);
  const X = (t: number) => 12 + (t / 47) * 276;
  const Y = (v: number) => 146 - ((v - mn) / (mx - mn)) * 116;
  const line = (p: [number, number][]) => `M${p.map(([t, v]) => `${n1(X(t))} ${n1(Y(v))}`).join(' L')}`;
  return svg(
    202,
    '48か月の月次データ。灰色の実際の値は12か月周期の波と細かい揺れで上下し、項数12の中心化移動平均はなめらかに右上がり。移動平均は両端の6か月ずつには引けない',
    head(14, '売上などの月次データ（48か月）') +
      ln(12, 150, 288, 150) +
      path(line(raw.map((v, t) => [t, v] as [number, number])), PALE, 1.4) +
      raw.map((v, t) => dot(X(t), Y(v), 1.8, GRAY)).join('') +
      path(line(ma), TEAL, 2.8) +
      ln(12, 172, 30, 172, GRAY, 1.6) +
      tx(36, 176, '実際の値', { color: INK }) +
      ln(112, 172, 130, 172, TEAL, 2.8) +
      tx(136, 176, '項数12の中心化移動平均', { color: TEAL, bold: true }) +
      tx(150, 196, '両端の6か月ずつは計算できない', { anchor: 'middle' }),
  );
}

// 1.2 節3：層別した散布図（説明用の数値）
const SMALL: [number, number][] = [[200, 50], [300, 55], [400, 40], [500, 45], [600, 30]];
const LARGE: [number, number][] = [[700, 90], [800, 95], [900, 80], [1000, 85], [1100, 70]];
function strataScatterSvg(): string {
  const X = (v: number) => 40 + ((v - 100) / 1100) * 248;
  const Y = (v: number) => 190 - v * 1.5;
  return svg(
    250,
    '値段と1日の販売数の散布図。全体では右上がりで相関係数0.64。小さい店の5点と大きい店の5点は、それぞれ右下がりで相関係数マイナス0.82',
    head(14, '全体 r ＝ 0.64、店ごとには r ＝ −0.82') +
      [0, 50, 100].map((v) => ln(40, Y(v), 288, Y(v), v ? '#e8e7e5' : GRAY, 1) + tx(35, Y(v) + 4, String(v), { anchor: 'end' })).join('') +
      ln(X(180), Y(55), X(620), Y(33), ORANGE, 1.6, '4 3') +
      ln(X(680), Y(95), X(1120), Y(73), TEAL, 1.6, '4 3') +
      SMALL.map(([a, b]) => dot(X(a), Y(b), 4.5, ORANGE)).join('') +
      LARGE.map(([a, b]) => box(X(a) - 4.2, Y(b) - 4.2, 8.4, 8.4, TEAL, 0.9, false)).join('') +
      tx(X(400), Y(66), '小さい店', { anchor: 'middle', color: ORANGE_TEXT, bold: true }) +
      tx(X(900), Y(103), '大きい店', { anchor: 'middle', color: TEAL, bold: true }) +
      [200, 600, 1000].map((v) => tx(X(v), 208, String(v), { anchor: 'middle' })).join('') +
      tx(164, 232, '横：値段（円）／縦：1日の販売数（個）', { anchor: 'middle' }),
  );
}

// 3.2 17歳男子の体重の分布（千人あたり）。35kg から 1kg 刻み、最後は125kg以上
const WEIGHT = [
  0.1, 0, 0.2, 0.1, 0.4, 0.7, 0.9, 1.4, 2.7, 5.7, 6.6, 9.6, 13.5, 14.7, 19.3, 21.9, 27.1, 31.3, 33.2, 38.4, 43.1, 41.4, 45.3, 47.1, 44.4, 48.7, 46.7, 42.4, 39.3, 37.7, 35, 31.1, 31, 26.9, 20.9, 20.9, 17.1, 15.3, 13.9, 13.2, 13.2, 10.3, 8.7, 7.2, 6, 6.1, 5.1, 4.8,
  5.5, 4, 4.9, 3.3, 3.4, 3.1, 2.5, 2.3, 1.6, 1.7, 1.2, 1, 0.7, 1.2, 1.2, 1.2, 0.9, 1.2, 1.2, 0.5, 0.7, 0.6, 0.7, 0.4, 1, 0.4, 0.3, 0.4, 0.1, 0.5, 0.2, 0.1, 0.3, 0.1, 0.3, 0.1, 0, 0.1, 0, 0.1, 0, 0.1, 0.5,
];
function weightSvg(): string {
  const w = 3;
  const X = (kg: number) => 14 + (kg - 34.5) * w;
  const base = 172;
  const Y = (d: number) => base - d * 1000 * 2.7;
  return svg(
    236,
    '17歳男子の体重の分布の棒と、平均62.2kg、標準偏差10.74kgの正規分布の曲線。棒の山は曲線より左にあって高く、右の裾は90kgを超えても残り、曲線からはみ出す',
    head(14, '17歳男子の体重（棒）と正規分布（線）') +
      WEIGHT.map((p, i) => box(X(34.5 + i), base - p * 2.7, w, p * 2.7, i >= 55 ? ORANGE : TEAL, i >= 55 ? 0.8 : 0.3, false)).join('') +
      path(`M${pts((v) => npdf(v, 62.2, 10.74), 34.5, 125.5, X, Y, 120)}`, INK, 1.8) +
      ln(14, base, 290, base) +
      [40, 60, 80, 100, 120].map((v) => tx(X(v), base + 16, String(v), { anchor: 'middle' })).join('') +
      tx(290, 92, '90kg以上（橙）', { anchor: 'end', color: ORANGE_TEXT, bold: true }) +
      tx(290, 110, '実際 2.3%、正規分布 0.6%', { anchor: 'end', color: ORANGE_TEXT }) +
      tx(150, base + 36, '体重（kg）', { anchor: 'middle' }) +
      tx(150, base + 56, '左の裾は短く、右の裾は長い', { anchor: 'middle', color: INK, bold: true }),
  );
}

// 3.3 節5：2変量正規分布（数学 N(60,10²)、英語 N(65,8²)、相関0.6）
function bivariateSvg(): string {
  const X = (v: number) => 38 + (v - 30) * 4.1;
  const Y = (v: number) => 224 - (v - 41) * 3.9;
  const ring = (c: number) =>
    path(
      `M${Array.from({ length: 73 }, (_, i) => {
        const a = (i / 72) * 2 * Math.PI;
        const r = Math.sqrt(c);
        return `${n1(X(60 + 10 * r * Math.cos(a)))} ${n1(Y(65 + 8 * r * (0.6 * Math.cos(a) + 0.8 * Math.sin(a))))}`;
      }).join(' L')} Z`,
      TEAL,
      1.8,
      TEAL,
      0.08,
    );
  const r = rng(33);
  const cloud = Array.from({ length: 70 }, () => {
    const a = gauss(r);
    const b = gauss(r);
    return dot(X(60 + 10 * a), Y(65 + 8 * (0.6 * a + 0.8 * b)), 2, GRAY, 0.7);
  }).join('');
  const L = (x: number) => 65 + 0.48 * (x - 60);
  return svg(
    294,
    '数学と英語の点数の2変量正規分布。内側の楕円に50%、外側の楕円に95%が入る。数学が80点の人に限ると、英語は平均74.6点、標準偏差6.4点の正規分布になる',
    head(14, '内側の楕円に50%、外側に95%が入る') +
      ln(38, 224, 288, 224) +
      ln(38, 34, 38, 224) +
      [40, 60, 80].map((v) => tx(X(v), 240, String(v), { anchor: 'middle' })).join('') +
      [50, 65, 80].map((v) => tx(33, Y(v) + 4, String(v), { anchor: 'end' })).join('') +
      ring(5.991) +
      ring(1.386) +
      cloud +
      ln(X(36), Y(L(36)), X(86), Y(L(86)), INK, 1.4, '5 3') +
      ln(X(80), 224, X(80), Y(88), ORANGE, 1.2, '3 3') +
      ln(X(80), Y(68.2), X(80), Y(81), ORANGE, 5) +
      dot(X(80), Y(74.6), 5, ORANGE_TEXT) +
      tx(163, 260, '横：数学／縦：英語', { anchor: 'middle' }) +
      tx(150, 281, '橙＝数学80点の人の英語（74.6±6.4）', { anchor: 'middle', color: ORANGE_TEXT, bold: true }),
  );
}

export const EXTRA_FIGURES: Record<string, string> = {
  sampling: fig(
    samplingSvg(),
    '28個の個体から標本を選ぶ例です。<strong>単純無作為抽出</strong>は、全体から等しい確率でばらばらに選びます。<strong>層化抽出</strong>は、似た者どうしの層（帯）に分け、どの層からも選びます。<strong>クラスター抽出</strong>は、集団（枠）を先に選び、選んだ枠の中を全部調べます。選ばれなかった枠からは1つも入りません。',
  ),
  timeseries: fig(
    timeseriesSvg(),
    '周期12の季節の波をもつ、作り物の月次データです。項数を周期の12に合わせると季節の波が打ち消し合い、右上がりの傾向が残ります。項数をさらに増やすと線はもっとなめらかになりますが、計算できない両端が広がり、短い期間の本当の動きもならされて見えなくなります。',
  ),
  'f-corr-matrix': fig(
    table(
      ['', '気温', 'アイス', '茶飲料'],
      [
        ['気温', '1', '0.925', '0.904'],
        ['アイス', '0.925', '1', '0.924'],
        ['茶飲料', '0.904', '0.924', '1'],
      ],
    ),
    '2025年の12か月で計算した相関行列です。気温は東京の月平均、アイス（アイスクリームとシャーベット）と茶飲料は東京都区部の1世帯あたりの支出です。',
  ),
  'f-strata-scatter': fig(strataScatterSvg(), '同じ商品を売る店を、小さい店（丸）と大きい店（四角）に分けた説明用の数値です。点線は店ごとの回帰直線です。'),
  'f-cross-table': fig(
    table(
      ['', '買った', '買わない', '合計'],
      [
        ['会員', '24', '16', '40'],
        ['（行%）', '60.0', '40.0', '100.0'],
        ['（列%）', '40.0', '11.4', '20.0'],
        ['非会員', '36', '124', '160'],
        ['（行%）', '22.5', '77.5', '100.0'],
        ['（列%）', '60.0', '88.6', '80.0'],
        ['合計', '60', '140', '200'],
      ],
      [0, 3, 6],
    ),
    'ある店に来た200人の説明用の数値です。行%は同じ行の合計（右端）に対する割合、列%は同じ列の合計（下端）に対する割合です。',
  ),
  'f-weight-real': fig(weightSvg(), '棒は2025年度の学校保健統計の1kgごとの割合、線は平均と標準偏差をそろえた正規分布です。右端の棒は125kg以上をまとめたものです。'),
  'f-weight-table': fig(
    table(
      ['範囲', '実際の割合', '正規分布'],
      [
        ['45kg以下', '1.9%', '6.0%'],
        ['52〜72kg（±1標準偏差）', '73.7%', '67.2%'],
        ['80kg以上', '6.6%', '5.4%'],
        ['90kg以上', '2.3%', '0.6%'],
      ],
    ),
    '分布表の80kgの欄は、79.5kgから80.5kgまでとみなして計算しました（こう読むと、表から計算した平均が公表値の62.2kgに合います）。',
  ),
  'f-bivariate': fig(bivariateSvg(), '数学は平均60・標準偏差10、英語は平均65・標準偏差8、相関係数0.6の例です。黒い点線は、数学の点数ごとの英語の平均です。灰色の点は、この分布から作った70人分の例です。'),
};
