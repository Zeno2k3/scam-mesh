#!/usr/bin/env node
// One-command demo launcher: ensures .env, builds apps/web, starts apps/api, prints window URLs.
import { spawn, spawnSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { existsSync, copyFileSync, readFileSync, writeFileSync } from 'node:fs';
import { createConnection } from 'node:net';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const envPath = join(root, '.env');
const port = Number(process.env.PORT ?? 3001);
const skipBuild = process.argv.includes('--no-build');

// 1. .env (never committed; gitignored)
if (!existsSync(envPath)) {
  copyFileSync(join(root, '.env.example'), envPath);
  console.log('[demo] created .env from .env.example');
}
let env = readFileSync(envPath, 'utf8');
if (!/^INDICATOR_PEPPER=\S+/m.test(env)) {
  const pepper = randomBytes(32).toString('hex');
  env = /^INDICATOR_PEPPER=.*$/m.test(env)
    ? env.replace(/^INDICATOR_PEPPER=.*$/m, 'INDICATOR_PEPPER=' + pepper)
    : env + '\nINDICATOR_PEPPER=' + pepper + '\n';
  writeFileSync(envPath, env);
  console.log('[demo] generated random INDICATOR_PEPPER in .env');
}

// 2. Port check
const busy = await new Promise((res) => {
  const s = createConnection({ port, host: '127.0.0.1' });
  s.once('connect', () => { s.destroy(); res(true); });
  s.once('error', () => res(false));
});
if (busy) {
  console.error('[demo] port ' + port + ' is busy. Free it or run: PORT=3002 pnpm demo (see runbook-demo.md)');
  process.exit(1);
}

// 3. Build web
if (!skipBuild) {
  console.log('[demo] building apps/web ...');
  const b = spawnSync('pnpm', ['--filter', '@scam-mesh/web', 'build'], { cwd: root, stdio: 'inherit' });
  if (b.status !== 0) { console.error('[demo] web build failed'); process.exit(b.status ?? 1); }
}

// 4. Start API (serves web/dist same-origin, 127.0.0.1 only)
const api = spawn('pnpm', ['--filter', '@scam-mesh/api', 'start'], {
  cwd: root,
  stdio: ['ignore', 'inherit', 'inherit'],
  env: { ...process.env, PORT: String(port), DEMO_MODE: '1' },
});
const stop = () => { api.kill('SIGTERM'); };
process.on('SIGINT', stop);
process.on('SIGTERM', stop);
api.on('exit', (code) => process.exit(code ?? 0));

// 5. Wait for readiness, then print URLs
const base = 'http://127.0.0.1:' + port;
for (let i = 0; i < 60; i++) {
  try { const r = await fetch(base + '/api/alerts'); if (r.ok) break; } catch { /* server not ready yet */ }
  await new Promise((r) => setTimeout(r, 500));
}
console.log(`
[demo] ready (DEMO_MODE=1, bound to 127.0.0.1 only)
  Phone A  (local)  : ${base}/?device=A
  Phone B  (local)  : ${base}/?device=B
  Control  (local)  : ${base}/?view=control
  Phone A  (remote) : ${base}/?device=A&mode=remote
  Phone B  (remote) : ${base}/?device=B&mode=remote
  Control  (remote) : ${base}/?view=control&mode=remote
  Reset             : curl -X POST ${base}/api/demo/reset
Ctrl+C to stop.
`);
