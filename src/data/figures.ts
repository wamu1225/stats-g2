// 3.4 以降の節の図は figuresExam.ts にあり、下の FIGURE_TABLE にまとめて入れます。
// 図の表（計画1件目・2026-12-06）です。本文に [[f-名前]] と書くと、App（React）と
// 静的HTML（scripts/prerender.ts）の両方が、ここから同じ図を描きます。
// 図を足すときは、ここに1つ書くだけです。App.tsx・prerender.ts は触りません。
// 値は <figure class="g2-figure"> の HTML 文字列です（SVG は g2-fig-svg、注は g2-fig-cap）。
// 見た目は既存の図（箱ひげ図など）の色と文字の大きさに合わせます（文字は11px以上）。


import { BASIC_FIGURES } from './figuresBasic';
import { EXAM_FIGURES } from './figuresExam';
import { DATA_FIGURES } from './figuresData';
import { EXTRA_FIGURES } from './figuresExtra';

const TEAL = '#0f766e';
const ORANGE = '#dd5b2a';
const INK = '#33302c';
const GRAY = '#8a857e';

// 1.1 節1：右に裾の長い年収10人の点と、最頻値・中央値・平均の3本の縦線
function centerLinesSvg(): string {
  const incomes = [250, 300, 300, 350, 400, 450, 500, 600, 900, 2000];
  const x = (v: number) => 28 + v * 0.148;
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
        `<line x1="${x(v)}" y1="${axisY}" x2="${x(v)}" y2="${axisY + 4}" stroke="${GRAY}" /><text x="${x(v)}" y="${axisY + 17}" text-anchor="middle" font-size="12.6" fill="#615d59">${v}</text>`,
    )
    .join('');
  return `<svg viewBox="0 0 360 168" role="img" aria-label="年収10人の点と3本の線：最頻値300万円、中央値425万円、平均605万円。2000万円の1人が平均だけを右へ引っ張る" class="g2-fig-svg">
    ${line(605, 22, TEAL)}${line(425, 40, INK)}${line(300, 58, ORANGE)}
    <line x1="14" y1="${axisY}" x2="346" y2="${axisY}" stroke="${GRAY}" stroke-width="1.5" />
    ${ticks}${dots}
    <text x="${x(605) + 5}" y="30" font-size="12.8" font-weight="700" fill="${TEAL}">平均 605</text>
    <text x="${x(425) - 5}" y="48" text-anchor="end" font-size="12.8" font-weight="700" fill="${INK}">中央値 425</text>
    <text x="${x(300) - 5}" y="66" text-anchor="end" font-size="12.8" font-weight="700" fill="${ORANGE}">最頻値 300</text>
    <text x="${x(2000) - 4}" y="${axisY - 24}" text-anchor="end" font-size="12.6" fill="#615d59">2000万円の1人</text>
    <text x="346" y="162" text-anchor="end" font-size="12.6" fill="#615d59">年収（万円）</text>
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
      return `<line x1="${px(v)}" y1="${axisY}" x2="${px(mean)}" y2="${axisY}" stroke="${TEAL}" stroke-width="3" /><text x="${mid}" y="${axisY - 8}" text-anchor="middle" font-size="12.6" font-weight="700" fill="${TEAL}">${d > 0 ? '+' : '−'}${Math.abs(d)}</text>`;
    })
    .join('');
  const dots = vals.map((v) => `<circle cx="${px(v)}" cy="${axisY}" r="5" fill="${INK}" /><text x="${px(v)}" y="${axisY + 20}" text-anchor="middle" font-size="12.6" fill="#615d59">${v}</text>`).join('');
  const squares = vals
    .map((v) => {
      const d = Math.abs(v - mean);
      const side = d * k;
      if (d === 0) return `<text x="${px(v)}" y="122" text-anchor="middle" font-size="12.6" fill="#615d59">0</text>`;
      return `<rect x="${px(v) - side / 2}" y="102" width="${side}" height="${side}" fill="${ORANGE}" fill-opacity="0.22" stroke="${ORANGE}" stroke-width="1.5" /><text x="${px(v)}" y="${102 + side / 2 + 4}" text-anchor="middle" font-size="12.6" font-weight="700" fill="#8a3412">${d * d}</text>`;
    })
    .join('');
  return `<svg viewBox="0 0 360 202" role="img" aria-label="5人の点数3・5・7・9・11の偏差を一辺とする正方形：面積は16・4・0・4・16で合計40。n−1の4で割ると分散10" class="g2-fig-svg">
    <line x1="${px(mean)}" y1="26" x2="${px(mean)}" y2="${axisY + 8}" stroke="${INK}" stroke-width="1.5" stroke-dasharray="3 3" />
    <text x="${px(mean)}" y="20" text-anchor="middle" font-size="12.8" font-weight="700" fill="${INK}">平均 7</text>
    ${segs}${dots}
    <text x="14" y="92" font-size="12.6" fill="#615d59">偏差を一辺にした正方形（数字は面積）</text>
    ${squares}
    <text x="180" y="174" text-anchor="middle" font-size="12.8" font-weight="700" fill="${INK}">面積の合計 16＋4＋0＋4＋16 ＝ 40</text>
    <text x="180" y="194" text-anchor="middle" font-size="12.8" font-weight="700" fill="${ORANGE}">分散 ＝ 40 ÷ (5−1) ＝ 10　標準偏差 ≈ 3.2</text>
  </svg>`;
}

// 1.2 節1：変数の種類から、使うグラフへの分かれ道（記号は各グラフの形の見本）
function chartChoiceSvg(): string {
  const box = (x: number, y: number, w: number, h: number, label: string, color: string) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="${color}" fill-opacity="0.12" stroke="${color}" stroke-width="1.5" /><text x="${x + w / 2}" y="${y + h / 2 + 4}" text-anchor="middle" font-size="12.8" font-weight="700" fill="${color}">${label}</text>`;
  const icon = (kind: string, x: number, y: number, c: string) => {
    if (kind === 'bar') return [0, 1, 2].map((i) => `<rect x="${x + i * 8}" y="${y + 12 - [8, 12, 5][i]}" width="6" height="${[8, 12, 5][i]}" fill="${c}" />`).join('');
    if (kind === 'pie') return `<circle cx="${x + 11}" cy="${y + 7}" r="7" fill="none" stroke="${c}" stroke-width="1.5" /><path d="M${x + 11} ${y + 7} L${x + 11} ${y} A7 7 0 0 1 ${x + 18} ${y + 7} Z" fill="${c}" />`;
    if (kind === 'hist') return [0, 1, 2, 3].map((i) => `<rect x="${x + i * 6}" y="${y + 12 - [4, 9, 12, 6][i]}" width="6" height="${[4, 9, 12, 6][i]}" fill="${c}" fill-opacity="0.75" stroke="#fff" stroke-width="0.6" />`).join('');
    if (kind === 'line') return `<polyline points="${x},${y + 11} ${x + 7},${y + 5} ${x + 14},${y + 8} ${x + 22},${y}" fill="none" stroke="${c}" stroke-width="2" />`;
    return [[0, 10], [6, 7], [11, 8], [16, 3], [22, 1]].map(([dx, dy]) => `<circle cx="${x + dx + 1}" cy="${y + dy}" r="2" fill="${c}" />`).join('');
  };
  const row = (x: number, y: number, kind: string, ask: string, name: string, c: string) =>
    `${icon(kind, x, y - 8, c)}<text x="${x + 32}" y="${y + 2}" font-size="12.6" fill="#615d59">${ask}</text><text x="${x + 32}" y="${y + 17}" font-size="12.8" font-weight="700" fill="${c}">→ ${name}</text>`;
  return `<svg viewBox="0 0 360 252" role="img" aria-label="グラフ選びの分かれ道：質的変数なら件数の比較は棒グラフ、割合は円グラフ。量的変数なら分布の形はヒストグラム、時間の流れは折れ線、2変数の関係は散布図" class="g2-fig-svg">
    ${box(110, 6, 140, 28, 'データは何の種類？', INK)}
    <line x1="180" y1="34" x2="180" y2="44" stroke="${GRAY}" stroke-width="1.5" /><line x1="86" y1="44" x2="274" y2="44" stroke="${GRAY}" stroke-width="1.5" />
    <line x1="86" y1="44" x2="86" y2="54" stroke="${GRAY}" stroke-width="1.5" /><line x1="274" y1="44" x2="274" y2="54" stroke="${GRAY}" stroke-width="1.5" />
    ${box(8, 54, 156, 40, '質的（血液型・県名）', ORANGE)}
    ${box(196, 54, 156, 40, '量的（点数・身長）', TEAL)}
    ${row(10, 124, 'bar', '件数を比べたい', '棒グラフ', ORANGE)}
    ${row(10, 170, 'pie', '割合を見たい', '円グラフ', ORANGE)}
    ${row(186, 124, 'hist', '散らばりを見たい', 'ヒストグラム', TEAL)}
    ${row(186, 170, 'line', '時間の流れを見たい', '折れ線', TEAL)}
    ${row(186, 216, 'dots', '2つの量の関係を見たい', '散布図', TEAL)}
  </svg>`;
}

// 1.2 節2：同じ100人の点数を、階級幅2点・10点・50点で描き分ける
function histogramBinsSvg(): string {
  let a = 20261208;
  const rnd = () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const scores: number[] = [];
  while (scores.length < 100) {
    const g = Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(2 * Math.PI * rnd());
    const v = Math.round(58 + 15 * g);
    if (v >= 0 && v <= 99) scores.push(v);
  }
  const panel = (w: number, top: number, title: string, note: string, color: string) => {
    const n = Math.ceil(100 / w);
    const counts = new Array(n).fill(0);
    scores.forEach((v) => counts[Math.floor(v / w)]++);
    const mx = Math.max(...counts);
    const base = top + 70;
    const bw = 300 / n;
    const bars = counts
      .map((c, i) => `<rect x="${(40 + i * bw).toFixed(1)}" y="${(base - (c / mx) * 52).toFixed(1)}" width="${bw.toFixed(1)}" height="${((c / mx) * 52).toFixed(1)}" fill="${color}" fill-opacity="0.7" stroke="#fff" stroke-width="${n > 20 ? 0.2 : 0.5}" />`)
      .join('');
    return `<text x="46" y="${top + 8}" font-size="12.8" font-weight="700" fill="${INK}">${title}</text><text x="346" y="${top + 8}" text-anchor="end" font-size="12.6" fill="#615d59">${note}</text>${bars}<line x1="40" y1="${base}" x2="340" y2="${base}" stroke="${GRAY}" /><line x1="40" y1="${base - 56}" x2="40" y2="${base}" stroke="${GRAY}" /><line x1="36" y1="${base - 52}" x2="40" y2="${base - 52}" stroke="${GRAY}" /><text x="34" y="${base - 48}" text-anchor="end" font-size="12.6" fill="#615d59">${mx}人</text><text x="34" y="${base + 4}" text-anchor="end" font-size="12.6" fill="#615d59">0</text>`;
  };
  const ticks = [0, 50, 100].map((v) => `<text x="${40 + v * 3 - (v === 100 ? 6 : 0)}" y="260" text-anchor="middle" font-size="12.6" fill="#615d59">${v}</text>`).join('');
  return `<svg viewBox="0 0 360 266" role="img" aria-label="同じ100人の試験点数を、階級幅2点・10点・50点で描いたヒストグラム。2点だとぎざぎざで形が分からず、10点だと山の形が見え、50点だと2本だけで形が消える" class="g2-fig-svg">
    ${panel(2, 4, '階級幅 2点', 'ぎざぎざで形が見えない', GRAY)}
    ${panel(10, 90, '階級幅 10点', '山の形が見える', TEAL)}
    ${panel(50, 176, '階級幅 50点', '2本だけで形が消える', ORANGE)}
    ${ticks}<text x="358" y="260" text-anchor="end" font-size="12.6" fill="#615d59">点</text>
  </svg>`;
}

// 1.2 節4：擬相関。気温が、アイス売上と水難事故の両方を押し上げている
function spuriousSvg(): string {
  const node = (x: number, y: number, w: number, label: string, c: string) =>
    `<rect x="${x}" y="${y}" width="${w}" height="30" rx="6" fill="${c}" fill-opacity="0.13" stroke="${c}" stroke-width="1.5" /><text x="${x + w / 2}" y="${y + 20}" text-anchor="middle" font-size="13" font-weight="700" fill="${c}">${label}</text>`;
  return `<svg viewBox="0 0 360 214" role="img" aria-label="擬相関：気温が上がるとアイス売上も水難事故も増えるので、アイス売上と水難事故に相関が出る。相関は0.80だが、気温の影響をそろえた偏相関は0.15と小さい（本文の仮の値）" class="g2-fig-svg">
    <defs><marker id="g2sp-a" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L8 4 L0 8 Z" fill="${TEAL}" /></marker></defs>
    ${node(120, 8, 120, '気温（交絡変数）', TEAL)}
    <line x1="150" y1="40" x2="82" y2="96" stroke="${TEAL}" stroke-width="2" marker-end="url(#g2sp-a)" />
    <line x1="210" y1="40" x2="278" y2="96" stroke="${TEAL}" stroke-width="2" marker-end="url(#g2sp-a)" />
    <text x="96" y="62" text-anchor="end" font-size="12.6" fill="#615d59">暑いと増える</text>
    <text x="264" y="62" font-size="12.6" fill="#615d59">暑いと増える</text>
    ${node(14, 100, 136, 'アイス売上', ORANGE)}
    ${node(210, 100, 136, '水難事故', ORANGE)}
    <line x1="150" y1="115" x2="210" y2="115" stroke="${ORANGE}" stroke-width="2" stroke-dasharray="4 4" />
    <text x="180" y="150" text-anchor="middle" font-size="13" font-weight="700" fill="${ORANGE}">見かけの相関 r ＝ 0.80</text>
    <text x="180" y="167" text-anchor="middle" font-size="12.6" fill="#615d59">（直接の原因ではない）</text>
    <line x1="30" y1="178" x2="330" y2="178" stroke="${GRAY}" stroke-dasharray="2 3" />
    <text x="180" y="198" text-anchor="middle" font-size="12.8" font-weight="700" fill="${INK}">気温をそろえて見る（偏相関）と 0.15</text>
  </svg>`;
}

// 1.3 節1：数学と英語の素点を、同じ z の物差しに載せる（旧 [[zscore]] は文字が小さかったので作り直し）
function zscoreLaneSvg(): string {
  const X = (z: number) => 150 + z * 54;
  const lane = (y: number, title: string, mean: number, sd: number, value: number, color: string) => {
    const ticks = [-2, -1, 0, 1, 2]
      .map((z) => `<line x1="${X(z)}" y1="${y}" x2="${X(z)}" y2="${y + 5}" stroke="${GRAY}" /><text x="${X(z)}" y="${y + 19}" text-anchor="middle" font-size="11.5" fill="#615d59">${mean + z * sd}</text>`)
      .join('');
    const z = (value - mean) / sd;
    return `<text x="8" y="${y - 30}" font-size="12" font-weight="700" fill="${color}">${title}</text>
    <line x1="30" y1="${y}" x2="300" y2="${y}" stroke="${GRAY}" stroke-width="1.5" />${ticks}
    <circle cx="${X(z)}" cy="${y}" r="5.5" fill="${color}" /><text x="${X(z)}" y="${y - 10}" text-anchor="middle" font-size="12" font-weight="700" fill="${color}">${value}点</text>`;
  };
  const zt = [-2, -1, 0, 1, 2]
    .map((z) => `<line x1="${X(z)}" y1="186" x2="${X(z)}" y2="191" stroke="${GRAY}" /><text x="${X(z)}" y="205" text-anchor="middle" font-size="11.5" fill="#615d59">${z > 0 ? '+' + z : z}</text>`)
    .join('');
  return `<svg viewBox="0 0 330 240" role="img" aria-label="数学（平均60・SD10）の80点と英語（平均70・SD5）の75点を、同じz得点の物差しに載せる。数学はz=2、英語はz=1で、数学の方が相対的に上" class="g2-fig-svg">
    ${lane(52, '数学（平均60・SD10）', 60, 10, 80, TEAL)}
    ${lane(116, '英語（平均70・SD5）', 70, 5, 75, ORANGE)}
    <line x1="${X(2)}" y1="76" x2="${X(2)}" y2="104" stroke="${TEAL}" stroke-dasharray="3 3" /><line x1="${X(2)}" y1="144" x2="${X(2)}" y2="180" stroke="${TEAL}" stroke-dasharray="3 3" />
    <line x1="${X(1)}" y1="144" x2="${X(1)}" y2="180" stroke="${ORANGE}" stroke-dasharray="3 3" />
    <line x1="30" y1="${186}" x2="300" y2="186" stroke="${GRAY}" stroke-width="1.5" />${zt}
    <circle cx="${X(2)}" cy="186" r="5.5" fill="${TEAL}" /><circle cx="${X(1)}" cy="186" r="5.5" fill="${ORANGE}" />
    <text x="${X(2) + 9}" y="178" font-size="12" font-weight="700" fill="${TEAL}">数学 z=2</text>
    <text x="${X(1) - 9}" y="178" text-anchor="end" font-size="12" font-weight="700" fill="${ORANGE}">英語 z=1</text>
    <text x="8" y="226" font-size="11.5" fill="#615d59">z得点（平均からSDいくつ分か）</text>
  </svg>`;
}

// 1.3 節2：体重（平均60kg・SD8kg）と小遣い（平均15,000円・SD3,000円）を、平均を1にそろえた帯で比べる
function cvBandSvg(): string {
  const X = (r: number) => 165 + (r - 1) * 300;
  const row = (y: number, title: string, cv: number, lo: string, hi: string, color: string) => {
    return `<text x="8" y="${y - 12}" font-size="12" font-weight="700" fill="${color}">${title}</text>
    <line x1="${X(0.65)}" y1="${y + 14}" x2="${X(1.35)}" y2="${y + 14}" stroke="${GRAY}" />
    <rect x="${X(1 - cv)}" y="${y}" width="${X(1 + cv) - X(1 - cv)}" height="28" fill="${color}" fill-opacity="0.22" stroke="${color}" stroke-width="1.5" />
    <line x1="${X(1)}" y1="${y - 4}" x2="${X(1)}" y2="${y + 32}" stroke="${INK}" stroke-width="2" />
    <text x="${X(1 - cv)}" y="${y + 45}" text-anchor="middle" font-size="11.5" fill="#615d59">${lo}</text>
    <text x="${X(1 + cv)}" y="${y + 45}" text-anchor="middle" font-size="11.5" fill="#615d59">${hi}</text>
    <text x="${X(1)}" y="${y + 62}" text-anchor="middle" font-size="12" font-weight="700" fill="${color}">帯の範囲は平均の ±${(cv * 100).toFixed(cv === 0.2 ? 0 : 1)}%</text>`;
  };
  return `<svg viewBox="0 0 330 222" role="img" aria-label="平均を1にそろえると、体重のばらつきは平均の±13.3%、小遣いは±20%。小遣いの方が相対的にばらついている" class="g2-fig-svg">
    ${row(30, '成人の体重（平均60kg・SD8kg）', 8 / 60, '52kg', '68kg', TEAL)}
    ${row(140, '大学生の小遣い（平均1.5万円・SD0.3万円）', 0.2, '1.2万', '1.8万', ORANGE)}
    <text x="${X(1)}" y="217" text-anchor="middle" font-size="11.5" fill="#615d59">黒線＝平均（どちらも 1 にそろえた）</text>
  </svg>`;
}

// 1.3 節3：同じ売上でも、基準年を変えると指数が変わる
function indexBaseSvg(): string {
  const panel = (x0: number, title: string, a: number, b: number, labA: string, labB: string) => {
    const base = 150;
    const h = (v: number) => (v / 130) * 92;
    const bar = (x: number, v: number, lab: string, year: string, color: string) =>
      `<rect x="${x}" y="${base - h(v)}" width="50" height="${h(v)}" fill="${color}" fill-opacity="0.75" />
      <text x="${x + 25}" y="${base - h(v) - 6}" text-anchor="middle" font-size="12" font-weight="700" fill="${INK}">${lab}</text>
      <text x="${x + 25}" y="${base + 16}" text-anchor="middle" font-size="11.5" fill="#615d59">${year}</text>`;
    return `<text x="${x0}" y="22" font-size="12" font-weight="700" fill="${INK}">${title}</text>
    <line x1="${x0 - 4}" y1="${base}" x2="${x0 + 136}" y2="${base}" stroke="${GRAY}" />
    ${bar(x0 + 6, a, labA, '2020年', GRAY)}${bar(x0 + 76, b, labB, '2024年', TEAL)}`;
  };
  return `<svg viewBox="0 0 330 200" role="img" aria-label="売上1,000万円（2020年）と1,300万円（2024年）。2020年を基準にすると指数は100と130、2024年を基準にすると約76.9と100。棒の形は同じで、指数の数字だけが変わる" class="g2-fig-svg">
    ${panel(14, '基準＝2020年', 100, 130, '100', '130')}
    ${panel(180, '基準＝2024年', 76.9, 100, '76.9', '100')}
    <text x="165" y="190" text-anchor="middle" font-size="11.5" fill="#615d59">売上は同じ（1,000万円→1,300万円）。基準だけを替えた</text>
  </svg>`;
}

// 2.1 節2：サイコロ1つ。A（3以下）とB（偶数）が「2の目」で重なる
function diceEventsSvg(): string {
  const cw = 46;
  const x0 = 27;
  const faces = [
    { n: 1, a: true, b: false },
    { n: 2, a: true, b: true },
    { n: 3, a: true, b: false },
    { n: 4, a: false, b: true },
    { n: 5, a: false, b: false },
    { n: 6, a: false, b: true },
  ];
  const cells = faces
    .map((f, i) => {
      const x = x0 + i * cw;
      const y = 46;
      const h = 44;
      let fill = `<rect x="${x}" y="${y}" width="${cw - 4}" height="${h}" fill="#f3efe9" stroke="${GRAY}" />`;
      if (f.a && f.b) fill = `<rect x="${x}" y="${y}" width="${cw - 4}" height="${h / 2}" fill="${TEAL}" fill-opacity="0.35" stroke="${TEAL}" /><rect x="${x}" y="${y + h / 2}" width="${cw - 4}" height="${h / 2}" fill="${ORANGE}" fill-opacity="0.35" stroke="${ORANGE}" />`;
      else if (f.a) fill = `<rect x="${x}" y="${y}" width="${cw - 4}" height="${h}" fill="${TEAL}" fill-opacity="0.35" stroke="${TEAL}" />`;
      else if (f.b) fill = `<rect x="${x}" y="${y}" width="${cw - 4}" height="${h}" fill="${ORANGE}" fill-opacity="0.35" stroke="${ORANGE}" />`;
      return `${fill}<text x="${x + (cw - 4) / 2}" y="${y + 29}" text-anchor="middle" font-size="16" font-weight="700" fill="${INK}">${f.n}</text>`;
    })
    .join('');
  return `<svg viewBox="0 0 330 214" role="img" aria-label="サイコロの目1〜6。A（3以下）は1・2・3、B（偶数）は2・4・6で、2の目が両方に入る。足すと6/6だが2が二重なので引いて5/6。どちらでもない5の目が余事象で1/6" class="g2-fig-svg">
    <text x="${x0}" y="22" font-size="12" font-weight="700" fill="${TEAL}">A＝3以下（1・2・3）</text>
    <text x="${x0 + 270}" y="38" text-anchor="end" font-size="12" font-weight="700" fill="${ORANGE}">B＝偶数（2・4・6）</text>
    ${cells}
    <text x="${x0 + cw + 21}" y="112" text-anchor="middle" font-size="11.5" font-weight="700" fill="${INK}">2 は A にも B にも入る</text>
    <text x="${x0 + 4 * cw + 21}" y="128" text-anchor="middle" font-size="11.5" fill="#615d59">どちらでもない＝A∪B の余事象</text>
    <line x1="${x0 + 4 * cw + 21}" y1="92" x2="${x0 + 4 * cw + 21}" y2="118" stroke="${GRAY}" />
    <line x1="${x0 + cw + 21}" y1="92" x2="${x0 + cw + 21}" y2="100" stroke="${INK}" />
    <text x="${x0}" y="160" font-size="12" fill="${INK}">足すだけ：3/6 ＋ 3/6 ＝ 6/6　<tspan fill="${ORANGE}" font-weight="700">（2 を二重に数えた）</tspan></text>
    <text x="${x0}" y="182" font-size="12" font-weight="700" fill="${TEAL}">引いて直す：3/6 ＋ 3/6 − 1/6 ＝ 5/6</text>
    <text x="${x0}" y="204" font-size="12" fill="${INK}">余事象：1 − 5/6 ＝ 1/6（5 の目）</text>
  </svg>`;
}

// 2.1 節3：トランプ52枚。スペードを1枚引くと、分母が52から51になる
function cardsConditionSvg(): string {
  const cw = 20;
  const x0 = 56;
  const grid = (top: number, removed: boolean) => {
    let out = '';
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 13; c++) {
        const x = x0 + c * cw;
        const y = top + r * 18;
        if (r === 0 && c === 0 && removed) {
          out += `<rect x="${x}" y="${y}" width="${cw - 2}" height="16" fill="none" stroke="${GRAY}" stroke-dasharray="2 2" /><text x="${x + 9}" y="${y + 12}" text-anchor="middle" font-size="11.5" fill="${GRAY}">×</text>`;
        } else if (r === 0) {
          out += `<rect x="${x}" y="${y}" width="${cw - 2}" height="16" fill="${TEAL}" fill-opacity="0.6" stroke="${TEAL}" />`;
        } else {
          out += `<rect x="${x}" y="${y}" width="${cw - 2}" height="16" fill="#f3efe9" stroke="#cfc9c0" />`;
        }
      }
    }
    return out;
  };
  return `<svg viewBox="0 0 330 262" role="img" aria-label="トランプ52枚のうちスペードは13枚で13/52。スペードを1枚引いた後は残り51枚のうちスペードは12枚で12/51。条件が付くと分母が変わる" class="g2-fig-svg">
    <text x="8" y="16" font-size="12" font-weight="700" fill="${INK}">最初：52枚のうちスペードは13枚 → 13/52</text>
    ${grid(26, false)}
    <text x="4" y="39" font-size="11.5" fill="${TEAL}">スペード</text>
    <text x="4" y="75" font-size="11.5" fill="#615d59">ほか</text><text x="4" y="89" font-size="11.5" fill="#615d59">39枚</text>
    <text x="8" y="132" font-size="12" font-weight="700" fill="${INK}">スペードを1枚引いた後：残り51枚 → 12/51</text>
    ${grid(142, true)}
    <text x="4" y="155" font-size="11.5" fill="${TEAL}">スペード</text>
    <text x="4" y="191" font-size="11.5" fill="#615d59">ほか</text><text x="4" y="205" font-size="11.5" fill="#615d59">39枚</text>
    <text x="8" y="240" font-size="12" fill="${INK}">「引いた」という情報で、</text>
    <text x="8" y="256" font-size="12" font-weight="700" fill="${ORANGE}">全体（分母）が 52 → 51、当たりが 13 → 12</text>
  </svg>`;
}

// 2.2 節1：工場A・Bの木。原因ごとに枝分かれし、不良の枝を足すと全確率
function factoryTreeSvg(): string {
  const node = (x: number, y: number, w: number, label: string, c: string, strong = false) =>
    `<rect x="${x}" y="${y}" width="${w}" height="24" rx="4" fill="${c}" fill-opacity="${strong ? 0.28 : 0.12}" stroke="${c}" stroke-width="1.4" /><text x="${x + w / 2}" y="${y + 16}" text-anchor="middle" font-size="11.5" font-weight="700" fill="${INK}">${label}</text>`;
  const edge = (x1: number, y1: number, x2: number, y2: number, lab: string, lx: number, ly: number) =>
    `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${GRAY}" stroke-width="1.5" /><text x="${lx}" y="${ly}" font-size="11.5" font-weight="700" fill="#615d59">${lab}</text>`;
  return `<svg viewBox="0 0 330 238" role="img" aria-label="1品を選ぶと、工場B₁が60%・工場B₂が40%。不良率はB₁が2%、B₂が5%。不良の枝の確率は0.012と0.020で、足した0.032が全確率" class="g2-fig-svg">
    ${node(6, 106, 52, '1品選ぶ', INK)}
    ${edge(58, 112, 112, 60, '60%', 64, 78)}${edge(58, 130, 112, 176, '40%', 64, 162)}
    ${node(112, 48, 62, '工場B₁', TEAL)}${node(112, 164, 62, '工場B₂', ORANGE)}
    ${edge(174, 56, 214, 36, '2%', 184, 36)}${edge(174, 60, 214, 72, '98%', 178, 78)}
    ${edge(174, 172, 214, 152, '5%', 184, 152)}${edge(174, 176, 214, 188, '95%', 178, 194)}
    ${node(214, 24, 110, '不良 0.012', TEAL, true)}${node(214, 62, 110, '良 0.588', TEAL)}
    ${node(214, 140, 110, '不良 0.020', ORANGE, true)}${node(214, 178, 110, '良 0.380', ORANGE)}
    <text x="6" y="226" font-size="12" font-weight="700" fill="${INK}">不良の枝を足す：0.012 ＋ 0.020 ＝ 0.032（3.2%）</text>
  </svg>`;
}

// 2.2 節2：不良が出たという情報で、工場Bの確率が40%から62.5%に更新される
function factoryPosteriorSvg(): string {
  const W = 280;
  const X0 = 24;
  const bar = (y: number, a: number, aLab: string, bLab: string) => {
    const wa = W * a;
    return `<rect x="${X0}" y="${y}" width="${wa}" height="34" fill="${TEAL}" fill-opacity="0.6" stroke="${TEAL}" /><rect x="${X0 + wa}" y="${y}" width="${W - wa}" height="34" fill="${ORANGE}" fill-opacity="0.6" stroke="${ORANGE}" />
    <text x="${X0 + wa / 2}" y="${y + 22}" text-anchor="middle" font-size="12" font-weight="700" fill="${INK}">${aLab}</text>
    <text x="${X0 + wa + (W - wa) / 2}" y="${y + 22}" text-anchor="middle" font-size="12" font-weight="700" fill="${INK}">${bLab}</text>`;
  };
  return `<svg viewBox="0 0 330 214" role="img" aria-label="全製品ではB₁が60%・B₂が40%。不良品だけを見るとB₁が37.5%・B₂が62.5%。不良という情報で、工場B₂の確率が40%から62.5%に更新される" class="g2-fig-svg">
    <text x="${X0}" y="20" font-size="12" font-weight="700" fill="${INK}">事前：全製品の内訳（結果を見る前）</text>
    ${bar(28, 0.6, 'B₁ 60%', 'B₂ 40%')}
    <text x="${X0}" y="92" font-size="11.5" fill="#615d59">不良品だけを集める（0.012 と 0.020 の比）</text>
    <text x="${X0}" y="124" font-size="12" font-weight="700" fill="${INK}">事後：不良品の内訳（不良と分かった後）</text>
    ${bar(132, 0.375, 'B₁ 37.5%', 'B₂ 62.5%')}
    <text x="${X0}" y="190" font-size="12" fill="${INK}">P(B₂｜不良) ＝ 0.020 ÷ 0.032 ＝ <tspan font-weight="700" fill="${ORANGE}">62.5%</tspan></text>
    <text x="${X0}" y="208" font-size="11.5" fill="#615d59">分母は全確率の公式で出した 0.032</text>
  </svg>`;
}

// 2.2 節3：1000人の自然頻度で数える陽性適中率（12-19 計画4bの続き。旧 [[ppv]] は静的HTMLで「真陽性」が7.9pxだった。viewBox 幅316・文字11px以上）
function ppvCountSvg(): string {
  const box = (x: number, y: number, w: number, label: string, fill: string, stroke: string, color: string, op = '1') =>
    `<rect x="${x}" y="${y}" width="${w}" height="24" rx="4" fill="${fill}" fill-opacity="${op}" stroke="${stroke}" stroke-width="1.2" /><text x="${x + w / 2}" y="${y + 16.5}" text-anchor="middle" font-size="11.5" font-weight="700" fill="${color}">${label}</text>`;
  const edge = (x1: number, y1: number, x2: number, y2: number) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#c9c3ba" stroke-width="1.2" />`;
  const barX = 24, barW = 268, barY = 198, tp = 9, fp = 50;
  const tpW = (tp / (tp + fp)) * barW;
  return `<svg viewBox="0 0 316 278" role="img" aria-label="1000人の自然頻度で見る陽性適中率：病気10人のうち陽性9人、健康990人のうち陽性50人。陽性59人のうち本当に病気は9人で、PPVは約15%" class="g2-fig-svg">
    <text x="158" y="14" text-anchor="middle" font-size="11" font-weight="700" fill="${INK}">有病率1%・感度90%・特異度95%を1000人で</text>
    ${edge(158, 48, 82, 70)}${edge(158, 48, 234, 70)}
    ${box(126, 24, 64, '1000人', TEAL, TEAL, '#0b5a54', '0.1')}
    ${box(36, 70, 92, '病気 10人', TEAL, TEAL, '#0b5a54', '0.1')}
    ${box(188, 70, 92, '健康 990人', '#efe9e1', '#c9c3ba', '#615d59')}
    ${edge(82, 94, 56, 118)}${edge(82, 94, 110, 118)}${edge(234, 94, 208, 118)}${edge(234, 94, 272, 118)}
    ${box(24, 118, 64, '陽性 9', TEAL, '#0b5a54', '#ffffff')}
    <text x="110" y="134.5" text-anchor="middle" font-size="11.5" fill="#615d59">陰性 1</text>
    ${box(176, 118, 64, '陽性 50', ORANGE, '#b8461c', '#ffffff')}
    <text x="276" y="134.5" text-anchor="middle" font-size="11.5" fill="#615d59">陰性 940</text>
    <text x="56" y="160" text-anchor="middle" font-size="11" font-weight="700" fill="#0b5a54">真陽性</text>
    <text x="208" y="160" text-anchor="middle" font-size="11" font-weight="700" fill="#b8461c">偽陽性</text>
    <text x="158" y="188" text-anchor="middle" font-size="12" font-weight="700" fill="${INK}">陽性は合計 59人。その内訳は？</text>
    <rect x="${barX}" y="${barY}" width="${tpW.toFixed(1)}" height="24" fill="${TEAL}" /><rect x="${(barX + tpW).toFixed(1)}" y="${barY}" width="${(barW - tpW).toFixed(1)}" height="24" fill="${ORANGE}" /><rect x="${barX}" y="${barY}" width="${barW}" height="24" fill="none" stroke="${GRAY}" stroke-width="1" />
    <text x="${(barX + tpW / 2).toFixed(1)}" y="${barY + 16.5}" text-anchor="middle" font-size="11.5" font-weight="700" fill="#ffffff">9</text>
    <text x="${(barX + tpW + (barW - tpW) / 2).toFixed(1)}" y="${barY + 16.5}" text-anchor="middle" font-size="11.5" font-weight="700" fill="#ffffff">偽陽性 50</text>
    <text x="158" y="248" text-anchor="middle" font-size="13" font-weight="700" fill="#0b5a54">PPV ＝ 9 ÷ 59 ≈ 15%</text>
    <text x="158" y="268" text-anchor="middle" font-size="11" fill="#615d59">陽性でも 85% は病気ではない</text>
  </svg>`;
}

// 6.1 節2：尺度の4水準。下の水準の「できる計算」を積み上げた帯で、上の水準ほど長くなる
// （12-19 計画4b。旧 [[scaleladder]] は静的HTMLで例の文字が7.5pxだった。viewBox 幅を描画幅316に合わせ、文字11px以上）
function scaleLadderSvg(): string {
  const rows = [
    { name: '名義尺度', ex: '例：血液型・都道府県' },
    { name: '順序尺度', ex: '例：満足度・順位' },
    { name: '間隔尺度', ex: '例：摂氏温度・西暦' },
    { name: '比例尺度', ex: '例：身長・体重' },
  ];
  const ops = ['分類する', '大小を比べる', '差を計算', '比を計算'];
  const seg = 76;
  const x0 = 6;
  const out = rows
    .map((r, i) => {
      const y = 8 + i * 52;
      const segs = ops
        .slice(0, i + 1)
        .map((op, j) => {
          const sx = x0 + j * seg;
          const fillOp = (0.2 + j * 0.22).toFixed(2);
          const txt = j >= 2 ? '#ffffff' : '#0b5a54';
          return `<rect x="${sx}" y="${y + 20}" width="${seg - 2}" height="24" rx="4" fill="${TEAL}" fill-opacity="${fillOp}" stroke="${TEAL}" stroke-width="1.2" /><text x="${sx + (seg - 2) / 2}" y="${y + 36}" text-anchor="middle" font-size="11" font-weight="700" fill="${txt}">${op}</text>`;
        })
        .join('');
      return `<text x="${x0}" y="${y + 13}" font-size="12.5" font-weight="800" fill="${INK}">${r.name}</text><text x="${x0 + 62}" y="${y + 13}" font-size="11" fill="#615d59">${r.ex}</text>${segs}`;
    })
    .join('');
  return `<svg viewBox="0 0 316 214" role="img" aria-label="尺度の4水準：名義尺度は分類だけ、順序尺度は大小も、間隔尺度は差も、比例尺度は比も計算できる。上の水準は下の水準の操作をすべて含む" class="g2-fig-svg">${out}</svg>`;
}

// 棒グラフの共通部品（3.1 の PMF 系の図で使う）。vals[i] を高さ vmax 基準で描く
function pmfBars(opts: { x0: number; base: number; hmax: number; bw: number; vmax: number; vals: number[]; xl: (i: number) => string; color: (i: number) => string; label: (i: number) => string }): string {
  const { x0, base, hmax, bw, vmax, vals, xl, color, label } = opts;
  const bars = vals
    .map((v, i) => {
      const h = (v / vmax) * hmax;
      const x = x0 + i * bw;
      const lab = label(i);
      return `<rect x="${(x + 2).toFixed(1)}" y="${(base - h).toFixed(1)}" width="${bw - 4}" height="${h.toFixed(1)}" fill="${color(i)}" fill-opacity="0.75" />${lab ? `<text x="${(x + bw / 2).toFixed(1)}" y="${(base - h - 5).toFixed(1)}" text-anchor="middle" font-size="12" font-weight="700" fill="${INK}">${lab}</text>` : ''}<text x="${(x + bw / 2).toFixed(1)}" y="${base + 15}" text-anchor="middle" font-size="12" fill="#615d59">${xl(i)}</text>`;
    })
    .join('');
  return `<line x1="${x0}" y1="${base}" x2="${x0 + vals.length * bw}" y2="${base}" stroke="${GRAY}" stroke-width="1.5" />${bars}`;
}

// 3.1 節1：サイコロのPMF。棒の重みが釣り合う点が期待値3.5
function diePmfSvg(): string {
  const x0 = 30;
  const bw = 44;
  const cx = x0 + 3.5 * bw; // 目 3.5 の位置（棒の中心は x0 + (k-0.5)*bw）
  const px = x0 + (3.5 - 0.5) * bw + bw / 2 - bw / 2 + 0; // 3 と 4 の境
  void cx;
  return `<svg viewBox="0 0 330 178" role="img" aria-label="サイコロの目1〜6の確率はどれも1/6の同じ高さの棒。棒を重りとみなして釣り合う点が期待値3.5" class="g2-fig-svg">
    <text x="30" y="18" font-size="12" font-weight="700" fill="${INK}">サイコロ：どの目も確率 1/6</text>
    ${pmfBars({ x0, base: 110, hmax: 70, bw, vmax: 1 / 6, vals: [1, 1, 1, 1, 1, 1].map((v) => v / 6), xl: (i) => String(i + 1), color: () => TEAL, label: (i) => (i === 0 ? '1/6' : '') })}
    <path d="M${px} 128 l-8 14 h16 z" fill="${ORANGE}" />
    <text x="${px}" y="162" text-anchor="middle" font-size="12" font-weight="700" fill="${ORANGE}">期待値 3.5（棒が釣り合う点）</text>
  </svg>`;
}

// 3.1 節3：ポアソン分布 λ=2（本文の電話の例）。3件の確率が約0.18
function poissonSvg(): string {
  const lam = 2;
  const fact = (n: number): number => (n <= 1 ? 1 : n * fact(n - 1));
  const vals = Array.from({ length: 9 }, (_, k) => (lam ** k * Math.exp(-lam)) / fact(k));
  return `<svg viewBox="0 0 330 196" role="img" aria-label="平均2件/時間の電話の件数。0件0.14、1件0.27、2件0.27、3件0.18、4件0.09。平均と分散はどちらも2" class="g2-fig-svg">
    <text x="30" y="18" font-size="12" font-weight="700" fill="${INK}">1時間の電話の件数（平均 λ＝2件）</text>
    ${pmfBars({ x0: 30, base: 148, hmax: 100, bw: 30, vmax: 0.3, vals, xl: (i) => String(i), color: (i) => (i === 3 ? ORANGE : TEAL), label: (i) => (i <= 4 ? vals[i].toFixed(2) : '') })}
    <text x="300" y="180" text-anchor="end" font-size="12" fill="#615d59">件数 k</text>
    <text x="30" y="190" font-size="12" font-weight="700" fill="${ORANGE}">3件来る確率 ≒ 0.18　平均 ＝ 分散 ＝ 2</text>
  </svg>`;
}

// 3.1 節4：幾何分布 p=0.2（本文のくじ）。3回外れた後も同じ形（無記憶性）
function geometricSvg(): string {
  const p = 0.2;
  const n = 12;
  const top = Array.from({ length: n }, (_, i) => (1 - p) ** i * p);
  const px = (k: number) => 30 + (k - 1) * 23 + 11.5;
  return `<svg viewBox="0 0 330 284" role="img" aria-label="当たる確率0.2のくじで、初めて当たるまでの回数の分布。1回目が0.20で、あとは1回ごとに0.8倍に減る。3回外れた後に引き始めても、同じ形が4回目から始まる（無記憶性）" class="g2-fig-svg">
    <text x="30" y="16" font-size="12" font-weight="700" fill="${INK}">初めて当たるまでの回数（当たる確率 0.2）</text>
    ${pmfBars({ x0: 30, base: 96, hmax: 60, bw: 23, vmax: 0.2, vals: top, xl: (i) => String(i + 1), color: () => TEAL, label: (i) => (i === 0 ? '0.20' : '') })}
    <path d="M${px(5)} 116 l-7 12 h14 z" fill="${ORANGE}" /><text x="${px(5) + 12}" y="134" font-size="12" font-weight="700" fill="${ORANGE}">平均 5回</text>
    <text x="30" y="160" font-size="12" font-weight="700" fill="${INK}">3回外れたと分かった後の確率</text>
    ${pmfBars({ x0: 30, base: 248, hmax: 58, bw: 23, vmax: 0.2, vals: [0, 0, 0, ...top.slice(0, n - 3)], xl: (i) => String(i + 1), color: () => ORANGE, label: (i) => (i === 3 ? '0.20' : '') })}
    <text x="${30 + 3 * 23}" y="280" font-size="12" fill="#615d59">同じ形が 4回目から始まる（無記憶性）</text>
  </svg>`;
}


// 3.2 節2：身長 N(170, 6²) の山と ±1σ・±2σ・±3σ の面積。μ を動かすと横へ、σ を変えると幅が変わる
function normalShapeSvg(): string {
  const pdf = (x: number, m: number, sd: number) => Math.exp(-((x - m) ** 2) / (2 * sd * sd)) / (sd * Math.sqrt(2 * Math.PI));
  const X = (h: number) => 165 + (h - 170) * 6.2; // 身長 cm → x
  const path = (m: number, sd: number, base: number, scale: number, lo: number, hi: number) => {
    const pts: string[] = [];
    for (let h = lo; h <= hi + 1e-9; h += 0.5) pts.push(`${X(h).toFixed(1)} ${(base - pdf(h, m, sd) * scale).toFixed(1)}`);
    return pts;
  };
  const base1 = 112;
  const sc = 1000;
  const band = (a: number, b: number, color: string, op: number) => {
    const pts = path(170, 6, base1, sc, a, b);
    return `<path d="M${X(a).toFixed(1)} ${base1} L${pts.join(' L')} L${X(b).toFixed(1)} ${base1} Z" fill="${color}" fill-opacity="${op}" />`;
  };
  const curve1 = `<path d="M${path(170, 6, base1, sc, 146, 194).join(' L')}" fill="none" stroke="${TEAL}" stroke-width="2.2" />`;
  const ticks = [152, 158, 164, 170, 176, 182, 188]
    .map((h) => `<line x1="${X(h)}" y1="${base1}" x2="${X(h)}" y2="${base1 + 4}" stroke="${GRAY}" /><text x="${X(h)}" y="${base1 + 17}" text-anchor="middle" font-size="11.5" fill="#615d59">${h}</text>`)
    .join('');
  const base2 = 254;
  const sc2 = 1000;
  const c2 = (m: number, sd: number, color: string, dash: string) =>
    `<path d="M${path(m, sd, base2, sc2, 140, 200).join(' L')}" fill="none" stroke="${color}" stroke-width="2.2" ${dash} />`;
  return `<svg viewBox="0 0 330 312" role="img" aria-label="身長170cm・標準偏差6cmの正規分布。170±6cmに約68%、±12cmに約95%、±18cmに約99.7%。下の段は、平均を176cmへ動かすと山が右へ、標準偏差を9cmにすると山が低く広がる" class="g2-fig-svg">
    <text x="14" y="16" font-size="12" font-weight="700" fill="${INK}">身長 N(170, 6²) の面積</text>
    ${band(152, 188, TEAL, 0.12)}${band(158, 182, TEAL, 0.2)}${band(164, 176, TEAL, 0.38)}${curve1}
    <line x1="14" y1="${base1}" x2="316" y2="${base1}" stroke="${GRAY}" stroke-width="1.2" />${ticks}
    <text x="165" y="60" text-anchor="middle" font-size="12" font-weight="700" fill="#fff">68%</text>
    <text x="${X(179.2)}" y="82" text-anchor="start" font-size="11.5" font-weight="700" fill="${TEAL}">±2σで95%</text>
    <text x="${X(183.8)}" y="104" text-anchor="start" font-size="11.5" fill="#615d59">±3σで99.7%</text>
    <text x="316" y="${base1 + 34}" text-anchor="end" font-size="11.5" fill="#615d59">身長（cm）</text>
    <text x="14" y="164" font-size="12" font-weight="700" fill="${INK}">μ と σ を変えると</text>
    ${c2(170, 6, TEAL, '')}${c2(176, 6, ORANGE, '')}${c2(170, 9, GRAY, 'stroke-dasharray="5 3"')}
    <line x1="14" y1="${base2}" x2="316" y2="${base2}" stroke="${GRAY}" stroke-width="1.2" />
    <text x="14" y="184" font-size="11.5" font-weight="700" fill="${TEAL}">― μ170・σ6</text>
    <text x="118" y="184" font-size="11.5" font-weight="700" fill="${ORANGE}">― μ176（右へ）</text>
    <text x="230" y="184" font-size="11.5" font-weight="700" fill="${INK}">┄ σ9（低く広い）</text>
    <text x="316" y="${base2 + 19}" text-anchor="end" font-size="11.5" fill="#615d59">身長（cm）</text>
  </svg>`;
}

// 3.2 節1：身長 N(170, 6²) で区間の幅を 6→3→1→0cm と狭めると、面積（確率）が 0 に近づく
function pdfAreaSvg(): string {
  const pdf = (h: number) => Math.exp(-((h - 170) ** 2) / 72) / (6 * Math.sqrt(2 * Math.PI));
  const panel = (i: number, w: number, title: string, prob: string) => {
    const y = 34 + i * 80;
    const base = y + 58;
    const X = (h: number) => 16 + (h - 152) * 4.3;
    const Y = (h: number) => base - pdf(h) * 800;
    const curve: string[] = [];
    for (let h = 152; h <= 188 + 1e-9; h += 0.5) curve.push(`${X(h).toFixed(1)} ${Y(h).toFixed(1)}`);
    const band: string[] = [];
    for (let h = 170; h <= 170 + w + 1e-9; h += 0.5) band.push(`${X(h).toFixed(1)} ${Y(h).toFixed(1)}`);
    const area = w
      ? `<path d="M${X(170)} ${base} L${band.join(' L')} L${X(170 + w).toFixed(1)} ${base} Z" fill="${ORANGE}" fill-opacity="0.75" />`
      : `<line x1="${X(170)}" y1="${base}" x2="${X(170)}" y2="${Y(170)}" stroke="${ORANGE}" stroke-width="1.5" stroke-dasharray="3 2" />`;
    return `${area}<path d="M${curve.join(' L')}" fill="none" stroke="${TEAL}" stroke-width="2" /><line x1="16" y1="${base}" x2="171" y2="${base}" stroke="${GRAY}" /><text x="${X(170)}" y="${base + 14}" text-anchor="middle" font-size="12" fill="#615d59">170</text>
    <text x="180" y="${y + 26}" font-size="12" fill="${INK}">${title}</text>
    <text x="180" y="${y + 48}" font-size="14" font-weight="700" fill="${ORANGE}">${prob}</text>`;
  };
  return `<svg viewBox="0 0 300 368" role="img" aria-label="身長の確率密度の曲線で、170cmから176cmの面積は0.341、173cmまでは0.191、171cmまでは0.066、170cmちょうどは幅がないので面積0" class="g2-fig-svg">
    <text x="6" y="18" font-size="12.5" font-weight="700" fill="${INK}">身長の例：塗った面積が確率</text>
    ${panel(0, 6, '170〜176cm', '約 0.341')}
    ${panel(1, 3, '170〜173cm', '約 0.191')}
    ${panel(2, 1, '170〜171cm', '約 0.066')}
    ${panel(3, 0, '170cm ちょうど', '0（幅がない）')}
    <text x="6" y="362" font-size="12" fill="#615d59">幅が狭いと、面積 ≈ 高さ0.066 × 幅</text>
  </svg>`;
}

// 3.2 節2：身長の軸と z の軸を縦にそろえる。182cm以上と z≥2 は同じ面積
function standardizeSvg(): string {
  const X = (z: number) => 150 + z * 40;
  const curve = (from: number, base: number) => {
    const pts: string[] = [];
    for (let z = from; z <= 3.4 + 1e-9; z += 0.1) pts.push(`${X(z).toFixed(1)} ${(base - Math.exp(-(z * z) / 2) * 62).toFixed(1)}`);
    return pts.join(' L');
  };
  const panel = (base: number, labels: string[]) =>
    `<path d="M${X(2)} ${base} L${curve(2, base)} L${X(3.4)} ${base} Z" fill="${ORANGE}" fill-opacity="0.75" />
    <path d="M${curve(-3.4, base)}" fill="none" stroke="${TEAL}" stroke-width="2.2" />
    <line x1="10" y1="${base}" x2="290" y2="${base}" stroke="${GRAY}" stroke-width="1.2" />` +
    [-2, -1, 0, 1, 2]
      .map((z, i) => `<line x1="${X(z)}" y1="${base}" x2="${X(z)}" y2="${base + 4}" stroke="${GRAY}" /><text x="${X(z)}" y="${base + 17}" text-anchor="middle" font-size="12" fill="#615d59">${labels[i]}</text>`)
      .join('');
  const b1 = 100;
  const b2 = 236;
  const links = [-2, -1, 0, 1, 2]
    .map((z) => `<line x1="${X(z)}" y1="${b1 + 49}" x2="${X(z)}" y2="${b2 - 66}" stroke="${GRAY}" stroke-dasharray="3 3" />`)
    .join('');
  return `<svg viewBox="0 0 300 318" role="img" aria-label="身長N(170,6の2乗)の軸と標準正規分布のzの軸。158、164、170、176、182cmはzの−2、−1、0、1、2に対応します。182cm以上の面積はz≥2の面積と同じで約0.023" class="g2-fig-svg">
    <text x="6" y="18" font-size="12.5" font-weight="700" fill="${INK}">身長（cm）N(170, 6²)</text>
    ${panel(b1, ['158', '164', '170', '176', '182'])}${links}
    <text x="6" y="142" font-size="12.5" font-weight="700" fill="${INK}">z ＝ (x−170)÷6　N(0, 1)</text>
    <text x="292" y="142" text-anchor="end" font-size="12" font-weight="700" fill="${ORANGE}">182cm → z＝2</text>
    ${panel(b2, ['−2', '−1', '0', '1', '2'])}
    <text x="6" y="282" font-size="12" fill="${INK}">表の値（左側）P(Z≤2) ＝ 0.977</text>
    <text x="6" y="304" font-size="12" font-weight="700" fill="${ORANGE}">182cm以上 ＝ 1 − 0.977 ＝ 0.023</text>
  </svg>`;
}

// 3.2 節3：U(0, 10)。高さは 1/10、2〜5 の面積は 0.3、釣り合う点は 5
function uniformSvg(): string {
  const X = (v: number) => 34 + v * 25;
  const base = 130;
  const top = 58;
  const ticks = [0, 2, 5, 10]
    .map((v) => `<line x1="${X(v)}" y1="${base}" x2="${X(v)}" y2="${base + 4}" stroke="${GRAY}" /><text x="${X(v)}" y="${base + 18}" text-anchor="middle" font-size="12" fill="#615d59">${v}</text>`)
    .join('');
  return `<svg viewBox="0 0 300 208" role="img" aria-label="0から10の一様分布。高さ0.1の長方形で、全体の面積は10×0.1＝1。2から5の面積は3×0.1＝0.3。釣り合う点は中央の5" class="g2-fig-svg">
    <text x="6" y="18" font-size="12.5" font-weight="700" fill="${INK}">U(0, 10)：全体の面積 10 × 0.1 ＝ 1</text>
    <rect x="${X(0)}" y="${top}" width="250" height="${base - top}" fill="${TEAL}" fill-opacity="0.15" stroke="${TEAL}" stroke-width="2" />
    <rect x="${X(2)}" y="${top}" width="75" height="${base - top}" fill="${ORANGE}" fill-opacity="0.6" />
    <text x="${X(3.5)}" y="${top - 8}" text-anchor="middle" font-size="12" font-weight="700" fill="${ORANGE}">3 × 0.1 ＝ 0.3</text>
    <text x="${X(0) - 4}" y="${top + 5}" text-anchor="end" font-size="12" fill="#615d59">0.1</text>
    <line x1="14" y1="${base}" x2="294" y2="${base}" stroke="${GRAY}" stroke-width="1.2" />${ticks}
    <path d="M${X(5)} ${base + 24} l-7 12 h14 z" fill="${INK}" />
    <text x="${X(5)}" y="${base + 54}" text-anchor="middle" font-size="12" font-weight="700" fill="${INK}">平均 (0＋10)÷2 ＝ 5</text>
  </svg>`;
}

// 3.2 節4：λ＝1/2。2分より先の部分を 0.368 で割り直すと、最初の曲線と同じ形になる
function memorylessSvg(): string {
  const X = (v: number) => 30 + v * 32;
  const curve = (from: number, to: number, shift: number, base: number) => {
    const pts: string[] = [];
    for (let v = from; v <= to + 1e-9; v += 0.1) pts.push(`${X(v).toFixed(1)} ${(base - 0.5 * Math.exp(-(v - shift) / 2) * 170).toFixed(1)}`);
    return pts.join(' L');
  };
  const area = (from: number, shift: number, base: number, color: string, op: number) =>
    `<path d="M${X(from)} ${base} L${curve(from, 8, shift, base)} L${X(8)} ${base} Z" fill="${color}" fill-opacity="${op}" />`;
  const axis = (base: number) =>
    `<line x1="24" y1="${base}" x2="290" y2="${base}" stroke="${GRAY}" stroke-width="1.2" />` +
    [0, 1, 2, 3, 4, 6, 8]
      .map((v) => `<line x1="${X(v)}" y1="${base}" x2="${X(v)}" y2="${base + 4}" stroke="${GRAY}" /><text x="${X(v)}" y="${base + 17}" text-anchor="middle" font-size="12" fill="#615d59">${v}</text>`)
      .join('') +
    `<text x="290" y="${base + 36}" text-anchor="end" font-size="12" fill="#615d59">待ち時間（分）</text>`;
  const b1 = 134;
  const b2 = 312;
  return `<svg viewBox="0 0 300 372" role="img" aria-label="平均2分の指数分布。2分以上待つ確率は0.368、3分以上は0.223。2分待った後に残りの面積を全体とみなすと、さらに1分以上待つ確率は0.223÷0.368＝0.607で、最初から1分以上待つ確率と同じ" class="g2-fig-svg">
    <text x="6" y="18" font-size="12.5" font-weight="700" fill="${INK}">最初の時点（λ＝1/2）</text>
    ${area(1, 0, b1, GRAY, 0.22)}${area(2, 0, b1, TEAL, 0.22)}${area(3, 0, b1, ORANGE, 0.6)}
    <path d="M${curve(0, 8, 0, b1)}" fill="none" stroke="${TEAL}" stroke-width="2.2" />
    <line x1="${X(1)}" y1="36" x2="${X(1)}" y2="${b1}" stroke="${INK}" stroke-width="1.5" stroke-dasharray="4 3" />
    <text x="${X(1) + 5}" y="42" font-size="12" font-weight="700" fill="${INK}">1分以上：0.607</text>
    <text x="118" y="64" font-size="12" font-weight="700" fill="${TEAL}">2分以上：0.368</text>
    <text x="134" y="84" font-size="12" font-weight="700" fill="${ORANGE}">うち3分以上：0.223</text>
    ${axis(b1)}
    <text x="6" y="196" font-size="12.5" font-weight="700" fill="${INK}">2分待った後：残りを全体（1）にする</text>
    ${area(3, 2, b2, ORANGE, 0.6)}
    <path d="M${curve(2, 8, 2, b2)}" fill="none" stroke="${TEAL}" stroke-width="2.2" />
    <text x="170" y="232" font-size="12" font-weight="700" fill="${ORANGE}">あと1分以上</text>
    <text x="170" y="250" font-size="12" font-weight="700" fill="${ORANGE}">0.223÷0.368≈0.61</text>
    <text x="170" y="270" font-size="12" fill="${INK}">曲線は上と同じ形</text>
    ${axis(b2)}
    <text x="6" y="364" font-size="12" fill="#615d59">上の「1分以上：0.607」と同じ値です</text>
  </svg>`;
}

// 4.1 節3：σ＝10 の母集団で、n を4倍ごとにすると95%信頼区間の幅が半分になる
function ciWidthSvg(): string {
  const sd = 10;
  const rows = [25, 100, 400];
  const X = (v: number) => 175 + (v - 50) * 22;
  const body = rows
    .map((n, i) => {
      const h = 1.96 * (sd / Math.sqrt(n));
      const y = 52 + i * 52;
      return `<text x="14" y="${y + 4}" font-size="12" font-weight="700" fill="${INK}">n＝${n}</text>
      <line x1="${X(50 - h)}" y1="${y}" x2="${X(50 + h)}" y2="${y}" stroke="${i === 1 ? ORANGE : TEAL}" stroke-width="7" stroke-linecap="butt" />
      <line x1="${X(50)}" y1="${y - 11}" x2="${X(50)}" y2="${y + 11}" stroke="${INK}" stroke-width="2" />
      <text x="${X(50)}" y="${y - 15}" text-anchor="middle" font-size="11.5" font-weight="700" fill="${i === 1 ? ORANGE : TEAL}">幅 ${(2 * h).toFixed(2)}（±${h.toFixed(2)}）</text>`;
    })
    .join('');
  return `<svg viewBox="0 0 330 214" role="img" aria-label="母標準偏差10の母集団で、標本平均50のまわりの95%信頼区間。nが25なら幅7.84、100なら3.92、400なら1.96。nを4倍にすると幅は半分" class="g2-fig-svg">
    <text x="14" y="16" font-size="12" font-weight="700" fill="${INK}">95%信頼区間 ＝ x̄ ± 1.96 × σ/√n（σ＝10、x̄＝50）</text>
    ${body}
    ${[[64, 76], [116, 128], [168, 190]].map(([a, b]) => `<line x1="${X(50)}" y1="${a}" x2="${X(50)}" y2="${b}" stroke="${GRAY}" stroke-dasharray="3 3" />`).join('')}
    <text x="${X(50)}" y="206" text-anchor="middle" font-size="12" fill="#615d59">標本平均 50</text>
    <text x="316" y="206" text-anchor="end" font-size="11.5" font-weight="700" fill="${ORANGE}">n を4倍で幅は半分</text>
  </svg>`;
}

// 分散分析表（平方和・自由度・平均平方・F）を表で出す図。表は文字なので、画面の幅が狭いときは横にスクロールできる。
function anovaTable(rows: string[][], firstHead: string): string {
  const th = (t: string, left = false) => `<th style="padding:6px 8px;border-bottom:2px solid ${TEAL};font-size:13px;text-align:${left ? 'left' : 'right'};white-space:nowrap">${t}</th>`;
  const td = (t: string, left = false) => `<td style="padding:6px 8px;border-bottom:1px solid #e8e7e5;font-size:13px;text-align:${left ? 'left' : 'right'};white-space:nowrap">${t}</td>`;
  const head = `<tr>${th(firstHead, true)}${th('平方和')}${th('自由度')}${th('平均平方')}${th('F値')}</tr>`;
  const body = rows.map((r) => `<tr>${r.map((c, i) => td(c, i === 0)).join('')}</tr>`).join('');
  return `<div style="overflow-x:auto"><table style="border-collapse:collapse;margin:0 auto;color:${INK}"><thead>${head}</thead><tbody>${body}</tbody></table></div>`;
}

// 3.1 節5：超幾何。引いたら戻さないので確率が変わる。本文の 100個中10個が不良品・5個抽出
function hypergeomSvg(): string {
  const comb = (n: number, k: number) => { let v = 1; for (let i = 1; i <= k; i++) v = (v * (n - k + i)) / i; return v; };
  const vals = Array.from({ length: 6 }, (_, k) => (comb(10, k) * comb(90, 5 - k)) / comb(100, 5));
  const x0 = 30;
  const bw = 44;
  const mx = x0 + 0.5 * bw + bw / 2; // 平均 0.5 は 0 と 1 の中間
  const box = (x: number, head: string, frac: string, color: string) =>
    `<rect x="${x}" y="24" width="116" height="42" fill="${color}" fill-opacity="0.12" stroke="${color}" /><text x="${x + 58}" y="41" text-anchor="middle" font-size="12" fill="#615d59">${head}</text><text x="${x + 58}" y="59" text-anchor="middle" font-size="12.5" font-weight="700" fill="${INK}">${frac}</text>`;
  return `<svg viewBox="0 0 330 268" role="img" aria-label="100個中10個が不良品の箱から戻さずに5個引く。1個目が不良品の確率は10/100、引いたのが不良品なら次は9/99。不良品の個数は0個が0.58、1個が0.34、2個が0.07、3個が0.006で、平均は0.5個" class="g2-fig-svg">
    <text x="30" y="15" font-size="12" font-weight="700" fill="${INK}">戻さないので、次の確率が変わる</text>
    ${box(30, '1個目が不良品', '10 / 100', TEAL)}
    <path d="M154 45 h24 m-7 -5 l7 5 l-7 5" fill="none" stroke="${GRAY}" stroke-width="1.5" />
    ${box(186, '不良を引いた次は', '9 / 99', ORANGE)}
    <text x="30" y="96" font-size="12" font-weight="700" fill="${INK}">5個中の不良品の数 k（100個中10個）</text>
    ${pmfBars({ x0, base: 208, hmax: 82, bw, vmax: 0.6, vals, xl: (i) => String(i), color: () => TEAL, label: (i) => ['0.58', '0.34', '0.07', '0.006', '', ''][i] })}
    <path d="M${mx} 228 l-7 12 h14 z" fill="${ORANGE}" />
    <text x="${mx + 12}" y="240" font-size="12" font-weight="700" fill="${ORANGE}">平均 5×10/100 ＝ 0.5個</text>
    <text x="30" y="262" font-size="12" fill="#615d59">4個・5個はほぼ 0</text>
  </svg>`;
}

// 3.1 節6：負の二項。本文の「6の目が3回出るまで」。幾何分布3回分をつないだもの
function negbinSvg(): string {
  const r = 3;
  const p = 1 / 6;
  const comb = (n: number, k: number) => { let v = 1; for (let i = 1; i <= k; i++) v = (v * (n - k + i)) / i; return v; };
  const ks = Array.from({ length: 48 }, (_, i) => i + r); // 3〜50回
  const vals = ks.map((k) => comb(k - 1, r - 1) * p ** r * (1 - p) ** (k - r));
  const X = (k: number) => 24 + (k - 0.5) * 5.8;
  const base = 224;
  const bars = ks
    .map((k, i) => {
      const h = (vals[i] / 0.05) * 90;
      return `<rect x="${(X(k) - 2.2).toFixed(1)}" y="${(base - h).toFixed(1)}" width="4.4" height="${h.toFixed(1)}" fill="${TEAL}" fill-opacity="0.75" />`;
    })
    .join('');
  const ticks = [3, 10, 20, 30, 40, 50]
    .map((k) => `<text x="${X(k).toFixed(1)}" y="${base + 15}" text-anchor="middle" font-size="12" fill="#615d59">${k}</text>`)
    .join('');
  const seg = (i: number) => {
    const x = 24 + i * 96;
    return `<rect x="${x}" y="24" width="94" height="30" fill="${TEAL}" fill-opacity="${0.12 + i * 0.08}" stroke="${TEAL}" /><text x="${x + 47}" y="44" text-anchor="middle" font-size="12" font-weight="700" fill="${INK}">平均6回</text>`;
  };
  return `<svg viewBox="0 0 330 262" role="img" aria-label="6の目が3回出るまでの投げる回数。1回出るまで平均6回を3回分つないで平均18回。分布は3回から始まり、12から13回あたりが最も高く、右へ長く裾を引く" class="g2-fig-svg">
    <text x="24" y="15" font-size="12" font-weight="700" fill="${INK}">「6の目が出るまで」を3回つなぐ</text>
    ${seg(0)}${seg(1)}${seg(2)}
    <path d="M24 60 v6 h286 v-6" fill="none" stroke="${GRAY}" />
    <text x="167" y="82" text-anchor="middle" font-size="12" font-weight="700" fill="${ORANGE}">平均の合計 3 ÷ (1/6) ＝ 18回</text>
    <text x="24" y="106" font-size="12" font-weight="700" fill="${INK}">3回目が出るまでに投げる回数の分布</text>
    ${bars}
    <line x1="24" y1="${base}" x2="316" y2="${base}" stroke="${GRAY}" stroke-width="1.5" />
    <line x1="${X(18).toFixed(1)}" y1="132" x2="${X(18).toFixed(1)}" y2="${base}" stroke="${ORANGE}" stroke-width="2" stroke-dasharray="4 3" />
    <text x="${(X(18) + 6).toFixed(1)}" y="132" font-size="12" font-weight="700" fill="${ORANGE}">平均 18回</text>
    ${ticks}
    <text x="316" y="256" text-anchor="end" font-size="12" fill="#615d59">投げた回数 k</text>
  </svg>`;
}

// 3.1 節2：なぜ並びの数を掛けるのか。n=3, p=0.3 の8通りを成功回数ごとに積む
function binomPathsSvg(): string {
  const cols = [['×××'], ['○××', '×○×', '××○'], ['○○×', '○×○', '×○○'], ['○○○']];
  const one = ['0.343', '0.147', '0.063', '0.027'];
  const total = ['0.343', '0.441', '0.189', '0.027'];
  const body = cols
    .map((list, k) => {
      const cx = 50 + k * 77;
      const color = k === 1 ? ORANGE : TEAL;
      const cells = list
        .map((t, i) => `<rect x="${cx - 32}" y="${118 - i * 28}" width="64" height="25" fill="${color}" fill-opacity="0.14" stroke="${color}" /><text x="${cx}" y="${135 - i * 28}" text-anchor="middle" font-size="14" fill="${INK}">${t}</text>`)
        .join('');
      return `${cells}<text x="${cx}" y="162" text-anchor="middle" font-size="12" font-weight="700" fill="${INK}">成功${k}回</text><text x="${cx}" y="182" text-anchor="middle" font-size="12" fill="#615d59">${one[k]}×${list.length}</text><text x="${cx}" y="202" text-anchor="middle" font-size="13" font-weight="700" fill="${color}">＝${total[k]}</text>`;
    })
    .join('');
  return `<svg viewBox="0 0 330 212" role="img" aria-label="成功確率0.3で3回試す8通り。成功0回は1通りで0.343、1回は3通りで0.147かける3で0.441、2回は3通りで0.189、3回は1通りで0.027" class="g2-fig-svg">
    <text x="18" y="16" font-size="12" font-weight="700" fill="${INK}">○成功 0.3　×失敗 0.7　を3回</text>
    <text x="18" y="36" font-size="12" fill="#615d59">同じ回数になる並びを縦に積む</text>
    ${body}
  </svg>`;
}

// 3.3 節2：4人の身長と体重。平均の線で4区画に分け、ずれの積を符号つきの長方形の面積で見せる
function covQuadrantsSvg(): string {
  const X = (dx: number) => 150 + dx * 11;
  const Y = (dy: number) => 150 - dy * 11;
  const people = [
    { dx: 10, dy: 8, name: '180cm・72kg' },
    { dx: -10, dy: -8, name: '160cm・56kg' },
    { dx: -4, dy: 5, name: '166cm・69kg' },
    { dx: 4, dy: -5, name: '174cm・59kg' },
  ];
  const body = people
    .map(({ dx, dy, name }) => {
      const product = dx * dy;
      const color = product > 0 ? TEAL : ORANGE;
      return `<rect x="${Math.min(150, X(dx))}" y="${Math.min(150, Y(dy))}" width="${Math.abs(dx) * 11}" height="${Math.abs(dy) * 11}" fill="${color}" fill-opacity="0.18" stroke="${color}" stroke-width="1.5" />
    <circle cx="${X(dx)}" cy="${Y(dy)}" r="4.5" fill="${color}" />
    <text x="${X(dx / 2)}" y="${Y(dy / 2) + 5}" text-anchor="middle" font-size="14" font-weight="700" fill="${color}">${product > 0 ? '＋' : '−'}${Math.abs(product)}</text>
    <text x="${X(dx) + (Math.abs(dx) > 5 ? -Math.sign(dx) * 30 : 0)}" y="${Y(dy) + (dy > 0 ? -9 : 18)}" text-anchor="middle" font-size="12" fill="${INK}">${name}</text>`;
    })
    .join('');
  return `<svg viewBox="0 0 300 332" role="img" aria-label="4人の身長と体重を、平均の170cmと64kgの線で4区画に分けた図。ずれの積は右上と左下が＋80ずつ、左上と右下が−20ずつ。合計120を4人で割ると共分散30" class="g2-fig-svg">
    <text x="6" y="18" font-size="12.5" font-weight="700" fill="${INK}">ずれの積 ＝ 長方形の面積（符号つき）</text>
    ${body}
    <line x1="150" y1="36" x2="150" y2="258" stroke="${GRAY}" stroke-width="1.2" stroke-dasharray="4 3" />
    <line x1="10" y1="150" x2="292" y2="150" stroke="${GRAY}" stroke-width="1.2" stroke-dasharray="4 3" />
    <text x="292" y="167" text-anchor="end" font-size="12" fill="#615d59">平均 64kg</text>
    <text x="150" y="274" text-anchor="middle" font-size="12" fill="#615d59">平均 170cm</text>
    <text x="6" y="300" font-size="12" fill="${INK}">合計 ＋80 ＋80 −20 −20 ＝ 120</text>
    <text x="6" y="322" font-size="12.5" font-weight="700" fill="${TEAL}">共分散 ＝ 120 ÷ 4人 ＝ 30（＞0）</text>
  </svg>`;
}

// 3.3 節3：平均60・分散100の点数。別々の2人の合計 X＋Y と、1人の2倍 2X の散らばり
function totalVarianceSvg(): string {
  const X = (v: number) => 150 + (v - 120) * 2.3;
  const curve = (sd: number, color: string, op: number) => {
    const pts: string[] = [];
    for (let v = 62; v <= 178 + 1e-9; v += 2) pts.push(`${X(v).toFixed(1)} ${(132 - (Math.exp(-((v - 120) ** 2) / (2 * sd * sd)) * 1200) / sd).toFixed(1)}`);
    return `<path d="M${X(62)} 132 L${pts.join(' L')} L${X(178)} 132 Z" fill="${color}" fill-opacity="${op}" /><path d="M${pts.join(' L')}" fill="none" stroke="${color}" stroke-width="2.2" />`;
  };
  const ticks = [80, 100, 120, 140, 160]
    .map((v) => `<line x1="${X(v)}" y1="132" x2="${X(v)}" y2="136" stroke="${GRAY}" /><text x="${X(v)}" y="149" text-anchor="middle" font-size="12" fill="#615d59">${v}</text>`)
    .join('');
  const grid = (left: number, values: number[], color: string, second: string) => {
    const cells = values
      .map((v, i) => {
        const x = left + (i % 2) * 48;
        const y = 210 + Math.floor(i / 2) * 36;
        return `<rect x="${x}" y="${y}" width="48" height="36" fill="${v ? color : '#ffffff'}" fill-opacity="${v ? 0.22 : 1}" stroke="${GRAY}" /><text x="${x + 24}" y="${y + 23}" text-anchor="middle" font-size="13" font-weight="700" fill="${v ? INK : '#615d59'}">${v}</text>`;
      })
      .join('');
    const head = ['X', second]
      .map((t, i) => `<text x="${left + 24 + i * 48}" y="204" text-anchor="middle" font-size="12" fill="#615d59">${t}</text><text x="${left - 9}" y="${233 + i * 36}" text-anchor="middle" font-size="12" fill="#615d59">${t}</text>`)
      .join('');
    return head + cells;
  };
  return `<svg viewBox="0 0 300 310" role="img" aria-label="合計点の分布。別々の2人の合計X＋Yは分散200で標準偏差約14。1人の点数の2倍2Xは分散400で標準偏差20と、より広く散らばる。分散の内訳の4マスは、X＋Yが100と0と0と100、2Xが4マスとも100" class="g2-fig-svg">
    <text x="6" y="18" font-size="12.5" font-weight="700" fill="${TEAL}">別々の2人の合計 X＋Y：SD 約14</text>
    <text x="6" y="38" font-size="12.5" font-weight="700" fill="${ORANGE}">1人の点を2倍 2X：SD 20</text>
    ${curve(20, ORANGE, 0.14)}${curve(Math.SQRT2 * 10, TEAL, 0.14)}
    <line x1="14" y1="132" x2="286" y2="132" stroke="${GRAY}" stroke-width="1.2" />${ticks}
    <text x="150" y="167" text-anchor="middle" font-size="12" fill="#615d59">合計点（平均はどちらも120）</text>
    <text x="84" y="188" text-anchor="middle" font-size="12.5" font-weight="700" fill="${TEAL}">X＋Y（独立）</text>
    <text x="230" y="188" text-anchor="middle" font-size="12.5" font-weight="700" fill="${ORANGE}">2X ＝ X＋X</text>
    ${grid(36, [100, 0, 0, 100], TEAL, 'Y')}${grid(182, [100, 100, 100, 100], ORANGE, 'X')}
    <text x="84" y="303" text-anchor="middle" font-size="12.5" font-weight="700" fill="${INK}">分散 200</text>
    <text x="230" y="303" text-anchor="middle" font-size="12.5" font-weight="700" fill="${INK}">分散 400</text>
  </svg>`;
}

// 3.3 節1：平均60・SD10 の点数を同じ目盛りで。+30 は位置だけ、2倍は平均も幅も2倍
function vartransformSvg(): string {
  const X = (v: number) => 12 + v * 1.52;
  const gauss = (mean: number, sd: number, base: number) => {
    const pts: string[] = [];
    for (let t = -3; t <= 3.001; t += 0.2) pts.push(`${X(mean + t * sd).toFixed(1)},${(base - (640 / sd) * Math.exp(-(t * t) / 2)).toFixed(1)}`);
    return pts.join(' ');
  };
  const axis = (base: number) =>
    `<line x1="8" y1="${base}" x2="292" y2="${base}" stroke="${GRAY}" stroke-width="1.2" />` +
    [0, 60, 90, 120, 180]
      .map((v) => `<line x1="${X(v)}" y1="${base}" x2="${X(v)}" y2="${base + 4}" stroke="${GRAY}" /><text x="${X(v)}" y="${base + 17}" text-anchor="middle" font-size="12" fill="#615d59">${v}</text>`)
      .join('');
  const curve = (mean: number, sd: number, base: number, color: string) =>
    `<polyline points="${gauss(mean, sd, base)}" fill="${color}" fill-opacity="0.12" stroke="${color}" stroke-width="2.2" />`;
  const b1 = 112;
  const b2 = 266;
  return `<svg viewBox="0 0 300 348" role="img" aria-label="平均60、標準偏差10の点数の分布。30点足すと平均は90になり幅は同じで分散100のまま。2倍すると平均は120、標準偏差は20になり、分散は400" class="g2-fig-svg">
    <text x="6" y="18" font-size="12.5" font-weight="700" fill="${INK}">全員に＋30点（平均 60 → 90）</text>
    ${curve(60, 10, b1, TEAL)}${curve(90, 10, b1, ORANGE)}${axis(b1)}
    <text x="150" y="${b1 + 38}" text-anchor="middle" font-size="12.5" font-weight="700" fill="${TEAL}">ずれは同じ → 分散 100 のまま</text>
    <text x="6" y="184" font-size="12.5" font-weight="700" fill="${INK}">全員を2倍（平均 60 → 120）</text>
    ${curve(60, 10, b2, TEAL)}${curve(120, 20, b2, ORANGE)}${axis(b2)}
    <text x="150" y="${b2 + 38}" text-anchor="middle" font-size="12.5" fill="${INK}">平均とのずれも2倍（10点 → 20点）</text>
    <text x="150" y="${b2 + 58}" text-anchor="middle" font-size="12.5" font-weight="700" fill="${ORANGE}">二乗するので 100 → 400（4倍）</text>
    <text x="150" y="${b2 + 76}" text-anchor="middle" font-size="12" fill="#615d59">面積は1のままなので、低く平たくなる</text>
  </svg>`;
}

const fig = (svg: string, cap: string) => `<figure class="g2-figure">${svg}<figcaption class="g2-fig-cap">${cap}</figcaption></figure>`;

export const FIGURE_TABLE: Record<string, string> = {
  ...BASIC_FIGURES,
  ...EXAM_FIGURES,
  ...DATA_FIGURES,
  ...EXTRA_FIGURES,
  'f-vartransform': fig(vartransformSvg(), '緑が元の分布（平均60・分散100）、橙が変換後です。2つの操作は別々に描き、ずれが見えるように足す点は30点にしています（上の例の＋10点してから2倍は、平均140・分散400）。足し算は全員を同じだけずらすので広がりが変わりません。a 倍は平均も、平均からのずれも a 倍になり、分散はずれの二乗の平均なので a² 倍です。'),
  'f-cov-quadrants': fig(covQuadrantsSvg(), '4人のうち1人を等しい確率で選ぶ例。右上と左下（一緒に大きい、一緒に小さい）は積が正、左上と右下は負です。足し合わせた面積が正に残れば共分散は正になります。相関係数は 30÷√(58×44.5) ≈ 0.59 です。'),
  'f-total-variance': fig(totalVarianceSvg(), '4マスの合計が和の分散です。斜めの2マスはそれぞれの分散、残りの2マスは共分散。別々の2人なら高い点と低い点が打ち消し合うことがあるので分散は2倍、同じ点を2倍すると打ち消しがなく4倍になります。差 X−Y は共分散の2マスの符号が逆になりますが、分散の2マスは (−1)²＝1倍で正のままなので、独立なら 100＋100＝200 です。'),
  'f-die-pmf': fig(diePmfSvg(), '確率質量関数は「各値に積んだ確率の棒」です。期待値は、その棒を重りと見たときに釣り合う点です。'),
  'f-poisson': fig(poissonSvg(), '平均2件/時間の電話。0件から4件で確率の大半を占め、3件は約0.18です。右へ長く裾を引きます。'),
  'f-geometric': fig(geometricSvg(), '外れが続いても、次に当たるまでの回数の分布は最初と同じ形です。「そろそろ当たる」は起きません。'),
  'f-binom-paths': fig(binomPathsSvg(), '1通りの確率は並びの順によらず同じです（成功1回なら 0.3×0.7×0.7＝0.147）。それが何通りあるかが C(n,k) で、掛けると「成功 k 回」の確率になります。'),
  'f-hypergeom': fig(hypergeomSvg(), '100個のうち10個が不良品。引いた品を戻さないので、1個引くたびに残りの割合が変わります。復元して引く二項分布 B(5, 0.1) なら、毎回 10/100 のままです。'),
  'f-negbin': fig(negbinSvg(), '6の目が3回出るまでの回数は、「次の6が出るまで」の幾何分布を3回つないだものです。山は12〜13回ですが、右へ長い裾があるので平均は18回になります。'),
  'f-factory-tree': fig(factoryTreeSvg(), '原因（工場）ごとに枝分かれさせ、各枝の確率を掛けます。不良に届く枝を足したものが全確率の公式の答えです。'),
  'f-factory-posterior': fig(factoryPosteriorSvg(), '不良品だけを集めて内訳を見直すのがベイズの定理です。工場B₂の生産割合は40%でも、不良品に限ると62.5%になります。'),
  'f-dice-events': fig(diceEventsSvg(), 'サイコロ1つの例。2の目は A にも B にも入るので、足すと二重に数えます。足し算から重なり1つ分を引くのが加法定理、どちらにも入らない目が余事象です。'),
  'f-cards-condition': fig(cardsConditionSvg(), '条件付き確率は「起きた後の世界」を新しい全体にして数え直したものです。当たり（スペード）も全体も1枚ずつ減るので、確率は 13/52 から 12/51 に変わります。'),
  'f-zscore': fig(zscoreLaneSvg(), '数学80点（平均60・SD10）と英語75点（平均70・SD5）。素点の目盛りは別々でも、z得点の物差しに載せると並べて比べられます。数学は平均から2SD上（z=2）、英語は1SD上（z=1）です。'),
  'f-cv-band': fig(cvBandSvg(), '平均を1にそろえると、黒線（平均）から帯の端までの長さ（帯の幅の半分）が変動係数です。単位（kgと円）が違っても、帯の広い小遣いの方が相対的にばらついています。'),
  'f-index-base': fig(indexBaseSvg(), '棒の高さは同じ。基準にした年を100として読み替えるので、基準を変えると同じデータでも指数が変わります。'),
  'f-center-lines': fig(centerLinesSvg(), '年収（万円）10人の例。最頻値は300、中央値は425、平均は605。2000万円の1人が平均だけを右へ大きく引き上げます。'),
  'f-variance-squares': fig(varianceSquaresSvg(), '点数 3・5・7・9・11 の5人。各人の偏差を一辺とする正方形の面積を足し、n−1 で割ったものが不偏分散です。'),
  'f-chart-choice': fig(chartChoiceSvg(), '質的変数は棒グラフか円グラフ、量的変数はヒストグラム・折れ線・散布図。何を見たいかで選びます。'),
  'f-histogram-bins': fig(histogramBinsSvg(), '同じ100人の試験点数。階級の幅を変えるだけで、見える形が変わります。本文の例は10点幅です。'),
  'f-ppv-count': fig(ppvCountSvg(), '確率でなく人数で数えます。病気の10人の9割が陽性で9人、健康な990人の5%が陽性で約50人。陽性59人のうち本当に病気なのは9人だけなので、陽性適中率は約15%です。'),
  'f-scale-ladder': fig(scaleLadderSvg(), '帯の1区画が1つの計算です。下の水準でできることは、上の水準でもすべてできます。「180cmは90cmの2倍」と言えるのは、比まで計算できる比例尺度だけです。'),
  'f-normal-shape': fig(normalShapeSvg(), '上は身長の例。170±6cm（±1σ）に約68%、±2σに約95%、±3σに約99.7%が入ります。下は、平均μを動かすと山が横へ、標準偏差σを大きくすると山が低く広がることを示します。'),
  'f-pdf-area': fig(pdfAreaSvg(), '身長 N(170, 6²) の例。区間の幅を狭めるほど面積は小さくなり、幅が0の「ちょうど170cm」は面積も0です。曲線の高さは確率ではなく、幅を掛けて面積にすると確率になります。'),
  'f-standardize': fig(standardizeSvg(), '身長の目盛りを z に読み替えても、山の形と塗った面積は変わりません。だから、平均や標準偏差が違う正規分布も、標準正規分布の表1枚で読めます。'),
  'f-uniform': fig(uniformSvg(), '高さがどこも同じなので、確率は区間の幅だけで決まります。幅10で全体の面積を1にするため、高さは 1/10 です。'),
  'f-memoryless': fig(memorylessSvg(), '下の曲線は、上の2分より先の部分を面積1になるように引き伸ばしたもので、最初の曲線と同じ形です。だから、待った時間は残りの待ち時間に影響しません。'),
  'f-ci-width': fig(ciWidthSvg(), '標本平均は同じ50でも、標本の大きさ n が25、100、400と4倍ずつ増えると、信頼区間の幅は7.84、3.92、1.96と半分ずつになります（母標準偏差10・母分散既知の場合）。'),
  'f-spurious': fig(spuriousSvg(), '気温が両方を押し上げるので、アイスと水難事故は一緒に増えて見えます。気温をそろえると、この相関はほとんど消えます（数値は下の本文で使う仮の値）。'),
  'f-anova-table': fig(anovaTable([['群間', '32', '2', '16', '12.0'], ['群内', '12', '9', '1.33', '―'], ['全体', '44', '11', '―', '―']], '要因'), '3種類の肥料の収穫量（各4区画）の分散分析表。平方和と自由度は群間と群内を足すと全体に一致します。'),
  'f-reg-anova': fig(anovaTable([['回帰', '230.4', '1', '230.4', '192'], ['残差', '3.6', '3', '1.2', '―'], ['全体', '234', '4', '―', '―']], '要因'), '勉強時間と点数の5人の例の分散分析表。回帰の平均平方を残差の平均平方で割ったものが F 値です。'),
};

export const FIGURE_TAG = /\[\[f-[a-z0-9-]+\]\]/;

export function figureHtml(tag: string): string {
  const key = tag.slice(2, -2);
  return FIGURE_TABLE[key] ?? '';
}
