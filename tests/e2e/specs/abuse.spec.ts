/* eslint-disable @typescript-eslint/no-explicit-any */
// Hostile input against the real Fastify app over real HTTP (remote mode). No browser needed.
import { request as httpRequest } from 'node:http';
import { expect, test } from '@playwright/test';
import { RAW_RE, startApi, type Srv } from '../lib.ts';

let srv: Srv;
let off: Srv;
test.beforeAll(async () => {
  srv = await startApi(3121);
  off = await startApi(3122, { DEMO_MODE: '0' });
});
test.afterAll(async () => {
  await srv.stop();
  await off.stop();
});

const DEV = 'device-abuse-0001';
async function send(path: string, init: { method?: string; body?: string; headers?: Record<string, string> } = {}, base = srv.base) {
  const res = await fetch(base + path, { method: init.method ?? 'POST', body: init.body, headers: init.headers });
  const text = await res.text();
  let json: any;
  try { json = JSON.parse(text); } catch { /* not json */ }
  return { status: res.status, text, json, headers: res.headers };
}
const J = { 'content-type': 'application/json', 'x-device-id': DEV };
const post = (path: string, body: unknown, headers: Record<string, string> = J) => send(path, { body: typeof body === 'string' ? body : JSON.stringify(body), headers });

/** raw http so Host / Origin can be forged */
function rawGet(path: string, headers: Record<string, string>): Promise<number> {
  return new Promise((resolve, reject) => {
    const req = httpRequest({ host: '127.0.0.1', port: 3121, path, method: 'GET', headers }, (res) => { res.resume(); resolve(res.statusCode!); });
    req.on('error', reject);
    req.end();
  });
}

test('malformed bodies return 400 INVALID_INPUT, never echo input, never 500', async () => {
  const SECRET = 'secret-note victim@mail 0900 000 001';
  const cases: [string, string, Record<string, string>?][] = [
    ['/api/lookup', '{"type":"phone","value":"' + SECRET],                 // truncated JSON
    ['/api/lookup', '[1,2,3]'],
    ['/api/lookup', 'null'],
    ['/api/lookup', '"' + SECRET + '"'],
    ['/api/lookup', ''],                                                    // empty body with json content-type
    ['/api/lookup', SECRET, { 'content-type': 'text/plain' }],
    ['/api/lookup', JSON.stringify({ type: 'phone', value: SECRET })],
    ['/api/reports', JSON.stringify({ type: 'phone', value: SECRET, scenarioId: 'OTHER' })],
    ['/api/reports', JSON.stringify({ type: 'phone', value: '0900000001', scenarioId: 'OTHER', description: { a: SECRET } })],
    ['/api/reports', '{' + '"a":'.repeat(2000) + '1' + '}'.repeat(2000)],  // deep nesting
  ];
  for (const [path, body, h] of cases) {
    const r = await send(path, { body, headers: h ?? J });
    expect(r.status, path + ' ' + body.slice(0, 30)).toBeGreaterThanOrEqual(400);
    expect(r.status).toBeLessThan(500);
    expect(r.text).not.toMatch(RAW_RE);
    expect(r.text).not.toMatch(/node_modules|\.ts:|at \w+ \(/); // no stack/paths
    expect(r.json?.code).toMatch(/^(INVALID_VALUE|INVALID_INPUT)$/);
  }
});

test('body over 8 KiB is rejected with 400 and no echo', async () => {
  const r = await post('/api/lookup', JSON.stringify({ type: 'url', value: 'https://a.example/' + 'secret-note'.repeat(1000) }));
  expect(r.status).toBe(400);
  expect(r.text).not.toMatch(/secret-note/);
});

test('type / value / scenario type confusion and prototype keys', async () => {
  for (const type of ['__proto__', 'constructor', 'toString', 'PHONE', null, 1, {}]) {
    const r = await post('/api/lookup', { type, value: '0900000001' });
    expect([400], 'type=' + JSON.stringify(type)).toContain(r.status);
  }
  for (const value of [123, {}, [], null, true, 'x'.repeat(5000), '\x00', '+84\u{660}900000001', '\u{ff10}\u{ff19}\u{ff10}\u{ff10}\u{ff10}\u{ff10}\u{ff10}\u{ff10}\u{ff10}\u{ff11}']) {
    const r = await post('/api/lookup', { type: 'phone', value });
    expect(r.status, 'value=' + JSON.stringify(value)?.slice(0, 20)).toBe(400);
  }
  for (const scenarioId of ['__proto__', 'constructor', 'toString', 'hasOwnProperty', null, 5, ['OTHER']]) {
    const r = await post('/api/reports', { type: 'phone', value: '0900000009', scenarioId });
    expect(r.status, 'scenarioId=' + JSON.stringify(scenarioId)).toBe(400);
  }
});

test('X-Device-Id validation', async () => {
  const body = JSON.stringify({ type: 'phone', value: '0911111111', scenarioId: 'OTHER' });
  for (const id of [undefined, '', 'short', 'has space 1234', 'a'.repeat(65), '../../etc/pw', "'; DROP TABLE--"]) {
    const headers: Record<string, string> = { 'content-type': 'application/json' };
    if (id !== undefined) headers['x-device-id'] = id;
    const r = await send('/api/reports', { body, headers });
    expect(r.status, 'id=' + JSON.stringify(id)).toBe(400);
  }
});

test('device id "__proto__" (passes the id regex) is rejected and leaves no trace in the count (BUG-002)', async () => {
  const a = await post('/api/reports', { type: 'phone', value: '0922222222', scenarioId: 'OTHER' }, { ...J, 'x-device-id': '__proto__' });
  const b = await post('/api/reports', { type: 'phone', value: '0922222222', scenarioId: 'OTHER' }, { ...J, 'x-device-id': '__proto__' });
  const lk = await post('/api/lookup', { type: 'phone', value: '0922222222' });
  expect({ a: a.status, b: b.status, code: a.json?.code, count: lk.json?.reportCount, level: lk.json?.level }).toEqual({ a: 400, b: 400, code: 'INVALID_INPUT', count: '0', level: 'UNKNOWN' });
});

test('device id "__proto__" cannot inflate the trending counter (one device, repeated accepted reports)', async () => {
  await post('/api/demo/reset', {});
  for (let i = 0; i < 20; i++) await post('/api/reports', { type: 'phone', value: '0955555555', scenarioId: 'IMPERSONATE_BANK' }, { ...J, 'x-device-id': '__proto__' });
  const tr = await send('/api/trending', { method: 'GET' });
  const bank = tr.json.scenarios.find((s: any) => s.scenarioId === 'IMPERSONATE_BANK');
  expect(bank.count24h).toBeLessThanOrEqual(1);
});

test('a single device cannot raise HIGH_RISK alone (dedupe by deviceId across format variants)', async () => {
  const variants = ['0933333333', '+84 933 333 333', '84933333333', '0933-333-333', '(093) 333 3333'];
  const outcomes = [];
  for (const v of variants) outcomes.push((await post('/api/reports', { type: 'phone', value: v, scenarioId: 'OTHER' })).json?.status);
  expect(outcomes).toEqual(['accepted', 'duplicate', 'duplicate', 'duplicate', 'duplicate']);
  const lk = await post('/api/lookup', { type: 'phone', value: '0933333333' });
  expect(lk.json.level).toBe('SUSPICIOUS');
});

test('known limitation: device id is client-chosen, so 3 forged ids force HIGH_RISK (no auth in the demo)', async () => {
  const lvl: string[] = [];
  for (const id of ['forged-aaaa-0001', 'forged-aaaa-0002', 'forged-aaaa-0003']) {
    lvl.push((await post('/api/reports', { type: 'phone', value: '0944444444', scenarioId: 'OTHER' }, { ...J, 'x-device-id': id })).json?.level);
  }
  test.info().annotations.push({ type: 'observation', description: 'levels ' + lvl.join('>') + ' (demo has no rate limit / auth by design)' });
  expect(lvl.at(-1)).toBe('HIGH_RISK');
});

test('only localhost Host and Origin are accepted (DNS rebinding / CSRF)', async () => {
  expect(await rawGet('/api/alerts', { host: 'localhost:3121' })).toBe(200);
  expect(await rawGet('/api/alerts', { host: '127.0.0.1:3121', origin: 'http://localhost:5173' })).toBe(200);
  for (const host of ['evil.com', 'localhost.evil.com', '127.0.0.1.evil.com', 'evil.com:3121', '0.0.0.0:3121', 'localhost@evil.com']) {
    expect(await rawGet('/api/alerts', { host }), 'host=' + host).toBe(403);
  }
  for (const origin of ['http://evil.com', 'null', 'https://localhost.evil.com', 'file://', 'http://localhost@evil.com']) {
    expect(await rawGet('/api/alerts', { host: 'localhost:3121', origin }), 'origin=' + origin).toBe(403);
  }
  const r = await send('/api/alerts', { method: 'GET' });
  expect(r.headers.get('access-control-allow-origin')).toBeNull();
  expect(r.headers.get('cache-control')).toBe('no-store');
});

test('demo routes are 403 DEMO_DISABLED when DEMO_MODE is off, public routes still work', async () => {
  for (const p of ['reset', 'simulate-report', 'call', 'signal', 'agent/run', 'agent/approve']) {
    const r = await send('/api/demo/' + p, { body: '{}', headers: J }, off.base);
    expect(r.status, p).toBe(403);
    expect(r.json).toEqual({ code: 'DEMO_DISABLED' });
  }
  expect((await send('/api/alerts', { method: 'GET' }, off.base)).status).toBe(200);
});

test('unknown routes and methods give a clean error without leaking', async () => {
  const r = await send('/api/nope', { method: 'GET' });
  expect(r.status).toBe(404);
  const m = await send('/api/alerts', { method: 'POST', body: '{}', headers: J });
  expect([404, 405]).toContain(m.status);
  const t = await send('/..%2f..%2fetc/passwd', { method: 'GET' });
  expect(t.text).not.toMatch(/root:/);
});

test('demo endpoints validate input (slot, caller, signal, approve id)', async () => {
  for (const [p, body] of [
    ['call', { targetSlot: '../x', caller: 'X' }], ['call', { targetSlot: 'A', caller: 'Z' }], ['call', { targetSlot: 'A'.repeat(17), caller: 'X' }],
    ['signal', { targetSlot: 'A', signal: { callId: 'x', code: 'BOGUS' } }], ['signal', { targetSlot: 'A', signal: { callId: 'bad id!', code: 'LONG_CALL' } }],
    ['signal', { targetSlot: 'A', signal: { callId: 'x', code: 'LONG_CALL', value: 'NaN' } }], ['signal', { targetSlot: 'A', signal: null }],
    ['agent/approve', { id: 'nope' }], ['simulate-report', { key: 'Y' }],
  ] as const) {
    const r = await post('/api/demo/' + p, body);
    expect(r.status, p + JSON.stringify(body)).toBe(400);
  }
  const ok = await post('/api/demo/signal', { targetSlot: 'A', signal: { callId: 'abc', code: 'LONG_CALL', value: 5, extra: 'victim@' } });
  expect(ok.status).toBe(204);
});

function openStream(query: string, port = 3121): Promise<{ status: number; chunks: string[]; destroy(): void }> {
  return new Promise((resolve, reject) => {
    const req = httpRequest({ host: '127.0.0.1', port, path: '/api/stream?' + query, headers: { host: 'localhost:' + port } }, (res) => {
      const chunks: string[] = [];
      res.setEncoding('utf8');
      res.on('data', (c) => chunks.push(c));
      res.on('error', () => {});
      resolve({ status: res.statusCode!, chunks, destroy: () => req.destroy() });
    });
    req.on('error', reject);
    req.end();
  });
}

test('SSE: bad params rejected; stream cap of 50 returns 500 UNAVAILABLE then recovers; abrupt close does not kill the server', async () => {
  for (const q of ['', 'deviceId=short&slot=A&role=phone', 'deviceId=device-sse-0001&slot=../&role=phone', 'deviceId=device-sse-0001&slot=A&role=admin']) {
    expect((await openStream(q)).status, q).toBe(400);
  }
  const open = [];
  for (let i = 0; i < 50; i++) open.push(await openStream('deviceId=device-sse-' + String(i).padStart(4, '0') + '&slot=A&role=phone'));
  expect(open.every((s) => s.status === 200)).toBe(true);
  const over = await openStream('deviceId=device-sse-over0&slot=A&role=phone');
  expect(over.status).toBe(500);
  open.forEach((s) => s.destroy());
  await new Promise((r) => setTimeout(r, 300));
  expect((await post('/api/demo/reset', {})).status).toBe(204);
  const again = await openStream('deviceId=device-sse-again&slot=A&role=phone');
  expect(again.status).toBe(200);
  again.destroy();
  expect((await send('/api/alerts', { method: 'GET' })).status).toBe(200);
});

test('SSE: one device id on many streams counts once in presence; control never counts', async () => {
  await post('/api/demo/reset', {});
  const s1 = await openStream('deviceId=device-pres-0001&slot=A&role=phone');
  const s2 = await openStream('deviceId=device-pres-0001&slot=A&role=phone');
  const c = await openStream('deviceId=device-pres-ctrl&slot=control&role=control');
  await new Promise((r) => setTimeout(r, 300));
  const last = c.chunks.join('').split('\n\n').filter((b) => b.includes('event: presence')).at(-1)!;
  expect(JSON.parse(last.split('data: ')[1]!).phones).toBe(1);
  [s1, s2, c].forEach((s) => s.destroy());
});

test('SSE wire format (contract section 5): event name = type, data = whole BusEvent, alert has id:, popup true for others', async () => {
  await post('/api/demo/reset', {});
  const s = await openStream('deviceId=device-wire-0001&slot=A&role=phone');
  const c = await openStream('deviceId=device-wire-ctrl&slot=control&role=control');
  const sim = await post('/api/demo/simulate-report', { key: 'X' });
  expect(sim.json).toMatchObject({ status: 'accepted', level: 'HIGH_RISK', notifiedDevices: 1 });
  await new Promise((r) => setTimeout(r, 300));
  const blocks = s.chunks.join('').split('\n\n').filter((b) => b.startsWith('id:') || b.includes('event:'));
  const alert = blocks.find((b) => b.includes('event: alert'))!;
  const lines = alert.split('\n');
  expect(lines[0]).toMatch(/^id: [0-9a-f-]{36}$/);
  expect(lines[1]).toBe('event: alert');
  const ev = JSON.parse(lines[2]!.slice('data: '.length));
  expect(ev).toMatchObject({ type: 'alert', popup: true, alert: { id: lines[0]!.slice(4), level: 'HIGH_RISK', masked: '09x xxx x001' } });
  expect(Object.keys(ev.alert).sort()).toEqual(['advice', 'createdAt', 'id', 'level', 'masked', 'scenarioId', 'type']);
  expect(blocks.some((b) => b.includes('event: trending'))).toBe(true);
  s.destroy();
  c.destroy();
});

test('server log holds no raw values after all of the above', async () => {
  expect(srv.log()).not.toMatch(RAW_RE);
  expect(off.log()).not.toMatch(RAW_RE);
  test.info().annotations.push({ type: 'server-log', description: JSON.stringify(srv.log().trim().slice(0, 300)) });
});
