import { describe, expect, it } from 'vitest';
import { DEMO_FIXTURES } from '../bus/fixtures.ts';
import { ILLUSTRATIVE_PEPPER } from '../bus/local.ts';
import { normalizeIndicator, webCryptoHasher } from '@scam-mesh/core';
import { buildVietQr, crc16, parseQrPayload } from './qrParse.ts';
import { QR_SAMPLES } from './samples.ts';
import { linkSigns, phoneSigns } from './signals.ts';

describe('crc16', () => {
  it('matches the CCITT-FALSE check value', () => {
    expect(crc16('123456789')).toBe('29B1');
  });
});

describe('parseQrPayload', () => {
  it('reads a VietQR payload with bank, account, holder, amount and purpose', () => {
    const p = buildVietQr('970436', '001122334455', { amount: '50000', holder: 'NGUYEN VAN A', purpose: 'mua hang' });
    const q = parseQrPayload(p);
    expect(q).toMatchObject({ kind: 'vietqr', bin: '970436', bank: 'Vietcombank', account: '001122334455', amount: '50000', holder: 'NGUYEN VAN A', purpose: 'mua hang', crcOk: true, dynamic: true });
  });
  it('flags a tampered VietQR (CRC mismatch) instead of trusting it', () => {
    const p = buildVietQr('970436', '001122334455');
    const bad = p.replace('001122334455', '001122334456');
    expect(parseQrPayload(bad)).toMatchObject({ kind: 'vietqr', account: '001122334456', crcOk: false });
  });
  it('recognises url, bare domain, tel and plain text, and never treats text as lookup-able', () => {
    expect(parseQrPayload('https://a.example/x')).toEqual({ kind: 'url', url: 'https://a.example/x' });
    expect(parseQrPayload('a.example/x')).toEqual({ kind: 'url', url: 'a.example/x' });
    expect(parseQrPayload('tel:+84 912-345-678')).toEqual({ kind: 'phone', phone: '+84912345678' });
    expect(parseQrPayload('xin chào các bạn')).toEqual({ kind: 'text', text: 'xin chào các bạn' });
    expect(parseQrPayload('00020101')).toMatchObject({ kind: 'text' });
  });
  it('unknown bank BIN is kept as a code, not guessed', () => {
    expect(parseQrPayload(buildVietQr('970999', '123456789'))).toMatchObject({ kind: 'vietqr', bank: null, bin: '970999' });
  });
});

describe('demo sample QR codes', () => {
  it('seeded samples hash to the precomputed seeded fixtures (so a scan really finds community reports)', async () => {
    const hasher = webCryptoHasher(ILLUSTRATIVE_PEPPER);
    const seeded = new Set(DEMO_FIXTURES.seeded.map((s) => s.prepared.hash));
    const found: Record<string, boolean> = {};
    for (const s of QR_SAMPLES) {
      const q = parseQrPayload(s.payload);
      const [type, value] = q.kind === 'url' ? (['url', q.url] as const) : q.kind === 'vietqr' ? (['bank', q.account] as const) : [null, ''];
      expect(type).not.toBeNull();
      found[s.id] = seeded.has(await hasher(type!, normalizeIndicator(type!, value)));
      if (q.kind === 'vietqr') expect(q.crcOk).toBe(true);
    }
    expect(found).toEqual({ link: true, bank: true, unknown: false, invest: true });
  });
});

describe('linkSigns', () => {
  const ids = (u: string) => linkSigns(u).map((s) => s.id);
  it('flags common technical signs', () => {
    expect(ids('http://1.2.3.4/login')).toEqual(expect.arrayContaining(['http', 'ip']));
    expect(ids('https://bit.ly/abc')).toContain('shortener');
    expect(ids('https://xn--e1afmkfd.xn--p1ai')).toContain('punycode');
    expect(ids('https://vietcombank.com.vn@evil.example/x')).toContain('userinfo');
    expect(ids('https://vietcombank-nhan-thuong.top')).toEqual(expect.arrayContaining(['brand', 'tld']));
    expect(ids('https://vietcornbank.com')).toContain('brand');
  });
  it('does not flag official domains, and an empty result is not "safe"', () => {
    expect(ids('https://www.vietcombank.com.vn/vi-VN')).toEqual([]);
    expect(ids('https://online.zalopay.vn')).toEqual([]);
    expect(ids('https://ten-mien-la.example/x')).toEqual([]);
  });
});

describe('phoneSigns', () => {
  it('flags international and hotline numbers only', () => {
    expect(phoneSigns('+1 202 555 0100').map((s) => s.id)).toEqual(['intl']);
    expect(phoneSigns('+84 912 345 678')).toEqual([]);
    expect(phoneSigns('1900 1234').map((s) => s.id)).toEqual(['hotline']);
    expect(phoneSigns('0912345678')).toEqual([]);
  });
});
