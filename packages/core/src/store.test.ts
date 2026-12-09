import { describe, expect, it } from 'vitest';
import { BusError, isStoreState, isValidDeviceId, lookup, report, seedState, demoFixtures, type Hasher, type StoreState } from './index.ts';

const hasher: Hasher = async (type, v) => `${type}:${v}`;
const prepared = { type: 'phone' as const, hash: 'h1', masked: '09x xxx x001' };
const empty = (): StoreState => ({ indicators: {}, alerts: [], reports: [], proposal: null, generation: 0 });

describe('isValidDeviceId (BUG-002)', () => {
  it('accepts normal ids and rejects bad shapes and __proto__', () => {
    expect(isValidDeviceId('device-A_12345')).toBe(true);
    for (const bad of ['__proto__', 'short', '', 'has space 123', 'a'.repeat(65), undefined, null, 42, {}]) {
      expect(isValidDeviceId(bad), String(bad)).toBe(false);
    }
  });
});

describe('report with hostile device ids (BUG-002)', () => {
  it('rejects __proto__ without touching state', () => {
    const state = empty();
    expect(() => report(state, { ...prepared, scenarioId: 'OTHER' }, '__proto__')).toThrow(BusError);
    expect(state.indicators).toEqual({});
    expect(state.reports).toEqual([]);
  });

  it('counts "constructor" and "toString" like any id, once each', () => {
    const state = empty();
    const p = { ...prepared, scenarioId: 'IMPERSONATE_BANK' as const };
    expect(report(state, p, 'constructor').result.status).toBe('accepted');
    expect(report(state, p, 'constructor').result.status).toBe('duplicate');
    expect(report(state, p, 'toString').result.status).toBe('accepted');
    expect(lookup(state, prepared).reportCount).toBe('1-2');
    expect(state.reports).toHaveLength(2);
  });
});

describe('isStoreState (BUG-003)', () => {
  it('accepts a seeded state, also after a JSON round trip', async () => {
    const seeded = await seedState(await demoFixtures(hasher));
    expect(isStoreState(seeded)).toBe(true);
    expect(isStoreState(JSON.parse(JSON.stringify(seeded)))).toBe(true);
  });

  it('rejects foreign shapes', () => {
    const bad: unknown[] = [
      {}, [], null, 'str', 1, undefined, { generation: 1 },
      { indicators: {}, alerts: [], reports: [], proposal: null },
      { ...empty(), generation: 'x' }, { ...empty(), alerts: {} }, { ...empty(), proposal: 3 },
      { ...empty(), indicators: { h: {} } }, { ...empty(), indicators: { h: null } },
      { ...empty(), reports: [null] },
    ];
    for (const v of bad) expect(isStoreState(v), JSON.stringify(v)).toBe(false);
  });
});
