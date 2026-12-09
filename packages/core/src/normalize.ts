import { parsePhoneNumberFromString } from 'libphonenumber-js';
import { BusError, type IndicatorType } from './types.ts';

const MAX_VALUE_LENGTH = 2048;

function invalid(): never {
  throw new BusError('INVALID_VALUE', 'value');
}

export function normalizePhone(value: string): string {
  const trimmed = value.trim();
  if (trimmed.length > 30 || !/^\+?[\d\s().-]+$/.test(trimmed)) invalid();
  let compact = trimmed.replace(/[\s().-]/g, '');
  if (/^84\d{9}$/.test(compact)) compact = '+' + compact;
  const parsed = parsePhoneNumberFromString(compact, 'VN');
  if (!parsed?.isPossible()) invalid();
  return parsed.number;
}

export function normalizeBank(value: string): string {
  const compact = value.replace(/[\s.-]/g, '');
  if (!/^\d{6,19}$/.test(compact)) invalid();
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
