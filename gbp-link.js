// ============================================================
// Google投稿のボタンの案内先を、投稿の内容から選ぶ
//   タイトルと投稿文に出てくる言葉を数え、いちばん近いご相談のページを返す
//   シートの「参考URL」列に自社サイトなどのURLを入れた投稿は、そのURLを優先する
//   （マイベストプロの記事URLは元記事の控えとみなし、案内先には使わない）
// ============================================================

// 同点のときは上にあるものを優先する
const PAGES = [
  { name: '任意売却', url: 'https://creacross.jp/real_estate2/20250329090043/',
    words: /任意売却|競売|差押|滞納|自己破産|債権者|返済(が|に)(苦し|困|悩|厳し|難し)/g },
  { name: '相続', url: 'https://creacross.jp/souzoku/sozoku-baikyaku/',
    words: /相続|贈与|遺産|遺言|遺留分|空き家|配偶者居住権|実家/g },
  { name: '収益物件・投資', url: 'https://www.creacross.net/service_post/investment/',
    words: /収益物件|投資|一棟|利回り|オーナーチェンジ|減価償却/g },
  { name: '賃貸経営・管理', url: 'https://www.creacross.net/chintai-shueki/chintai-shueki-matome/',
    words: /空室|賃貸管理|賃貸経営|管理会社|大家|サブリース|入居者募集|家賃の?(値上げ|見直し)/g },
  { name: '賃貸のお部屋探し', url: 'https://www.creacross.net/bukken/bukken-matome/',
    words: /賃貸|お?部屋(探し|を?借り)|家賃|敷金|礼金|借主|内見|入居申込/g },
  { name: '購入', url: 'https://www.creacross.net/service_post/purchase-of-real-estate/',
    words: /購入(?!申込)|中古マンション|中古住宅|新築|物件探し|住宅ローン控除|諸費用|マイホーム/g },
  { name: '売却', url: 'https://creacross.jp/baikyaku/osaka-area-baikyaku/',
    words: /(?<!任意)売却|査定|媒介|売り出|売る|売って|売れ|値下げ|手放/g }
];
const TITLE_WEIGHT = 3;
const UTM = 'utm_source=google&utm_medium=organic&utm_campaign=gbp_post'; // 流入元の目印

const count = (text, re) => (String(text || '').normalize('NFKC').match(re) || []).length;

// 当てはまる言葉が1つもなければ null
function classify(title, body) {
  let best = null;
  for (const p of PAGES) {
    const score = count(title, p.words) * TITLE_WEIGHT + count(body, p.words);
    if (score > 0 && (!best || score > best.score)) best = { ...p, score };
  }
  return best;
}

function isArticleUrl(url) {
  try {
    return /(^|\.)mbp-japan\.com$/.test(new URL(url).hostname);
  } catch {
    return false;
  }
}

// 返り値：{ name: 表示名, url }
function linkFor(row, body, defaultUrl) {
  if (/^https:\/\//.test(row.url || '') && !isArticleUrl(row.url)) return { name: 'シートの指定', url: row.url };
  const page = classify(row.title, body);
  return page ? { name: page.name, url: `${page.url}?${UTM}` } : { name: '既定', url: defaultUrl };
}

module.exports = { linkFor, classify };
