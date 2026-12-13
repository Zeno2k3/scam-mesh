import { describe, expect, it } from 'vitest';
import { normalizeIndicator } from './normalize.ts';

const ok = (t: 'phone' | 'bank', v: string) => normalizeIndicator(t, v);
const bad = (t: 'phone' | 'bank', v: string) => expect(() => normalizeIndicator(t, v)).toThrow();

describe('phone numbers (Vietnam numbering plan)', () => {
  it('accepts 10-digit mobile numbers on valid prefixes, in any common notation', () => {
    for (const v of ['0912345678', '0912 345 678', '091-234-5678', '+84912345678', '84912345678', '0351234567', '0771234567', '0851234567', '0591234567', '0521234567', '0551234567', '0891234567', '0871234567', '0701234567']) {
      expect(ok('phone', v)).toMatch(/^\+84\d{9}$/);
    }
    expect(ok('phone', '0912345678')).toBe(ok('phone', '+84 912 345 678'));
  });
  it('accepts landlines with an area code and international numbers with a country code', () => {
    expect(ok('phone', '02838223456')).toMatch(/^\+842/);
    expect(ok('phone', '+1 202 555 0100')).toBe('+12025550100');
  });
  it('rejects wrong length, unassigned prefixes and junk', () => {
    for (const v of ['091234567', '09123456789', '0123456789', '0412345678', '0212345678', '0301234567', '0511234567', '0601234567', '0751234567', '0801234567', '12345', 'abc', '09x12345678', '']) bad('phone', v);
  });
});

describe('bank account numbers', () => {
  it('accepts 8-19 digits and ignores spaces, dots and dashes', () => {
    expect(ok('bank', '1234 5678')).toBe('12345678');
    expect(ok('bank', '0011-2233-4455')).toBe('001122334455');
    expect(ok('bank', '1'.repeat(19))).toHaveLength(19);
  });
  it('rejects too short, too long, letters', () => {
    for (const v of ['1234567', '1'.repeat(20), '12345678A', '711A12345678', '']) bad('bank', v);
  });
});
