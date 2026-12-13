// /max carries the per-prefix number patterns (03x/05x/07x/08x/09x mobile, area codes), so isValid() checks the prefix, not just the length.
import { parsePhoneNumberFromString } from 'libphonenumber-js/max';
import { BusError, type IndicatorType } from './types.ts';

const MAX_VALUE_LENGTH = 2048;

function invalid(): never {
  throw new BusError('INVALID_VALUE', 'value');
}

/**
 * Vietnam mobile prefixes after the leading 0 (10 digits in total): 03[2-9] Viettel and others, 05[25689] Vietnamobile/Wintel/Gmobile,
 * 07[06-9] MobiFone, 08[1-9] VinaPhone/MobiFone/iTel, 09x. Kept explicit because libphonenumber's data lacks some assigned prefixes (052, 055, 089).
 */
const VN_MOBILE = /^(?:3[2-9]|5[25689]|7[06-9]|8[1-9]|9\d)\d{7}$/;

export function normalizePhone(value: string): string {
  const trimmed = value.trim();
  if (trimmed.length > 30 || !/^\+?[\d\s().-]+$/.test(trimmed)) invalid();
  let compact = trimmed.replace(/[\s().-]/g, '');
  if (/^84\d{9}$/.test(compact)) compact = '+' + compact;
  const parsed = parsePhoneNumberFromString(compact, 'VN');
  if (!parsed?.isPossible()) invalid();
  if (parsed.countryCallingCode === '84' && /^[35789]/.test(parsed.nationalNumber)) {
    if (!VN_MOBILE.test(parsed.nationalNumber)) invalid();
  } else if (!parsed.isValid()) invalid(); // landlines (02x), 1800/1900 and foreign numbers
  return parsed.number;
}

export function normalizeBank(value: string): string {
  const compact = value.replace(/[\s.-]/g, '');
  // No single national rule exists: banks use 8-16 digits in practice, NAPAS/VietQR allows up to 19. This is a plausibility check only.
  if (!/^\d{8,19}$/.test(compact)) invalid();
  return compact;
}

function parseUrl(value: string): URL {
  const trimmed = value.trim();
  if (!trimmed || /\s/.test(trimmed)) invalid();
  let url: URL;
  try {
    url = new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`);
  } catch {
    invalid();
  }
  if (!['http:', 'https:'].includes(url.protocol) || !url.hostname.includes('.')) invalid();
  return url;
}

/** Scheme, credentials, query and fragment are dropped so variants of one link share one hash. */
export function normalizeUrl(value: string): string {
  const url = parseUrl(value);
  const host = url.hostname.replace(/\.$/, '') + (url.port ? `:${url.port}` : '');
  return host + url.pathname.replace(/\/+$/, '');
}

export function normalizeIndicator(type: IndicatorType, value: string): string {
  if (typeof value !== 'string' || value.length > MAX_VALUE_LENGTH) invalid();
  if (type === 'phone') return normalizePhone(value);
  if (type === 'bank') return normalizeBank(value);
  if (type === 'url') return normalizeUrl(value);
  throw new BusError('INVALID_INPUT', 'type');
}

/** Takes an already normalized value. */
export function maskIndicator(type: IndicatorType, normalized: string): string {
  if (type === 'bank') return 'xxxx' + normalized.slice(-4);
  if (type === 'url') return normalized.split('/')[0]!.split(':')[0]!;
  if (/^\+84\d{9}$/.test(normalized)) return `0${normalized[3]}x xxx x${normalized.slice(-3)}`;
  return 'x'.repeat(Math.max(normalized.length - 4, 3)) + normalized.slice(-3);
}
