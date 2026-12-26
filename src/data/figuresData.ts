// 公的統計の数字を読む図と、計算の表です。数字の出典は modules.ts の各モジュールの sources に書きます。
// figures.ts の FIGURE_TABLE にまとめて入れます。
import { TEAL, ORANGE, ORANGE_TEXT, INK, GRAY, tx, head, ln, dot, box, svg, fig } from './figureKit';

/** 数字の表。1列目は左寄せ、ほかは右寄せ */
export function table(heads: string[], rows: string[][], bold: number[] = []): string {
  const cell = (tag: 'th' | 'td', t: string, i: number, strong = false) =>
    `<${tag} style="${i === 0 && t.length <= 5 ? 'white-space:nowrap;' : ''}padding:5px 6px;border-bottom:${tag === 'th' ? `2px solid ${TEAL}` : '1px solid #e8e7e5'};font-size:13px;text-align:${i === 0 ? 'left' : 'right'}${strong ? ';font-weight:700' : ''}">${t}</${tag}>`;
  return `<div style="overflow-x:auto"><table style="border-collapse:collapse;margin:0 auto;color:${INK}"><thead><tr>${heads.map((h, i) => cell('th', h, i)).join('')}</tr></thead><tbody>${rows
    .map((r, k) => `<tr>${r.map((c, i) => cell('td', c, i, bold.includes(k))).join('')}</tr>`)
    .join('')}</tbody></table></div>`;
}

// 1.1 所得金額階級別の世帯の割合（%）。最後は2000万円以上
const INCOME = [5.8, 12.2, 13.5, 13.0, 9.6, 9.1, 7.5, 6.2, 4.9, 4.3, 3.1, 2.3, 1.9, 1.4, 1.0, 0.7, 0.7, 0.3, 0.5, 0.3, 1.6];
function incomeSvg(): string {
  const w = 13;
  const x0 = 18;
  const base = 186;
  const X = (v: number) => x0 + (v / 100) * w;
  const bars = INCOME.map((p, i) => box(x0 + i * w, base - p * 9, w, p * 9, i === 20 ? GRAY : TEAL, 0.28)).join('');
  return svg(
    232,
    '世帯の所得の分布。200万から300万円未満が13.5%で最も多く、右に長い裾をもつ。中央値451万円、平均575.2万円',
    head(14, '所得金額階級別の世帯の割合（%）') +
      bars +
      tx(X(250), base - 13.5 * 9 - 5, '13.5', { anchor: 'middle', color: INK }) +
      ln(X(451), 46, X(451), base, INK, 2) +
      tx(X(451) + 5, 54, '中央値 451万円', { color: INK, bold: true }) +
      ln(X(575.2), 70, X(575.2), base, ORANGE, 2.4) +
      tx(X(575.2) + 5, 80, '平均 575.2万円', { color: ORANGE_TEXT, bold: true }) +
      ln(x0, base, x0 + 21 * w, base) +
      [0, 500, 1000, 1500].map((v) => tx(X(v), base + 16, String(v), { anchor: 'middle' })).join('') +
      tx(X(2050), base + 16, '2000以上', { anchor: 'end' }) +
      tx(150, base + 36, '1世帯の年間所得（万円）', { anchor: 'middle' }),
  );
}

// 1.2 東京の月平均気温（℃）と、東京都区部の1世帯あたりアイスクリーム支出（円）。2025年1〜12月
const TEMP = [6.6, 6.5, 10.7, 15.6, 19.2, 24.7, 28.4, 29.6, 26.5, 18.5, 12.8, 8.4];
const ICE = [553, 594, 899, 968, 1340, 1559, 1780, 1745, 1256, 852, 680, 800];
function iceSvg(): string {
  const X = (t: number) => 44 + (t / 32) * 244;
  const Y = (v: number) => 196 - (v / 2000) * 160;
  const pick = [0, 3, 6, 9];
  const lab: Record<number, [number, number]> = { 0: [0, 17], 3: [-9, -7], 6: [-9, -6], 9: [9, 12] };
  return svg(
    240,
    '2025年の12か月の散布図。横軸は東京の月平均気温、縦軸は東京都区部の1世帯あたりアイスクリーム支出。右上がりに並び、相関係数は0.92',
    head(14, '2025年の12か月（点1つが1か月）') +
      [0, 500, 1000, 1500, 2000].map((v) => ln(44, Y(v), 288, Y(v), '#e8e7e5', 1) + tx(40, Y(v) + 4, String(v), { anchor: 'end' })).join('') +
      ln(X(17.275), Y(0), X(17.275), 36, GRAY, 1, '4 3') +
      ln(44, Y(1038.25), 288, Y(1038.25), GRAY, 1, '4 3') +
      TEMP.map((t, i) => dot(X(t), Y(ICE[i]), pick.includes(i) ? 5.5 : 3.6, pick.includes(i) ? ORANGE : TEAL)).join('') +
      pick.map((i) => tx(X(TEMP[i]) + lab[i][0], Y(ICE[i]) + lab[i][1], `${i + 1}月`, { color: ORANGE_TEXT, bold: true, anchor: i === 6 || i === 3 ? 'end' : i === 0 ? 'middle' : 'start' })).join('') +
      [0, 10, 20, 30].map((t) => tx(X(t), 212, String(t), { anchor: 'middle' })).join('') +
      tx(166, 232, '月平均気温（℃）／縦はアイス支出（円）', { anchor: 'middle' }),
  );
}

// 6.1 15歳以上人口を3つに分ける帯（2025年平均、万人）
function labourSvg(): string {
  const W = 284;
  const total = 10973;
  const e = (6828 / total) * W;
  const u = (176 / total) * W;
  const n = W - e - u;
  return svg(
    190,
    '15歳以上人口10973万人の内訳。就業者6828万人、完全失業者176万人、非労働力人口3962万人。労働力人口は就業者と完全失業者の合計7004万人',
    head(14, '15歳以上人口 10973万人（2025年平均）') +
      box(8, 30, e, 40, TEAL, 0.3) +
      box(8 + e, 30, u, 40, ORANGE, 0.85) +
      box(8 + e + u, 30, n, 40, GRAY, 0.2) +
      tx(8 + e / 2, 55, '就業者 6828', { anchor: 'middle', color: INK, bold: true }) +
      tx(8 + e + u + n / 2, 47, '非労働力', { anchor: 'middle', color: INK }) +
      tx(8 + e + u + n / 2, 63, '3962', { anchor: 'middle', color: INK }) +
      ln(8 + e + u / 2, 72, 8 + e + u / 2, 88, ORANGE, 1.4) +
      tx(8 + e + u / 2, 102, '完全失業者 176', { anchor: 'middle', color: ORANGE_TEXT, bold: true }) +
      ln(8, 122, 8 + e + u, 122, INK, 1.6) +
      ln(8, 117, 8, 127, INK, 1.6) +
      ln(8 + e + u, 117, 8 + e + u, 127, INK, 1.6) +
      tx(8 + (e + u) / 2, 142, '労働力人口 7004（失業率の分母）', { anchor: 'middle', color: INK, bold: true }) +
      ln(8, 160, 8 + W, 160, GRAY, 1.6) +
      ln(8, 155, 8, 165) +
      ln(8 + W, 155, 8 + W, 165) +
      tx(150, 180, '15歳以上人口 10973（就業率の分母）', { anchor: 'middle' }),
  );
}

const code = (s: string) =>
  `<pre style="margin:0;padding:10px 12px;background:#f7f6f3;border:1px solid #e8e7e5;border-radius:6px;overflow-x:auto;font-size:12.5px;line-height:1.6;text-align:left;color:${INK}">${s}</pre>`;
const PY_REG = `import numpy as np
from scipy import stats

hours = [1, 2, 3, 4, 5]
score = [50, 56, 59, 66, 69]
r = stats.linregress(hours, score)
print(f"slope={r.slope:.3f}")
print(f"intercept={r.intercept:.3f}")
print(f"stderr={r.stderr:.3f}")
print(f"p={r.pvalue:.5f}")
print(f"R2={r.rvalue**2:.4f}")`;

// 2.1 令和7年簡易生命表の生存数（10万人あたり）
const LIFE = { 男: { l65: 89892, l90: 26705 }, 女: { l65: 94533, l90: 50819 } } as const;
const num = (v: number) => String(v).replace(/\B(?=(\d{3})+$)/g, ',');
const p3 = (v: number) => v.toFixed(3);

// 2.1 節3：90歳まで生きる人数は同じで、全体（分母）だけが変わる
function lifeConditionSvg(): string {
  const W = 284;
  const one = (sex: '男' | '女', top: number) => {
    const { l65, l90 } = LIFE[sex];
    const w65 = (l65 / 100000) * W;
    const w90 = (l90 / 100000) * W;
    const bar = (y: number, whole: number, p: number) =>
      box(8, y, whole, 26, GRAY, 0.14) + box(8, y, w90, 26, TEAL, 0.42) + tx(8 + w90 / 2, y + 18, p3(p), { anchor: 'middle', color: INK, bold: true, size: 13 });
    return (
      head(top, `${sex}：90歳まで生きるのは ${num(l90)}人`, TEAL) +
      tx(8, top + 20, '生まれた 100,000人を全体にすると', { color: INK }) +
      bar(top + 26, W, l90 / 100000) +
      tx(8, top + 70, `65歳まで生きた ${num(l65)}人を全体にすると`, { color: INK }) +
      bar(top + 76, w65, l90 / l65) +
      `<rect x="${(8 + w65).toFixed(1)}" y="${top + 76}" width="${(W - w65).toFixed(1)}" height="26" fill="none" stroke="${GRAY}" stroke-dasharray="3 3" />`
    );
  };
  return svg(256, '90歳まで生きる確率。男は生まれた10万人のうち0.267、65歳まで生きた89892人のうち0.297。女は0.508と0.538', one('男', 16) + one('女', 146));
}

// 2.1 節4：夫婦2人が90歳を迎えるかどうかの4通りを、面積で表す（独立とみなした場合）
function coupleSvg(): string {
  const h = LIFE.男.l90 / LIFE.男.l65;
  const w = LIFE.女.l90 / LIFE.女.l65;
  const x0 = 62;
  const y0 = 42;
  const W = 226;
  const H = 180;
  const a = h * W;
  const b = w * H;
  const cell = (cx: number, cy: number, s: string, v: number) =>
    tx(cx, cy - 3, s, { anchor: 'middle', color: INK }) + tx(cx, cy + 14, p3(v), { anchor: 'middle', color: INK, bold: true, size: 13 });
  return svg(
    250,
    '夫が90歳を迎える確率0.297を横、妻が迎える確率0.538を縦にとった正方形。2人とも0.160、夫だけ0.137、妻だけ0.378、どちらも迎えない0.325',
    tx(x0 + a / 2, 18, '夫が迎える', { anchor: 'middle', color: ORANGE_TEXT, bold: true }) +
      tx(x0 + a / 2, 34, p3(h), { anchor: 'middle', color: ORANGE_TEXT, bold: true }) +
      tx(x0 + a + (W - a) / 2, 18, '夫は迎えない', { anchor: 'middle' }) +
      tx(x0 + a + (W - a) / 2, 34, p3(1 - h), { anchor: 'middle' }) +
      tx(x0 - 6, y0 + b / 2 - 10, '妻が', { anchor: 'end', color: TEAL, bold: true }) +
      tx(x0 - 6, y0 + b / 2 + 5, '迎える', { anchor: 'end', color: TEAL, bold: true }) +
      tx(x0 - 6, y0 + b / 2 + 20, p3(w), { anchor: 'end', color: TEAL, bold: true }) +
      tx(x0 - 6, y0 + b + (H - b) / 2 - 10, '妻は', { anchor: 'end' }) +
      tx(x0 - 6, y0 + b + (H - b) / 2 + 5, '迎えない', { anchor: 'end' }) +
      tx(x0 - 6, y0 + b + (H - b) / 2 + 20, p3(1 - w), { anchor: 'end' }) +
      box(x0, y0, a, b, TEAL, 0.5, false) +
      box(x0 + a, y0, W - a, b, TEAL, 0.2, false) +
      box(x0, y0 + b, a, H - b, ORANGE, 0.25, false) +
      box(x0 + a, y0 + b, W - a, H - b, GRAY, 0.12, false) +
      ln(x0 + a, y0, x0 + a, y0 + H, '#ffffff', 2) +
      ln(x0, y0 + b, x0 + W, y0 + b, '#ffffff', 2) +
      cell(x0 + a / 2, y0 + b / 2, '2人とも', h * w) +
      cell(x0 + a + (W - a) / 2, y0 + b / 2, '妻だけ', (1 - h) * w) +
      cell(x0 + a / 2, y0 + b + (H - b) / 2, '夫だけ', h * (1 - w)) +
      cell(x0 + a + (W - a) / 2, y0 + b + (H - b) / 2, 'どちらも迎えない', (1 - h) * (1 - w)) +
      tx(x0 + W / 2, y0 + H + 20, '正方形の面積を1とした4つの確率', { anchor: 'middle' }),
  );
}

// 6.2 節2：同じ8個を3通りの決め方で4等分した箱
function softQuartSvg(): string {
  const xs = [47, 48, 49, 50, 50, 51, 52, 53];
  const X = (v: number) => 26 + (v - 46.5) * 38;
  const rows: [string, string, number, number, string][] = [
    ['1番目から8番目までを4等分', 'QUARTILE.INC、R の quantile、NumPy', 48.75, 51.25, TEAL],
    ['半分に分けて中央値を取る', '手計算、この8個での R の boxplot', 48.5, 51.5, INK],
    ['0番目から9番目までを4等分', 'QUARTILE.EXC、Python の statistics', 48.25, 51.75, ORANGE],
  ];
  const seen = new Map<number, number>();
  const dots = xs
    .map((v) => {
      const k = seen.get(v) ?? 0;
      seen.set(v, k + 1);
      return dot(X(v), 34 - k * 11, 4.4, INK);
    })
    .join('');
  return svg(
    322,
    '8個のデータの第1四分位数と第3四分位数。1番目から8番目を4等分すると48.75と51.25、半分に分けると48.5と51.5、0番目から9番目を4等分すると48.25と51.75',
    dots +
      ln(X(46.6), 44, X(53.4), 44) +
      [47, 48, 49, 50, 51, 52, 53].map((v) => ln(X(v), 44, X(v), 48) + tx(X(v), 61, String(v), { anchor: 'middle' })).join('') +
      rows
        .map(([how, who, q1, q3, c], i) => {
          const y = 86 + i * 80;
          return (
            tx(8, y, how, { color: INK, bold: true }) +
            tx(8, y + 16, who) +
            box(X(q1), y + 24, X(q3) - X(q1), 24, c, 0.22) +
            ln(X(50), y + 24, X(50), y + 48, c, 2) +
            tx(X(q1) - 5, y + 41, String(q1), { anchor: 'end', color: INK }) +
            tx(X(q3) + 5, y + 41, String(q3), { color: INK })
          );
        })
        .join(''),
  );
}

const R_TTEST = `x &lt;- c(48,50,51,47,53,52,49,50)
y &lt;- c(49,54,55,58)
t.test(x, y)`;
const PY_TTEST = `from scipy import stats
x = [48,50,51,47,53,52,49,50]
y = [49,54,55,58]
stats.ttest_ind(x, y)`;

export const DATA_FIGURES: Record<string, string> = {
  'f-life-condition': fig(lifeConditionSvg(), '令和7年簡易生命表の生存数から計算しました。緑の人数は上下の帯で同じです。65歳になる前に亡くなった人（点線）を全体から外すので、割合が上がります。'),
  'f-couple': fig(coupleSvg(), '夫と妻が独立なら、4つの確率は縦と横の長さの積になります。少なくとも1人が迎える確率は、右下を除いた3つの面積の合計で、0.675です。'),
  'f-soft-var': fig(
    table(
      ['関数（何も指定しないとき）', '割る数', '答え'],
      [
        ['表計算 VAR.S', '7', '4.0'],
        ['表計算 VAR.P', '8', '3.5'],
        ['R　var', '7', '4.0'],
        ['Python　pandas の var', '7', '4.0'],
        ['Python　NumPy の np.var', '8', '3.5'],
      ],
    ),
    '同じ8個を入れて実行した結果です。表計算は LibreOffice Calc 24.2 で、関数の名前と計算は Excel と同じです。R は4.3.3、pandas は3.0.5、NumPy は2.5.3です。',
  ),
  'f-soft-quart': fig(softQuartSvg(), '上の点が8個のデータ、箱の両端が第1四分位数と第3四分位数です。中央値はどれも50ですが、箱の幅は2.5、3.0、3.5と違います。'),
  'f-soft-ttest': fig(
    code(R_TTEST) +
      '<div style="height:4px"></div>' +
      code('Welch Two Sample t-test\nt = -2, df = 3.8844, p-value = 0.1182') +
      '<div style="height:14px"></div>' +
      code(PY_TTEST) +
      '<div style="height:4px"></div>' +
      code('statistic=-2.469\npvalue=0.0332, df=10.0'),
    '上が R 4.3.3、下が Python（SciPy 1.18.1）のコードと結果です。結果は、t 値、自由度、p 値だけを抜き出しました。',
  ),
  'f-income-hist': fig(incomeSvg(), '灰色の棒は「2000万円以上」をまとめた階級なので、幅がほかの階級と違います。平均の線は、いちばん高い山よりかなり右にあります。'),
  'f-temp-ice': fig(iceSvg(), '橙の点が、下の手計算で使う1月、4月、7月、10月です。点線は、この4か月の平均（17.275℃、1038.25円）です。'),
  'f-temp-ice-table': fig(
    table(
      ['月', '気温 x', '支出 y', 'xの偏差', 'yの偏差', '偏差の積'],
      [
        ['1月', '6.6', '553', '−10.675', '−485.25', '5180.0'],
        ['4月', '15.6', '968', '−1.675', '−70.25', '117.7'],
        ['7月', '28.4', '1780', '11.125', '741.75', '8252.0'],
        ['10月', '18.5', '852', '1.225', '−186.25', '−228.2'],
        ['合計', '69.1', '4153', '0', '0', '13321.5'],
      ],
      [4],
    ),
    '10月だけは、気温が平均より上なのに支出は平均より下なので、積が負になります。',
  ),
  'f-cpi-table': fig(
    table(
      ['費目', 'ウエイト', '2024年', '2025年'],
      [
        ['食料', '2626', '117.8', '125.8'],
        ['住居', '2149', '103.1', '104.0'],
        ['光熱・水道', '693', '112.8', '116.9'],
        ['家具・家事用品', '387', '118.4', '121.6'],
        ['被服及び履物', '353', '108.2', '111.1'],
        ['保健医療', '477', '102.8', '104.3'],
        ['交通・通信', '1493', '97.4', '100.0'],
        ['教育', '304', '101.6', '97.1'],
        ['教養娯楽', '911', '112.9', '115.6'],
        ['諸雑費', '607', '104.8', '105.9'],
        ['総合', '10000', '108.5', '111.9'],
      ],
      [10],
    ),
    '全国の年平均の指数（2020年＝100）。ウエイトは、2020年の家計の支出を10000としたときの各費目の大きさです。',
  ),
  'f-joint-table': fig(
    table(
      ['', 'Y＝0', 'Y＝1', 'Xの確率'],
      [
        ['X＝1', '0.4', '0.2', '0.6'],
        ['X＝2', '0.1', '0.3', '0.4'],
        ['Yの確率', '0.5', '0.5', '1'],
      ],
      [2],
    ),
    '客1人が買うコーヒーの杯数 X と、ケーキの個数 Y の同時分布（説明用の数値）。右端と下端の合計が、X だけ、Y だけの分布（周辺分布）です。',
  ),
  'f-clt-check': fig(
    table(
      ['n', '左に外れる', '右に外れる', '合計'],
      [
        ['5', '0.04%', '4.33%', '4.38%'],
        ['10', '0.58%', '3.93%', '4.51%'],
        ['30', '1.40%', '3.40%', '4.81%'],
        ['100', '1.92%', '3.02%', '4.94%'],
        ['400', '2.22%', '2.77%', '4.98%'],
        ['正規分布', '2.50%', '2.50%', '5.00%'],
      ],
      [5],
    ),
    '平均1の指数分布から n 個を取ったとき、標準化した標本平均が −1.96 より小さい、または 1.96 より大きい確率です。ガンマ分布で正確に計算しました。30個で右に外れる確率を表計算ソフトで出す式は =1-GAMMA.DIST(30+1.96*SQRT(30),30,1,TRUE) です。',
  ),
  'f-strata-table': fig(
    table(
      ['層', '構成比', '支持率', '割り当て', '層内の分散'],
      [
        ['都市部', '0.6', '0.7', '60人', '0.21'],
        ['町村部', '0.4', '0.2', '40人', '0.16'],
        ['全体', '1', '0.5', '100人', '0.25'],
      ],
      [2],
    ),
    '支持率が層によって大きく違う例（説明用の数値）。層内の分散は「支持率×（1−支持率）」で、都市部なら 0.7×0.3＝0.21 です。どちらの層も、層の中の分散は全体の0.25より小さくなっています。',
  ),
  'f-labour-band': fig(labourSvg(), '同じ人数でも、どの人口で割るかで率が変わります。3つの内訳を足すと10966万人で、15歳以上人口より7万人少なくなります。就業状態の分からない人（就業状態不詳）が2025年平均で約7万人いるためです。'),
  'f-py-reg': fig(
    code(PY_REG) + '<div style="height:8px"></div>' + code('slope=4.800\nintercept=45.600\nstderr=0.346\np=0.00081\nR2=0.9846'),
    '上がコード、下が実行結果です（SciPy 1.18.1）。',
  ),
};
