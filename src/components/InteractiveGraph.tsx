// stats-app/src/components/InteractiveGraph.tsx
import React, { useState, useMemo } from 'react';
import {
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Scatter,
  Line,
  ComposedChart,
  Area,
  ReferenceLine,
} from 'recharts';
import { motion } from 'framer-motion';
import { normalPDF, tPDF, chi2PDF, fPDF, tCriticalValue, fCriticalValue } from '../utils/math';
import { BarChart3 } from 'lucide-react';

interface Props {
  type: 'normal' | 't-tail' | 't-test' | 'chi2' | 'f' | 'pca' | 'regression' | 'logistic' | 'mcmc' | 'gibbs' | 'update' | 'overfit' | 'outlier' | 'multico' | 'skewkurt';
  renderContent?: (text: string) => React.ReactNode;
}

const typeToTitle: Record<string, string> = {
  normal: '中心極限定理：正規分布への収束',
  't-tail': 't分布：自由度と裾の厚さ',
  't-test': 't分布：工場の例（自由度15、t＝1.5）',
  chi2: 'χ²分布：自由度による形状の変化',
  f: 'F分布：2つの分散の比較',
  pca: '主成分分析：情報の集約',
  update: 'ベイズ更新：確信度の変化',
  overfit: '過学習：モデルの複雑さと汎化性能',
  multico: '多重共線性：不安定な係数',
  regression: '回帰分析：相関の強さと当てはまり',
  skewkurt: '歪度と尖度：分布の形を読む'
};

export const InteractiveGraph: React.FC<Props> = ({ type }) => {
  const title = typeToTitle[type] || '統計シミュレーター';
  const [n, setN] = useState(5);
  const [df, setDf] = useState(type === 'f' ? 9 : type === 't-test' ? 15 : 5);
  const isT = type === 't-tail' || type === 't-test';
  const [df1, setDf1] = useState(2);
  const [degree, setDegree] = useState(1);
  const [corr, setCorr] = useState(0.9);
  const [alpha, setAlpha] = useState(0.05);

  const tCrit = useMemo(() => tCriticalValue(df, alpha), [df, alpha]);
  const fCrit = useMemo(() => (type === 'f' ? fCriticalValue(df1, df, 0.05) : 0), [type, df1, df]);

  // Data generation for charts
  const chartData = useMemo(() => {
    const data = [];
    if (type === 'normal') {
      // CLT visualization using Gamma distribution (exact sum of n Exp(1) variables).
      // Exp(1) has mean=1, var=1 and skewness=2 — visibly skewed at small n, converging
      // to N(0,1) around n=10~30, which matches the explanatory text.
      // Z = (X - n) / sqrt(n) standardizes Gamma(n,1) to mean=0, var=1.
      // f_Z(z) = gammaPDF(z*sqrt(n) + n, n) * sqrt(n)
      // gammaPDF computed in log-space to avoid factorial overflow.
      const sqrtN = Math.sqrt(n);

      const gammaPDF = (x: number, k: number): number => {
        if (x <= 0) return 0;
        let logFactKm1 = 0;
        for (let i = 2; i <= k - 1; i++) logFactKm1 += Math.log(i);
        return Math.exp((k - 1) * Math.log(x) - x - logFactKm1);
      };

      // Use the exact standardized-Gamma density for ALL n (log-space is stable to n=50).
      // Do NOT hard-switch to N(0,1) at a cutoff: that produced a visible discontinuity
      // (the curve stayed skewed at n=25 then snapped to perfectly symmetric at n=26).
      // Skewness fades smoothly as 2/√n, so the blue curve approaches — but never perfectly
      // matches — the dashed N(0,1), which is the honest CLT behavior.
      for (let z = -4; z <= 4; z += 0.05) {
        const s = z * sqrtN + n;
        const density = gammaPDF(s, n) * sqrtN;
        data.push({ x: z.toFixed(2), y: Math.max(0, density), ref: normalPDF(z, 0, 1) });
      }
    } else if (isT) {
      for (let x = -4; x <= 4; x += 0.1) {
        const xr = parseFloat(x.toFixed(1));
        const dens = tPDF(xr, df);
        data.push({ x: xr, y: dens, normal: normalPDF(xr, 0, 1), reject: Math.abs(xr) >= tCrit ? dens : 0 });
      }
    } else if (type === 'chi2') {
      for (let x = 0.2; x <= 20; x += 0.2) {
        data.push({ x: parseFloat(x.toFixed(1)), y: chi2PDF(x, df) });
      }
    } else if (type === 'f') {
      for (let x = 0.05; x <= 5; x += 0.05) {
        const dens = fPDF(x, df1, df);
        data.push({ x: parseFloat(x.toFixed(2)), y: dens, reject: x >= fCrit ? dens : null });
      }
    } else if (type === 'update') {
      // Simple Bayesian Update Visualization
      const pMean = 0, pStd = 1.0;
      const dMean = 1.5, dStd = 0.5;
      const postVar = 1 / (1/(pStd**2) + n/(dStd**2));
      const postMean = postVar * (pMean/(pStd**2) + (n * dMean)/(dStd**2));
      const postStd = Math.sqrt(postVar);
      for (let x = -4; x <= 4; x += 0.1) {
        data.push({ x: x.toFixed(1), prior: normalPDF(x, pMean, pStd), posterior: normalPDF(x, postMean, postStd) });
      }
    } else if (type === 'skewkurt') {
      const skewData: { x: string; sym: number; right: number; left: number }[] = [];
      const kurtData: { x: string; normal: number; fat: number }[] = [];
      for (let x = -4; x <= 5; x += 0.12) {
        const rU = x + 1;
        const lU = 1 - x;
        const right = rU > 0 ? rU * Math.exp(-rU) * Math.E : 0;
        const left = lU > 0 ? lU * Math.exp(-lU) * Math.E : 0;
        const sym = normalPDF(x, 0, 1.4) * 1.4 * Math.sqrt(2 * Math.PI);
        skewData.push({ x: x.toFixed(1), sym, right, left });
      }
      for (let x = -5; x <= 5; x += 0.12) {
        const normalY = Math.exp(-x * x / 2);           // 正規分布（尖度3）、ピーク=1に正規化
        const laplaceY = Math.exp(-Math.abs(x) / 1.2);  // ラプラス分布（尖度6）、ピーク=1に正規化
        kurtData.push({ x: x.toFixed(1), normal: normalY, fat: laplaceY });
      }
      return { skewData, kurtData };
    } else if (type === 'overfit') {
      const basePoints = [{ x: -3, y: -2 }, { x: -1, y: -0.5 }, { x: 0, y: 0.2 }, { x: 1, y: 0.8 }, { x: 3, y: 2.5 }];
      const line = [];
      for (let x = -4; x <= 4; x += 0.2) {
        let y = 0;
        if (degree === 1) y = 0.7 * x;
        else if (degree === 2) y = 0.1 * x * x + 0.7 * x;
        else y = 0.05 * Math.pow(x, 5) - 0.1 * Math.pow(x, 3) + 0.7 * x + Math.sin(x * 3) * 0.5;
        line.push({ x, y });
      }
      return { line, dots: basePoints };
    } else if (type === 'regression') {
      // Scatter with target correlation `corr`; fit the REAL OLS line and R² from the points.
      let seed = 1234;
      const rnd = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
      const r = corr;
      const dots: { x: number; y: number }[] = [];
      for (let i = 0; i < 30; i++) {
        const x = rnd() * 6 - 3;
        const noise = (rnd() - 0.5) + (rnd() - 0.5) + (rnd() - 0.5); // ~normal
        const y = r * x + Math.sqrt(Math.max(0, 1 - r * r)) * noise * 1.9;
        dots.push({ x: +x.toFixed(2), y: +y.toFixed(2) });
      }
      const nn = dots.length;
      const mx = dots.reduce((a, d) => a + d.x, 0) / nn;
      const my = dots.reduce((a, d) => a + d.y, 0) / nn;
      let sxy = 0, sxx = 0, syy = 0;
      for (const d of dots) { sxy += (d.x - mx) * (d.y - my); sxx += (d.x - mx) ** 2; syy += (d.y - my) ** 2; }
      const slope = sxy / sxx;
      const intercept = my - slope * mx;
      const r2 = syy > 0 ? (sxy * sxy) / (sxx * syy) : 0;
      const line = [{ x: -3.5, y: intercept + slope * -3.5 }, { x: 3.5, y: intercept + slope * 3.5 }];
      const rSample = syy > 0 && sxx > 0 ? sxy / Math.sqrt(sxx * syy) : 0;
      return { dots, line, r2, rSample };
    }
    return data;
  }, [type, isT, n, df, df1, degree, corr, tCrit, fCrit]);

  const renderChart = () => {
    if (type === 'overfit') {
      const { line, dots } = chartData as { line: { x: number; y: number }[], dots: { x: number; y: number }[] };
      const aic = degree === 1 ? 45 : degree === 2 ? 42 : 88;
      return (
        <div style={{ position: 'relative' }}>
          <div className="stat-badge" style={{ position: 'absolute', top: -10, right: 0, zIndex: 10, background: aic > 50 ? '#ef4444' : '#22c55e', color: 'white' }}>
            AIC: {aic} ({aic > 50 ? '過学習' : '良好'})
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <ComposedChart data={line} margin={{ top: 20, right: 20, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="x" hide />
              <YAxis domain={[-4, 4]} hide />
              <Line type="monotone" dataKey="y" stroke="var(--primary)" strokeWidth={3} dot={false} isAnimationActive={false} />
              <Scatter data={dots} fill="#1e293b" />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      );
    }

    if (type === 'multico') {
      const instability = corr > 0.95 ? (corr - 0.95) * 100 : 0;
      return (
        <div style={{ height: 180, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: '#f8fafc', borderRadius: '12px' }}>
          <div className="stat-badge" style={{ marginBottom: '1rem', background: corr > 0.9 ? '#ef4444' : '#22c55e', color: 'white' }}>
            VIF: {(1 / (1 - corr * corr)).toFixed(1)}
          </div>
          <motion.div
            animate={{ rotateX: 45, rotateZ: instability * 10 }}
            style={{ width: 80, height: 80, background: 'var(--primary)', opacity: 0.6, borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontSize: '0.8rem', fontWeight: 800 }}
          >
            回帰平面
          </motion.div>
          <div style={{ fontSize: '0.75rem', marginTop: '1rem', color: '#64748b' }}>相関が高いと推定量が不安定になります</div>
        </div>
      );
    }

    if (type === 'regression') {
      const { dots, line, r2, rSample } = chartData as { dots: { x: number; y: number }[]; line: { x: number; y: number }[]; r2: number; rSample: number };
      return (
        <div style={{ position: 'relative' }}>
          <div className="stat-badge" style={{ position: 'absolute', top: -10, right: 0, zIndex: 10, background: 'var(--primary)', color: 'white' }}>
            標本の r = {rSample.toFixed(2)}、R² = r² = {r2.toFixed(2)}（当てはまり {r2 >= 0.7 ? '良好' : r2 >= 0.3 ? 'ふつう' : '弱い'}）
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <ComposedChart margin={{ top: 20, right: 12, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis type="number" dataKey="x" domain={[-4, 4]} hide />
              <YAxis type="number" dataKey="y" domain={[-4, 4]} hide />
              <Scatter data={dots} fill="var(--primary)" fillOpacity={0.7} />
              <Line data={line} type="linear" dataKey="y" stroke="var(--accent)" strokeWidth={2.6} dot={false} isAnimationActive={false} />
            </ComposedChart>
          </ResponsiveContainer>
          <div style={{ textAlign: 'center', fontSize: '0.68rem', color: '#94a3b8', marginTop: 2 }}>
            オレンジ＝最小二乗回帰直線。相関が強いほど点が直線に集まり R²（説明できる割合）が上がります。
          </div>
        </div>
      );
    }

    if (type === 'normal') {
      const chartD = chartData as { x: string; y: number; ref: number }[];
      return (
        <div>
          <ResponsiveContainer width="100%" height={190}>
            <ComposedChart data={chartD} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="x" hide />
              <YAxis hide />
              <Area type="monotone" dataKey="y" fill="var(--primary)" stroke="var(--primary)" fillOpacity={0.3} dot={false} isAnimationActive={false} />
              <Line type="monotone" dataKey="ref" stroke="#94a3b8" strokeDasharray="5 5" dot={false} isAnimationActive={false} />
            </ComposedChart>
          </ResponsiveContainer>
          <div style={{ textAlign: 'center', fontSize: '0.68rem', color: '#94a3b8', marginTop: 2 }}>
            点線: N(0,1)（収束の目標）。n を増やすと緑の塗りの分布が点線に近づく様子が分かります。
          </div>
        </div>
      );
    }

    if (type === 'skewkurt') {
      const { skewData, kurtData } = chartData as { skewData: { x: string; sym: number; right: number; left: number }[], kurtData: { x: string; normal: number; fat: number }[] };
      const skewRows: { key: 'left' | 'sym' | 'right'; label: string; example: string; color: string }[] = [
        { key: 'left',  label: '左に裾（歪度マイナス）', example: '例：簡単な試験の点数分布',  color: '#ef4444' },
        { key: 'sym',   label: '対称（歪度ゼロ）',       example: '例：身長・体重など',         color: '#22c55e' },
        { key: 'right', label: '右に裾（歪度プラス）',   example: '例：年収分布',               color: '#3b82f6' },
      ];
      const kurtRows: { key: 'normal' | 'fat'; label: string; example: string; color: string }[] = [
        { key: 'normal', label: '正規分布（尖度3・基準）',      example: '裾が薄く、なだらかな山',           color: '#94a3b8' },
        { key: 'fat',    label: 'ラプラス分布（尖度6・高尖度）', example: '山が鋭くV字形・裾が厚くて外れ値多', color: 'var(--primary)' },
      ];
      return (
        <div>
          <div style={{ fontSize: '0.72rem', fontWeight: 700, color: '#64748b', marginBottom: 4 }}>歪度の違い</div>
          {skewRows.map(row => (
            <div key={row.key} style={{ marginBottom: 6 }}>
              <div style={{ fontSize: '0.68rem', fontWeight: 600, color: row.color }}>
                {row.label} <span style={{ color: '#94a3b8', fontWeight: 400 }}>— {row.example}</span>
              </div>
              <ResponsiveContainer width="100%" height={52}>
                <ComposedChart data={skewData} margin={{ top: 2, right: 4, left: -28, bottom: 0 }}>
                  <YAxis hide domain={[0, 1.15]} />
                  <Area type="monotone" dataKey={row.key} fill={row.color} fillOpacity={0.25} stroke={row.color} strokeWidth={2} dot={false} isAnimationActive={false} />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          ))}
          <div style={{ fontSize: '0.72rem', fontWeight: 700, color: '#64748b', margin: '6px 0 4px' }}>尖度の違い（山の鋭さ・裾の厚さ）</div>
          {kurtRows.map(row => (
            <div key={row.key} style={{ marginBottom: 6 }}>
              <div style={{ fontSize: '0.68rem', fontWeight: 600, color: row.color }}>
                {row.label} <span style={{ color: '#94a3b8', fontWeight: 400 }}>— {row.example}</span>
              </div>
              <ResponsiveContainer width="100%" height={52}>
                <ComposedChart data={kurtData} margin={{ top: 2, right: 4, left: -28, bottom: 0 }}>
                  <YAxis hide domain={[0, 1.15]} />
                  <Area type="monotone" dataKey={row.key} fill={row.color} fillOpacity={0.25} stroke={row.color} strokeWidth={2} dot={false} isAnimationActive={false} />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          ))}
        </div>
      );
    }

    const data = chartData as { x: string | number; [key: string]: unknown }[];
    return (
      <div>
      <ResponsiveContainer width="100%" height={200}>
        <ComposedChart data={data} margin={{ top: 10, right: 10, left: type === 'chi2' || type === 'f' ? 10 : -20, bottom: isT ? 4 : 0 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} />
          {isT ? (
            <XAxis dataKey="x" type="number" domain={[-4, 4]} ticks={[-4, -2, 0, 2, 4]} tick={{ fontSize: 12, fill: '#615d59' }} axisLine={{ stroke: '#cbd5e1' }} tickLine={false} />
          ) : type === 'chi2' || type === 'f' ? (
            <XAxis dataKey="x" type="number" domain={type === 'chi2' ? [0, 20] : [0, 5]} ticks={type === 'chi2' ? [0, 5, 10, 15, 20] : [0, 1, 2, 3, 4, 5]} tick={{ fontSize: 12, fill: '#615d59' }} axisLine={{ stroke: '#cbd5e1' }} tickLine={false} />
          ) : (
            <XAxis dataKey="x" hide />
          )}
          <YAxis hide />
          <Tooltip />
          {type === 'update' ? (
            <>
              <Line type="monotone" dataKey="prior" stroke="#94a3b8" strokeDasharray="5 5" dot={false} name="事前分布" />
              <Area type="monotone" dataKey="posterior" fill="var(--primary)" stroke="var(--primary)" fillOpacity={0.3} name="事後分布" />
            </>
          ) : isT ? (
            <>
              <Line type="monotone" dataKey="normal" stroke="#94a3b8" strokeDasharray="5 5" dot={false} name="正規分布" isAnimationActive={false} />
              {type === 't-test' && <Area type="monotone" dataKey="reject" stroke="none" fill="#ef4444" fillOpacity={0.35} isAnimationActive={false} name="棄却域" />}
              <Line type="monotone" dataKey="y" stroke="var(--primary)" strokeWidth={2} dot={false} name="t分布" isAnimationActive={false} />
              {type === 't-test' && <ReferenceLine x={1.5} stroke="#b0461a" strokeWidth={2} label={{ value: 't=1.5', position: 'insideTopRight', fontSize: 12, fill: '#b0461a' }} />}
              {type === 't-test' && <ReferenceLine x={-tCrit} stroke="#ef4444" strokeDasharray="4 2" label={{ value: `-${tCrit.toFixed(2)}`, position: 'insideBottomLeft', fontSize: 12, fill: '#ef4444' }} />}
              {type === 't-test' && <ReferenceLine x={tCrit} stroke="#ef4444" strokeDasharray="4 2" label={{ value: `+${tCrit.toFixed(2)}`, position: 'insideBottomRight', fontSize: 12, fill: '#ef4444' }} />}
            </>
          ) : type === 'f' ? (
            <>
              <Area type="monotone" dataKey="y" fill="var(--primary)" stroke="var(--primary)" fillOpacity={0.2} dot={false} isAnimationActive={false} />
              <Area type="monotone" dataKey="reject" stroke="none" fill="#ef4444" fillOpacity={0.6} isAnimationActive={false} name="上側5%" />
              {fCrit <= 5 && <ReferenceLine x={fCrit} stroke="#ef4444" strokeDasharray="4 2" label={{ value: `5%点 ${fCrit.toFixed(2)}`, position: 'insideTopRight', fontSize: 12, fill: '#b91c1c' }} />}
              {df1 === 2 && df === 9 && <ReferenceLine x={5} stroke="none" label={{ value: 'F=12.0 は範囲外 →', position: 'insideRight', fontSize: 12, fill: '#b0461a' }} />}
            </>
          ) : (
            <Area type="monotone" dataKey="y" fill="var(--primary)" stroke="var(--primary)" fillOpacity={0.3} dot={false} />
          )}
        </ComposedChart>
      </ResponsiveContainer>
      {type === 'f' && (
        <div style={{ textAlign: 'center', fontSize: '0.75rem', color: '#615d59', marginTop: 2 }}>
          横軸は F の値、赤は上側5%（{fCrit.toFixed(2)} より右）{fCrit > 5 ? '。境目はグラフの範囲の外です' : ''}。
          {df1 === 2 && df === 9 && ' 分散分析表の例の F＝12.0 は、5%点 4.26 よりずっと右（グラフの外）です。'}
        </div>
      )}
      {type === 't-tail' && (
        <div style={{ textAlign: 'center', fontSize: '0.75rem', color: '#615d59', marginTop: 2 }}>
          実線＝t分布、点線＝標準正規分布 N(0,1)。
        </div>
      )}
      {type === 't-test' && (
        <div style={{ textAlign: 'center', fontSize: '0.75rem', color: '#615d59', marginTop: 2 }}>
          赤＝棄却域（両側 α={(alpha * 100).toFixed(0)}%）。臨界値 ±{tCrit.toFixed(2)} の外側に統計量が出れば有意。
        </div>
      )}
      </div>
    );
  };

  return (
    <div className="card-simulator">
      <div className="simulator-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <div className="simulator-icon"><BarChart3 size={18} color="var(--primary)" /></div>
          <h3 style={{ margin: 0, fontSize: '0.9rem' }}>{title}</h3>
        </div>
      </div>
      <div className="chart-area">{renderChart()}</div>
      <div className="controls">
        {type === 'normal' && (
          <div className="slider-container">
            <div className="slider-label"><span>サンプルサイズ (n)</span> <span>{n}</span></div>
            <input type="range" min="1" max="50" step="1" value={n} onChange={e => setN(parseInt(e.target.value))} />
          </div>
        )}
        {type === 'f' && (
          <div className="slider-container">
            <div className="slider-label"><span>分子の自由度</span> <span>{df1}</span></div>
            <input type="range" min="1" max="10" step="1" value={df1} aria-label="分子の自由度" onChange={e => setDf1(parseInt(e.target.value))} />
          </div>
        )}
        {(isT || type === 'chi2' || type === 'f') && (
          <div className="slider-container">
            <div className="slider-label"><span>{type === 'f' ? '分母の自由度' : '自由度 (df)'}</span> <span>{df}</span></div>
            <input type="range" min="1" max="50" step="1" value={df} onChange={e => setDf(parseInt(e.target.value))} />
          </div>
        )}
        {type === 't-test' && (
          <div className="slider-container">
            <div className="slider-label"><span>有意水準 (α・両側)</span></div>
            <div className="btn-group">
              {[0.01, 0.05, 0.10].map(a => (
                <button key={a} className={`btn-sm ${alpha === a ? 'active' : ''}`} onClick={() => setAlpha(a)}>{(a * 100).toFixed(0)}%</button>
              ))}
            </div>
          </div>
        )}
        {type === 'update' && (
          <div className="slider-container">
            <div className="slider-label"><span>観測データ数 (n)</span> <span>{n}</span></div>
            <input type="range" min="1" max="50" step="1" value={n} onChange={e => setN(parseInt(e.target.value))} />
          </div>
        )}
        {type === 'overfit' && (
          <div className="slider-container">
            <div className="slider-label"><span>モデルの複雑さ</span></div>
            <div className="btn-group">
              {[1, 2, 5].map(d => <button key={d} className={`btn-sm ${degree === d ? 'active' : ''}`} onClick={() => setDegree(d)}>{d === 1 ? '直線' : d === 2 ? '曲線' : '複雑'}</button>)}
            </div>
          </div>
        )}
        {type === 'multico' && (
          <div className="slider-container">
            <div className="slider-label"><span>説明変数間の相関</span> <span>{corr.toFixed(2)}</span></div>
            <input type="range" min="0" max="0.99" step="0.01" value={corr} onChange={e => setCorr(parseFloat(e.target.value))} />
          </div>
        )}
        {type === 'regression' && (
          <div className="slider-container">
            <div className="slider-label"><span>点の作り方の目標 r（標本の r はバッジに表示）</span> <span>{corr.toFixed(2)}</span></div>
            <input type="range" min="0" max="0.99" step="0.01" value={corr} onChange={e => setCorr(parseFloat(e.target.value))} />
          </div>
        )}
      </div>
    </div>
  );
};
