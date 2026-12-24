// 図を組み立てる小さな部品と色。figuresExam.ts（3.4 以降の節の図）で使います。
// viewBox の幅は 300 にそろえ、文字は 12 以上にします（幅390pxの画面で11px以上になる大きさ）。

export const TEAL = '#0f766e';
export const ORANGE = '#dd5b2a';
export const ORANGE_TEXT = '#b0461a';
export const INK = '#33302c';
export const GRAY = '#8a857e';
export const MUTED = '#615d59';

type TextOpt = { size?: number; anchor?: 'start' | 'middle' | 'end'; color?: string; bold?: boolean };

export const n1 = (v: number) => Number(v.toFixed(1));

export const tx = (x: number, y: number, s: string, o: TextOpt = {}) =>
  `<text x="${n1(x)}" y="${n1(y)}" text-anchor="${o.anchor ?? 'start'}" font-size="${o.size ?? 12}"${o.bold ? ' font-weight="700"' : ''} fill="${o.color ?? MUTED}">${s}</text>`;

/** 見出し（左上の太字） */
export const head = (y: number, s: string, color = INK) => tx(6, y, s, { size: 12.5, bold: true, color });

export const ln = (x1: number, y1: number, x2: number, y2: number, color = GRAY, w = 1.2, dash = '') =>
  `<line x1="${n1(x1)}" y1="${n1(y1)}" x2="${n1(x2)}" y2="${n1(y2)}" stroke="${color}" stroke-width="${w}"${dash ? ` stroke-dasharray="${dash}"` : ''} />`;

export const dot = (x: number, y: number, r: number, color: string, op = 1) =>
  `<circle cx="${n1(x)}" cy="${n1(y)}" r="${r}" fill="${color}"${op < 1 ? ` fill-opacity="${op}"` : ''} />`;

export const box = (x: number, y: number, w: number, h: number, color: string, op = 0.12, stroke = true, rx = 0) =>
  `<rect x="${n1(x)}" y="${n1(y)}" width="${n1(w)}" height="${n1(h)}"${rx ? ` rx="${rx}"` : ''} fill="${color}" fill-opacity="${op}"${stroke ? ` stroke="${color}" stroke-width="1.3"` : ''} />`;

/** 右向き・下向きなどの矢印（線と三角） */
export const arrow = (x1: number, y1: number, x2: number, y2: number, color = GRAY, w = 1.6) => {
  const a = Math.atan2(y2 - y1, x2 - x1);
  const p = (d: number) => `${n1(x2 - 7 * Math.cos(a - d))},${n1(y2 - 7 * Math.sin(a - d))}`;
  return `${ln(x1, y1, x2 - 4 * Math.cos(a), y2 - 4 * Math.sin(a), color, w)}<polygon points="${n1(x2)},${n1(y2)} ${p(0.45)} ${p(-0.45)}" fill="${color}" />`;
};

export const svg = (h: number, label: string, body: string) =>
  `<svg viewBox="0 0 300 ${h}" role="img" aria-label="${label}" class="g2-fig-svg">${body}</svg>`;

export const fig = (s: string, cap: string) => `<figure class="g2-figure">${s}<figcaption class="g2-fig-cap">${cap}</figcaption></figure>`;

/** 関数 f の曲線の点列（x は値の座標） */
export const pts = (f: (v: number) => number, from: number, to: number, X: (v: number) => number, Y: (d: number) => number, steps = 80) =>
  Array.from({ length: steps + 1 }, (_, i) => {
    const v = from + ((to - from) * i) / steps;
    return `${n1(X(v))} ${n1(Y(f(v)))}`;
  }).join(' L');

export const path = (d: string, color: string, w = 2, fill = 'none', op = 1) =>
  `<path d="${d}" fill="${fill}"${fill !== 'none' && op < 1 ? ` fill-opacity="${op}"` : ''} stroke="${color}" stroke-width="${w}" />`;

export const areaPath = (f: (v: number) => number, from: number, to: number, X: (v: number) => number, Y: (d: number) => number, color: string, op: number) =>
  `<path d="M${n1(X(from))} ${n1(Y(0))} L${pts(f, from, to, X, Y)} L${n1(X(to))} ${n1(Y(0))} Z" fill="${color}" fill-opacity="${op}" />`;

export const npdf = (x: number, m: number, s: number) => Math.exp(-((x - m) ** 2) / (2 * s * s)) / (s * Math.sqrt(2 * Math.PI));

/** 再現できる乱数（図が毎回同じになるようにする） */
export const rng = (seed: number) => {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};
export const gauss = (r: () => number) => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
