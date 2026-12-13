// One contract suite, run against LocalSignalBus and against RemoteSignalBus with a real localhost server.
import { request as httpRequest } from 'node:http';
import { DEMO_CALLERS, webCryptoHasher, type BusEvent, type Device, type SignalBus } from '@scam-mesh/core';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { createLocalSignalBus } from '../web/src/bus/local.ts';
import { modeFromUrl } from '../web/src/bus/index.ts';
import { createRemoteSignalBus } from '../web/src/bus/remote.ts';
import { buildApp, nodeHasher } from './app.ts';

const RAW = /900[ .-]?000[ .-]?00[12]|12345674321|secret-note|victim@/;

interface Probe {
  bus: SignalBus;
  events: BusEvent[];
}

interface Harness {
  make(device: Device): SignalBus;
  /** everything the implementation persisted or put on a channel */
  dump(): string;
  teardown(): Promise<void>;
}

const phone = (slot: string): Device => ({ deviceId: `device-${slot}-0001`, slot, role: 'phone' });
const control: Device = { deviceId: 'device-control-0001', slot: 'ctl', role: 'control' };

function localHarness(agentStepMs = 20): Harness {
  const data = new Map<string, string>();
  const channelName = `sm.test.${Math.random()}`;
  const tap = new BroadcastChannel(channelName);
  const messages: unknown[] = [];
  tap.onmessage = (e: MessageEvent) => messages.push(e.data);
  const storage = { getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => void data.set(k, v) };
  return {
    make: (device) => createLocalSignalBus(device, { storage, channelName, agentStepMs }),
    dump: () => JSON.stringify([[...data], messages]),
    teardown: async () => tap.close(),
  };
}

async function remoteHarness(agentStepMs = 20): Promise<Harness> {
  const app = await buildApp({ pepper: 'test-pepper', demoMode: true, agentStepMs });
  const baseUrl = await app.listen({ port: 0, host: '127.0.0.1' });
  return {
    make: (device) => createRemoteSignalBus(device, { baseUrl, retryMs: 50 }),
    dump: () => '',
    teardown: () => app.close(),
  };
}

const ofType = <T extends BusEvent['type']>(p: Probe, type: T) =>
  p.events.filter((e): e is Extract<BusEvent, { type: T }> => e.type === type);
const waitFor = (check: () => void) => vi.waitFor(check, { timeout: 5000, interval: 10 });
const settle = () => new Promise((r) => setTimeout(r, 150));

describe.each([
  ['LocalSignalBus', async (agentStepMs?: number) => localHarness(agentStepMs)],
  ['RemoteSignalBus', (agentStepMs?: number) => remoteHarness(agentStepMs)],
])('contract: %s', (_name, createHarness) => {
  let harness: Harness;
  let probes: Probe[] = [];
  const output: string[] = [];

  function open(device: Device): Probe {
    const bus = harness.make(device);
    const probe: Probe = { bus, events: [] };
    bus.subscribe((e) => probe.events.push(e));
    probes.push(probe);
    return probe;
  }

  async function room(agentStepMs?: number) {
    harness = await createHarness(agentStepMs);
    const a = open(phone('A'));
    const b = open(phone('B'));
    const c = open(control);
    await waitFor(() => {
      for (const p of [a, b, c]) expect(ofType(p, 'presence').at(-1)?.phones).toBe(2);
    });
    return { a, b, c };
  }

  beforeAll(() => {
    for (const stream of [process.stdout, process.stderr]) {
      const original = stream.write.bind(stream);
      vi.spyOn(stream, 'write').mockImplementation(((chunk: string | Uint8Array, ...rest: never[]) => {
        output.push(String(chunk));
        return original(chunk, ...rest);
      }) as typeof stream.write);
    }
  });
  afterAll(() => vi.restoreAllMocks());
  afterEach(async () => {
    probes.forEach((p) => p.bus.close());
    probes = [];
    await harness.teardown();
  });

  it('starts from the seed: X is suspicious, W unknown, formats are equivalent', async () => {
    const { a } = await room();
    for (const v of ['0900000001', '+84900000001', '84900000001']) {
      expect(await a.bus.lookup('phone', v)).toMatchObject({ level: 'SUSPICIOUS', reportCount: '1-2', masked: '09x xxx x001' });
    }
    const w = await a.bus.lookup('phone', DEMO_CALLERS.W);
    expect(w).toMatchObject({ level: 'UNKNOWN', reportCount: '0', scenarioId: null, lastReportedAt: null });
    expect(w.advice).toHaveLength(3);
    expect((await a.bus.trending()).scenarios).toHaveLength(5);
    expect(await a.bus.alerts()).toEqual([]);
  });

  it('device A reports, device B gets the alert within 5s; A gets no popup', async () => {
    const { a, b } = await room();
    const before = Date.now();
    const result = await a.bus.report({
      type: 'phone', value: DEMO_CALLERS.X, scenarioId: 'IMPERSONATE_POLICE', description: 'secret-note victim@fake.example',
    });
    expect(result).toMatchObject({ status: 'accepted', level: 'HIGH_RISK', notifiedDevices: 1 });
    expect(result.hashPrefix).toMatch(/^[0-9a-f]{8}$/);
    await waitFor(() => {
      expect(ofType(b, 'alert')).toHaveLength(1);
      expect(ofType(a, 'alert')).toHaveLength(1);
      expect(ofType(b, 'trending').length).toBeGreaterThan(0);
    });
    expect(Date.now() - before).toBeLessThan(5000);
    expect(ofType(b, 'alert')[0]).toMatchObject({ popup: true, alert: { masked: '09x xxx x001', level: 'HIGH_RISK' } });
    expect(ofType(a, 'alert')[0]!.popup).toBe(false);
    expect(await b.bus.alerts()).toHaveLength(1);
    expect(await a.bus.alerts()).toHaveLength(1);

    expect((await a.bus.report({ type: 'phone', value: '+84900000001', scenarioId: 'OTHER' })).status).toBe('duplicate');
    const fourth = await b.bus.report({ type: 'phone', value: DEMO_CALLERS.X, scenarioId: 'IMPERSONATE_POLICE' });
    expect(fourth).toMatchObject({ status: 'accepted', notifiedDevices: 0 });
    await settle();
    expect(ofType(b, 'alert')).toHaveLength(1);
  });

  it('does not pop up again after a device reopens', async () => {
    const { a, b } = await room();
    await a.bus.report({ type: 'phone', value: DEMO_CALLERS.X, scenarioId: 'IMPERSONATE_POLICE' });
    await waitFor(() => expect(ofType(b, 'alert')).toHaveLength(1));
    b.bus.close();
    const again = open(phone('B'));
    await waitFor(() => expect(ofType(again, 'presence').length).toBeGreaterThan(0));
    await settle();
    expect(ofType(again, 'alert')).toHaveLength(0);
    expect(await again.bus.alerts()).toHaveLength(1);
  });

  it('routes demo calls and signals to the target phone only', async () => {
    const { a, b, c } = await room();
    const { callId } = await c.bus.demo.call('B', 'X');
    await c.bus.demo.signal('B', { callId, code: 'KW_SECRECY' });
    await waitFor(() => expect(ofType(b, 'call.signal')).toHaveLength(1));
    expect(ofType(b, 'call.incoming')[0]!.call).toMatchObject({ callId, level: 'SUSPICIOUS', masked: '09x xxx x001' });
    expect([...ofType(a, 'call.incoming'), ...ofType(c, 'call.incoming'), ...ofType(a, 'call.signal')]).toEqual([]);
  });

  it('plays the scripted agent once, then approves, without alerts or risk changes', async () => {
    const { b, c } = await room();
    await c.bus.demo.runAgent();
    await c.bus.demo.runAgent();
    await waitFor(() => expect(ofType(b, 'trending').at(-1)?.trending.proposals[0]?.status).toBe('AI_PROPOSED'));
    await settle();
    expect(ofType(c, 'agent.step').map((e) => e.step.step)).toEqual([1, 2, 3, 4]);
    expect(ofType(c, 'agent.step').every((e) => e.step.simulated)).toBe(true);
    expect(ofType(c, 'agent.step')[1]!.step.evidence!.length).toBeGreaterThanOrEqual(5);
    expect(ofType(b, 'agent.step').some((e) => e.step.evidence)).toBe(false);
    const proposal = (await b.bus.trending()).proposals[0]!;
    expect(proposal.simulated).toBe(true);
    await c.bus.demo.approveProposal(proposal.id);
    await waitFor(() => expect(ofType(b, 'trending').at(-1)?.trending.proposals[0]?.status).toBe('APPROVED'));
    expect(ofType(b, 'alert')).toEqual([]);
  });

  it('reset during a run cancels the agent and clears proposals on every device; a new run then works', async () => {
    const { a, b, c } = await room(150);
    await c.bus.demo.runAgent();
    await waitFor(() => expect(ofType(c, 'agent.step')).toHaveLength(1));
    await c.bus.demo.runAgent(); // a second press while running is ignored
    await c.bus.demo.reset();
    await waitFor(() => {
      for (const p of [a, b, c]) expect(ofType(p, 'reset')).toHaveLength(1);
    });
    const afterReset = (p: Probe) => p.events.slice(p.events.findIndex((e) => e.type === 'reset') + 1);
    await new Promise((r) => setTimeout(r, 150 * 5));
    for (const p of [a, b, c]) {
      expect(afterReset(p).filter((e) => e.type === 'agent.step' || e.type === 'trending')).toEqual([]);
      expect((await p.bus.trending()).proposals).toEqual([]);
    }
    expect(ofType(c, 'agent.step').map((e) => e.step.step)).toEqual([1]);

    await c.bus.demo.runAgent();
    await waitFor(() => expect(ofType(a, 'trending').at(-1)?.trending.proposals[0]?.status).toBe('AI_PROPOSED'));
    expect(afterReset(c).filter((e) => e.type === 'agent.step').map((e) => (e as Extract<BusEvent, { type: 'agent.step' }>).step.step)).toEqual([1, 2, 3, 4]);
    expect(ofType(b, 'alert')).toEqual([]);
  });

  it('reset after approval removes the approved proposal everywhere', async () => {
    const { a, b, c } = await room();
    await c.bus.demo.runAgent();
    await waitFor(() => expect(ofType(b, 'trending').at(-1)?.trending.proposals[0]?.status).toBe('AI_PROPOSED'));
    await c.bus.demo.approveProposal('proposal-tax-refund');
    await waitFor(() => expect(ofType(a, 'trending').at(-1)?.trending.proposals[0]?.status).toBe('APPROVED'));
    await c.bus.demo.reset();
    await waitFor(() => expect(ofType(a, 'reset')).toHaveLength(1));
    for (const p of [a, b, c]) expect((await p.bus.trending()).proposals).toEqual([]);
    await expect(c.bus.demo.approveProposal('proposal-tax-refund')).rejects.toMatchObject({ code: 'INVALID_INPUT', field: 'id' });
  });

  it('simulates a community report and resets to the seed', async () => {
    const { b, c } = await room();
    expect(await c.bus.demo.simulateReport('X')).toMatchObject({ level: 'HIGH_RISK', notifiedDevices: 2 });
    await waitFor(() => expect(ofType(b, 'alert')[0]?.popup).toBe(true));
    await c.bus.demo.reset();
    await waitFor(() => expect(ofType(b, 'reset')).toHaveLength(1));
    expect(await b.bus.alerts()).toEqual([]);
    expect((await b.bus.lookup('phone', DEMO_CALLERS.X)).level).toBe('SUSPICIOUS');
  });

  it('rejects bad input with a code and never exposes raw values', async () => {
    const { a, b, c } = await room();
    await expect(a.bus.lookup('phone', 'secret-note')).rejects.toMatchObject({ code: 'INVALID_VALUE', field: 'value' });
    await expect(a.bus.report({ type: 'bank', value: '12345674321', scenarioId: 'NOPE' as never })).rejects.toMatchObject({
      code: 'INVALID_INPUT', field: 'scenarioId',
    });
    await expect(a.bus.report({ type: 'bank', value: '12345674321', scenarioId: 'OTHER', description: 'x'.repeat(501) })).rejects.toMatchObject({
      code: 'INVALID_INPUT', field: 'description',
    });
    const returned: unknown[] = [
      await a.bus.report({ type: 'bank', value: '1234 567 4321', scenarioId: 'INVESTMENT', description: 'secret-note' }),
      await c.bus.demo.simulateReport('X'),
      await a.bus.lookup('phone', DEMO_CALLERS.X),
      await c.bus.demo.call('B', 'W'),
    ];
    await waitFor(() => expect(ofType(b, 'call.incoming')).toHaveLength(1));
    returned.push(await a.bus.alerts(), await a.bus.trending(), a.events, b.events, c.events);
    expect(JSON.stringify(returned)).not.toMatch(RAW);
    expect(harness.dump()).not.toMatch(RAW);
    expect(output.join('')).not.toMatch(RAW);
  });
});

describe('server specifics', () => {
  const start = async (options: Partial<Parameters<typeof buildApp>[0]> = {}) => {
    const app = await buildApp({ pepper: 'test-pepper', demoMode: true, ...options });
    return { app, baseUrl: await app.listen({ port: 0, host: '127.0.0.1' }) };
  };

  it('after a dropped stream delivers missed alerts once, none twice, and no popup for own report', async () => {
    const { app, baseUrl } = await start();
    const buses = [phone('A'), phone('B')].map((d) => createRemoteSignalBus(d, { baseUrl, retryMs: 300 }));
    const [a, b] = buses.map((bus) => {
      const probe: Probe = { bus, events: [] };
      bus.subscribe((e) => probe.events.push(e));
      return probe;
    }) as [Probe, Probe];
    await waitFor(() => expect(ofType(b, 'presence').at(-1)?.phones).toBe(2));
    const raise = async (value: string) => {
      for (const id of ['seed-one-0001', 'seed-two-0001']) {
        await fetch(`${baseUrl}/api/reports`, {
          method: 'POST', headers: { 'content-type': 'application/json', 'x-device-id': id },
          body: JSON.stringify({ type: 'bank', value, scenarioId: 'INVESTMENT' }),
        });
      }
      return a.bus.report({ type: 'bank', value, scenarioId: 'INVESTMENT' });
    };
    await raise('11112222');
    await waitFor(() => expect(ofType(b, 'alert')).toHaveLength(1));

    app.dropStreams();
    await settle();
    await raise('33334444'); // raised while both streams are down
    await waitFor(() => expect(ofType(b, 'alert')).toHaveLength(2));
    app.dropStreams();
    await new Promise((r) => setTimeout(r, 700));
    expect(ofType(b, 'alert').map((e) => [e.alert.masked, e.popup])).toEqual([['xxxx2222', true], ['xxxx4444', true]]);
    expect(ofType(a, 'alert').map((e) => e.popup)).toEqual([false, false]);
    a.bus.close();
    b.bus.close();
    await app.close();
  });

  it('sends heartbeats on the stream', async () => {
    const { app, baseUrl } = await start({ heartbeatMs: 20 });
    const controller = new AbortController();
    const response = await fetch(`${baseUrl}/api/stream?deviceId=device-hb-0001&slot=A&role=phone`, { signal: controller.signal });
    const reader = response.body!.pipeThrough(new TextDecoderStream()).getReader();
    let text = '';
    while (!text.includes(': ping')) text += (await reader.read()).value;
    controller.abort();
    await app.close();
  });

  it('disables demo routes without DEMO_MODE and rejects foreign origins and hosts', async () => {
    const { app, baseUrl } = await start({ demoMode: false });
    const reset = await fetch(`${baseUrl}/api/demo/reset`, { method: 'POST' });
    expect([reset.status, await reset.json()]).toEqual([403, { code: 'DEMO_DISABLED' }]);
    const bus = createRemoteSignalBus(phone('A'), { baseUrl });
    await expect(bus.demo.reset()).rejects.toMatchObject({ code: 'DEMO_DISABLED' });
    bus.close();
    expect((await fetch(`${baseUrl}/api/alerts`, { headers: { origin: 'https://evil.example' } })).status).toBe(403);
    const rebound = await new Promise<number | undefined>((resolve) => {
      httpRequest(`${baseUrl}/api/alerts`, { headers: { host: 'evil.example' } }, (res) => resolve(res.resume().statusCode)).end();
    });
    expect(rebound).toBe(403);
    const bad = await fetch(`${baseUrl}/api/lookup`, {
      method: 'POST', headers: { 'content-type': 'application/json' }, body: '{"value":"0900000001"',
    });
    expect([bad.status, await bad.json()]).toEqual([400, { code: 'INVALID_INPUT' }]);
    await app.close();
  });

  it('hashes identically with node:crypto and WebCrypto', async () => {
    expect(await nodeHasher('p')('phone', '+84900000001')).toBe(await webCryptoHasher('p')('phone', '+84900000001'));
  });

  it('selects the mode from the URL, defaulting to local', () => {
    expect([modeFromUrl('?mode=remote'), modeFromUrl('?mode=local'), modeFromUrl('?device=A'), modeFromUrl('?mode=x')]).toEqual([
      'remote', 'local', 'local', 'local',
    ]);
  });
});
