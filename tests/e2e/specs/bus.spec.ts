/* eslint-disable @typescript-eslint/no-explicit-any */
// SM-7 browser acceptance: two real windows (same origin, same profile) per mode. Contract: demo-contract.md sections 3-5.
import { expect, test, type BrowserContext } from '@playwright/test';
import { writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import {
  W, X, RAW_RE, call, evCount, events, here, lookup, openWindow, report, resetAll, startApi, startStaticOnly, stats, waitEvent,
  type Srv,
} from '../lib.ts';
import { DEFAULT_AGENT_STEP_MS } from '../../../packages/core/src/agent.ts';

const perf: Record<string, unknown> = {};

for (const mode of ['local', 'remote'] as const) {
  test.describe(`bus in a real browser: ${mode}`, () => {
    let srv: Srv | undefined;
    let stat: Awaited<ReturnType<typeof startStaticOnly>> | undefined;
    let base: string;
    let ctx: BrowserContext;

    test.beforeAll(async () => {
      if (mode === 'remote') {
        srv = await startApi(3111);
        base = srv.base;
      } else {
        // local mode is served by a static server with NO api behind it: proves it needs no server (AC3)
        stat = await startStaticOnly(3112);
        base = stat.base;
      }
    });
    test.afterAll(async () => {
      await srv?.stop();
      await stat?.close();
      mkdirSync(join(here, 'dist'), { recursive: true });
      writeFileSync(join(here, 'dist', `perf-${mode}.json`), JSON.stringify(perf[mode] ?? null, null, 2));
    });
    test.beforeEach(async ({ browser }) => {
      // remote state lives in the server: start every test from the seed
      if (srv) await fetch(`${srv.base}/api/demo/reset`, { method: 'POST' });
      ctx = await browser.newContext();
    });
    test.afterEach(async () => ctx.close());

    test('seed: X suspicious, W unknown, all formats of X agree', async () => {
      const a = await openWindow(ctx, base, { device: 'A', mode });
      const lx = await lookup(a, 'phone', X);
      expect(lx).toMatchObject({ level: 'SUSPICIOUS', reportCount: '1-2', scenarioId: 'IMPERSONATE_POLICE', masked: '09x xxx x001' });
      expect(await lookup(a, 'phone', '+84 900 000 001')).toEqual(lx);
      expect(await lookup(a, 'phone', '84900000001')).toEqual(lx);
      expect(await lookup(a, 'phone', W)).toMatchObject({ level: 'UNKNOWN', reportCount: '0', scenarioId: null, lastReportedAt: null });
    });

    test('A and B are two devices; control is not counted in presence', async () => {
      const a = await openWindow(ctx, base, { device: 'A', mode });
      const b = await openWindow(ctx, base, { device: 'B', mode });
      const c = await openWindow(ctx, base, { mode, role: 'control' });
      const ida = await a.evaluate(() => (window as any).__sm.device.deviceId);
      const idb = await b.evaluate(() => (window as any).__sm.device.deviceId);
      expect(ida).not.toBe(idb);
      await waitEvent(a, 'presence', { match: 'e.phones===2' });
      const pc = await events(c);
      expect(pc.filter((x) => x.e.type === 'presence').at(-1)!.e.phones).toBe(2);
      // reload keeps the deviceId
      await b.reload();
      await b.waitForFunction(() => (window as any).__sm);
      expect(await b.evaluate(() => (window as any).__sm.device.deviceId)).toBe(idb);
      // closing B drops presence to 1
      await b.close();
      await waitEvent(a, 'presence', { match: 'e.phones===1', timeout: 8000 });
    });

    test('A reports X -> B gets alert within 5s with popup, A has no popup; lookup is HIGH_RISK; alert fires once', async () => {
      const a = await openWindow(ctx, base, { device: 'A', mode });
      const b = await openWindow(ctx, base, { device: 'B', mode });
      const ma = await evCount(a), mb = await evCount(b);
      const r = await report(a, 'phone', X);
      expect(r.result).toMatchObject({ status: 'accepted', level: 'HIGH_RISK', masked: '09x xxx x001' });
      expect(r.result.hashPrefix).toMatch(/^[0-9a-f]{8}$/);
      expect(r.result.notifiedDevices).toBe(1);
      const ab = await waitEvent(b, 'alert', { from: mb });
      expect(ab.t - r.t).toBeLessThan(5000);
      expect(ab.e.popup).toBe(true);
      expect(ab.e.alert).toMatchObject({ level: 'HIGH_RISK', masked: '09x xxx x001', scenarioId: 'IMPERSONATE_POLICE', type: 'phone' });
      const aa = await waitEvent(a, 'alert', { from: ma });
      expect(aa.e.popup).toBe(false);
      await waitEvent(b, 'trending', { from: mb });
      // duplicate from the same device: no second alert
      const again = await report(a, 'phone', '+84900000001');
      expect(again.result.status).toBe('duplicate');
      await a.waitForTimeout(500);
      const alertsB = (await events(b)).filter((x) => x.e.type === 'alert');
      expect(alertsB).toHaveLength(1);
      expect((await a.evaluate(() => (window as any).__sm.bus.alerts())).length).toBe(1);
      expect(await lookup(b, 'phone', X)).toMatchObject({ level: 'HIGH_RISK', reportCount: '3-10' });
    });

    test('reload of B after the alert does not pop it up again; alerts() still lists it', async () => {
      const a = await openWindow(ctx, base, { device: 'A', mode });
      const b = await openWindow(ctx, base, { device: 'B', mode });
      await report(a, 'phone', X);
      await waitEvent(b, 'alert');
      await b.reload();
      await b.waitForFunction(() => (window as any).__sm);
      await b.waitForTimeout(1200);
      expect((await events(b)).filter((x) => x.e.type === 'alert' && x.e.popup)).toHaveLength(0);
      expect((await b.evaluate(() => (window as any).__sm.bus.alerts())).length).toBe(1);
    });

    test('concurrent reports from 3 windows on W: exactly one alert, final level HIGH_RISK (no lost update)', async () => {
      const pages = await Promise.all(['A', 'B', 'C'].map((d) => openWindow(ctx, base, { device: d, mode })));
      const control = await openWindow(ctx, base, { mode, role: 'control' });
      for (let i = 0; i < 30; i++) {
        await resetAll(control, pages);
        const marks = await Promise.all(pages.map(evCount));
        const results = await Promise.all(pages.map((p) => report(p, 'phone', W)));
        expect(results.every((r) => r.result.status === 'accepted')).toBe(true);
        await pages[0]!.waitForTimeout(400);
        const counts = await Promise.all(pages.map(async (p, k) => (await events(p)).slice(marks[k]).filter((x) => x.e.type === 'alert').length));
        // every window sees exactly one alert event for the single transition
        expect(counts, 'alert events per window, iteration ' + i).toEqual([1, 1, 1]);
        expect(await lookup(control, 'phone', W)).toMatchObject({ level: 'HIGH_RISK', reportCount: '3-10' });
        const alerts = await control.evaluate(() => (window as any).__sm.bus.alerts());
        expect(alerts.filter((a: any) => a.masked === '09x xxx x002')).toHaveLength(1);
      }
    });

    test('demo.call is routed only to the slot; signal likewise', async () => {
      const a = await openWindow(ctx, base, { device: 'A', mode });
      const b = await openWindow(ctx, base, { device: 'B', mode });
      const c = await openWindow(ctx, base, { mode, role: 'control' });
      const [ma, mb] = await Promise.all([evCount(a), evCount(b)]);
      const r = await call<{ callId: string }>(c, 'call', 'B', 'X');
      expect(r.ok).toBe(true);
      const inc = await waitEvent(b, 'call.incoming', { from: mb });
      expect(inc.e.call).toMatchObject({ masked: '09x xxx x001', level: 'SUSPICIOUS', callId: r.value!.callId });
      const sg = await call(c, 'signal', 'B', { callId: r.value!.callId, code: 'KW_OTP_REQUEST' });
      expect(sg.ok).toBe(true);
      await waitEvent(b, 'call.signal', { from: mb });
      await a.waitForTimeout(400);
      expect((await events(a)).slice(ma).filter((x) => x.e.type.startsWith('call.'))).toHaveLength(0);
      const bad = await call(c, 'signal', 'B', { callId: 'x', code: 'NOPE' });
      expect(bad).toMatchObject({ ok: false, code: 'INVALID_INPUT' });
    });

    test('reset: all windows get reset, state returns to seed within 10s; stale agent run is cancelled', async () => {
      const a = await openWindow(ctx, base, { device: 'A', mode });
      const b = await openWindow(ctx, base, { device: 'B', mode });
      const c = await openWindow(ctx, base, { mode, role: 'control' });
      await report(a, 'phone', X);
      await waitEvent(b, 'alert');
      // start agent, reset in the middle
      const mc = await evCount(c);
      await call(c, 'runAgent');
      await waitEvent(c, 'agent.step', { from: mc });
      const t0 = Date.now();
      await resetAll(c, [a, b, c]);
      expect(Date.now() - t0).toBeLessThan(10_000);
      expect(await lookup(a, 'phone', X)).toMatchObject({ level: 'SUSPICIOUS', reportCount: '1-2' });
      expect(await a.evaluate(() => (window as any).__sm.bus.alerts())).toHaveLength(0);
      // Wait past the moment the cancelled run would have proposed: 3 more steps after step 1.
      // Remote: tests/e2e/server.ts uses AGENT_STEP_MS (default 300 ms). Local: the harness bus uses
      // DEFAULT_AGENT_STEP_MS from packages/core (3000 ms since E4), so 2.5 s proved nothing there.
      const stepMs = mode === 'remote' ? Number(process.env.AGENT_STEP_MS ?? 300) : DEFAULT_AGENT_STEP_MS;
      const mAfter = await evCount(c);
      await c.waitForTimeout(3 * stepMs + 1500);
      const tr = await c.evaluate(() => (window as any).__sm.bus.trending());
      expect(tr.proposals, 'proposal must not appear after reset').toHaveLength(0);
      const late = (await events(c)).slice(mAfter).filter((x) => x.e.type === 'agent.step' || (x.e.type === 'trending' && x.e.trending.proposals.length > 0));
      expect(late, 'no step or proposal from the cancelled run').toEqual([]);
      // after reset, the same device can report again and alert again (seen/own caches cleared)
      const mb = await evCount(b);
      await report(a, 'phone', X);
      const again = await waitEvent(b, 'alert', { from: mb });
      expect(again.e.popup).toBe(true);
    });

    test('agent: 4 steps within 20s, evidence only on control, then 1 AI_PROPOSED; approve -> APPROVED; no alert, no risk change', async () => {
      const a = await openWindow(ctx, base, { device: 'A', mode });
      const c = await openWindow(ctx, base, { mode, role: 'control' });
      const [ma, mc] = await Promise.all([evCount(a), evCount(c)]);
      const t0 = Date.now();
      await call(c, 'runAgent');
      await call(c, 'runAgent'); // second call while running is ignored
      await waitEvent(c, 'agent.step', { from: mc, match: 'e.step.step===4', timeout: 20_000 });
      const ev = (await events(c)).slice(mc).filter((x) => x.e.type === 'agent.step');
      expect(ev.map((x) => x.e.step.step)).toEqual([1, 2, 3, 4]);
      const evA = (await events(a)).slice(ma).filter((x) => x.e.type === 'agent.step');
      expect(evA.every((x) => x.e.step.evidence === undefined)).toBe(true);
      expect(ev.some((x) => x.e.step.evidence)).toBe(true);
      const tr = await waitEvent(c, 'trending', { from: mc, match: 'e.trending.proposals.length===1', timeout: 20_000 });
      expect(Date.now() - t0).toBeLessThan(20_000);
      expect(tr.e.trending.proposals[0].status).toBe('AI_PROPOSED');
      await call(c, 'approveProposal', tr.e.trending.proposals[0].id);
      await waitEvent(c, 'trending', { from: mc, match: 'e.trending.proposals[0]&&e.trending.proposals[0].status==="APPROVED"' });
      expect((await events(a)).filter((x) => x.e.type === 'alert')).toHaveLength(0);
      expect(await lookup(a, 'phone', X)).toMatchObject({ level: 'SUSPICIOUS' });
      expect(await call(c, 'approveProposal', 'nope')).toMatchObject({ ok: false, code: 'INVALID_INPUT' });
    });

    test('invalid input yields codes without echoing the value', async () => {
      const a = await openWindow(ctx, base, { device: 'A', mode });
      const res = await a.evaluate(async () => {
        const bus = (window as any).__sm.bus;
        const out: any[] = [];
        for (const [type, value] of [['phone', 'victim@secret-note'], ['bank', '12ab'], ['url', 'not a url secret-note'], ['x', '0900000001'], ['phone', 123 as any]]) {
          try { await bus.lookup(type, value); out.push('no error'); } catch (e: any) { out.push({ code: e.code, field: e.field, msg: String(e.message ?? '') }); }
        }
        try { await bus.report({ type: 'phone', value: '0900000001', scenarioId: 'NOPE' }); } catch (e: any) { out.push({ code: e.code, field: e.field, msg: String(e.message ?? '') }); }
        try { await bus.report({ type: 'phone', value: '0900000001', scenarioId: 'OTHER', description: 'x'.repeat(501) }); } catch (e: any) { out.push({ code: e.code, field: e.field }); }
        return out;
      });
      expect(JSON.stringify(res)).not.toMatch(RAW_RE);
      expect(res.map((r: any) => r.code)).toEqual(['INVALID_VALUE', 'INVALID_VALUE', 'INVALID_VALUE', 'INVALID_INPUT', 'INVALID_VALUE', 'INVALID_INPUT', 'INVALID_INPUT']);
    });

    test('PII: nothing raw in storage, events or (remote) network responses', async () => {
      const a = await openWindow(ctx, base, { device: 'A', mode });
      const b = await openWindow(ctx, base, { device: 'B', mode });
      const bodies: string[] = [];
      a.on('response', async (r) => { try { bodies.push(await r.text()); } catch { /* streaming */ } });
      await report(a, 'phone', X, 'IMPERSONATE_POLICE');
      await a.evaluate(() => (window as any).__sm.bus.report({ type: 'bank', value: '1234 5674 321', scenarioId: 'OTHER', description: 'secret-note victim@mail' }));
      await a.evaluate(() => (window as any).__sm.bus.report({ type: 'url', value: 'https://evil-shop.example/pay?x=1', scenarioId: 'ONLINE_SHOPPING' }));
      await waitEvent(b, 'alert');
      await a.waitForTimeout(500);
      const dump = JSON.stringify({
        local: await a.evaluate(() => JSON.stringify({ ...localStorage })),
        evA: await events(a),
        evB: await events(b),
        bodies,
      });
      expect(dump).not.toMatch(RAW_RE);
      if (srv) expect(srv.log()).not.toMatch(RAW_RE);
    });

    test(`time-to-alert x10 (${mode})`, async () => {
      const a = await openWindow(ctx, base, { device: 'A', mode });
      const b = await openWindow(ctx, base, { device: 'B', mode });
      const c = await openWindow(ctx, base, { mode, role: 'control' });
      const deltas: number[] = [], fromCreated: number[] = [], apiMs: number[] = [];
      for (let i = 0; i < 10; i++) {
        await resetAll(c, [a, b, c]);
        const mb = await evCount(b);
        const r = await report(a, 'phone', X);
        const ab = await waitEvent(b, 'alert', { from: mb });
        deltas.push(ab.t - r.t);
        fromCreated.push(ab.t - ab.e.alert.createdAt);
        apiMs.push(r.tDone - r.t);
      }
      perf[mode] = { timeToAlertMs: { raw: deltas.map((x) => +x.toFixed(1)), ...stats(deltas) }, sinceCreatedAtMs: stats(fromCreated), reportCallMs: stats(apiMs) };
      expect(stats(deltas).max).toBeLessThan(5000);
    });
  });
}
