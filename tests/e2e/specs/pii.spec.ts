// The real apps/api/server.ts + the built apps/web/dist: scan HTML, JS and server output for raw values.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from '@playwright/test';
import { RAW_RE, repo, startNode, type Srv } from '../lib.ts';

let srv: Srv;
test.beforeAll(async () => {
  srv = await startNode('server.ts', join(repo, 'apps', 'api'), 3141, { DEMO_MODE: '1' }, 'api listening');
});
test.afterAll(async () => srv.stop());

const H = { 'content-type': 'application/json', 'x-device-id': 'device-pii-0001' };
const SECRET = 'secret-note victim@mail 0900 000 001';

test('real server serves the SPA and API on one origin; HTML has no raw values or inline secrets', async () => {
  const html = await (await fetch(srv.base + '/')).text();
  expect(html).toContain('<div id="root">');
  expect(html).not.toMatch(RAW_RE);
  const deep = await fetch(srv.base + '/some/spa/route');
  expect(deep.status).toBe(200); // SPA fallback
  expect(await deep.text()).toContain('<div id="root">');
  expect((await fetch(srv.base + '/api/missing')).status).toBe(404);
});

test('hostile traffic leaves no raw value in server output', async () => {
  const bodies = [
    { type: 'phone', value: '0900 000 001', scenarioId: 'IMPERSONATE_POLICE', description: SECRET },
    { type: 'bank', value: '1234 5674 321', scenarioId: 'OTHER' },
    { type: 'url', value: 'https://u:p@evil-shop.example/pay?x=1#f', scenarioId: 'ONLINE_SHOPPING' },
    { type: 'phone', value: SECRET, scenarioId: 'OTHER' },
  ];
  for (const b of bodies) {
    for (const path of ['/api/reports', '/api/lookup']) {
      const r = await fetch(srv.base + path, { method: 'POST', headers: H, body: JSON.stringify(b) });
      expect(r.status).toBeLessThan(500);
      expect(await r.text()).not.toMatch(/secret-note|victim@|u:p@|pay\?x=1/);
    }
  }
  await fetch(srv.base + '/api/lookup?value=0900000001&phone=0900000001', { method: 'POST', headers: H, body: '{"type":"phone","value":"0900000001"}' });
  await fetch(srv.base + '/api/stream?deviceId=' + encodeURIComponent(SECRET) + '&slot=A&role=phone');
  expect(srv.log()).not.toMatch(RAW_RE);
  expect(srv.log()).not.toMatch(/secret-note|victim@|u:p@/);
  test.info().annotations.push({ type: 'server-output', description: JSON.stringify(srv.log().trim()) });
});

test('built web assets: scan dist for raw demo values (observation)', async () => {
  const dist = join(repo, 'apps', 'web', 'dist');
  const files: string[] = [];
  const walk = (d: string) => readdirSync(d).forEach((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : files.push(join(d, f))));
  walk(dist);
  const hits = files.filter((f) => /\.(html|js|css|map)$/.test(f) && RAW_RE.test(readFileSync(f, 'utf8')));
  test.info().annotations.push({ type: 'dist-files', description: files.map((f) => f.slice(dist.length)).join(', ') });
  expect(hits).toEqual([]);
});
