import { describe, expect, it } from 'vitest';
import {
  BusError, demoFixtures, lookup, prepare, prepareReport, report, sanitizeEvidence, seedState, trending, webCryptoHasher,
  type ReportInput,
} from './index.ts';

const hasher = webCryptoHasher('test-pepper');
const base: ReportInput = { type: 'phone', value: '0911 000 555', scenarioId: 'INVESTMENT' };

describe('sanitizeEvidence', () => {
  it('keeps only valid contract fields and redacts the excerpt again', () => {
    const out = sanitizeEvidence({
      channel: 'SMS', when: 'TODAY', loss: 'LT_1M', signs: ['ASKED_OTP', 'ASKED_OTP', 'THREATENED'], attachments: 2,
      excerpt: 'Gọi 0912345678 hoặc vào https://evil.example/x, chuyển 5.000.000đ vào 123456789012',
      unknown: 'dropped',
    } as never);
    expect(out).toEqual({
      channel: 'SMS', when: 'TODAY', loss: 'LT_1M', signs: ['ASKED_OTP', 'THREATENED'], attachments: 2,
      excerpt: expect.not.stringMatching(/0912345678|evil\.example|123456789012/),
    });
    expect(out?.excerpt).toContain('[SĐT]');
    expect(out?.excerpt).toContain('[LINK]');
    expect(out?.excerpt).toContain('[STK]');
  });

  it('returns undefined for nothing and rejects anything outside the contract', () => {
    expect(sanitizeEvidence(undefined)).toBeUndefined();
    expect(sanitizeEvidence({})).toBeUndefined();
    for (const bad of [
      'text', 5, [], { channel: 'FAX' }, { when: 'SOON' }, { loss: 'LOTS' }, { signs: 'ASKED_OTP' }, { signs: ['NOPE'] },
      { excerpt: 5 }, { excerpt: 'x'.repeat(2000) }, { attachments: 4 }, { attachments: -1 }, { attachments: 1.5 },
    ]) {
      expect(() => sanitizeEvidence(bad as never), JSON.stringify(bad)).toThrowError(BusError);
    }
  });

  it('caps the excerpt length', () => {
    expect(sanitizeEvidence({ excerpt: 'a '.repeat(200) })?.excerpt?.length).toBeLessThanOrEqual(280);
  });
});

describe('evidence in lookup and statistics', () => {
  it('summarises evidence per indicator, counting each device once, and exposes no raw data', async () => {
    const state = await seedState(await demoFixtures(hasher));
    const a = await prepareReport(hasher, { ...base, evidence: { channel: 'SMS', signs: ['ASKED_OTP'], loss: 'M1_10', attachments: 1, excerpt: 'gọi 0912345678 gấp' } });
    const b = await prepareReport(hasher, { ...base, evidence: { channel: 'SMS', signs: ['ASKED_OTP', 'THREATENED'] } });
    expect(lookup(state, a).evidence).toBeUndefined();
    report(state, a, 'device-aaaa');
    report(state, a, 'device-aaaa'); // duplicate: ignored, evidence not counted twice
    report(state, b, 'device-bbbb');
    const ev = lookup(state, a).evidence!;
    expect(ev.reportsWithEvidence).toBe(2);
    expect(ev.channels).toEqual([{ channel: 'SMS', count: 2 }]);
    expect(ev.signs).toEqual([{ sign: 'ASKED_OTP', count: 2 }, { sign: 'THREATENED', count: 1 }]);
    expect(ev.lossReports).toBe(1);
    expect(ev.attachments).toBe(1);
    expect(ev.excerpts).toEqual(['gọi [SĐT] gấp']);
    expect(JSON.stringify(state)).not.toMatch(/0912345678|0911 ?000 ?555/);
  });

  it('survives junk evidence in saved state', async () => {
    const state = await seedState(await demoFixtures(hasher));
    const p = await prepare(hasher, 'phone', '0911 000 555');
    report(state, { ...p, scenarioId: 'INVESTMENT' }, 'device-aaaa');
    state.indicators[p.hash]!.evidence = { x: 'junk', y: { channel: 'NOPE', signs: [1, 'ASKED_OTP'], attachments: 99 } } as never;
    const ev = lookup(state, p).evidence!;
    expect(ev.reportsWithEvidence).toBe(1);
    expect(ev.channels).toEqual([]);
    expect(ev.signs).toEqual([{ sign: 'ASKED_OTP', count: 1 }]);
    expect(ev.attachments).toBe(3);
  });

  it('seeds statistics without alerts or scenario trend, and updates them on a new report', async () => {
    const state = await seedState(await demoFixtures(hasher));
    expect(state.alerts).toEqual([]);
    const t = trending(state);
    expect(t.scenarios.find((s) => s.scenarioId === 'IMPERSONATE_POLICE')?.count24h).toBe(2);
    expect(t.scenarios.filter((s) => s.scenarioId !== 'IMPERSONATE_POLICE').every((s) => s.count24h === 0)).toBe(true);
    const stats = t.stats!;
    expect(stats.totals.byType.phone + stats.totals.byType.bank + stats.totals.byType.url).toBe(stats.totals.indicators);
    expect(stats.indicators[0]!.reportCount).toBe('3-10'); // most reported first
    expect(stats.indicators.every((i, n, all) => n === 0 || all[n - 1]!.lastReportedAt >= 0)).toBe(true);
    expect(JSON.stringify(stats)).not.toMatch(/[0-9a-f]{64}|seed-/); // no hashes, no device ids
    const before = stats.totals.reports;
    const out = report(state, await prepareReport(hasher, base), 'device-aaaa');
    expect(out.trending?.stats?.totals.reports).toBe(before + 1);
  });
});
