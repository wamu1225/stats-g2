// 公的統計の数字を読む図と、計算の表です。数字の出典は modules.ts の各モジュールの sources に書きます。
// figures.ts の FIGURE_TABLE にまとめて入れます。
import { TEAL, ORANGE, ORANGE_TEXT, INK, GRAY, tx, head, ln, dot, box, svg, fig, path, pts, npdf } from './figureKit';

/** 数字の表。1列目は左寄せ、ほかは右寄せ */
function table(heads: string[], rows: string[][], bold: number[] = []): string {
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

// 3.2 17歳男子の身長の分布（千人あたり）。150〜191cm
const HEIGHT = [0.3, 0.5, 0.4, 0.8, 1.8, 2.2, 4.0, 4.2, 6.2, 9.0, 14.2, 19.6, 21.7, 27.7, 35.1, 44.2, 51.9, 54.8, 58.8, 66.1, 71.3, 70.4, 66.6, 56.3, 56.3, 50.2, 46.0, 36.5, 28.7, 24.9, 18.3, 13.4, 11.8, 8.2, 5.0, 4.9, 3.0, 1.2, 1.5, 0.8, 0.2, 0.2];
function heightSvg(): string {
  const w = 6.6;
  const x0 = 12;
  const base = 176;
  const X = (cm: number) => x0 + (cm - 149.5) * w;
  const Y = (d: number) => base - d * 1000 * 1.85;
  return svg(
    220,
    '17歳男子の身長の分布の棒と、平均170.6cm、標準偏差5.99cmの正規分布の曲線。ほぼ重なる',
    head(14, '17歳男子の身長（棒）と正規分布（線）') +
      HEIGHT.map((p, i) => box(X(149.5 + i), base - p * 1.85, w, p * 1.85, i >= 30 ? ORANGE : TEAL, i >= 30 ? 0.6 : 0.25)).join('') +
      path(`M${pts((v) => npdf(v, 170.6, 5.99), 150, 191, X, Y, 100)}`, INK, 2) +
      ln(x0, base, 292, base) +
      [150, 160, 170, 180, 190].map((v) => tx(X(v), base + 16, String(v), { anchor: 'middle' })).join('') +
      tx(X(181), 120, '180cm以上', { color: ORANGE_TEXT, bold: true }) +
      tx(X(181), 136, '6.9%', { color: ORANGE_TEXT, bold: true }) +
      tx(150, base + 36, '身長（cm）', { anchor: 'middle' }),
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
const PY_T = `x = [48, 50, 51, 47, 53, 52, 49, 50]
print(np.var(x), np.var(x, ddof=1))
t = stats.ttest_1samp(x, popmean=49)
ci = t.confidence_interval(0.95)
print(f"t={t.statistic:.3f}")
print(f"p={t.pvalue:.3f}")
print(f"({ci.low:.2f}, {ci.high:.2f})")`;

export const DATA_FIGURES: Record<string, string> = {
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
  'f-height-real': fig(heightSvg(), '棒は2025年度の学校保健統計、線は平均170.6cm、標準偏差5.99cmの正規分布です。'),
  'f-height-table': fig(
    table(
      ['範囲', '実際の割合', '正規分布'],
      [
        ['165〜176cm（±1標準偏差）', '69.3%', '68.3%'],
        ['159〜182cm（±2標準偏差）', '95.4%', '95.5%'],
        ['153〜188cm（±3標準偏差）', '99.7%', '99.7%'],
        ['180cm以上', '6.9%', '6.9%'],
      ],
    ),
    '正規分布の列は、たとえば165〜176cmなら164.5cmから176.5cmまでの面積です。',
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
  'f-labour-band': fig(labourSvg(), '同じ人数でも、どの人口で割るかで率が変わります。四捨五入のため、内訳の合計は15歳以上人口と少しずれます。'),
  'f-py-reg': fig(
    code(PY_REG) + '<div style="height:8px"></div>' + code('slope=4.800\nintercept=45.600\nstderr=0.346\np=0.00081\nR2=0.9846'),
    '上がコード、下が実行結果です（SciPy 1.18.1）。',
  ),
  'f-py-t': fig(code(PY_T) + '<div style="height:8px"></div>' + code('3.5 4.0\nt=1.414\np=0.200\n(48.33, 51.67)'), '前のコードの続きです。1行目の3.5が n 割り、4.0が n−1 割りの分散です。'),
};
