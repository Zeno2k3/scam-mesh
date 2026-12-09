/* eslint-disable @typescript-eslint/no-explicit-any */
// Break-it tests in a real browser: lost connections, dead server, corrupt state, races with reset.
import { expect, test } from '@playwright/test';
import { W, X, call, evCount, events, lookup, openWindow, report, startApi, startStaticOnly, waitEvent } from '../lib.ts';

test.describe('remote: SSE loss and server restart', () => {
  test('missed alert is recovered after reconnect: delivered once, popup for the non-reporter, none duplicated', async ({ browser }) => {
    const srv = await startApi(3131);
    try {
      const ctx = await browser.newContext();
      const a = await openWindow(ctx, srv.base, { device: 'A', mode: 'remote' });
      const b = await openWindow(ctx, srv.base, { device: 'B', mode: 'remote' });
      // B cannot reconnect: block the stream, then cut the live one
      await b.route('**/api/stream*', (route) => route.abort());
      await fetch(srv.base + '/__test/drop');
      await waitEvent(a, 'presence', { match: 'e.phones===1' }); // server saw B go away
      const mb = await evCount(b);
      await report(a, 'phone', X); // alert happens while B is offline
      await b.waitForTimeout(1500);
      expect((await events(b)).slice(mb).filter((x) => x.e.type === 'alert')).toHaveLength(0);
      const tUp = Date.now();
      await b.unroute('**/api/stream*');
      const got = await waitEvent(b, 'alert', { from: mb, timeout: 8000 });
      const recoverMs = Date.now() - tUp;
      expect(got.e.alert.masked).toBe('09x xxx x001');
      await b.waitForTimeout(1500);
      expect((await events(b)).slice(mb).filter((x) => x.e.type === 'alert')).toHaveLength(1);
      test.info().annotations.push({ type: 'recover-ms', description: String(recoverMs) });
      // live path works again afterwards
      const mb2 = await evCount(b);
      await call(await openWindow(ctx, srv.base, { mode: 'remote', role: 'control' }), 'reset');
      await waitEvent(b, 'reset', { from: mb2 });
    } finally {
      await srv.stop();
    }
  });

  test('server killed and restarted: windows reconnect by themselves and alerts flow again; calls fail with UNAVAILABLE meanwhile', async ({ browser }) => {
    let srv = await startApi(3132);
    const errors: string[] = [];
    try {
      const ctx = await browser.newContext();
      const a = await openWindow(ctx, srv.base, { device: 'A', mode: 'remote' });
      const b = await openWindow(ctx, srv.base, { device: 'B', mode: 'remote' });
      for (const p of [a, b]) p.on('pageerror', (e) => errors.push(e.message));
      await srv.stop();
      const down = await a.evaluate(async () => {
        try { await (window as any).__sm.bus.lookup('phone', '0900000001'); return 'resolved'; } catch (e: any) { return { code: e.code, msg: String(e.message ?? '') }; }
      });
      expect(down).toMatchObject({ code: 'UNAVAILABLE' });
      await a.waitForTimeout(2500); // several retry cycles against a dead port
      srv = await startApi(3132);
      const t0 = Date.now();
      await waitEvent(a, 'presence', { from: await evCount(a) - 0, match: 'e.phones===2', timeout: 10_000 });
      const reconnectMs = Date.now() - t0;
      const mb = await evCount(b);
      const r = await report(a, 'phone', X);
      expect(r.result.level).toBe('HIGH_RISK');
      const al = await waitEvent(b, 'alert', { from: mb });
      expect(al.t - r.t).toBeLessThan(5000);
      test.info().annotations.push({ type: 'reconnect-ms', description: String(reconnectMs) });
      expect(errors).toEqual([]);
    } finally {
      await srv.stop();
    }
  });

  test('remote mode against a dead server: calls reject UNAVAILABLE, no uncaught page errors, UI thread alive', async ({ browser }) => {
    const dead = await startStaticOnly(3133);
    const errors: string[] = [];
    try {
      const ctx = await browser.newContext();
      const page = await ctx.newPage();
      page.on('pageerror', (e) => errors.push(e.message));
      await page.goto(dead.base + '/?mode=remote&device=A');
      await page.waitForFunction(() => (window as any).__sm);
      await page.waitForTimeout(3500);
      const r = await page.evaluate(async () => {
        const out: string[] = [];
        const bus = (window as any).__sm.bus;
        for (const f of [() => bus.lookup('phone', '0900000001'), () => bus.report({ type: 'phone', value: '0900000001', scenarioId: 'OTHER' }), () => bus.alerts(), () => bus.trending(), () => bus.demo.reset()]) {
          try { await f(); out.push('ok'); } catch (e: any) { out.push(e.code); }
        }
        return out;
      });
      expect(r).toEqual(Array(5).fill('UNAVAILABLE'));
      expect(errors).toEqual([]);
    } finally {
      await dead.close();
    }
  });
});

test.describe('local: independence from the server (AC3)', () => {
  test('?mode=local runs the whole flow with a server that does not exist, and makes no /api request', async ({ browser }) => {
    const stat = await startStaticOnly(3134);
    try {
      const ctx = await browser.newContext();
      const a = await openWindow(ctx, stat.base, { device: 'A', mode: 'local' });
      const b = await openWindow(ctx, stat.base, { device: 'B', mode: 'local' });
      const mb = await evCount(b);
      const r = await report(a, 'phone', X);
      await waitEvent(b, 'alert', { from: mb });
      expect(r.result.level).toBe('HIGH_RISK');
      // default (no ?mode) is also local
      const d = await ctx.newPage();
      await d.goto(stat.base + '/?device=C');
      await d.waitForFunction(() => (window as any).__sm);
      expect(await lookup(d, 'phone', X)).toMatchObject({ level: 'HIGH_RISK' });
      // garbage mode falls back to local
      const g = await ctx.newPage();
      await g.goto(stat.base + '/?device=D&mode=%27%22%3Cscript%3E');
      await g.waitForFunction(() => (window as any).__sm);
      expect(await lookup(g, 'phone', X)).toMatchObject({ level: 'HIGH_RISK' });
      expect(stat.requests.filter((u) => u.startsWith('/api'))).toEqual([]);
    } finally {
      await stat.close();
    }
  });

  test('corrupt or foreign-schema localStorage state does not break the bus', async ({ browser }) => {
    const stat = await startStaticOnly(3135);
    try {
      for (const bad of ['{not json', '', '{}', '[]', 'null', '"str"', '{"indicators":{},"alerts":[],"reports":[],"proposal":null}', '{"generation":1}']) {
        const ctx = await browser.newContext();
        const a = await openWindow(ctx, stat.base, { device: 'A', mode: 'local' });
        await a.evaluate((v) => localStorage.setItem('sm.state', v), bad);
        const out = await a.evaluate(async () => {
          const bus = (window as any).__sm.bus;
          const res: any = {};
          for (const [k, f] of Object.entries<any>({ lookup: () => bus.lookup('phone', '0900000001'), report: () => bus.report({ type: 'phone', value: '0900000001', scenarioId: 'OTHER' }), alerts: () => bus.alerts(), trending: () => bus.trending() })) {
            try { await f(); res[k] = 'ok'; } catch (e: any) { res[k] = (e?.code ?? e?.name) + ':' + String(e?.message ?? '').slice(0, 60); }
          }
          return res;
        });
        expect.soft(out, 'stored=' + JSON.stringify(bad)).toEqual({ lookup: 'ok', report: 'ok', alerts: 'ok', trending: 'ok' });
        await ctx.close();
      }
    } finally {
      await stat.close();
    }
  });
});

for (const mode of ['local', 'remote'] as const) {
  test(`${mode}: reports racing with reset never reject and leave a readable state`, async ({ browser }) => {
    const srv = mode === 'remote' ? await startApi(3136) : undefined;
    const stat = mode === 'local' ? await startStaticOnly(3137) : undefined;
    const base = (srv ?? stat)!.base;
    try {
      const ctx = await browser.newContext();
      const a = await openWindow(ctx, base, { device: 'A', mode });
      const b = await openWindow(ctx, base, { device: 'B', mode });
      const c = await openWindow(ctx, base, { mode, role: 'control' });
      const errors: string[] = [];
      for (const p of [a, b, c]) p.on('pageerror', (e) => errors.push(e.message));
      for (let i = 0; i < 15; i++) {
        const out = await Promise.all([
          report(a, 'phone', W).then(() => 'ok', (e) => 'ERR ' + e),
          report(b, 'phone', W).then(() => 'ok', (e) => 'ERR ' + e),
          call(c, 'reset').then((r) => (r.ok ? 'ok' : 'ERR ' + r.code)),
        ]);
        expect(out, 'iteration ' + i).toEqual(['ok', 'ok', 'ok']);
      }
      const l = await lookup(a, 'phone', X);
      expect(['SUSPICIOUS', 'HIGH_RISK']).toContain(l.level);
      // final reset leaves the exact seed
      await call(c, 'reset');
      await a.waitForTimeout(300);
      expect(await lookup(a, 'phone', X)).toMatchObject({ level: 'SUSPICIOUS', reportCount: '1-2' });
      expect(await lookup(a, 'phone', W)).toMatchObject({ level: 'UNKNOWN' });
      expect(await a.evaluate(() => (window as any).__sm.bus.alerts())).toHaveLength(0);
      expect(errors).toEqual([]);
    } finally {
      await srv?.stop();
      await stat?.close();
    }
  });
}
