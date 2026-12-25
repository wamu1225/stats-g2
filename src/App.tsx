// stats-app/src/App.tsx
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import './App.css';
import { modules, chapterNames } from './data/modules';
import { comprehensiveQuizQuestions } from './data/comprehensiveQuiz';
import { glossary, glossaryAreas } from './data/glossary';
import { ABOUT_HTML, PRIVACY_HTML, PAGE_UPDATED, jpDate } from './data/pages';
import { figureHtml } from './data/figures';
import { InteractiveGraph } from './components/InteractiveGraph';
import { MathDisplay } from './components/MathDisplay';
import { Quiz } from './components/Quiz';
import { DistributionSelector } from './components/DistributionSelector';
import { ExamGuide } from './components/ExamGuide';
import { buildUsecaseHtml } from './data/usecaseGuide';
import { ChevronLeft, ChevronRight, Book, LayoutDashboard, ArrowRight, Search as SearchIcon, X, Lightbulb, Target, ArrowDown, Dumbbell, Trash2, Shuffle, CheckCircle2, XCircle, AlertTriangle, BookOpen, ListChecks } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';


const PROGRESS_KEY = 'stats-g2-progress';
const COMPREHENSIVE_KEY = '__comprehensive__';

// Pedagogical callout markers used at line-start in module content.
// 'box' = highlighted key point / note; 'head' = labeled section header (content follows).
const CALLOUT_MARKERS = [
  { e: '🎯', type: 'box', cls: 'tip', Icon: Target },
  { e: '📖', type: 'box', cls: 'note', Icon: BookOpen },
  { e: '💡', type: 'head', cls: 'intro', Icon: Lightbulb },
  { e: '⚠️', type: 'head', cls: 'warn', Icon: AlertTriangle },
  { e: '📌', type: 'head', cls: 'summary', Icon: ListChecks },
] as const;

interface ProgressEntry { score: number; total: number; completedAt: string; }
type Progress = Record<string, ProgressEntry>;

function loadProgress(): Progress {
  try { return JSON.parse(localStorage.getItem(PROGRESS_KEY) || '{}'); } catch { return {}; }
}
function saveProgress(p: Progress) {
  localStorage.setItem(PROGRESS_KEY, JSON.stringify(p));
}

type View = 'dashboard' | 'glossary' | 'randomquiz' | 'privacy' | 'about' | 'guide' | 'usecase';

const basePath = () => (window.location.pathname.startsWith('/stats-g2/') ? '/stats-g2' : '');
/** 頁の移動は <a href> にして、ふつうのクリックだけ画面内で切り替えます（別タブで開く操作はそのまま効きます） */
const inApp = (go: () => void) => (e: React.MouseEvent) => {
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
  e.preventDefault();
  go();
};

function App() {
  const [activeModuleId, setActiveModuleId] = useState<string | null>(null);
  const [view, setView] = useState<View>('dashboard');
  const [searchQuery, setSearchQuery] = useState('');
  const [quizCompleted, setQuizCompleted] = useState(false);
  const [progress, setProgress] = useState<Progress>(loadProgress);

  // Random quiz state
  const [rqQuestions, setRqQuestions] = useState<{ q: typeof modules[0]['quiz'][0]; moduleTitle: string; moduleId: string }[]>([]);
  const [rqIdx, setRqIdx] = useState(0);
  const [rqSelected, setRqSelected] = useState<number | null>(null);
  const [rqIsCorrect, setRqIsCorrect] = useState<boolean | null>(null);
  const [rqResults, setRqResults] = useState<{ moduleId: string; moduleTitle: string; correct: boolean }[]>([]);
  const [rqDone, setRqDone] = useState(false);

  const startRandomQuiz = useCallback(() => {
    // Use the dedicated comprehensive quiz question bank (shuffled)
    const qs = [...comprehensiveQuizQuestions]
      .sort(() => Math.random() - 0.5)
      .map(({ moduleId, moduleTitle, ...q }) => ({ q, moduleTitle, moduleId }));
    setRqQuestions(qs);
    setRqIdx(0);
    setRqSelected(null);
    setRqIsCorrect(null);
    setRqResults([]);
    setRqDone(false);
    setView('randomquiz');
    window.scrollTo(0, 0);
  }, []);

  const rqHandleSelect = (idx: number) => {
    if (rqSelected !== null) return;
    setRqSelected(idx);
    const correct = idx === rqQuestions[rqIdx].q.correctAnswer;
    setRqIsCorrect(correct);
  };

  const rqNext = () => {
    const cur = rqQuestions[rqIdx];
    const correct = rqSelected === cur.q.correctAnswer;
    const newResults = [...rqResults, { moduleId: cur.moduleId, moduleTitle: cur.moduleTitle, correct }];
    if (rqIdx + 1 < rqQuestions.length) {
      setRqResults(newResults);
      setRqIdx(rqIdx + 1);
      setRqSelected(null);
      setRqIsCorrect(null);
      window.scrollTo(0, 0);
    } else {
      setRqResults(newResults);
      setRqDone(true);
      const entry: ProgressEntry = { score: newResults.filter(r => r.correct).length, total: newResults.length, completedAt: new Date().toLocaleDateString('ja-JP') };
      const next = { ...loadProgress(), [COMPREHENSIVE_KEY]: entry };
      saveProgress(next);
      setProgress(next);
      window.scrollTo(0, 0);
    }
  };

  const updateModuleId = useCallback((id: string | null) => {
    const newPath = id ? `${basePath()}/${id}/` : `${basePath()}/`;
    window.history.pushState(null, '', newPath);
    
    if (!id) {
      setActiveModuleId(null);
      setView('dashboard');
    } else {
      setActiveModuleId(id);
      setView('dashboard');
    }
    setQuizCompleted(false);
    window.scrollTo(0, 0);
  }, []);

  const switchView = useCallback((newView: View) => {
    setActiveModuleId(null);
    setView(newView);
    const newPath = newView === 'dashboard' ? `${basePath()}/` : `${basePath()}/${newView}/`;
    window.history.pushState(null, '', newPath);
    window.scrollTo(0, 0);
  }, []);

  // 画面内で頁を移ったときも、タブの題を頁に合わせます
  useEffect(() => {
    const site = '統計検定 2級 学習リファレンス';
    const names: Partial<Record<View, string>> = { glossary: '用語集', guide: '試験ガイド', usecase: '検定・分布の使い分けガイド', about: 'サイトについて', privacy: 'プライバシーポリシー', randomquiz: '全範囲クイズ' };
    const m = activeModuleId ? modules.find(x => x.id === activeModuleId) : null;
    document.title = m ? `${m.title} | 統計検定 2級` : names[view] ? `${names[view]} | ${site}` : site;
  }, [view, activeModuleId]);

  const handleQuizComplete = useCallback((moduleId: string, score: number, total: number) => {
    setQuizCompleted(true);
    const entry: ProgressEntry = { score, total, completedAt: new Date().toLocaleDateString('ja-JP') };
    const next = { ...loadProgress(), [moduleId]: entry };
    saveProgress(next);
    setProgress(next);
  }, []);

  useEffect(() => {
    const handlePath = () => {
      const segments = window.location.pathname.split('/').filter(Boolean);
      const lastSegment = segments[segments.length - 1];
      
      // 公式集は試験ガイドへまとめました。古い履歴やブックマークで来たときも同じ場所へ送ります
      if (lastSegment === 'cheatsheet') {
        window.location.replace(`${basePath()}/guide/#formulas`);
        return;
      }
      const isCustomView = ['glossary', 'privacy', 'about', 'guide', 'usecase'].includes(lastSegment || '');
      
      if (isCustomView) {
        setView(lastSegment as View);
        setActiveModuleId(null);
      } else if (lastSegment && lastSegment !== 'stats-g2') {
        const found = modules.find(m => m.id === lastSegment);
        if (found) {
          setActiveModuleId(found.id);
          setView('dashboard');
        } else {
          setActiveModuleId(null);
          setView('dashboard');
        }
      } else {
        setActiveModuleId(null);
        setView('dashboard');
      }
    };
    handlePath();
    window.addEventListener('popstate', handlePath);
    return () => window.removeEventListener('popstate', handlePath);
  }, []);

  const parseInlineContent = useCallback((text: string): React.ReactNode => {
    function parseInline(t: string): React.ReactNode {
      const regex = /(\$\$[\s\S]*?\$\$|\$[\s\S]*?\$|\*\*[\s\S]*?\*\*|\[\[translate:.*?\]\][\s\S]*?\[\[\/translate\]\]|\[\[darts\]\]|\[\[practical:.*?\]\][\s\S]*?\[\[\/practical\]\]|\[\[conjugate\]\]|\[\[hierarchy\]\]|\[\[boxplot\]\]|\[\[f-[a-z0-9-]+\]\]|\[\[lorenz\]\]|\[\[correlation\]\]|\[\[zscore\]\]|\[\[venn\]\]|\[\[binomial\]\]|\[\[timeseries\]\]|\[\[sampling\]\]|\[\[interactive:.*?\]\]|\[\[regularization-card\]\]|\[[^\]\n]+\]\([^)\n]+\))/g;
      const parts = t.split(regex);
      return (
        <>
          {parts.map((part, i) => {
            if (!part) return null;
            const key = `inline-${i}`;
            if (part.startsWith('$$') && part.endsWith('$$')) return <MathDisplay key={key} formula={part.slice(2, -2)} block={true} />;
            if (part.startsWith('$') && part.endsWith('$')) return <MathDisplay key={key} formula={part.slice(1, -1)} />;
            if (part.startsWith('**') && part.endsWith('**')) return <strong key={key}>{parseInline(part.slice(2, -2))}</strong>;
            // [ラベル](URL) — 主に study-apps.com 内の姉妹サイトへ渡すための記法。
            // サイト内の移動は [[term:]] とモジュールナビが担うため、ここでは
            // preventDefault せずブラウザに通常遷移させる（SPA ルータに渡さない）。
            {
              const link = part.match(/^\[([^\]\n]+)\]\(([^)\n]+)\)$/);
              if (link) {
                const [, label, url] = link;
                const external = /^https?:\/\//.test(url);
                return <a key={key} href={url} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>{parseInline(label)}</a>;
              }
            }
            if (part.startsWith('[[translate:')) {
              const transMatch = part.match(/\[\[translate:(.*?)\]\]/);
              const contentMatch = part.match(/\]\]([\s\S]*?)\[\[\/translate\]\]/);
              if (transMatch && contentMatch) return <span key={key} className="formula-wrapper">{parseInline(contentMatch[1])}<span className="formula-translation">{transMatch[1]}</span></span>;
            }
            if (part === '[[darts]]') return (
              <div key={key} className="darts-container">
                <div className="dart-target"><Target size={32} color="#22c55e" className="target-svg" /><div className="dart-label">不偏性あり</div><div className="dart-desc">中心が真値を射抜いている</div></div>
                <div className="dart-target"><Target size={32} color="#3b82f6" className="target-svg" /><div className="dart-label">一致性あり</div><div className="dart-desc">n増で一点に集中する</div></div>
              </div>
            );
            if (part === '[[conjugate]]') return (
              <div key={key} className="conjugate-card">
                <div className="pair-row">
                  <div className="dist-box"><strong>二項分布</strong><br/><small>成功確率 p</small></div>
                  <div className="update-arrow"><ArrowRight size={16}/><span>共役</span></div>
                  <div className="dist-box"><strong>ベータ分布</strong><br/><small>形状 α, β</small></div>
                </div>
                <div className="update-arrow" style={{ margin: '8px 0' }}><ArrowDown size={16}/><span>更新</span></div>
                <div style={{ textAlign: 'center', fontSize: '0.85rem', color: 'var(--primary)', fontWeight: 800 }}>α' = α + 成功数 , β' = β + 失敗数</div>
              </div>
            );
            if (part === '[[hierarchy]]') return (
              <div key={key} className="matryoshka-container">
                <div className="shell shell-outer"><span className="shell-label">集団の差 (学校)</span>
                  <div className="shell shell-mid"><span className="shell-label">個人の差 (クラス)</span><div className="shell shell-inner">データ</div></div>
                </div>
              </div>
            );
            if (/^\[\[[a-z0-9-]+\]\]$/.test(part) && figureHtml(part)) return <div key={key} dangerouslySetInnerHTML={{ __html: figureHtml(part) }} />;
            if (part === '[[sampling]]') {
              const panels = [
                { title: '単純無作為', cx: 8 },
                { title: '層化', cx: 116 },
                { title: 'クラスター', cx: 224 },
              ];
              const pw = 96, py = 24, ph = 96;
              let seed = 3;
              const rnd = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
              const nodes: React.ReactNode[] = [];
              panels.forEach((p) => {
                nodes.push(<text key={p.title + 't'} x={p.cx + pw / 2} y={16} textAnchor="middle" fontSize={12} fontWeight={700} fill="#33302c">{p.title}</text>);
                nodes.push(<rect key={p.title + 'r'} x={p.cx} y={py} width={pw} height={ph} rx={6} fill="none" stroke="#c9c3ba" strokeWidth={1} />);
                if (p.title === '層化') {
                  for (let b = 0; b < 3; b++) nodes.push(<rect key={p.title + 'b' + b} x={p.cx} y={py + b * (ph / 3)} width={pw} height={ph / 3} fill={b % 2 ? '#0f766e' : '#dd5b2a'} fillOpacity={0.06} />);
                }
                if (p.title === 'クラスター') {
                  for (let c = 0; c < 4; c++) { const gx = p.cx + 6 + (c % 2) * (pw / 2 - 2); const gy = py + 8 + Math.floor(c / 2) * (ph / 2 - 4); if (c === 1 || c === 2) nodes.push(<rect key={p.title + 'cs' + c} x={gx - 3} y={gy - 3} width={40} height={38} rx={4} fill="#0f766e" fillOpacity={0.14} stroke="#0f766e" strokeWidth={1.2} />); }
                }
                for (let i = 0; i < 28; i++) {
                  const dx = p.cx + 8 + rnd() * (pw - 16);
                  const dy = py + 8 + rnd() * (ph - 16);
                  let picked = false;
                  if (p.title === '単純無作為') picked = rnd() < 0.28;
                  else if (p.title === '層化') picked = rnd() < 0.28;
                  else picked = dx > p.cx + 6 && dx < p.cx + 6 + 40 && dy > py + 8 && dy < py + 8 + 38 || (dx > p.cx + pw / 2 + 2 && dy > py + ph / 2 - 1);
                  nodes.push(<circle key={p.title + 'd' + i} cx={dx.toFixed(1)} cy={dy.toFixed(1)} r={2.4} fill={picked ? '#0f766e' : '#c9c3ba'} />);
                }
              });
              return (
                <figure key={key} className="g2-figure">
                  <svg viewBox="0 0 328 140" role="img" aria-label="標本抽出法：単純無作為・層化・クラスターの違い" className="g2-fig-svg">
                    {nodes}
                    <text x={164} y={134} textAnchor="middle" fontSize={12} fill="#615d59">濃い点＝標本に選ばれた個体</text>
                  </svg>
                  <figcaption className="g2-fig-cap">
                    <strong>単純無作為抽出</strong>は母集団全体から等確率でばらばらに選ぶ。<strong>層化抽出</strong>は母集団を似た者どうしの層（例：年代）に分け、各層から選ぶことで偏りを抑える。<strong>クラスター抽出</strong>は母集団を集団（例：学校・地区）に分け、選ばれた集団を丸ごと調べる（コストは低いが精度は下がりやすい）。
                  </figcaption>
                </figure>
              );
            }
            if (part === '[[timeseries]]') {
              const N = 48, x0 = 30, y0 = 16, plotW = 288, plotH = 116;
              let seed = 7;
              const rnd = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
              const raw: number[] = [];
              for (let t = 0; t < N; t++) raw.push(1 + 0.04 * t + 0.6 * Math.sin((2 * Math.PI * t) / 12) + (rnd() - 0.5) * 0.7);
              // 項数12の中心化移動平均（両端の項は半分の重み）。前後6点がそろう t だけを使います
              const ma: { t: number; v: number }[] = [];
              for (let t = 6; t < N - 6; t++) { let s = (raw[t - 6] + raw[t + 6]) / 2; for (let j = -5; j <= 5; j++) s += raw[t + j]; ma.push({ t, v: s / 12 }); }
              const all = raw.concat(ma.map(p => p.v)), mn = Math.min(...all), mx = Math.max(...all);
              const sx = (t: number) => x0 + (t / (N - 1)) * plotW;
              const sy = (v: number) => y0 + plotH - ((v - mn) / (mx - mn)) * plotH;
              const rawPoly = raw.map((v, t) => `${sx(t).toFixed(1)},${sy(v).toFixed(1)}`).join(' ');
              const maPoly = ma.map(({ t, v }) => `${sx(t).toFixed(1)},${sy(v).toFixed(1)}`).join(' ');
              return (
                <figure key={key} className="g2-figure">
                  <svg viewBox="0 0 328 182" role="img" aria-label="時系列：ぎざぎざの生データと、なめらかな移動平均のトレンド線" className="g2-fig-svg">
                    <line x1={x0} y1={y0 + plotH} x2={x0 + plotW} y2={y0 + plotH} stroke="#c9c3ba" strokeWidth={1} />
                    <polyline points={rawPoly} fill="none" stroke="#b7b1a8" strokeWidth={1.3} />
                    {raw.map((v, t) => <circle key={t} cx={sx(t)} cy={sy(v)} r={1.7} fill="#8a857e" />)}
                    <polyline points={maPoly} fill="none" stroke="#0f766e" strokeWidth={2.8} />
                    <line x1={x0} y1={y0 + plotH + 16} x2={x0 + 18} y2={y0 + plotH + 16} stroke="#b7b1a8" strokeWidth={1.3} />
                    <text x={x0 + 22} y={y0 + plotH + 19} fontSize={12} fill="#615d59">生データ（ノイズ）</text>
                    <line x1={x0 + 150} y1={y0 + plotH + 16} x2={x0 + 168} y2={y0 + plotH + 16} stroke="#0f766e" strokeWidth={2.8} />
                    <text x={x0 + 172} y={y0 + plotH + 19} fontSize={12} fill="#0b5a54">移動平均＝トレンド</text>
                  </svg>
                  <figcaption className="g2-fig-cap">
                    生データ（灰）は短期のノイズで上下にぎざぎざ揺れて、長期の傾向が見えにくい。周期12の季節の波をもつ月次データの作り物の例です。項数12の中心化移動平均（ティール）を取ると、季節の波とノイズがならされて、右肩上がりのトレンドが見えます。両端の6点ずつは前後のデータがそろわないので、線がありません。窓の幅を広げるほど平滑になるが、直近の変化への反応は遅くなる。
                  </figcaption>
                </figure>
              );
            }
            if (part === '[[zscore]]') {
              // two normal curves with different mean/sd; same point maps to different z
              const gauss = (cx: number, hw: number, yb: number, ph: number) => {
                let pts = '';
                for (let t = -3; t <= 3.0001; t += 0.25) {
                  const x = cx + t * (hw / 3);
                  const y = yb - ph * Math.exp(-(t * t) / 2);
                  pts += `${x.toFixed(1)},${y.toFixed(1)} `;
                }
                return pts.trim();
              };
              const yb = 96, ph = 60, hw = 66;
              const mathCx = 96, engCx = 264;
              const markX = (cx: number, z: number) => cx + z * (hw / 3);
              return (
                <figure key={key} className="g2-figure">
                  <svg viewBox="0 0 360 232" role="img" aria-label="標準化：平均と散らばりの違う数学と英語の得点を、共通のz尺度に載せて比較する" className="g2-fig-svg">
                    {/* two distributions */}
                    <line x1={22} y1={yb} x2={170} y2={yb} stroke="#c9c3ba" strokeWidth={1} />
                    <line x1={190} y1={yb} x2={338} y2={yb} stroke="#c9c3ba" strokeWidth={1} />
                    <polyline points={gauss(mathCx, hw, yb, ph)} fill="#0f766e" fillOpacity={0.08} stroke="#0f766e" strokeWidth={1.8} />
                    <polyline points={gauss(engCx, hw, yb, ph)} fill="#dd5b2a" fillOpacity={0.08} stroke="#dd5b2a" strokeWidth={1.8} />
                    <text x={mathCx} y={20} textAnchor="middle" fontSize={10.5} fontWeight={700} fill="#0b5a54">数学</text>
                    <text x={mathCx} y={33} textAnchor="middle" fontSize={9} fill="#615d59">平均60・SD10</text>
                    <text x={engCx} y={20} textAnchor="middle" fontSize={10.5} fontWeight={700} fill="#b8461c">英語</text>
                    <text x={engCx} y={33} textAnchor="middle" fontSize={9} fill="#615d59">平均70・SD5</text>
                    {/* mean ticks */}
                    <text x={mathCx} y={yb + 12} textAnchor="middle" fontSize={8.5} fill="#8a857e">60</text>
                    <text x={engCx} y={yb + 12} textAnchor="middle" fontSize={8.5} fill="#8a857e">70</text>
                    {/* marked scores: math 80 -> z=2, eng 75 -> z=1 */}
                    <line x1={markX(mathCx, 2)} y1={yb} x2={markX(mathCx, 2)} y2={yb - ph * Math.exp(-2)} stroke="#0b5a54" strokeWidth={1.4} strokeDasharray="3 2" />
                    <circle cx={markX(mathCx, 2)} cy={yb} r={3.2} fill="#0f766e" />
                    <text x={markX(mathCx, 2) + 2} y={yb - 6} textAnchor="start" fontSize={9.5} fontWeight={700} fill="#0b5a54">80点</text>
                    <line x1={markX(engCx, 1)} y1={yb} x2={markX(engCx, 1)} y2={yb - ph * Math.exp(-0.5)} stroke="#b8461c" strokeWidth={1.4} strokeDasharray="3 2" />
                    <circle cx={markX(engCx, 1)} cy={yb} r={3.2} fill="#dd5b2a" />
                    <text x={markX(engCx, 1) + 2} y={yb - 6} textAnchor="start" fontSize={9.5} fontWeight={700} fill="#b8461c">75点</text>
                    {/* arrows down to shared z-axis */}
                    <text x={180} y={132} textAnchor="middle" fontSize={10} fill="#615d59">↓ z ＝ (得点 − 平均) ÷ SD で同じ物差しに ↓</text>
                    {/* shared z axis */}
                    <line x1={40} y1={170} x2={320} y2={170} stroke="#8a857e" strokeWidth={1.4} />
                    {[-2, -1, 0, 1, 2].map((z) => {
                      const x = 180 + z * 56;
                      return (
                        <g key={`zt${z}`}>
                          <line x1={x} y1={166} x2={x} y2={174} stroke="#8a857e" strokeWidth={1} />
                          <text x={x} y={186} textAnchor="middle" fontSize={9} fill="#8a857e">{z > 0 ? `+${z}` : z}</text>
                        </g>
                      );
                    })}
                    <text x={324} y={173} textAnchor="start" fontSize={9} fill="#8a857e">z</text>
                    <circle cx={180 + 2 * 56} cy={170} r={4} fill="#0f766e" />
                    <text x={180 + 2 * 56} y={158} textAnchor="middle" fontSize={9.5} fontWeight={700} fill="#0b5a54">数学 z=2</text>
                    <circle cx={180 + 1 * 56} cy={170} r={4} fill="#dd5b2a" />
                    <text x={180 + 1 * 56} y={158} textAnchor="middle" fontSize={9.5} fontWeight={700} fill="#b8461c">英語 z=1</text>
                    <text x={180} y={210} textAnchor="middle" fontSize={10.5} fontWeight={700} fill="#33302c">同じ土俵なら 数学80(z=2) の方が相対的に上</text>
                  </svg>
                  <figcaption className="g2-fig-cap">
                    平均も散らばりも違う数学（平均60・SD10）と英語（平均70・SD5）は、素点のままでは比べられない。各得点を z ＝ (得点 − 平均) ÷ SD に変換すると、どちらも「平均0・SD1」の共通の物差しに載る。数学80点は平均から2SD上（z=2）、英語75点は1SD上（z=1）なので、相対的には数学の方が上だとわかる。
                  </figcaption>
                </figure>
              );
            }
            if (part.startsWith('[[interactive:')) {
              const typeMatch = part.match(/\[\[interactive:(.*?)\]\]/);
              if (typeMatch) {
                const type = typeMatch[1] as 'normal' | 't-tail' | 't-test' | 'chi2' | 'f' | 'pca' | 'regression' | 'logistic' | 'mcmc' | 'gibbs' | 'update' | 'overfit' | 'outlier' | 'multico';
                return <InteractiveGraph key={key} type={type} renderContent={parseInline} />;
              }
            }
            if (part === '[[regularization-card]]') return (
              <div key={key} className="reg-card-container">
                <div className="reg-side lasso">
                  <div className="reg-header"><Trash2 size={20}/> <strong>Lasso (L1)</strong></div>
                  <div className="reg-metaphor">「断捨離」</div>
                  <ul className="reg-list">
                    <li>不要な係数を **完全に 0** にする</li>
                    <li>**変数選択** の機能がある</li>
                    <li>スパースな解を得やすい</li>
                  </ul>
                </div>
                <div className="reg-side ridge">
                  <div className="reg-header"><Dumbbell size={20}/> <strong>Ridge (L2)</strong></div>
                  <div className="reg-metaphor">「シェイプアップ」</div>
                  <ul className="reg-list">
                    <li>係数を **全体的に縮小** する</li>
                    <li>完全に 0 にはならない</li>
                    <li>マルチコに強く安定する</li>
                  </ul>
                </div>
              </div>
            );
            if (part.startsWith('[[practical:')) {
              const titleMatch = part.match(/\[\[practical:(.*?)\]\]/);
              const contentMatch = part.match(/\]\]([\s\S]*?)\[\[\/practical\]\]/);
              if (titleMatch && contentMatch) return <div key={key} className="column-practical"><div className="column-title"><Lightbulb size={16} /> 実務Tips: {titleMatch[1]}</div><div style={{ fontSize: '0.85rem' }}>{parseInline(contentMatch[1])}</div></div>;
            }
            return <span key={key} style={{ whiteSpace: 'pre-wrap' }}>{part}</span>;
          })}
        </>
      );
    }
    return parseInline(text);
  }, []);

  const parseContent = useCallback((text: string): React.ReactNode => {
    if (!text) return null;
    const lines = text.split('\n');
    const result: React.ReactNode[] = [];
    let currentList: React.ReactNode[] = [];
    const flushList = (key: string) => {
      if (currentList.length > 0) {
        result.push(<ul key={`list-${key}`}>{currentList}</ul>);
        currentList = [];
      }
    };
    lines.forEach((line, lineIdx) => {
      const trimmedLine = line.trim();
      const key = `line-${lineIdx}`;
      if (trimmedLine.startsWith('#### ')) { flushList(key); result.push(<h4 key={key} className="content-h4">{parseInlineContent(trimmedLine.slice(5))}</h4>); return; }
      if (trimmedLine.startsWith('### ')) { flushList(key); result.push(<h3 key={key} className="content-h3">{parseInlineContent(trimmedLine.slice(4))}</h3>); return; }
      if (trimmedLine.startsWith('## ')) { flushList(key); result.push(<h2 key={key} className="content-h2">{parseInlineContent(trimmedLine.slice(3))}</h2>); return; }
      if (trimmedLine.startsWith('---')) { flushList(key); result.push(<hr key={key} className="content-hr" />); return; }
      if (trimmedLine.startsWith('- ')) { currentList.push(<li key={`li-${lineIdx}`}>{parseInlineContent(trimmedLine.slice(2))}</li>); return; }
      if (trimmedLine === '') { flushList(key); return; }
      // Pedagogical callout markers: render bare emoji as consistent styled callouts/labels
      const marker = CALLOUT_MARKERS.find(m => trimmedLine.startsWith(m.e));
      if (marker) {
        flushList(key);
        const rest = trimmedLine.slice(marker.e.length).trim();
        const Icon = marker.Icon;
        if (marker.type === 'box') {
          result.push(
            <div key={key} className={`callout callout-${marker.cls}`}>
              <Icon className="callout-ic" size={17} />
              <div className="callout-tx">{parseInlineContent(rest)}</div>
            </div>
          );
        } else {
          result.push(
            <h4 key={key} className={`callout-head ch-${marker.cls}`}>
              <Icon size={16} /> <span>{parseInlineContent(rest)}</span>
            </h4>
          );
        }
        return;
      }
      flushList(key);
      result.push(<p key={key} className="content-p">{parseInlineContent(line)}</p>);
    });
    flushList('final');
    return <>{result}</>;
  }, [parseInlineContent]);

  const filteredModules = useMemo(() => {
    if (!searchQuery) return modules;
    const q = searchQuery.toLowerCase();
    return modules.filter(m =>
      m.title.toLowerCase().includes(q) ||
      m.content.toLowerCase().includes(q) ||
      m.description.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  const activeModule = useMemo(() => modules.find(m => m.id === activeModuleId), [activeModuleId]);
  const nextModule = useMemo(() => {
    if (!activeModuleId) return null;
    const idx = modules.findIndex(m => m.id === activeModuleId);
    return idx >= 0 && idx < modules.length - 1 ? modules[idx + 1] : null;
  }, [activeModuleId]);
  const prevModule = useMemo(() => {
    const idx = modules.findIndex(m => m.id === activeModuleId);
    return idx > 0 ? modules[idx - 1] : null;
  }, [activeModuleId]);

  const completedCount = modules.filter(m => progress[m.id]).length;
  const totalModules = modules.length;

  return (
    <div className="container" style={{ maxWidth: activeModuleId ? '800px' : view === 'glossary' ? '1000px' : '800px' }}>
      <header className="header">
        <div className="masthead" onClick={() => updateModuleId(null)}>
          <svg className="masthead-mark" viewBox="0 0 40 40" fill="none" aria-hidden="true">
            <path d="M4 31 C 12 31, 15 9, 20 9 C 25 9, 28 31, 36 31" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
            <line x1="3" y1="34" x2="37" y2="34" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            <circle cx="20" cy="9" r="1.9" fill="currentColor" />
          </svg>
          <div>
            <h1 className="title">統計検定 <span className="title-lv">2級</span></h1>
            <p className="subtitle">学習リファレンス</p>
          </div>
        </div>
        {!activeModuleId && view === 'dashboard' && (
          <div className="hero-banner">
            <p className="hero-lead">2級の範囲を、図と計算例と公的統計のデータで学ぶ。</p>
            <div className="hero-chips">
              <span className="hero-chip">6章 19分野</span>
              <span className="hero-chip">図解つき</span>
              <span className="hero-chip">逆引き診断</span>
              <span className="hero-chip">全範囲クイズ</span>
            </div>
          </div>
        )}
      </header>

      {!activeModuleId && (
        <nav style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem', borderBottom: '1px solid #e2e8f0', paddingBottom: '0.5rem', flexWrap: 'wrap' }}>
          <a href={`${basePath()}/`} onClick={inApp(() => switchView('dashboard'))} className={`nav-tab ${view === 'dashboard' ? 'active' : ''}`}>
            <LayoutDashboard size={18} /> ロードマップ
            {completedCount > 0 && <span className="nav-progress-badge">{completedCount}/{totalModules}</span>}
          </a>
          <a href={`${basePath()}/glossary/`} onClick={inApp(() => switchView('glossary'))} className={`nav-tab ${view === 'glossary' ? 'active' : ''}`}>
            <Book size={18} /> 用語集
          </a>
          <button onClick={startRandomQuiz} className={`nav-tab ${view === 'randomquiz' ? 'active' : ''}`}>
            <Shuffle size={18} /> 全範囲クイズ
          </button>
          <a href={`${basePath()}/guide/`} onClick={inApp(() => switchView('guide'))} className={`nav-tab ${view === 'guide' ? 'active' : ''}`}>
            <Target size={18} /> 試験ガイドと公式集
          </a>
          <a href={`${basePath()}/usecase/`} onClick={inApp(() => switchView('usecase'))} className={`nav-tab ${view === 'usecase' ? 'active' : ''}`}>
            <Lightbulb size={18} /> 使い分けガイド
          </a>
        </nav>
      )}

      <main>
        <AnimatePresence mode="wait">
          {activeModuleId ? (
            <motion.div key={activeModuleId} initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }}>
              <button className="btn-back" onClick={() => updateModuleId(null)}><ChevronLeft size={18} /> 一覧に戻る</button>
              <div className="card">
                <div className="chapter-head">
                  <span className="chapter-num">{activeModule?.chapter}</span>
                  <div>
                    <span className="chapter-kicker">CHAPTER {activeModule?.chapter}</span>
                    <h2 className="module-title">{parseContent(activeModule?.title || '')}</h2>
                  </div>
                </div>
                <div className="content-body">{activeModule && parseContent(activeModule.content)}</div>
                {activeModule && (
                  <div className="page-meta">
                    {activeModule.sources && (
                      <>
                        <h3>数字の出典</h3>
                        <ul>
                          {activeModule.sources.map(s => (
                            <li key={s.url + s.use}>
                              {s.use}：<a href={s.url} target="_blank" rel="noopener noreferrer">{s.name}</a>（{s.asof}）
                            </li>
                          ))}
                        </ul>
                      </>
                    )}
                    <p>更新日：{jpDate(activeModule.updatedAt)}</p>
                  </div>
                )}
              </div>
              <div style={{ marginTop: '2rem' }}>
                <Quiz
                  key={activeModuleId}
                  questions={activeModule?.quiz || []}
                  onComplete={(score, total) => handleQuizComplete(activeModuleId, score, total)}
                  renderContent={parseContent}
                />
              </div>
              <nav className="module-nav" aria-label="前後のモジュール">
                {prevModule ? <a href={`${basePath()}/${prevModule.id}/`} onClick={inApp(() => updateModuleId(prevModule.id))}><ChevronLeft size={16} /> {prevModule.title}</a> : <span />}
                {nextModule ? <a href={`${basePath()}/${nextModule.id}/`} onClick={inApp(() => updateModuleId(nextModule.id))}>{nextModule.title} <ChevronRight size={16} /></a> : <span />}
              </nav>
              {quizCompleted && (
                <div style={{ marginTop: '1rem' }}>
                  {activeModuleId && progress[activeModuleId] && (
                    <div className="score-banner">
                      {progress[activeModuleId].score} / {progress[activeModuleId].total} 問正解
                      {progress[activeModuleId].score === progress[activeModuleId].total && '（全問正解）'}
                    </div>
                  )}
                </div>
              )}
            </motion.div>
          ) : view === 'randomquiz' ? (
            <motion.div key="rq" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
              <button className="btn-back" onClick={() => switchView('dashboard')}><ChevronLeft size={18} /> 一覧に戻る</button>
              {rqDone ? (
                /* Results screen */
                <div>
                  <div className="card" style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: '2.5rem', fontWeight: 900, color: 'var(--primary)' }}>
                      {rqResults.filter(r => r.correct).length} <span style={{ fontSize: '1rem', color: 'var(--text-muted)' }}>/ {rqResults.length} 問正解</span>
                    </div>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>全範囲クイズ完了</p>
                  </div>
                  {/* Breakdown by module */}
                  {(() => {
                    const byModule: Record<string, { title: string; correct: number; total: number }> = {};
                    rqResults.forEach(r => {
                      if (!byModule[r.moduleId]) byModule[r.moduleId] = { title: r.moduleTitle, correct: 0, total: 0 };
                      byModule[r.moduleId].total++;
                      if (r.correct) byModule[r.moduleId].correct++;
                    });
                    const weak = Object.entries(byModule).filter(([, v]) => v.correct < v.total);
                    return (
                      <div className="card">
                        <h3 style={{ margin: '0 0 1rem', fontSize: '1rem' }}>モジュール別結果</h3>
                        {Object.entries(byModule).map(([id, v]) => (
                          <div key={id} className="rq-result-row">
                            <span className={`rq-result-dot ${v.correct === v.total ? 'ok' : 'ng'}`} />
                            <span style={{ flex: 1, fontSize: '0.85rem' }}>{v.title}</span>
                            <span style={{ fontSize: '0.8rem', color: v.correct === v.total ? '#16a34a' : '#dc2626', fontWeight: 700 }}>{v.correct}/{v.total}</span>
                          </div>
                        ))}
                        {weak.length > 0 && (
                          <div style={{ marginTop: '1.25rem' }}>
                            <p style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)', margin: '0 0 0.5rem' }}>復習が必要なモジュール：</p>
                            <div className="links-row">
                              {weak.map(([id, v]) => (
                                <button key={id} className="btn-link" onClick={() => updateModuleId(id)}>
                                  {v.title} <ArrowRight size={12} />
                                </button>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })()}
                  <button className="btn" onClick={startRandomQuiz} style={{ marginTop: '0.5rem' }}>
                    <Shuffle size={16} /> もう一度
                  </button>
                </div>
              ) : rqQuestions.length > 0 ? (
                /* Quiz screen */
                <div className="card quiz-card" style={{ border: '1px solid #e2e8f0' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                    <div>
                      <h3 style={{ margin: 0, fontSize: '1.1rem' }}>全範囲クイズ</h3>
                      <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 600 }}>{rqQuestions[rqIdx].moduleTitle}</span>
                    </div>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      {rqIdx + 1} / {rqQuestions.length}
                    </span>
                  </div>
                  <div style={{ marginBottom: '1.25rem', fontSize: '1rem', fontWeight: 600, lineHeight: 1.6 }}>
                    {parseContent(rqQuestions[rqIdx].q.question)}
                  </div>
                  <div className="quiz-options">
                    {rqQuestions[rqIdx].q.options.map((opt, i) => (
                      <button
                        key={`rq-${rqIdx}-${i}`}
                        className="btn"
                        style={{
                          background: rqSelected === i ? (i === rqQuestions[rqIdx].q.correctAnswer ? '#166534' : '#b91c1c') : '#ffffff',
                          color: rqSelected === i ? 'white' : 'var(--text)',
                          justifyContent: 'space-between',
                          border: rqSelected === i ? 'none' : '1px solid #e2e8f0',
                          textAlign: 'left',
                          padding: '0.75rem 1rem',
                          boxShadow: 'none',
                          fontWeight: 500,
                          fontSize: '0.9rem',
                        }}
                        onClick={() => rqHandleSelect(i)}
                      >
                        <div style={{ flex: 1 }}>{parseContent(opt)}</div>
                        {rqSelected === i && (i === rqQuestions[rqIdx].q.correctAnswer ? <CheckCircle2 size={18} /> : <XCircle size={18} />)}
                      </button>
                    ))}
                  </div>
                  <AnimatePresence>
                    {rqSelected !== null && (
                      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                        style={{ marginTop: '1.5rem', padding: '1rem', background: '#f8fafc', borderRadius: '0.5rem', border: '1px solid #e2e8f0' }}>
                        <p style={{ margin: 0, fontSize: '0.85rem', lineHeight: 1.6 }}>
                          <strong style={{ color: rqIsCorrect ? '#166534' : '#b91c1c' }}>{rqIsCorrect ? '正解！' : '不正解...'}</strong><br />
                          {parseContent(rqQuestions[rqIdx].q.explanation)}
                        </p>
                        <button className="btn" style={{ marginTop: '1rem', width: 'auto', padding: '0.5rem 1rem' }} onClick={rqNext}>
                          {rqIdx + 1 < rqQuestions.length ? '次の問題へ' : '結果を見る'} <ArrowRight size={16} />
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ) : null}
            </motion.div>
          ) : view === 'dashboard' ? (
            <motion.div key="dash" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
              <button className="btn start-first" onClick={() => updateModuleId(modules[0].id)}>
                初めての人は {modules[0].id.split('-')[0]} から <ArrowRight size={16} />
              </button>
              <DistributionSelector onSelect={updateModuleId} />
              <div className="search-container">
                <div className="search-input-wrapper">
                  <SearchIcon size={18} className="search-icon" />
                  <input type="text" placeholder="トピックを検索..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="search-input" />
                  {searchQuery && <button onClick={() => setSearchQuery('')} className="search-clear"><X size={16} /></button>}
                </div>
              </div>
              <div className="roadmap-index">
                {filteredModules.reduce<React.ReactNode[]>((acc, m, idx) => {
                  const prev = filteredModules[idx - 1];
                  if (!prev || prev.chapter !== m.chapter) {
                    acc.push(
                      <div key={`ch-${m.chapter}`} className="ch-divider">
                        <span className="ch-badge">第{m.chapter}章</span>
                        <h3 className="ch-name">{chapterNames[m.chapter]}</h3>
                      </div>
                    );
                  }
                  const p = progress[m.id];
                  const no = m.id.split('-')[0];
                  acc.push(
                    <a key={m.id} className="mod-row" href={`${basePath()}/${m.id}/`} onClick={inApp(() => updateModuleId(m.id))}>
                      <span className={`mod-no ${p ? 'done' : ''}`}>{no}</span>
                      <span className="mod-main">
                        <span className="mod-title">{parseContent(m.title)}</span>
                        <span className="module-desc">{parseContent(m.description)}</span>
                      </span>
                      {p && (
                        <span className={`progress-badge ${p.score === p.total ? 'perfect' : ''}`}>
                          {p.score === p.total ? '✓ ' : ''}{p.score}/{p.total}
                        </span>
                      )}
                      <ChevronRight className="mod-chev" size={18} />
                    </a>
                  );
                  return acc;
                }, [])}
                {!searchQuery && (
                  <>
                    <div className="ch-divider">
                      <span className="ch-badge alt">総仕上げ</span>
                      <h3 className="ch-name">全範囲クイズ</h3>
                    </div>
                    <button className="mod-row" onClick={startRandomQuiz}>
                      <span className="mod-no alt"><Shuffle size={16} /></span>
                      <span className="mod-main">
                        <span className="mod-title">全範囲クイズ</span>
                        <span className="module-desc">10分野から20問。順番は毎回変わります</span>
                      </span>
                      {progress[COMPREHENSIVE_KEY] && (
                        <span className={`progress-badge ${progress[COMPREHENSIVE_KEY].score === progress[COMPREHENSIVE_KEY].total ? 'perfect' : ''}`}>
                          {progress[COMPREHENSIVE_KEY].score === progress[COMPREHENSIVE_KEY].total ? '✓ ' : ''}{progress[COMPREHENSIVE_KEY].score}/{progress[COMPREHENSIVE_KEY].total}
                        </span>
                      )}
                      <ChevronRight className="mod-chev" size={18} />
                    </button>
                  </>
                )}
              </div>
            </motion.div>
          ) : view === 'about' ? (
            <motion.div key="about" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
              <div className="privacy-page">
                <h2>サイトについて</h2>
                <p className="privacy-updated">最終更新：{jpDate(PAGE_UPDATED.about)}</p>
                <div dangerouslySetInnerHTML={{ __html: ABOUT_HTML }} />
              </div>
            </motion.div>
          ) : view === 'guide' ? (
            <motion.div key="guide" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
              <ExamGuide />
            </motion.div>
          ) : view === 'usecase' ? (
            <motion.div key="usecase" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
              <div dangerouslySetInnerHTML={{ __html: buildUsecaseHtml(window.location.pathname.startsWith('/stats-g2/') ? '/stats-g2' : '') }} />
            </motion.div>
          ) : view === 'privacy' ? (
            <motion.div key="privacy" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
              <div className="privacy-page">
                <h2>プライバシーポリシー</h2>
                <p className="privacy-updated">最終更新：{jpDate(PAGE_UPDATED.privacy)}</p>
                <div dangerouslySetInnerHTML={{ __html: PRIVACY_HTML }} />
              </div>
            </motion.div>
          ) : (
            /* Glossary view */
            <motion.div key="glos" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
              <h2 style={{ margin: '0 0 0.5rem', fontSize: '1.25rem', fontWeight: 800 }}>用語集</h2>
              <p style={{ margin: '0 0 1rem', fontSize: '0.85rem', lineHeight: 1.7, color: 'var(--text-muted)' }}>
                2級の<a href="https://www.toukei-kentei.jp/hubfs/files/grade_range/grade2_hani_20181214.pdf" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--primary)' }}>出題範囲表</a>（2018年12月14日版）の項目と、その計算に使う語を合わせて{glossary.length}項目載せています。それぞれに短い計算例か、混同しやすい語との違いを書きました。更新日：{jpDate(PAGE_UPDATED.glossary)}
              </p>
              <div className="search-container" style={{ marginBottom: '1.5rem' }}>
                <div className="search-input-wrapper">
                  <SearchIcon size={18} className="search-icon" />
                  <input type="text" placeholder="用語を検索..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="search-input" />
                  {searchQuery && <button onClick={() => setSearchQuery('')} className="search-clear"><X size={16} /></button>}
                </div>
              </div>
              {glossaryAreas.map((area, ai) => {
                const q = searchQuery.toLowerCase();
                const terms = glossary.filter(t => t.area === ai && (!q || t.term.toLowerCase().includes(q) || t.explanation.toLowerCase().includes(q)));
                return terms.length > 0 && (
                  <section key={area} style={{ marginBottom: '2rem' }}>
                    <h3 className="content-h3">{area}</h3>
                    <div className="glossary-grid">
                      {terms.map(term => (
                        <div key={term.id} id={`glossary-${term.id}`} className="card-glossary">
                          <div className="glossary-header"><h4>{term.term}</h4></div>
                          <div className="glossary-explanation">{parseContent(term.explanation)}</div>
                          {term.formula && (
                            <div className="glossary-formula" style={{ overflowX: 'auto' }}>
                              <MathDisplay formula={term.formula} />
                            </div>
                          )}
                          <p className="glossary-links">
                            {term.modules.map(id => {
                              const m = modules.find(x => x.id === id)!;
                              return <a key={id} href={`${basePath()}/${id}/`} onClick={inApp(() => updateModuleId(id))}>{m.title}</a>;
                            })}
                          </p>
                        </div>
                      ))}
                    </div>
                  </section>
                );
              })}
              {searchQuery && !glossary.some(t => (t.term + t.explanation).toLowerCase().includes(searchQuery.toLowerCase())) && (
                <p style={{ fontSize: '0.9rem' }}>「{searchQuery}」に当てはまる用語はありません。</p>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <footer className="site-footer">
        <p className="footer-disclaimer">
          本サイトは個人による学習支援サイトであり、統計質保証推進協会および日本統計学会の公式サイトではありません。掲載内容は個人の見解に基づくものであり、公式の情報を保証するものではありません。
        </p>
        <div className="footer-links">
          <a className="footer-link" href={`${basePath()}/about/`} onClick={inApp(() => switchView('about'))}>サイトについて</a>
          <a className="footer-link" href={`${basePath()}/privacy/`} onClick={inApp(() => switchView('privacy'))}>プライバシーポリシー</a>
          <a className="footer-link" href="https://study-apps.com/editorial-policy/">編集方針</a>
          <a className="footer-link" href="https://forms.gle/ccMv7oKwz6ysDHBe6" target="_blank" rel="noopener noreferrer">お問い合わせ</a>
        </div>
        <p className="footer-copy">© {new Date().getFullYear()} 統計検定 2級 学習リファレンス</p>
      </footer>
    </div>
  );
}

export default App;
