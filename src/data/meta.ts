// 頁の題・説明・URL。画面（App.tsx）と静的HTML・sitemap（scripts/prerender.ts）の両方がここを使います。
import { modules } from './modules';

export const SITE_NAME = '統計検定 2級 学習リファレンス';
export const BASE_URL = 'https://study-apps.com/stats-g2';

export interface PageMeta {
  title: string;
  description: string;
  url: string;
  noindex?: boolean;
}

/** モジュール以外の頁。noindex の頁は sitemap に載せません */
export const PAGES = {
  guide: {
    title: '試験ガイドと検定の選び方',
    description: '統計検定2級の試験時間と合格基準、持ち物、合格率、出題範囲。検定の選び方を、母分散が既知か、対応があるか、等分散か、期待度数で分け、選び間違えると結論が変わる計算例を付けています。全分野の公式集もあります。',
  },
  quiz: {
    title: '全範囲クイズ',
    description: '統計検定2級の19モジュールすべてから出題する20問のクイズです。計算の過程と、間違えやすい選択肢の理由を解説します。',
    noindex: true,
  },
  about: {
    title: 'サイトについて',
    description: '統計検定2級 学習リファレンスについて。元にした出題範囲表と公的統計、計算の確かめ方、直したときの扱い、運営者と連絡先を説明します。',
  },
  privacy: {
    title: 'プライバシーポリシー',
    description: '統計検定2級 学習リファレンスのプライバシーポリシー。広告とアクセス解析で使う Cookie、無効にする方法、クイズの記録の保存先を説明します。',
  },
} as const;

/** 広告のコードを入れない頁。静的HTMLから外し、画面でも行き来のときに頁を読み込み直します */
export const AD_FREE: readonly string[] = ['quiz', 'about', 'privacy'];

export type PageKey = keyof typeof PAGES;

export const isPage = (key: string): key is PageKey => Object.prototype.hasOwnProperty.call(PAGES, key);

/** まとめて無くした頁の行き先 */
export const MOVED: Record<string, string> = {
  cheatsheet: 'guide/#formulas',
  glossary: 'guide/#scope',
  usecase: 'guide/#tests',
};

/** key はモジュールの id か PAGES のキー。空ならトップ */
export function metaOf(key: string): PageMeta {
  const m = modules.find((x) => x.id === key);
  if (m) return { title: `${m.title} | ${SITE_NAME}`, description: m.description, url: `${BASE_URL}/${m.id}/` };
  if (isPage(key)) {
    const p = PAGES[key];
    return { title: `${p.title} | ${SITE_NAME}`, description: p.description, url: `${BASE_URL}/${key}/`, noindex: 'noindex' in p };
  }
  return { title: SITE_NAME, description: '統計検定2級の合格を目指す学習リファレンス。確率・確率分布・推定・検定・回帰分析をインタラクティブな図と数式で解説。', url: `${BASE_URL}/` };
}
