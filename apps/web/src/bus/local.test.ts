// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { createLocalSignalBus } from './local.ts';
import { DEMO_CALLERS, type Device } from '@scam-mesh/core';

function memory(initial?: string) {
  const data = new Map<string, string>(initial === undefined ? [] : [['sm.state', initial]]);
  return { data, getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => void data.set(k, v) };
}
const phone = (slot: string): Device => ({ deviceId: `device-${slot}-0001`, slot, role: 'phone' });
let n = 0;
const channelName = () => `sm.test.${n++}.${Math.random()}`;

describe('LocalSignalBus storage hardening (BUG-003)', () => {
  it('reseeds from any state that is JSON but has the wrong shape', async () => {
    for (const bad of ['{not json', '', '{}', '[]', 'null', '"str"', '{"generation":1}']) {
      const storage = memory(bad);
      const bus = createLocalSignalBus(phone('A'), { storage, channelName: channelName() });
      expect((await bus.lookup('phone', '0900000099')).level).toBe('UNKNOWN');
      expect((await bus.lookup('phone', DEMO_CALLERS.X)).level).toBe('SUSPICIOUS'); // seed restored (2 reporters)
      expect(await bus.alerts()).toEqual([]);
      expect(await bus.trending()).toBeTruthy();
      expect((await bus.report({ type: 'phone', value: '0900000001', scenarioId: 'OTHER' })).status).toBe('accepted');
      bus.close();
    }
  });

  it('rejects an invalid device id with INVALID_INPUT', async () => {
    const bus = createLocalSignalBus({ deviceId: '__proto__', slot: 'A', role: 'phone' }, { storage: memory(), channelName: channelName() });
    await expect(bus.report({ type: 'phone', value: '0900000001', scenarioId: 'OTHER' })).rejects.toMatchObject({ code: 'INVALID_INPUT' });
    bus.close();
  });
});

describe('LocalSignalBus concurrent windows (BUG-001)', () => {
  it('loses no update when each window reads storage late (simulated stale cross-process read)', async () => {
    const shared = memory();
    const name = channelName();
    const wins = ['A', 'B', 'C'].map((slot) => {
      // This window sees the previous value of the key for the first read after each foreign write.
      let seen = shared.data.get('sm.state') ?? null;
      let stale = false;
      return {
        bus: createLocalSignalBus(phone(slot), {
          channelName: name,
          storage: {
            getItem: (k) => {
              const cur = shared.getItem(k);
              if (stale && k === 'sm.state') { stale = false; return seen; }
              seen = cur;
              return cur;
            },
            setItem: (k, v) => { shared.setItem(k, v); seen = v; stale = false; },
          },
        }),
        markStale: () => { stale = true; },
      };
    });
    await wins[0]!.bus.lookup('phone', '0900000002'); // seeds storage
    for (let i = 0; i < 10; i++) {
      await wins[0]!.bus.demo.reset();
      wins.forEach((w) => w.markStale());
      const value = `09000001${String(i).padStart(2, '0')}`;
      const results = await Promise.all(wins.map((w) => w.bus.report({ type: 'phone', value, scenarioId: 'IMPERSONATE_POLICE' })));
      expect(results.map((r) => r.status)).toEqual(['accepted', 'accepted', 'accepted']);
      expect((await wins[1]!.bus.lookup('phone', value)).level).toBe('HIGH_RISK');
      expect(await wins[2]!.bus.alerts()).toHaveLength(1);
    }
    wins.forEach((w) => w.bus.close());
  });
});
