// 「サイトについて」「プライバシーポリシー」の本文と、モジュール以外の頁の更新日です。
// 画面（App.tsx）と静的HTML・sitemap（scripts/prerender.ts）の両方がここを使います。

/** 各頁の中身を最後に変えた日。中身を変えたときだけ書き換えます（モジュールは modules.ts の updatedAt） */
export const PAGE_UPDATED = {
  home: '2026-12-26',
  glossary: '2026-12-26',
  guide: '2026-12-26',
  usecase: '2026-12-21',
  about: '2026-12-26',
  privacy: '2026-08-06',
} as const;

export const jpDate = (iso: string) => {
  const [y, m, d] = iso.split('-').map(Number);
  return `${y}年${m}月${d}日`;
};

const ext = (url: string, label: string) => `<a href="${url}" target="_blank" rel="noopener noreferrer">${label}</a>`;
const FORM = 'https://forms.gle/ccMv7oKwz6ysDHBe6';

export const ABOUT_HTML = `
<section>
  <h3>このサイトについて</h3>
  <p>「統計検定 2級 学習リファレンス」は、統計検定2級の合格を目指す方のための、個人運営の学習支援サイトです。大学基礎課程レベルの統計学を、図と数値例、操作できるグラフ、確認クイズで学べます。</p>
  <p class="privacy-disclaimer">⚠️ 本サイトは、統計質保証推進協会および日本統計学会の公式サイトではありません。掲載内容は個人の見解に基づくものであり、公式の情報を保証するものではありません。試験の最新情報、申込方法、合否については、公式サイトをご確認ください。</p>
</section>
<section>
  <h3>対象読者</h3>
  <p>高校数学（数学I・A・II・Bの基本範囲）を学んだ方で、大学初年度の統計学を順に学びたい方を主な対象としています。</p>
</section>
<section>
  <h3>コンテンツ構成</h3>
  <ul>
    <li><strong>学習モジュール（6章、19モジュール）</strong>：データの記述、確率、確率分布、推定と検定、回帰分析、カイ二乗検定、時系列、分散分析、公的統計、統計ソフト</li>
    <li><strong>確認クイズ</strong>：各モジュール10問（合計190問）と、10分野から出題する全範囲クイズ20問</li>
    <li><strong>用語集</strong>：2級の出題範囲の用語の説明と、関係するモジュールへのリンク</li>
    <li><strong>試験ガイド</strong>：試験の概要、合格率、出題範囲とモジュールの対応、公式集</li>
    <li><strong>使い分けガイド</strong>：状況から分布や検定を選ぶ早見表</li>
  </ul>
</section>
<section>
  <h3>編集・制作方針</h3>
  <p>本サイトのコンテンツは、統計検定の公式の出題範囲（試験要項）や、一般に流通している統計学の教科書・専門書を参照しつつ、運営者が内容を一から再構成し、初学者がつまずきやすい点を補う形で独自に解説しています。他サイトの文章をそのまま転載することはありません。</p>
</section>
<section>
  <h3>運営者について</h3>
  <p>本サイトは、統計学の学習を個人的に進める中で、同じように学んでいる方の助けになればと思い作成・公開しています。</p>
  <p>内容の誤り、ご意見、ご要望は${ext(FORM, 'こちらのGoogleフォーム')}からお願いします。</p>
</section>
<section>
  <h3>免責事項</h3>
  <p>本サイトの解説・問題・公式は学習目的で作成されており、内容の正確性・完全性を保証するものではありません。本サイトの情報を利用したことによるいかなる損害についても、運営者は責任を負いかねます。また、本サイトは統計検定への合格を保証するものではありません。</p>
</section>`;

export const PRIVACY_HTML = `
<section>
  <h3>1. サイトについて</h3>
  <p>本サイト「統計検定 2級 学習リファレンス」は、統計検定2級の学習を支援することを目的とした個人運営のサイトです。</p>
  <p class="privacy-disclaimer">⚠️ 本サイトは、統計質保証推進協会および日本統計学会の公式サイトではありません。試験の出題範囲・申込方法・合否については、必ず公式サイトをご確認ください。本サイトのコンテンツは学習目的で作成されたものであり、内容の正確性・完全性を保証するものではありません。</p>
</section>
<section>
  <h3>2. Google Analytics の利用について</h3>
  <p>本サイトでは、アクセス状況を把握するために <strong>Google Analytics</strong>（Google LLC 提供）を使用しています。</p>
  <p><strong>送信される情報の例：</strong>閲覧したページのURL・滞在時間・使用デバイス・おおまかな地域情報（IPアドレスから推定）など。これらの情報はCookieを通じてGoogleのサーバーに送信されます。個人を特定する情報は収集しません。</p>
  <p><strong>利用目的：</strong>コンテンツ改善のためのアクセス分析</p>
  <p><strong>オプトアウト：</strong>${ext('https://tools.google.com/dlpage/gaoptout', 'Google アナリティクス オプトアウト アドオン')}をインストールすることで、データ送信を無効にできます。</p>
  <p>Googleのプライバシーポリシーは${ext('https://policies.google.com/privacy', 'こちら')}をご参照ください。</p>
</section>
<section>
  <h3>3. Google AdSense の利用について</h3>
  <p>本サイトでは、広告配信のために <strong>Google AdSense</strong>（Google LLC 提供）を使用しています。</p>
  <p><strong>送信される情報の例：</strong>閲覧履歴・Cookieに保存された識別情報など。これらは広告のパーソナライズ（行動ターゲティング）に使用されます。</p>
  <p><strong>利用目的：</strong>サイト運営費用の確保</p>
  <p><strong>オプトアウト：</strong>${ext('https://www.google.com/settings/ads', '広告設定ページ')}でパーソナライズ広告を無効にできます。また、${ext('https://www.aboutads.info/choices/', 'Digital Advertising Alliance')} のオプトアウトツールもご利用いただけます。</p>
</section>
<section>
  <h3>4. Cookieについて</h3>
  <p>本サイトでは、Google Analytics および Google AdSense の機能提供のためにCookieを使用しています。ブラウザの設定からCookieを無効にすることができますが、一部機能が正常に動作しない場合があります。</p>
</section>
<section>
  <h3>5. 学習進捗データについて</h3>
  <p>クイズの得点・完了状況は、お使いのブラウザの <strong>ローカルストレージ</strong> にのみ保存されます。このデータは外部サーバーへ送信されることはなく、運営者も閲覧できません。ブラウザのデータ削除により消去されます。</p>
</section>
<section>
  <h3>6. コンテンツの免責事項</h3>
  <p>本サイトの解説・問題・公式は学習目的で作成されており、内容の正確性を保証するものではありません。本サイトの情報を利用したことによるいかなる損害についても、運営者は責任を負いかねます。また、本サイトは統計検定への合格を保証するものではありません。</p>
</section>
<section>
  <h3>7. 本ポリシーの変更</h3>
  <p>本ポリシーは予告なく変更される場合があります。変更後のポリシーはこのページへの掲載をもって効力を生じます。</p>
</section>`;
