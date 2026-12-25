// stats-app/src/components/DistributionSelector.tsx
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Compass, ChevronRight, HelpCircle } from 'lucide-react';

interface Question {
  id: string;
  text: string;
  options: { label: string; nextId: string | null; result?: string }[];
}

const flow: Record<string, Question> = {
  start: {
    id: 'start',
    text: '知りたいことはどれですか？',
    options: [
      { label: 'データの特徴を整理・要約したい', nextId: null, result: '1.1-descriptive' },
      { label: '確率・確率分布を理解したい', nextId: 'prob' },
      { label: '標本から母集団を推測したい（推定・検定）', nextId: 'infer' },
      { label: 'データの関係や予測をしたい', nextId: 'model' },
    ]
  },
  prob: {
    id: 'prob',
    text: '確率のどのテーマに興味がありますか？',
    options: [
      { label: '確率の基本ルール・条件付き確率', nextId: null, result: '2.1-probability' },
      { label: 'ベイズの定理・事後確率', nextId: null, result: '2.2-bayes' },
      { label: '離散型確率分布（二項・ポアソン）', nextId: null, result: '3.1-discrete' },
      { label: '連続型確率分布（正規・指数）', nextId: null, result: '3.2-continuous' },
    ]
  },
  infer: {
    id: 'infer',
    text: '推測統計のどのテーマですか？',
    options: [
      { label: '平均・比率・分散を区間で見積もりたい', nextId: null, result: '4.1-estimation' },
      { label: '1つの集団の平均・比率・分散を検定したい', nextId: null, result: '4.2-testing' },
      { label: '2つの集団の平均・比率・分散を比べたい', nextId: null, result: '4.4-two-sample' },
      { label: '標本の選び方や人数を決めたい', nextId: null, result: '4.3-data-collection' },
    ]
  },
  model: {
    id: 'model',
    text: 'どのような分析ですか？',
    options: [
      { label: '変数間の関係を直線で表したい（回帰）', nextId: null, result: '5.1-regression' },
      { label: 'カテゴリデータの関連を調べたい（カイ二乗）', nextId: null, result: '5.2-chi2-test' },
      { label: '3つ以上の平均を比べたい（分散分析）', nextId: null, result: '5.4-anova' },
      { label: '時間とともに変わるデータを見たい（時系列）', nextId: null, result: '5.3-timeseries' },
    ]
  },
};

interface Props {
  onSelect: (id: string) => void;
}

export const DistributionSelector: React.FC<Props> = ({ onSelect }) => {
  const [currentId, setCurrentId] = useState('start');
  const [history, setHistory] = useState<string[]>([]);

  const handleOption = (nextId: string | null, result?: string) => {
    if (result) {
      onSelect(result);
    } else if (nextId) {
      setHistory([...history, currentId]);
      setCurrentId(nextId);
    }
  };

  const handleBack = () => {
    const prev = history[history.length - 1];
    if (prev) {
      setCurrentId(prev);
      setHistory(history.slice(0, -1));
    }
  };

  const current = flow[currentId];

  return (
    <div className="diag-card">
      <div className="diag-head">
        <span className="diag-icon"><Compass size={18} /></span>
        <div>
          <h3 className="diag-title">目的から探す</h3>
          <span className="diag-kicker">逆引き診断</span>
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={currentId}
          initial={{ opacity: 0, x: 8 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -8 }}
        >
          <p className="diag-q">{current.text}</p>

          <ol className="diag-list">
            {current.options.map((opt, i) => (
              <li key={i}>
                <button className="diag-row" onClick={() => handleOption(opt.nextId, opt.result)}>
                  <span className="diag-num">{i + 1}</span>
                  <span className="diag-label">{opt.label}</span>
                  <ChevronRight className="diag-chev" size={18} />
                </button>
              </li>
            ))}
          </ol>
        </motion.div>
      </AnimatePresence>

      {history.length > 0 && (
        <button onClick={handleBack} className="diag-back">← 前の質問に戻る</button>
      )}

      <div className="diag-foot">
        <HelpCircle size={14} />
        <span>選んだ内容を扱う学習モジュールが開きます。</span>
      </div>
    </div>
  );
};
