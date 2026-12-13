#!/usr/bin/env node
// SM-044 AC4: run a demo-like session against the real API, then grep everything it produced for raw values.
// Scans: server stdout/stderr, every HTTP response body, built web assets (apps/web/dist) and the repo's tracked-style output dirs.
import { spawn } from 'node:child_process';
import { readdirSync, readFileSync, statSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const port = Number(process.env.PII_SCAN_PORT ?? 3199);
const base = 'http://127.0.0.1:' + port;

/**
 * Matches name=value as a URL query/form parameter (also percent-encoded "x%3D1"): it must start the text or follow
 * one of ? & # quote whitespace (or the encoded %3F %26 &amp;), and must not run on into more value characters. Code such as "b=0,x=1/0" (comma before,
 * slash after) is not a parameter. Case-insensitive like URL hosts/keys are often normalised.
 */
function queryParam(name, value) {
  return new RegExp('(?:^|[?&#"\'\\s]|%3F|%26|&amp;)' + name + '(?:=|%3D)' + value + '(?![\\w./%-])', 'i');
}

// Fake values only. Each entry: [label, raw variants that must never appear anywhere].
const RAW = {
  phoneX: ['0900 000 001', '0900000001', '+84900000001', '900000001', '900 000 001'],
  phoneTyped: ['0912 345 678', '0912345678', '+84912345678', '912345678', '912 345 678'],
  bank: ['1903 6543 2100 12', '19036543210012'],
  // 'x=1' is the query of the fake URL. Matched as a query parameter (see queryParam), not as a bare substring:
  // minified jsQR (apps/web/dist) contains "x=1/0" (`var min = Infinity`), which is code, not a leaked value.
  url: ['evil-shop.example/pay', 'https://u:p@evil-shop.example/pay?x=1#f', queryParam('x', '1')],
  note: ['secret-note', 'victim@mail.example'],
};
const needles = Object.values(RAW).flat();
const found = (text, n) => (typeof n === 'string' ? text.includes(n) : n.test(text));
const show = (n) => (typeof n === 'string' ? JSON.stringify(n) : String(n));

const proc = spawn(join(root, 'node_modules/.bin/tsx'), ['server.ts'], {
  cwd: join(root, 'apps/api'),
  env: { ...process.env, PORT: String(port), DEMO_MODE: '1' },
  stdio: ['ignore', 'pipe', 'pipe'],
});
let serverLog = '';
proc.stdout.on('data', (d) => (serverLog += d));
proc.stderr.on('data', (d) => (serverLog += d));
const bodies = [];
const cleanup = () => proc.kill('SIGTERM');
process.on('exit', cleanup);

for (let i = 0; ; i++) {
  if (serverLog.includes('api listening')) break;
  if (proc.exitCode !== null || i > 100) { console.error('server did not start:\n' + serverLog); process.exit(2); }
  await new Promise((r) => setTimeout(r, 100));
}

async function call(path, body, device) {
  const res = await fetch(base + path, {
    method: body === undefined ? 'GET' : 'POST',
    headers: { 'content-type': 'application/json', ...(device ? { 'x-device-id': device } : {}) },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
  bodies.push(await res.text());
}

// SSE stream: collect what a phone and a control window receive during the session.
let sse = '';
const ac = new AbortController();
for (const role of ['phone', 'control']) {
  fetch(base + '/api/stream?deviceId=pii-sse-' + role + '&slot=A&role=' + role, { signal: ac.signal })
    .then(async (res) => { for await (const chunk of res.body) sse += Buffer.from(chunk).toString('utf8'); })
    .catch(() => {});
}
await new Promise((r) => setTimeout(r, 200));

// Demo-like session: seeded X lookup, three devices report X, typed values incl. a note full of raw data.
await call('/api/demo/reset', {});
await call('/api/lookup', { type: 'phone', value: '0900 000 001' });
for (const d of ['pii-device-1', 'pii-device-2', 'pii-device-3']) {
  await call('/api/reports', { type: 'phone', value: '+84 900 000 001', scenarioId: 'IMPERSONATE_POLICE', description: 'gọi từ 0900000001, chuyển 1903 6543 2100 12, secret-note victim@mail.example' }, d);
}
await call('/api/lookup', { type: 'phone', value: '0912 345 678' });
await call('/api/reports', { type: 'phone', value: '0912 345 678', scenarioId: 'OTHER' }, 'pii-device-4');
await call('/api/reports', { type: 'bank', value: '1903 6543 2100 12', scenarioId: 'IMPERSONATE_BANK' }, 'pii-device-4');
await call('/api/reports', { type: 'url', value: 'https://u:p@evil-shop.example/pay?x=1#f', scenarioId: 'ONLINE_SHOPPING' }, 'pii-device-4');
await call('/api/reports', { type: 'phone', value: 'not a phone secret-note victim@mail.example' }, 'pii-device-4'); // rejected input
await call('/api/lookup', { type: 'bank', value: 'bad 1903 6543 2100 12 secret-note' });
await call('/api/alerts');
await call('/api/trending');
await call('/api/demo/agent/run', {});
await new Promise((r) => setTimeout(r, 300));
ac.abort();
cleanup();
await new Promise((r) => proc.once('exit', r));

function walk(dir, out = []) {
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    if (f === 'node_modules') continue;
    if (statSync(p).isDirectory()) walk(p, out);
    else out.push(p);
  }
  return out;
}

const targets = [
  ['server log', serverLog],
  ['SSE stream', sse],
  ...bodies.map((b, i) => ['response #' + (i + 1), b]),
  ...(existsSync(join(root, 'apps/web/dist')) ? walk(join(root, 'apps/web/dist')).map((p) => [p.slice(root.length + 1), readFileSync(p, 'utf8')]) : []),
];
const hits = [];
for (const [name, text] of targets) for (const n of needles) if (found(text, n)) hits.push(name + ' contains ' + show(n));

// Negative control: the matcher must flag a planted raw value, otherwise a "0 hits" result means nothing.
// Same for the query-parameter needle: it must still catch the value in every form a leak would take, and ignore the minified code.
const qp = RAW.url[2];
const qpMust = ['/pay?x=1', '?x=1#f', 'a=2&x=1', '"x=1"', 'query x=1 end', 'x=1', '{"q":"x=1&y=2"}', 'x%3D1', '?X=1', 'pay%3Fx=1', 'pay%3Fx%3D1', 'a=2&amp;x=1'];
const qpMustNot = ['b=0,x=1/0,S=0', 'for(x=1;', 'var x=1.5', 'max=10', 'fox=12', 'x=10'];
if (qpMust.some((t) => !found(t, qp)) || qpMustNot.some((t) => found(t, qp))) {
  console.error('scan self-check failed (query-parameter needle)'); process.exit(3);
}
if (!needles.some((n) => found('leak ' + RAW.phoneX[1] + ' leak', n)) || sse.length === 0) {
  console.error('scan self-check failed (matcher blind or SSE stream empty)'); process.exit(3);
}
console.log('scanned: server log (' + serverLog.length + ' chars), ' + bodies.length + ' responses, ' + (targets.length - 2 - bodies.length) + ' web dist files, SSE ' + sse.length + ' chars');
if (hits.length) { console.error('PII FOUND:\n' + hits.join('\n')); process.exit(1); }
console.log('OK: 0 raw values found');
