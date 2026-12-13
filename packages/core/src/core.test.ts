import { describe, expect, it } from 'vitest';
import {
  countRange, crossesAlert, lookup, maskIndicator, normalizeIndicator, prepare, prepareReport, redact,
  report, score, seedState, demoFixtures, trending, webCryptoHasher,
} from './index.ts';

const hasher = webCryptoHasher('test-pepper');

describe('normalize and mask', () => {
  it('maps phone formats to one E.164 value', () => {
    for (const v of ['0900000001', '+84900000001', '84 900 000 001', '0900-000-001']) {
      expect(normalizeIndicator('phone', v)).toBe('+84900000001');
    }
    expect(maskIndicator('phone', '+84900000001')).toBe('09x xxx x001');
  });
  it('maps the three SM-044 AC1 phone formats (0…, +84…, "84 …") to one E.164 value', () => {
    const forms = ['0912345678', '+84912345678', '84 912 345 678', '0912.345.678', '+84 (0) 912 345 678'];
    expect(new Set(forms.map((v) => normalizeIndicator('phone', v)))).toEqual(new Set(['+84912345678']));
    expect(maskIndicator('phone', '+84912345678')).toBe('09x xxx x678');
  });
  it('strips separators from bank accounts', () => {
    expect(normalizeIndicator('bank', '0000 1234-4321')).toBe('000012344321');
    expect(normalizeIndicator('bank', '0000.1234.4321')).toBe('000012344321');
    expect(maskIndicator('bank', '000012344321')).toBe('xxxx4321');
  });
  it('canonicalises URLs and masks to the domain', () => {
    const n = normalizeIndicator('url', 'HTTPS://user:pw@Fake-Bank.Example/Login/?otp=1#x');
    expect(n).toBe('fake-bank.example/Login');
    expect(normalizeIndicator('url', 'fake-bank.example/Login/')).toBe(n);
    expect(maskIndicator('url', n)).toBe('fake-bank.example');
    expect(normalizeIndicator('url', 'http://FAKE-BANK.example/')).toBe('fake-bank.example');
    expect(normalizeIndicator('url', 'fake-bank.example/a?x=1#y')).toBe(normalizeIndicator('url', 'https://fake-bank.example/a/'));
  });
  it.each([['phone', 'abc'], ['phone', '12'], ['bank', '12ab34'], ['url', 'javascript:alert(1)'], ['url', 'no spaces here']] as const)(
    'rejects invalid %s without echoing it',
    (type, value) => {
      expect(() => normalizeIndicator(type, value)).toThrow(expect.objectContaining({ code: 'INVALID_VALUE', message: 'INVALID_VALUE' }));
    },
  );
});

describe('hmac and redact', () => {
  it('is stable, keyed and type-separated', async () => {
    const a = await hasher('phone', '+84900000001');
    expect(a).toMatch(/^[0-9a-f]{64}$/);
    expect(await hasher('phone', '+84900000001')).toBe(a);
    expect(await hasher('bank', '+84900000001')).not.toBe(a);
    expect(await webCryptoHasher('other')('phone', '+84900000001')).not.toBe(a);
  });
  it('matches known HMAC-SHA256 vectors computed with node:crypto over "type|normalized"', async () => {
    expect(await hasher('phone', '+84912345678')).toBe('fc6672a5c1f343a798c1d2ba45310ebf66b90b78b2fc53637e1ae81a7233f2cc');
    expect(await webCryptoHasher('Jefe')('phone', 'x')).toBe('dfa4047f00039b8576b12e3a86417df1895890ddc053441b81a093bb5dffc86c');
  });
  it('redacts phone, account, email and links', () => {
    expect(redact('gọi từ 0900 000 001, bảo chuyển vào 123456789012')).toBe('gọi từ [SĐT], bảo chuyển vào [STK]');
    expect(redact('mail a.b@fake.example, vào https://x.example/a?b=1 hoặc fake-bank.test/login +84900000001')).toBe(
      'mail [EMAIL], vào [LINK] hoặc [LINK] [SĐT]',
    );
  });
  it.each([
    ['gọi 0912.345.678 hoặc +84 912 345 678 hoặc 84912345678', 'gọi [SĐT] hoặc [SĐT] hoặc [SĐT]'],
    ['số bàn 024 3826 1234 gọi lại', 'số bàn [SĐT] gọi lại'],
    ['tai khoan:19036543210012 Techcombank', 'tai khoan:[STK] Techcombank'],
    ['vào lua-dao.club, abc.cn/x hoặc t.me/abcd', 'vào [LINK], [LINK] hoặc [LINK]'],
    ['Email: Nguyen.Van.A+x@gmail.com', 'Email: [EMAIL]'],
  ])('redacts %j', (input, expected) => {
    expect(redact(input)).toBe(expected);
  });
  it('keeps dot-grouped amounts but not bare digit runs before a currency word', () => {
    expect(redact('chuyển 50.000.000đ vào 1903654321, phí 500.000 VND')).toBe('chuyển 50.000.000đ vào [STK], phí 500.000 VND');
    expect(redact('chuyển 50000000đ')).toBe('chuyển [STK]đ');
  });
});

describe('score (SM-045)', () => {
  it('maps device counts to levels and ranges', () => {
    expect([0, 1, 2, 3, 20].map((n) => score(n))).toEqual(['UNKNOWN', 'SUSPICIOUS', 'SUSPICIOUS', 'HIGH_RISK', 'HIGH_RISK']);
    expect([0, 2, 3, 11].map(countRange)).toEqual(['0', '1-2', '3-10', '>10']);
    expect(score(2, { suspicious: 1, highRisk: 2 })).toBe('HIGH_RISK');
    expect([crossesAlert(2, 3), crossesAlert(3, 4), crossesAlert(0, 1)]).toEqual([true, false, false]);
  });
  it('alerts once, on the third independent device, and stores no raw data', async () => {
    const state = await seedState(await demoFixtures(hasher));
    const x = await prepareReport(hasher, { type: 'phone', value: '0900 000 001', scenarioId: 'IMPERSONATE_POLICE', description: 'secret 0900000009' });
    expect(lookup(state, x).level).toBe('SUSPICIOUS');
    expect(report(state, x, 'device-aaaa').alert).toBeDefined();
    expect(report(state, x, 'device-aaaa').result.status).toBe('duplicate');
    expect(report(state, x, 'device-bbbb').alert).toBeUndefined();
    expect(state.alerts).toHaveLength(1);
    expect(JSON.stringify(state)).not.toMatch(/900000001|900 000 001|secret/);
    const scenariosBefore = trending(state).scenarios;
    const first = report(state, { ...(await prepare(hasher, 'bank', '12345678')), scenarioId: 'OTHER' }, 'device-aaaa');
    expect(first).toMatchObject({ result: { level: 'SUSPICIOUS' } });
    // Statistics change on every accepted report, so the outcome carries them; the scenario trend itself stays untouched.
    expect(first.trending?.stats?.totals.indicators).toBe(Object.keys(state.indicators).length);
    expect(first.trending?.scenarios).toEqual(scenariosBefore);
  });
});
