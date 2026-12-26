// stats-app/src/App.tsx
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import './App.css';
import { modules, chapterNames } from './data/modules';
import { comprehensiveQuizQuestions } from './data/comprehensiveQuiz';
import { ABOUT_HTML, PRIVACY_HTML, PAGE_UPDATED, FOOTER_NOTE, FOOTER_LINKS, SERIES_LINKS, jpDate } from './data/pages';
import { figureHtml } from './data/figures';
import { metaOf, isPage, MOVED, AD_FREE, type PageKey } from './data/meta';
import { InteractiveGraph } from './components/InteractiveGraph';
import { MathDisplay } from './components/MathDisplay';
import { Quiz } from './components/Quiz';
import { DistributionSelector } from './components/DistributionSelector';
import { ExamGuide } from './components/ExamGuide';
import { ChevronLeft, ChevronRight, LayoutDashboard, ArrowRight, Search as SearchIcon, X, Lightbulb, Target, ArrowDown, Dumbbell, Trash2, Shuffle, CheckCircle2, XCircle, AlertTriangle, BookOpen, ListChecks } from 'lucide-react';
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
  try { localStorage.setItem(PROGRESS_KEY, JSON.stringify(p)); } catch { /* 保存できない設定のブラウザでは記録を残さない */ }
}

type View = 'dashboard' | PageKey;

const basePath = () => (window.location.pathname.startsWith('/stats-g2/') ? '/stats-g2' : '');
/** 頁の移動は <a href> にして、ふつうのクリックだけ画面内で切り替えます（別タブで開く操作はそのまま効きます） */
const inApp = (go: () => void) => (e: React.MouseEvent) => {
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
  e.preventDefault();
  go();
};

/** 広告のコードが無い頁とある頁の間は、頁を読み込み直して移ります（移ったなら true） */
const reloadTo = (key: string | null) => {
  const here = window.location.pathname.split('/').filter(Boolean).pop() ?? '';
  if (AD_FREE.includes(here) === AD_FREE.includes(key ?? '')) return false;
  window.location.assign(key ? `${basePath()}/${key}/` : `${basePath()}/`);
  return true;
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

  const dealQuiz = useCallback(() => {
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
    if (reloadTo(id)) return;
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
    if (reloadTo(newView === 'dashboard' ? null : newView)) return;
    if (newView === 'quiz') dealQuiz();
    setActiveModuleId(null);
    setView(newView);
    const newPath = newView === 'dashboard' ? `${basePath()}/` : `${basePath()}/${newView}/`;
    window.history.pushState(null, '', newPath);
    window.scrollTo(0, 0);
  }, [dealQuiz]);

  // 画面内で頁を移ったときも、題・説明・canonical などを静的HTMLと同じ値に合わせます
  useEffect(() => {
    const m = metaOf(activeModuleId ?? (view === 'dashboard' ? '' : view));
    document.title = m.title;
    const set = (selector: string, attr: string, value: string) => document.head.querySelector(selector)?.setAttribute(attr, value);
    set('link[rel="canonical"]', 'href', m.url);
    set('meta[property="og:url"]', 'content', m.url);
    for (const sel of ['meta[property="og:title"]', 'meta[name="twitter:title"]']) set(sel, 'content', m.title);
    for (const sel of ['meta[name="description"]', 'meta[property="og:description"]', 'meta[name="twitter:description"]']) set(sel, 'content', m.description);
    let robots = document.head.querySelector('meta[name="robots"]');
    if (m.noindex && !robots) {
      robots = document.createElement('meta');
      robots.setAttribute('name', 'robots');
      document.head.appendChild(robots);
    }
    if (m.noindex) robots?.setAttribute('content', 'noindex, follow');
    else robots?.remove();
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
      
      // 試験ガイドへまとめた頁です。古い履歴やブックマークで来たときも同じ場所へ送ります
      if (lastSegment && MOVED[lastSegment]) {
        window.location.replace(`${basePath()}/${MOVED[lastSegment]}`);
        return;
      }
      if (lastSegment && isPage(lastSegment)) {
        if (lastSegment === 'quiz') dealQuiz();
        setView(lastSegment);
        setActiveModuleId(null);
      } else if (lastSegment && lastSegment !== 'stats-g2') {
        const found = modules.find(m => m.id === lastSegment);
        if (found) {
          setActiveModuleId(found.id);
          setView('dashboard');
        } else {
          // 無い頁はトップを出し、URL もトップに合わせます
          window.history.replaceState(null, '', `${basePath()}/`);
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
  }, [dealQuiz]);

  const parseInlineContent = useCallback((text: string): React.ReactNode => {
    function parseInline(t: string): React.ReactNode {
      const regex = /(\$\$[\s\S]*?\$\$|\$[\s\S]*?\$|\*\*[\s\S]*?\*\*|\[\[translate:.*?\]\][\s\S]*?\[\[\/translate\]\]|\[\[darts\]\]|\[\[practical:.*?\]\][\s\S]*?\[\[\/practical\]\]|\[\[conjugate\]\]|\[\[hierarchy\]\]|\[\[boxplot\]\]|\[\[f-[a-z0-9-]+\]\]|\[\[lorenz\]\]|\[\[correlation\]\]|\[\[venn\]\]|\[\[binomial\]\]|\[\[timeseries\]\]|\[\[sampling\]\]|\[\[interactive:.*?\]\]|\[\[regularization-card\]\]|\[[^\]\n]+\]\([^)\n]+\))/g;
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
      if (trimmedLine.startsWith('#### ')) { flushList(key); result.push(<h3 key={key} className="content-h4">{parseInlineContent(trimmedLine.slice(5))}</h3>); return; }
      if (trimmedLine.startsWith('### ')) { flushList(key); result.push(<h2 key={key} className="content-h3">{parseInlineContent(trimmedLine.slice(4))}</h2>); return; }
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
            <h3 key={key} className={`callout-head ch-${marker.cls}`}>
              <Icon size={16} /> <span>{parseInlineContent(rest)}</span>
            </h3>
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
  // 頁の題を h1 にするため、サイト名が h1 になるのはトップだけです
  const Brand = !activeModuleId && view === 'dashboard' ? 'h1' : 'p';

  return (
    <div className="container" style={{ maxWidth: activeModuleId ? '800px' : '800px' }}>
      <header className="header">
        <div className="masthead" onClick={() => updateModuleId(null)}>
          <svg className="masthead-mark" viewBox="0 0 40 40" fill="none" aria-hidden="true">
            <path d="M4 31 C 12 31, 15 9, 20 9 C 25 9, 28 31, 36 31" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
            <line x1="3" y1="34" x2="37" y2="34" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            <circle cx="20" cy="9" r="1.9" fill="currentColor" />
          </svg>
          <div>
            <Brand className="title">統計検定 <span className="title-lv">2級</span> <span className="subtitle">学習リファレンス</span></Brand>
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
          <a href={`${basePath()}/quiz/`} onClick={inApp(() => switchView('quiz'))} className={`nav-tab ${view === 'quiz' ? 'active' : ''}`}>
            <Shuffle size={18} /> 全範囲クイズ
          </a>
          <a href={`${basePath()}/guide/`} onClick={inApp(() => switchView('guide'))} className={`nav-tab ${view === 'guide' ? 'active' : ''}`}>
            <Target size={18} /> 試験ガイドと検定の選び方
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
                    <h1 className="module-title">{activeModule?.title}</h1>
                  </div>
                </div>
                <div className="content-body">{activeModule && parseContent(activeModule.content)}</div>
                {activeModule && (
                  <div className="page-meta">
                    {activeModule.sources && (
                      <>
                        <h2>数字の出典</h2>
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
          ) : view === 'quiz' ? (
            <motion.div key="rq" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
              <button className="btn-back" onClick={() => switchView('dashboard')}><ChevronLeft size={18} /> 一覧に戻る</button>
              {rqDone ? (
                /* Results screen */
                <div>
                  <div className="card" style={{ textAlign: 'center' }}>
                    <h1 style={{ margin: '0 0 0.75rem', fontSize: '1.1rem' }}>全範囲クイズの結果</h1>
                    <div style={{ fontSize: '2.5rem', fontWeight: 900, color: 'var(--primary)' }}>
                      {rqResults.filter(r => r.correct).length} <span style={{ fontSize: '1rem', color: 'var(--text-muted)' }}>/ {rqResults.length} 問正解</span>
                    </div>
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
                        <h2 style={{ margin: '0 0 1rem', fontSize: '1rem' }}>モジュール別結果</h2>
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
                  <button className="btn" onClick={dealQuiz} style={{ marginTop: '0.5rem' }}>
                    <Shuffle size={16} /> もう一度
                  </button>
                </div>
              ) : rqQuestions.length > 0 ? (
                /* Quiz screen */
                <div className="card quiz-card" style={{ border: '1px solid #e2e8f0' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                    <div>
                      <h1 style={{ margin: 0, fontSize: '1.1rem' }}>全範囲クイズ</h1>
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
                        <h2 className="ch-name">{chapterNames[m.chapter]}</h2>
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
                {filteredModules.length === 0 && (
                  <p style={{ fontSize: '0.9rem', lineHeight: 1.7 }}>「{searchQuery}」を含むモジュールはありません。短い語や、別の言い方で試してください。</p>
                )}
                {!searchQuery && (
                  <>
                    <div className="ch-divider">
                      <span className="ch-badge alt">総仕上げ</span>
                      <h2 className="ch-name">全範囲クイズ</h2>
                    </div>
                    <a className="mod-row" href={`${basePath()}/quiz/`} onClick={inApp(() => switchView('quiz'))}>
                      <span className="mod-no alt"><Shuffle size={16} /></span>
                      <span className="mod-main">
                        <span className="mod-title">全範囲クイズ</span>
                        <span className="module-desc">19モジュールのすべてから20問。順番は毎回変わります</span>
                      </span>
                      {progress[COMPREHENSIVE_KEY] && (
                        <span className={`progress-badge ${progress[COMPREHENSIVE_KEY].score === progress[COMPREHENSIVE_KEY].total ? 'perfect' : ''}`}>
                          {progress[COMPREHENSIVE_KEY].score === progress[COMPREHENSIVE_KEY].total ? '✓ ' : ''}{progress[COMPREHENSIVE_KEY].score}/{progress[COMPREHENSIVE_KEY].total}
                        </span>
                      )}
                      <ChevronRight className="mod-chev" size={18} />
                    </a>
                  </>
                )}
              </div>
            </motion.div>
          ) : view === 'about' ? (
            <motion.div key="about" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
              <div className="privacy-page">
                <h1>サイトについて</h1>
                <p className="privacy-updated">最終更新：{jpDate(PAGE_UPDATED.about)}</p>
                <div dangerouslySetInnerHTML={{ __html: ABOUT_HTML }} />
              </div>
            </motion.div>
          ) : view === 'guide' ? (
            <motion.div key="guide" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
              <ExamGuide />
            </motion.div>
          ) : view === 'privacy' ? (
            <motion.div key="privacy" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
              <div className="privacy-page">
                <h1>プライバシーポリシー</h1>
                <p className="privacy-updated">最終更新：{jpDate(PAGE_UPDATED.privacy)}</p>
                <div dangerouslySetInnerHTML={{ __html: PRIVACY_HTML }} />
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </main>

      <footer className="site-footer">
        <p className="footer-disclaimer">{FOOTER_NOTE}</p>
        <div className="footer-links">
          <a className="footer-link" href={`${basePath()}/about/`} onClick={inApp(() => switchView('about'))}>サイトについて</a>
          <a className="footer-link" href={`${basePath()}/privacy/`} onClick={inApp(() => switchView('privacy'))}>プライバシーポリシー</a>
          {FOOTER_LINKS.map(l => <a key={l.href} className="footer-link" href={l.href}>{l.label}</a>)}
        </div>
        <div className="footer-links">
          {SERIES_LINKS.map(l => <a key={l.href} className="footer-link" href={l.href}>{l.label}</a>)}
        </div>
        <p className="footer-copy">© {new Date().getFullYear()} 統計検定 2級 学習リファレンス</p>
      </footer>
    </div>
  );
}

export default App;
