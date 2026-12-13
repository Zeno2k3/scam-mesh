/** Client-side technical signs for a link or phone number. Heuristics only: never decide the community risk level. */
export interface Sign { id: string; text: string }

const OFFICIAL: Record<string, string> = {
  vietcombank: 'vietcombank.com.vn',
  vcb: 'vietcombank.com.vn',
  bidv: 'bidv.com.vn',
  vietinbank: 'vietinbank.vn',
  techcombank: 'techcombank.com.vn',
  mbbank: 'mbbank.com.vn',
  acb: 'acb.com.vn',
  vpbank: 'vpbank.com.vn',
  tpbank: 'tpb.vn',
  sacombank: 'sacombank.com.vn',
  agribank: 'agribank.com.vn',
  momo: 'momo.vn',
  zalopay: 'zalopay.vn',
  shopee: 'shopee.vn',
  lazada: 'lazada.vn',
  viettel: 'viettel.vn',
  vnpt: 'vnpt.vn',
  vneid: 'vneid.gov.vn',
  paypal: 'paypal.com',
  facebook: 'facebook.com',
  zalo: 'zalo.me',
};
const SHORTENERS = new Set(['bit.ly', 'tinyurl.com', 't.co', 'goo.gl', 'is.gd', 'cutt.ly', 'rb.gy', 'ow.ly', 'shorturl.at', 'tiny.cc', 'bitly.com']);
const RISKY_TLDS = new Set(['xyz', 'top', 'click', 'icu', 'cfd', 'sbs', 'work', 'vip', 'monster', 'rest', 'buzz', 'cyou', 'support', 'loan']);
const SECOND_LEVEL = new Set(['com', 'net', 'org', 'gov', 'edu', 'ac', 'co']);

export function hostOf(input: string): string | null {
  try {
    const withScheme = /^[a-z][a-z0-9+.-]*:\/\//i.test(input) ? input : `http://${input}`;
    return new URL(withScheme).hostname.toLowerCase().replace(/\.$/, '');
  } catch {
    return null;
  }
}

/** Registrable domain, handling vn-style second levels (com.vn, gov.vn, ...). Simplified: no public-suffix list. */
export function registrable(host: string): string {
  const p = host.split('.');
  if (p.length <= 2) return host;
  const last2 = p[p.length - 2]!;
  return SECOND_LEVEL.has(last2) && p[p.length - 1]!.length === 2 ? p.slice(-3).join('.') : p.slice(-2).join('.');
}

function editDistance(a: string, b: string): number {
  const dp = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array<number>(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) dp[0]![j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      dp[i]![j] = Math.min(dp[i - 1]![j]! + 1, dp[i]![j - 1]! + 1, dp[i - 1]![j - 1]! + (a[i - 1] === b[j - 1] ? 0 : 1));
  return dp[a.length]![b.length]!;
}

export function linkSigns(input: string): Sign[] {
  const signs: Sign[] = [];
  const trimmed = input.trim();
  const host = hostOf(trimmed);
  if (!host) return signs;
  const add = (id: string, text: string) => signs.push({ id, text });
  if (/^http:\/\//i.test(trimmed)) add('http', 'Dùng http, không mã hóa (không phải https).');
  if (/^[a-z][a-z0-9+.-]*:\/\/[^/]*@/i.test(trimmed)) add('userinfo', 'Có ký tự @ trước tên miền: phần trước @ không phải trang đích.');
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(host)) add('ip', 'Địa chỉ là dãy số IP thay vì tên miền.');
  if (host.split('.').some((l) => l.startsWith('xn--'))) add('punycode', 'Tên miền chứa ký tự quốc tế hóa (xn--), có thể giả dạng tên quen thuộc.');
  if (SHORTENERS.has(host)) add('shortener', 'Link rút gọn, không thấy được trang đích thật.');
  const reg = registrable(host);
  const tld = host.split('.').pop() ?? '';
  if (RISKY_TLDS.has(tld)) add('tld', `Đuôi tên miền .${tld} hay bị lạm dụng.`);
  if (host.split('.').length - reg.split('.').length >= 3) add('subdomains', 'Có nhiều tên miền con lồng nhau.');
  const label = reg.split('.')[0]!.replace(/-/g, '');
  const wholeHost = host.replace(/[.-]/g, '');
  if (Object.values(OFFICIAL).includes(reg)) return signs;
  for (const [brand, official] of Object.entries(OFFICIAL)) {
    if (reg === official) break;
    const lookalike =
      (brand.length >= 4 && (wholeHost.includes(brand) || editDistance(label, brand) <= (brand.length >= 8 ? 2 : 1))) ||
      (brand.length < 4 && label === brand);
    if (lookalike) {
      add('brand', `Tên giống "${brand}" nhưng không phải tên miền chính thức (${official}).`);
      break;
    }
  }
  return signs;
}

export function phoneSigns(input: string): Sign[] {
  const raw = input.trim();
  const signs: Sign[] = [];
  if (/^\+(?!84)/.test(raw) || /^00(?!84)/.test(raw.replace(/\s/g, ''))) signs.push({ id: 'intl', text: 'Số quốc tế (không phải +84), cẩn thận cuộc gọi lạ đòi tiền hoặc thông tin.' });
  const digits = raw.replace(/\D/g, '');
  if (/^(1900|1800)/.test(digits) || /^(19|18)\d{2}$/.test(digits)) signs.push({ id: 'hotline', text: 'Đầu số tổng đài. Tổng đài thật thường không yêu cầu OTP hay chuyển tiền qua điện thoại.' });
  return signs;
}
