// Original lines verified against Wikiquote / published scripts.
// Chinese lines follow published bilingual subtitles, not new translations.
export const quotes = [
  {
    film: '卡萨布兰卡',
    year: 1942,
    en: "We'll always have Paris.",
    zh: '我们永远地拥有巴黎',
  },
  {
    film: '当哈利遇上莎莉',
    year: 1989,
    en: 'When you realize you want to spend the rest of your life with somebody, you want the rest of your life to start as soon as possible.',
    zh: '当你明白你想和某个人共度余生的时候，你会希望你的余生越早开始越好',
  },
  {
    film: '诺丁山',
    year: 1999,
    en: "I'm also just a girl, standing in front of a boy, asking him to love her.",
    zh: '我也只是个普通的女孩，站在一个男孩面前，请求他来爱她。',
  },
  {
    film: '傲慢与偏见',
    year: 2005,
    en: 'You have bewitched me, body and soul, and I love… I love… I love you.',
    zh: '你已经迷惑了我的身心，我爱……我爱……我爱您。',
  },
  {
    film: '甜心先生',
    year: 1996,
    en: 'You had me at hello.',
    zh: '当你说“你好”的那一刻起就拥有我了。',
  },
  {
    film: '真爱至上',
    year: 2003,
    en: 'To me, you are perfect.',
    zh: '对我来说，你是完美的',
  },
  {
    film: '泰坦尼克号',
    year: 1997,
    en: 'You jump, I jump, remember?',
    zh: '你跳，我就跳，记得吗？',
  },
  {
    film: '公主新娘',
    year: 1987,
    en: 'As you wish.',
    zh: '遵您所愿',
  },
  {
    film: '红磨坊',
    year: 2001,
    en: "The greatest thing you'll ever learn is just to love and be loved in return.",
    zh: '你将学习到的最美好的事情，就是去爱，以及被爱作为回报。',
  },
]

export function pickQuote(except) {
  const pool = except ? quotes.filter(item => item.en !== except.en) : quotes
  return pool[Math.floor(Math.random() * pool.length)]
}

export function quoteBlock(item, cls = 'quote-line') {
  return `<figure class="${cls}">
    <blockquote lang="en">${item.en}</blockquote>
    <p class="zh">${item.zh}</p>
    <figcaption>《${item.film}》</figcaption>
  </figure>`
}
