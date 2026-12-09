import { describe, expect, it } from 'vitest';
import { lookup, prepareReport, report, score, seedState, demoFixtures, webCryptoHasher } from './index.ts';

const hasher = webCryptoHasher('test-pepper');

async function fresh(value = '0900 111 222') {
  const state = await seedState(await demoFixtures(hasher));
  const p = await prepareReport(hasher, { type: 'phone', value, scenarioId: 'IMPERSONATE_POLICE' });
  return { state, p };
}

describe('score thresholds (SM-045)', () => {
  it('0 devices UNKNOWN, 1-2 SUSPICIOUS, >=3 HIGH_RISK', () => {
    expect([0, 1, 2, 3, 4].map((n) => score(n))).toEqual(['UNKNOWN', 'SUSPICIOUS', 'SUSPICIOUS', 'HIGH_RISK', 'HIGH_RISK']);
  });
});

describe('report alerts (SM-045 AC1-AC3)', () => {
  it('AC3: first report -> SUSPICIOUS, no alert', async () => {
    const { state, p } = await fresh();
    expect(lookup(state, p).level).toBe('UNKNOWN');
    const out = report(state, p, 'device-aaaa');
    expect(out.result.level).toBe('SUSPICIOUS');
    expect(out.alert).toBeUndefined();
    expect(lookup(state, p).level).toBe('SUSPICIOUS');
  });

  it('AC1: third device -> HIGH_RISK with exactly 1 alert', async () => {
    const { state, p } = await fresh();
    const before = state.alerts.length;
    expect(report(state, p, 'device-aaaa').alert).toBeUndefined();
    expect(report(state, p, 'device-bbbb').alert).toBeUndefined();
    const third = report(state, p, 'device-cccc');
    expect(third.result.level).toBe('HIGH_RISK');
    expect(third.alert).toMatchObject({ level: 'HIGH_RISK', masked: p.masked });
    expect(state.alerts).toHaveLength(before + 1);
  });

  it('AC2: fourth device does not re-alert', async () => {
    const { state, p } = await fresh();
    for (const d of ['device-aaaa', 'device-bbbb', 'device-cccc']) report(state, p, d);
    const before = state.alerts.length;
    const fourth = report(state, p, 'device-dddd');
    expect(fourth.result.level).toBe('HIGH_RISK');
    expect(fourth.alert).toBeUndefined();
    expect(state.alerts).toHaveLength(before);
  });

  it('counts each deviceId once per value (duplicates ignored)', async () => {
    const { state, p } = await fresh();
    report(state, p, 'device-aaaa');
    for (let i = 0; i < 5; i++) {
      const dup = report(state, p, 'device-aaaa');
      expect(dup.result.status).toBe('duplicate');
      expect(dup.result.level).toBe('SUSPICIOUS');
      expect(dup.alert).toBeUndefined();
    }
    expect(report(state, p, 'device-bbbb').result.level).toBe('SUSPICIOUS');
    expect(lookup(state, p).reportCount).toBe('1-2');
  });

  it('the same deviceId counts separately for a different value', async () => {
    const { state, p } = await fresh();
    const q = await prepareReport(hasher, { type: 'phone', value: '0900 333 444', scenarioId: 'OTHER' });
    report(state, p, 'device-aaaa');
    expect(report(state, q, 'device-aaaa').result.status).toBe('accepted');
  });
});
