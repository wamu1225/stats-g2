// src/components/ExamGuide.tsx
// 画面（App.tsx）と静的HTML（scripts/prerender.ts の renderToStaticMarkup）の両方で使います。
import React, { useEffect } from 'react';
import { Target } from 'lucide-react';
import { modules, chapterNames } from '../data/modules';
import { MathDisplay } from './MathDisplay';
import { PAGE_UPDATED, jpDate } from '../data/pages';

const BASE = '/stats-g2';
const muted = { fontSize: '0.8rem', color: '#57606a', lineHeight: 1.7 } as const;
const text = { margin: '0 0 0.6rem', fontSize: '0.88rem', lineHeight: 1.8 } as const;

const Section: React.FC<{ title: string; id?: string; children: React.ReactNode }> = ({ title, id, children }) => (
  <section id={id} className="card" style={{ marginBottom: '1.5rem', scrollMarginTop: '1rem' }}>
    <h3 style={{ margin: '0 0 1rem', fontSize: '1.05rem', color: 'var(--primary)', borderBottom: '1px solid #e2e8f0', paddingBottom: '0.5rem' }}>{title}</h3>
    {children}
  </section>
);

const Row: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', padding: '0.45rem 0', borderBottom: '1px solid #f1f5f9', gap: '1rem' }}>
    <span style={{ fontSize: '0.85rem', color: '#57606a', flexShrink: 0 }}>{label}</span>
    <span style={{ fontSize: '0.85rem', fontWeight: 600, textAlign: 'right' }}>{value}</span>
  </div>
);

const Ext: React.FC<{ href: string; children: React.ReactNode }> = ({ href, children }) => (
  <a href={href} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--primary)' }}>{children}</a>
);

const ModuleLinks: React.FC<{ ids: string[] }> = ({ ids }) => (
  <span style={{ display: 'flex', flexWrap: 'wrap', gap: '0.2rem 0.9rem', marginTop: '0.25rem' }}>
    {ids.map((no) => {
      const m = modules.find((x) => x.id.startsWith(`${no}-`))!;
      return <a key={m.id} href={`${BASE}/${m.id}/`} style={{ color: 'var(--primary)', fontSize: '0.85rem' }}>{m.title}</a>;
    })}
  </span>
);

// 統計検定公式サイト「過去の受験データ」の2級CBT。2016年は8月の開始から
const PASS_RATE: [number, number][] = [[2016, 49.2], [2017, 52.3], [2018, 52.7], [2019, 52.8], [2020, 50.3], [2021, 48.0], [2022, 49.9], [2023, 49.1], [2024, 48.1], [2025, 46.1]];

const SCOPE: { area: string; words: string; ids: string[] }[] = [
  { area: 'データソース、1変数と2変数以上のデータ、データの活用', words: '度数分布、四分位範囲、ジニ係数、標準化、相関、クロス表、単回帰、成長率、コレログラム', ids: ['1.1', '1.2', '1.3', '5.1', '5.3', '6.1'] },
  { area: '推測のためのデータ収集法', words: '実験研究と観察研究、標本抽出法、フィッシャーの3原則', ids: ['4.3'] },
  { area: '確率モデルの導入', words: 'ベイズの定理、確率変数の和と差、二項分布や正規分布などの確率分布、中心極限定理、t・カイ二乗・F分布', ids: ['2.1', '2.2', '3.1', '3.2', '3.3', '3.4'] },
  { area: '推測', words: '不偏性と一致性、平均、比率、分散、相関係数の区間推定、1つまたは2つの母集団の検定、適合度と独立性の検定', ids: ['4.1', '4.2', '4.4', '5.2'] },
  { area: '線形モデル', words: '重回帰、多重共線性、ダミー変数、分散分析、F比', ids: ['5.1', '5.4'] },
  { area: '活用', words: '統計ソフトウェアの計算出力の読み取り', ids: ['6.2'] },
];

const STEPS: { title: string; q: string; a: string; ids: string[] }[] = [
  { title: '平均と散らばりを電卓で出す', q: '48, 50, 51, 47, 53, 52, 49, 50 の平均と不偏分散は？', a: '平均50、不偏分散4', ids: ['1.1', '1.3'] },
  { title: '確率変数の平均と分散を扱う', q: '分散100の独立な X と Y で、X＋Y の分散は？ 2X の分散は？', a: 'X＋Y は200、2X は400', ids: ['2.1', '3.1', '3.2', '3.3'] },
  { title: '標本平均の揺れを標準誤差で表す', q: '母標準偏差10、100個の標本平均の標準誤差は？ 半分にするには何個必要？', a: '標準誤差は1、半分にするには400個', ids: ['3.4'] },
  { title: '区間推定と検定を同じ計算として見る', q: '100人中60人が賛成。母比率の95%信頼区間は0.5を含む？', a: '区間は0.504〜0.696で、0.5を含まない', ids: ['4.1', '4.2', '4.4'] },
  { title: '表から検定統計量を作る', q: '群間の平方和32（自由度2）、群内の平方和12（自由度9）のF値は？', a: '16÷1.33で12.0', ids: ['5.1', '5.2', '5.4'] },
];

export const ExamGuide: React.FC = () => {
  // /guide/#formulas で開いたとき（旧 /cheatsheet/ からの転送など）、描画後にその節まで動かします
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (!id) return;
    const go = () => document.getElementById(id)?.scrollIntoView({ block: 'start' });
    go();
    const t = window.setTimeout(go, 400);
    return () => window.clearTimeout(t);
  }, []);

  return (
    <div>
      <div style={{ marginBottom: '1.5rem' }}>
        <h2 style={{ margin: '0 0 0.4rem', fontSize: '1.3rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Target size={20} color="var(--primary)" />試験ガイド
        </h2>
        <p style={{ ...muted, margin: 0 }}>
          統計検定2級の試験の形式、合格率、出題範囲とモジュールの対応、公式集をまとめています。
          試験の情報は、2026年12月時点の公式サイトの内容です（更新日：{jpDate(PAGE_UPDATED.guide)}）。
        </p>
        <p style={{ margin: '0.6rem 0 0', fontSize: '0.85rem' }}>
          <a href="#formulas" style={{ color: 'var(--primary)' }}>公式集へ</a>
        </p>
      </div>

      <Section title="試験の概要">
        <Row label="実施方式" value="CBT（テストセンターのパソコンで受験）" />
        <Row label="出題形式" value="4〜5肢選択" />
        <Row label="問題数と時間" value="35問程度、90分" />
        <Row label="合格基準" value="100点満点で60点以上" />
        <Row label="受験料" value="一般 7,000円、学割 5,000円（税込）" />
        <Row label="再受験" value="前回から7日（168時間）以上あける" />
        <Row label="申し込み後" value="変更とキャンセルは不可" />
        <Row label="結果" value="終了直後に結果レポート、合格証は4〜6週間後" />
        <p style={{ ...muted, margin: '0.75rem 0 0' }}>
          1問に使える時間は、90分を35問で割って約2分半です。すぐ解ける問題を先に済ませると、計算の多い問題に時間を回せます。
        </p>
        <p style={{ ...muted, margin: '0.5rem 0 0' }}>
          出典：<Ext href="https://www.toukei-kentei.jp/grade/grade2/">統計検定2級（公式サイト）</Ext>、
          <Ext href="https://cbt.odyssey-com.co.jp/toukei-kentei/kgrade2.html">オデッセイコミュニケーションズの2級の頁</Ext>。申し込みの前に、最新の条件を公式サイトで確かめてください。
        </p>
      </Section>

      <Section title="当日の持ち物と、会場で渡されるもの">
        <ul style={{ margin: 0, paddingLeft: '1.2rem', fontSize: '0.88rem', lineHeight: 1.9 }}>
          <li>自分で用意するもの：写真付きの身分証、受験用のオデッセイID、電卓</li>
          <li>使える電卓：四則演算、百分率、平方根が計算できる一般電卓または事務用電卓を1台。関数電卓は使えません。会場での貸し出しはありません</li>
          <li>会場で配られ、終了後に回収されるもの：統計数値表、計算用紙、筆記用具</li>
        </ul>
        <h4 style={{ fontSize: '0.95rem', margin: '1.1rem 0 0.4rem' }}>一般電卓で分散を計算する手順</h4>
        <p style={text}>
          偏差を1つずつ2乗する代わりに、2乗の合計から「個数 × 平均の2乗」を引くと、打つ回数が減ります。
          たとえば8個（48, 50, 51, 47, 53, 52, 49, 50）のデータなら、次のとおりです。
        </p>
        <ol style={{ margin: 0, paddingLeft: '1.3rem', fontSize: '0.88rem', lineHeight: 1.9 }}>
          <li>48×48、50×50、…をメモリに足していくと、2乗の合計は 20028</li>
          <li>平均は 400÷8＝50 なので、8×50×50＝20000</li>
          <li>差の 28 を、個数から1を引いた7で割って、不偏分散は 4</li>
        </ol>
        <p style={{ ...muted, margin: '0.6rem 0 0' }}>平均が割り切れないときは、平均を途中で丸めずに計算します。大きな数どうしの引き算なので、丸めの影響が答えに強く出ます。</p>
      </Section>

      <Section title="合格率の推移">
        <div role="img" aria-label="統計検定2級CBTの合格率。2016年49.2%から2019年52.8%まで上がり、2025年は46.1%">
          {PASS_RATE.map(([y, r]) => (
            <div key={y} style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', fontSize: '0.82rem', padding: '0.12rem 0' }}>
              <span style={{ width: '3.4rem', flexShrink: 0 }}>{y}年</span>
              <span style={{ flex: 1, background: '#f1f5f9', borderRadius: 4 }}>
                <span style={{ display: 'block', width: `${r}%`, height: '0.95rem', background: y === 2025 ? '#dd5b2a' : '#0f766e', borderRadius: 4 }} />
              </span>
              <span style={{ width: '3.2rem', textAlign: 'right', fontWeight: 600 }}>{r.toFixed(1)}%</span>
            </div>
          ))}
        </div>
        <p style={{ ...text, margin: '0.8rem 0 0.4rem' }}>
          10年間、46%から53%のあいだにあります。2019年の52.8%から2025年の46.1%へは、6.7ポイントの低下です。受験する人の層も変わるので、合格率の低下だけから「試験が難しくなった」とは言えません。
        </p>
        <p style={{ ...muted, margin: 0 }}>出典：<Ext href="https://www.toukei-kentei.jp/info/past_data">統計検定 過去の受験データ</Ext>（2級 CBT方式。2016年は8月の開始以降）</p>
      </Section>

      <Section title="出題範囲と、対応するモジュール">
        {SCOPE.map((s) => (
          <div key={s.area} style={{ padding: '0.6rem 0', borderBottom: '1px solid #f1f5f9' }}>
            <div style={{ fontSize: '0.9rem', fontWeight: 700 }}>{s.area}</div>
            <div style={muted}>{s.words}</div>
            <ModuleLinks ids={s.ids} />
          </div>
        ))}
        <p style={{ ...muted, margin: '0.75rem 0 0' }}>
          区分は公式の<Ext href="https://www.toukei-kentei.jp/hubfs/files/grade_range/grade2_hani_20181214.pdf">出題範囲表</Ext>（2018年12月14日版）の大項目です。範囲表に、分野ごとの出題数や重要度は書かれていません。
        </p>
      </Section>

      <Section title="学ぶ順番と、次へ進む目安">
        <p style={text}>あとの内容は前の内容を使います。各段階の問いを、電卓と数値表だけで解けたら次へ進みます。</p>
        <ol style={{ margin: 0, paddingLeft: '1.3rem' }}>
          {STEPS.map((s) => (
            <li key={s.title} style={{ marginBottom: '0.9rem', fontSize: '0.88rem', lineHeight: 1.7 }}>
              <strong>{s.title}</strong>
              <div>問い：{s.q}</div>
              <div style={{ color: '#57606a' }}>答え：{s.a}</div>
              <ModuleLinks ids={s.ids} />
            </li>
          ))}
        </ol>
      </Section>

      <Section title="公式の教材">
        <ul style={{ margin: 0, paddingLeft: '1.2rem', fontSize: '0.88rem', lineHeight: 1.9 }}>
          <li>改訂版 日本統計学会公式認定 統計検定2級対応 統計学基礎</li>
          <li>日本統計学会公式認定 統計検定2級 公式問題集［CBT対応版］</li>
          <li>日本統計学会公式認定 統計検定2級 公式問題集［2018〜2021年］</li>
        </ul>
        <p style={{ ...muted, margin: '0.6rem 0 0' }}>
          公式サイトの<Ext href="https://www.toukei-kentei.jp/preparation/books/">書籍の頁</Ext>に載っている2級の本です。級ごとの学び方は<Ext href="https://www.toukei-kentei.jp/study-roadmap">学習ロードマップ</Ext>にあります。
        </p>
      </Section>

      <Section title="公式集" id="formulas">
        <p style={text}>モジュールの公式を章の順に並べました。題名を選ぶと、使い方と計算例のある頁へ移ります。</p>
        {Object.entries(chapterNames).map(([ch, name]) => (
          <div key={ch}>
            <h4 style={{ fontSize: '1rem', margin: '1.2rem 0 0.5rem' }}>第{ch}章 {name}</h4>
            {modules.filter((m) => m.chapter === Number(ch) && m.keyFormulas?.length).map((m) => (
              <div key={m.id} style={{ marginBottom: '1rem' }}>
                <h5 style={{ margin: '0 0 0.4rem', fontSize: '0.9rem' }}><a href={`${BASE}/${m.id}/`} style={{ color: 'var(--primary)' }}>{m.title}</a></h5>
                <div className="cs-formulas">
                  {m.keyFormulas!.map((kf) => (
                    <div key={kf.label} className="cs-formula-row">
                      <span className="cs-label">{kf.label}</span>
                      <div className="cs-formula"><MathDisplay formula={kf.formula} /></div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        ))}
        <p style={{ ...muted, margin: '0.8rem 0 0' }}>
          最尤推定法（尤度関数を最大にする母数の値を推定値とし、対数尤度の微分を0とおいて解く方法）は、2級の出題範囲表には載っていません。
        </p>
      </Section>
    </div>
  );
};
