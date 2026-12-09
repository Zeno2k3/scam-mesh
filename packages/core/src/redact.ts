// Free-text redaction (SM-044 AC3). Over-redacting is safe; letting a value through is not.
const TLDS = [
  'com', 'vn', 'net', 'org', 'info', 'biz', 'xyz', 'top', 'vip', 'cc', 'io', 'me', 'ly', 'co', 'app', 'online', 'site',
  'website', 'shop', 'store', 'club', 'live', 'life', 'link', 'click', 'fun', 'icu', 'buzz', 'pro', 'asia', 'cn', 'ru',
  'us', 'uk', 'tk', 'ml', 'ga', 'cf', 'gq', 'tv', 'ws', 'in', 'sg', 'hk', 'mobi', 'win', 'bet', 'cyou', 'sbs', 'cfd',
  'work', 'today', 'space', 'tech', 'ai', 'example', 'test',
].join('|');

/** "50.000.000đ", "500.000 VND": dot-grouped amounts followed by a currency word are money, not account numbers. */
const MONEY_GROUPS = /^\d{1,3}(?:\.\d{3})+$/;
const CURRENCY_AFTER = /^\s?(?:đ|₫|vnđ|vnd|đồng|dong|k|tr|triệu|nghìn|ngàn)(?![\p{L}\d])/iu;

function accountNumber(match: string, offset: number, text: string): string {
  return MONEY_GROUPS.test(match) && CURRENCY_AFTER.test(text.slice(offset + match.length)) ? match : '[STK]';
}

const RULES: [RegExp, string | ((match: string, offset: number, text: string) => string)][] = [
  [/[\p{L}\p{N}._%+-]+@[\p{L}\p{N}.-]+\.\p{L}{2,}/gu, '[EMAIL]'],
  [/\b(?:https?:\/\/|www\.)\S+/gi, '[LINK]'],
  [new RegExp(String.raw`\b(?:[a-z0-9-]+\.)+(?:${TLDS})\b(?:\/\S*)?`, 'gi'), '[LINK]'],
  // landline: 0 + 2x area code + 8 digits
  [/(?<![\d+])(?:\+?84|0)2(?:[\s().-]{0,2}\d){9}(?!\d)/g, '[SĐT]'],
  // mobile: 0 or +84 / 84 + 9 digits
  [/(?<![\d+])(?:\+?84|0)(?:[\s().-]{0,2}\d){9}(?!\d)/g, '[SĐT]'],
  [/(?<!\d)\d(?:[\s.-]?\d){5,18}(?!\d)/g, accountNumber],
];

/** Replaces e-mails, links, phone and account numbers in free text (SM-044 AC3). Names and addresses are not touched. */
export function redact(text: string): string {
  return RULES.reduce(
    (out, [pattern, label]) => (typeof label === 'string' ? out.replace(pattern, label) : out.replace(pattern, label)),
    text,
  );
}
