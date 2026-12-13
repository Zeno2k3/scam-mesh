/* eslint-disable @typescript-eslint/no-explicit-any */
import { spawn, spawnSync, type ChildProcess } from 'node:child_process';
import { createServer, type Server } from 'node:http';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { BrowserContext, Page } from '@playwright/test';

export const here = dirname(fileURLToPath(import.meta.url));
export const repo = join(here, '..', '..');
export const harnessDir = join(here, 'dist', 'harness');
export const TSX = join(repo, 'node_modules', '.bin', 'tsx');
const WIN = process.platform === 'win32';
// On Windows .bin/tsx has no executable form: run tsx's CLI through node instead.
const TSX_CLI = join(repo, 'node_modules', 'tsx', 'dist', 'cli.mjs');

/** Fake fixtures from packages/core/src/seed.ts (X has 2 seed reporters, W has none). */
export const X = '0900 000 001';
export const W = '0900 000 002';
export const RAW_RE = /900[ .-]?000[ .-]?00[12]|12345674321|secret-note|victim@|pay\?x=1/;

export interface Srv {
  base: string;
  port: number;
  log(): string;
  stop(): Promise<void>;
}

/** Runs a script with tsx and resolves once it prints LISTENING. Captures stdout+stderr. */
export async function startNode(script: string, cwd: string, port: number, env: Record<string, string> = {}, ready = 'LISTENING'): Promise<Srv> {
  let buf = '';
  const proc: ChildProcess = spawn(WIN ? process.execPath : TSX, WIN ? [TSX_CLI, script] : [script], { cwd, detached: !WIN, env: { ...process.env, PORT: String(port), ...env } });
  proc.stdout!.on('data', (d) => (buf += d));
  proc.stderr!.on('data', (d) => (buf += d));
  const exited = new Promise<void>((r) => proc.once('exit', () => r()));
  const deadline = Date.now() + 20_000;
  while (!buf.includes(ready)) {
    if (proc.exitCode !== null) throw new Error('server exited: ' + buf);
    if (Date.now() > deadline) throw new Error('server start timeout: ' + buf);
    await new Promise((r) => setTimeout(r, 50));
  }
  return {
    base: `http://127.0.0.1:${port}`,
    port,
    log: () => buf,
    stop: async () => {
      try {
        // POSIX: kill the whole process group; Windows: kill the process tree.
        if (WIN) spawnSync('taskkill', ['/pid', String(proc.pid), '/T', '/F']);
        else process.kill(-proc.pid!, 'SIGKILL');
      } catch { /* already gone */ }
      await exited;
    },
  };
}

export const startApi = (port: number, env: Record<string, string> = {}) =>
  startNode(join(here, 'server.ts'), here, port, { STATIC_DIR: harnessDir, ...env });

/** Static-only server: the harness page with NO api behind it (simulates a dead/absent server). */
export async function startStaticOnly(port: number): Promise<{ base: string; requests: string[]; close(): Promise<void> }> {
  const requests: string[] = [];
  const server: Server = createServer((req, res) => {
    requests.push(req.url ?? '');
    const url = (req.url ?? '/').split('?')[0]!;
    if (url === '/entry.js') {
      res.writeHead(200, { 'content-type': 'text/javascript' }).end(readFileSync(join(harnessDir, 'entry.js')));
    } else if (url === '/' || url === '/index.html') {
      res.writeHead(200, { 'content-type': 'text/html' }).end(readFileSync(join(harnessDir, 'index.html')));
    } else {
      res.writeHead(404).end();
    }
  });
  await new Promise<void>((r) => server.listen(port, '127.0.0.1', r));
  return { base: `http://127.0.0.1:${port}`, requests, close: () => new Promise((r) => server.close(() => r())) };
}

export async function openWindow(ctx: BrowserContext, base: string, o: { device?: string; mode: 'local' | 'remote'; role?: 'phone' | 'control' }): Promise<Page> {
  const page = await ctx.newPage();
  const q = new URLSearchParams({ mode: o.mode, role: o.role ?? 'phone' });
  if (o.device) q.set('device', o.device);
  await page.goto(`${base}/?${q}`);
  await page.waitForFunction(() => (window as any).__sm);
  // presence is emitted once the bus is live (local: next microtask; remote: after the SSE stream registers)
  await waitEvent(page, 'presence');
  return page;
}

/** Waits (in the page) for an event of this type recorded after index `from`; returns it with its timestamp. */
export async function waitEvent(page: Page, type: string, opts: { from?: number; timeout?: number; match?: string } = {}) {
  const handle = await page.waitForFunction(
    ({ type, from, match }) => {
      const ev = (window as any).__sm.events as { t: number; e: any }[];
      for (let i = from; i < ev.length; i++) {
        const item = ev[i]!;
        if (item.e.type === type && (!match || new Function('e', 'return ' + match)(item.e))) return { i, ...item };
      }
      return null;
    },
    { type, from: opts.from ?? 0, match: opts.match ?? '' },
    { timeout: opts.timeout ?? 8000, polling: 5 },
  );
  return (await handle.jsonValue()) as { i: number; t: number; e: any };
}

export const evCount = (page: Page) => page.evaluate(() => (window as any).__sm.events.length as number);
export const events = (page: Page) => page.evaluate(() => (window as any).__sm.events as { t: number; e: any }[]);

export function report(page: Page, type: string, value: string, scenarioId = 'IMPERSONATE_POLICE') {
  return page.evaluate(
    async (a) => {
      const sm = (window as any).__sm;
      const t = sm.now();
      const result = await sm.bus.report(a);
      return { t, tDone: sm.now(), result };
    },
    { type, value, scenarioId },
  );
}

export const lookup = (page: Page, type: string, value: string) =>
  page.evaluate(([t, v]) => (window as any).__sm.bus.lookup(t, v), [type, value] as const);

export function call<T = unknown>(page: Page, fn: string, ...args: unknown[]) {
  return page.evaluate(
    async ([fn, args]) => {
      const bus = (window as any).__sm.bus;
      try {
        return { ok: true, value: await bus.demo[fn as string](...(args as unknown[])) } as any;
      } catch (e: any) {
        return { ok: false, code: e?.code, field: e?.field, message: String(e?.message ?? '') } as any;
      }
    },
    [fn, args] as const,
  ) as Promise<{ ok: boolean; value?: T; code?: string; field?: string; message?: string }>;
}

/** Control page resets and waits until every given page saw the reset event. */
export async function resetAll(control: Page, pages: Page[]) {
  const marks = await Promise.all(pages.map(evCount));
  await control.evaluate(() => (window as any).__sm.bus.demo.reset());
  await Promise.all(pages.map((p, i) => waitEvent(p, 'reset', { from: marks[i] })));
}

export function stats(xs: number[]) {
  const s = [...xs].sort((a, b) => a - b);
  const q = (p: number) => s[Math.min(s.length - 1, Math.ceil(p * s.length) - 1)]!;
  return { n: s.length, min: s[0]!, median: q(0.5), p90: q(0.9), max: s[s.length - 1]!, mean: s.reduce((a, b) => a + b, 0) / s.length };
}
