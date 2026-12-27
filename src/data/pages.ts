// 「サイトについて」「プライバシーポリシー」と頁の下の欄の文面、モジュール以外の頁の更新日です。
// 画面（App.tsx）と静的HTML・sitemap（scripts/prerender.ts）の両方がここを使います。

/** 各頁の中身を最後に変えた日。中身を変えたときだけ書き換えます（モジュールは modules.ts の updatedAt） */
export const PAGE_UPDATED = {
  home: '2026-12-26',
  guide: '2026-12-26',
  about: '2026-12-26',
  privacy: '2026-12-26',
} as const;

export const jpDate = (iso: string) => {
  const [y, m, d] = iso.split('-').map(Number);
  return `${y}年${m}月${d}日`;
};

const ext = (url: string, label: string) => `<a href="${url}" target="_blank" rel="noopener noreferrer">${label}</a>`;
const PORTAL = 'https://study-apps.com';

/** 頁の下の欄。画面と静的HTMLで同じ文とリンクを出します */
export const FOOTER_NOTE = '統計検定2級の範囲を解説する個人の学習サイトです。試験を実施する統計質保証推進協会や、日本統計学会の公式サイトではありません。申し込みや試験の決まりは、公式サイトで確かめてください。';
export const FOOTER_LINKS = [
  { label: '編集方針', href: `${PORTAL}/editorial-policy/` },
  { label: 'お問い合わせ', href: `${PORTAL}/contact/` },
];
export const SERIES_LINKS = [
  { label: '統計検定 3級', href: `${PORTAL}/stats-g3/` },
  { label: '統計検定 準1級', href: `${PORTAL}/stats-pre1/` },
  { label: '3つの級の一覧', href: `${PORTAL}/` },
];

export const ABOUT_HTML = `
<section>
  <h2>何のサイトか</h2>
  <p>統計検定2級の出題範囲を、19の頁に分けて解説しています。どの頁にも計算例と図、10問のクイズがあります。高校の数学I・A・II・Bを学んだ人が、大学の基礎にあたる統計学を順に読める書き方にしています。</p>
  <p>試験時間や合格率、検定の選び方、公式の一覧は<a href="/stats-g2/guide/">試験ガイド</a>にまとめました。</p>
</section>
<section>
  <h2>何を元に作っているか</h2>
  <p>扱う項目は、${ext('https://www.toukei-kentei.jp/hubfs/files/grade_range/grade2_hani_20181214.pdf', '統計検定2級の出題範囲表')}に合わせています。範囲表に載っていない AIC、二元配置と交互作用、多重比較は、本文でそう断っています。</p>
  <p>実際のデータを使う例では、次の公的統計の値を使いました。</p>
  <ul>
    <li>厚生労働省：国民生活基礎調査、所得再分配調査、簡易生命表</li>
    <li>総務省：家計調査、消費者物価指数、労働力調査、国勢調査</li>
    <li>文部科学省：学校保健統計調査</li>
    <li>気象庁：東京の気温</li>
  </ul>
  <p>どの数字をどの資料から取ったかは、各頁の末尾の「数字の出典」に書いています。出典のない例の数値は、手で計算しやすいように作ったものです。</p>
</section>
<section>
  <h2>計算の確かめ方</h2>
  <p>途中の式を載せているので、電卓でたどれます。t 分布やF分布の表の値とp値は、Python の SciPy で計算した値と突き合わせました。<a href="/stats-g2/6.2-software/">統計ソフトウェアの活用</a>の出力は、表計算、R、Python で実行した結果です。</p>
</section>
<section>
  <h2>直したとき</h2>
  <p>数値や説明の誤りを直したら、その頁の更新日を書き換えます。見た目だけを変えたときは、更新日を動かしません。</p>
</section>
<section>
  <h2>運営と連絡先</h2>
  <p>個人（wamu）が運営しています。誤りの指摘や質問は、${ext(`${PORTAL}/contact/`, 'お問い合わせの頁')}から送れます。頁の名前を書いてもらえると、場所がすぐに分かります。</p>
</section>`;

export const PRIVACY_HTML = `
<section>
  <h2>広告</h2>
  <p>本サイトは、Google AdSense で広告を配信します。Google などの第三者配信事業者は、Cookie を使い、利用者が本サイトやほかのサイトに過去にアクセスしたときの情報に基づいて広告を配信します。</p>
  <p>Google が広告 Cookie を使うことで、Google とそのパートナーは、本サイトやほかのサイトへのアクセス情報に基づいた広告を利用者に表示できます。Google 以外の第三者配信事業者や広告ネットワークの広告が載り、その Cookie が使われることもあります。</p>
  <p>アクセス情報に基づく広告（パーソナライズ広告）は、次の頁で無効にできます。</p>
  <ul>
    <li>Google の広告：${ext('https://www.google.com/settings/ads', '広告設定')}</li>
    <li>第三者配信事業者の広告：${ext('https://www.aboutads.info/choices/', 'www.aboutads.info')}</li>
  </ul>
  <p>この頁と「サイトについて」、全範囲クイズには、広告のコードを入れていません。</p>
</section>
<section>
  <h2>アクセス解析</h2>
  <p>どの頁が読まれているかを知るために、Google アナリティクスを使っています。Cookie を使って、閲覧した頁のURL、参照元、端末やブラウザの種類、おおまかな地域、同じブラウザからの訪問かを見分ける番号などが Google に送られます。運営者が、これらの情報から利用者の名前や連絡先を知ることはできません。</p>
  <p>止めたいときは、${ext('https://tools.google.com/dlpage/gaoptout?hl=ja', 'Google アナリティクス オプトアウト アドオン')}を使えます。Google が情報をどう扱うかは、${ext('https://policies.google.com/technologies/partner-sites?hl=ja', 'Google の説明')}にあります。</p>
</section>
<section>
  <h2>クイズの記録</h2>
  <p>クイズの得点と解いた日は、使っているブラウザの中（ローカルストレージ）にだけ保存されます。外部には送られず、運営者も見られません。ブラウザの閲覧データを消すと、記録も消えます。別の端末には引き継がれません。</p>
</section>
<section>
  <h2>文字のデータ</h2>
  <p>見出しと本文の書体に Google Fonts を使っているので、頁を開くと Google のサーバーから書体のファイルを読み込みます。</p>
</section>
<section>
  <h2>Cookie を使わせないとき</h2>
  <p>ブラウザの設定で Cookie を無効にしても、本文とクイズは使えます。ただし、ブラウザによってはローカルストレージも一緒に止まり、クイズの記録が残らなくなります。</p>
</section>
<section>
  <h2>詳しい内容</h2>
  <p>使っている外部のサービスの一覧などは、${ext(`${PORTAL}/privacy/`, 'study-apps.com のプライバシーポリシー')}にあります。内容を変えたときは、この頁の更新日を書き換えます。</p>
</section>`;
