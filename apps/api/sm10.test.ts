// SM-045 (Jira SM-10) independent QA: scoring by independent devices, over real HTTP + SSE.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { buildApp } from './app.ts';

type App = Awaited<ReturnType<typeof buildApp>>;
let app: App | undefined;
afterEach(async () => {
  await app?.close();
  app = undefined;
});

async function start() {
  app = await buildApp({ pepper: 'test-pepper', demoMode: true });
  return app.listen({ port: 0, host: '127.0.0.1' });
}

const post = (base: string, device: string, value: string, scenarioId = 'IMPERSONATE_POLICE') =>
  fetch(`${base}/api/reports`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-device-id': device },
    body: JSON.stringify({ type: 'phone', value, scenarioId }),
  }).then(async (r) => ({ status: r.status, body: (await r.json()) as Record<string, unknown> }));

async function sse(base: string, deviceId: string) {
  const ctl = new AbortController();
  const res = await fetch(`${base}/api/stream?deviceId=${deviceId}&slot=S&role=phone`, { signal: ctl.signal });
  const out = { text: '' };
  void (async () => {
    const reader = res.body!.pipeThrough(new TextDecoderStream()).getReader();
    try {
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        out.text += value;
      }
    } catch { /* aborted */ }
  })();
  return { out, close: () => ctl.abort(), alerts: () => (out.text.match(/^event: alert$/gm) ?? []).length };
}
const settle = () => new Promise((r) => setTimeout(r, 150));

describe('SM-045 over HTTP', () => {
  it('AC3: first report -> SUSPICIOUS, no alert on SSE or /api/alerts', async () => {
    const base = await start();
    const watcher = await sse(base, 'watcher-0001');
    const r = await post(base, 'device-aaaa', '0900 777 001');
    expect(r.body).toMatchObject({ status: 'accepted', level: 'SUSPICIOUS' });
    await settle();
    expect(watcher.alerts()).toBe(0);
    const alerts = (await (await fetch(`${base}/api/alerts`)).json()) as unknown[];
    expect(alerts).toEqual([]);
    watcher.close();
  });

  it('AC1+AC2: 3rd device -> HIGH_RISK + exactly 1 alert; 4th/5th do not re-alert', async () => {
    const base = await start();
    const watcher = await sse(base, 'watcher-0001');
    const levels: unknown[] = [];
    for (const d of ['device-aaaa', 'device-bbbb', 'device-cccc', 'device-dddd', 'device-eeee']) {
      levels.push((await post(base, d, '+84 900 777 002')).body.level);
    }
    expect(levels).toEqual(['SUSPICIOUS', 'SUSPICIOUS', 'HIGH_RISK', 'HIGH_RISK', 'HIGH_RISK']);
    await vi.waitFor(() => expect(watcher.alerts()).toBe(1));
    await settle();
    expect(watcher.alerts()).toBe(1);
    expect(((await (await fetch(`${base}/api/alerts`)).json()) as unknown[]).length).toBe(1);
    watcher.close();
  });

  it('duplicate deviceId (also via 0/+84/84 variants and another scenario) is not counted', async () => {
    const base = await start();
    const watcher = await sse(base, 'watcher-0001');
    expect((await post(base, 'device-aaaa', '0900777003')).body.status).toBe('accepted');
    for (const v of ['0900 777 003', '+84900777003', '84900777003', '0900.777.003']) {
      const dup = await post(base, 'device-aaaa', v, 'OTHER');
      expect(dup.body).toMatchObject({ status: 'duplicate', level: 'SUSPICIOUS' });
    }
    expect((await post(base, 'device-bbbb', '0900777003')).body.level).toBe('SUSPICIOUS');
    await settle();
    expect(watcher.alerts()).toBe(0);
    const look = await fetch(`${base}/api/lookup`, {
      method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ type: 'phone', value: '0900777003' }),
    });
    expect(await look.json()).toMatchObject({ level: 'SUSPICIOUS', reportCount: '1-2' });
    watcher.close();
  });

  it('concurrent duplicates from one device count once; 3 concurrent devices alert once', async () => {
    const base = await start();
    const watcher = await sse(base, 'watcher-0001');
    const dups = await Promise.all(Array.from({ length: 10 }, () => post(base, 'device-aaaa', '0900777004')));
    expect(dups.filter((r) => r.body.status === 'accepted')).toHaveLength(1);
    const trio = await Promise.all(['device-bbbb', 'device-cccc'].map((d) => post(base, d, '0900777004')));
    expect(trio.every((r) => r.body.status === 'accepted')).toBe(true);
    await vi.waitFor(() => expect(watcher.alerts()).toBe(1));
    watcher.close();
  });

  it('rejects missing or malformed X-Device-Id and does not count it', async () => {
    const base = await start();
    for (const id of ['', 'short', 'has space!!', '__proto__']) {
      const r = await post(base, id, '0900777005');
      expect(r.status).toBe(400);
    }
    const look = await fetch(`${base}/api/lookup`, {
      method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ type: 'phone', value: '0900777005' }),
    });
    expect(await look.json()).toMatchObject({ level: 'UNKNOWN', reportCount: '0' });
  });
});
