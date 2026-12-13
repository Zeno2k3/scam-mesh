/* eslint-disable @typescript-eslint/no-explicit-any */
// E4 (SM-055 / SM-056 / SM-057) browser acceptance on the REAL built web app served by the REAL apps/api server,
// i.e. what "pnpm demo" runs (DEMO_MODE=1, default 3000 ms agent step). Two phone windows + the control page,
// 960 x 1000 like one half of a split projector screen. Runs in ?mode=remote and ?mode=local.
// Needs a fresh web build first:  pnpm --filter @scam-mesh/web build
// Optional screenshots (never commit them): E4_SHOTS=/some/tmp/dir npx playwright test specs/e4.spec.ts
// Sources: prototype/docs/product/specs/E4-ai-in-demo.md (3.3, 4.5-4.7, 5.4), prototype/docs/design/demo-screens.md 8.5.
import { expect, test, type BrowserContext, type Locator, type Page } from '@playwright/test';
import { existsSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { repo, startNode, type Srv } from '../lib.ts';

const PORT = 3151;
const VIEW = { width: 960, height: 1000 };
const SHOTS = process.env.E4_SHOTS;
const R = {
  auth: 'Người gọi tự xưng cơ quan chức năng và đe dọa',
  secrecy: 'Người gọi yêu cầu giữ bí mật',
  money: 'Người gọi giục chuyển tiền gấp',
  voice: 'Giọng nói có dấu hiệu tổng hợp (mô phỏng)',
};
const RULES_LABEL = 'Đánh giá hành vi (luật v0) · Tín hiệu cuộc gọi: mô phỏng';
const VOICE_TEXT = 'Giọng nói: có dấu hiệu tổng hợp (90%)';
const SIM_CHIP = 'MÔ PHỎNG — kết quả dựng sẵn theo kịch bản';
const PENDING = 'Kịch bản mới · AI đề xuất · chờ kiểm duyệt';
const APPROVED = '✓ Kịch bản mới · AI đề xuất · đã kiểm duyệt';
// design 8.0 forbidden copy; "deepfake" must never be shown on a phone (spec E4 section 6)
const FORBIDDEN = ['AI đang phân tích', 'agent vừa phát hiện', 'kết quả thật', 'phát hiện deepfake', 'đây là giọng giả', 'giọng thật'];

let srv: Srv;
test.beforeAll(async () => {
  const dist = join(repo, 'apps', 'web', 'dist', 'index.html');
  if (!existsSync(dist)) throw new Error('apps/web/dist missing: run "pnpm --filter @scam-mesh/web build" first');
  const age = Date.now() - statSync(dist).mtimeMs;
  if (age > 6 * 3600_000) console.warn('[e4] apps/web/dist is ' + Math.round(age / 60000) + ' min old: rebuild if the UI changed');
  srv = await startNode('server.ts', join(repo, 'apps', 'api'), PORT, { DEMO_MODE: '1' }, 'api listening');
  if (SHOTS) mkdirSync(SHOTS, { recursive: true });
});
test.afterAll(async () => srv?.stop());

async function shot(page: Page, name: string) {
  if (SHOTS) await page.screenshot({ path: join(SHOTS, name + '.png') });
}

/** The element at the centre of the locator's box is the locator itself (or inside it): nothing covers it. */
async function notCovered(l: Locator) {
  await expect(l).toBeVisible();
  const ok = await l.evaluate((el) => {
    const r = el.getBoundingClientRect();
    const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    return !!hit && (hit === el || el.contains(hit));
  });
  expect(ok, 'element must not be covered').toBe(true);
}

// BUG-E4-02 (fixed): scripts/demo.mjs and runbook-demo.md used to print "?role=control"; App.tsx only knows "?view=control".
test('BUG-E4-02: the Control URL printed by "pnpm demo" opens the control page', async ({ browser }) => {
  const script = readFileSync(join(repo, 'scripts', 'demo.mjs'), 'utf8');
  const printed = /Control\s+\(remote\)\s*:\s*\$\{base\}(\/\?\S+)/.exec(script)?.[1];
  expect(printed, 'demo.mjs must print a remote Control URL').toBeTruthy();
  const runbook = readFileSync(join(repo, 'prototype', 'docs', 'devops', 'runbook-demo.md'), 'utf8');
  expect(runbook).toContain('/?view=control');
  const ctx = await browser.newContext({ viewport: VIEW });
  const p = await ctx.newPage();
  await p.goto(srv.base + printed);
  try {
    await expect(p.getByRole('heading', { name: 'Điều khiển demo' })).toBeVisible({ timeout: 5000 });
  } finally {
    await shot(p, 'bug-e4-02-control-url');
    await ctx.close();
  }
});

for (const mode of ['remote', 'local'] as const) {
  test.describe('E4 in the real app: ' + mode, () => {
    let ctx: BrowserContext;
    let urls: string[];
    let pageErrors: string[];
    let pages: Page[];

    test.beforeEach(async ({ browser }) => {
      await fetch(srv.base + '/api/demo/reset', { method: 'POST' });
      ctx = await browser.newContext({ viewport: VIEW });
      urls = [];
      pageErrors = [];
      pages = [];
      ctx.on('request', (r) => urls.push(r.url()));
      ctx.on('websocket', (w) => urls.push(w.url()));
    });

    test.afterEach(async () => {
      // AC5 (SM-055) + spec 1: nothing leaves localhost. Local mode additionally needs no /api at all.
      const outside = urls.filter((u) => {
        if (/^(data|blob|about):/.test(u)) return false;
        const h = new URL(u).hostname;
        return h !== '127.0.0.1' && h !== 'localhost';
      });
      expect(outside, 'requests outside localhost').toEqual([]);
      if (mode === 'local') expect(urls.filter((u) => u.includes('/api/')), 'local mode must not call the api').toEqual([]);
      for (const p of pages) {
        if (p.isClosed()) continue;
        const text = await p.evaluate(() => document.body.innerText);
        for (const f of FORBIDDEN) expect(text, 'forbidden copy').not.toContain(f);
        if (!p.url().includes('view=control')) expect(text).not.toMatch(/deepfake/i);
      }
      expect(pageErrors, 'uncaught page errors').toEqual([]);
      await ctx.close();
    });

    async function open(who: 'A' | 'B' | 'control'): Promise<Page> {
      const q = new URLSearchParams({ mode });
      if (who === 'control') q.set('view', 'control');
      else {
        q.set('device', who);
        q.set('label', 'Máy ' + who);
      }
      const p = await ctx.newPage();
      p.on('pageerror', (e) => pageErrors.push(who + ': ' + e.message));
      pages.push(p);
      await p.goto(srv.base + '/?' + q);
      if (who === 'control') await expect(p.getByRole('heading', { name: 'Điều khiển demo' })).toBeVisible();
      else await expect(p.getByRole('button', { name: /Scam Mesh/ })).toBeVisible();
      return p;
    }
    /** Waits until the control page sees n phones (remote: SSE registered; local: heartbeat) so demo events reach them. */
    const phonesOnline = (c: Page, n: number) => expect(c.getByText('Điện thoại đang mở: ' + n)).toBeVisible({ timeout: 10_000 });
    const btn = (p: Page, name: string | RegExp) => p.getByRole('button', typeof name === 'string' ? { name, exact: true } : { name });
    const scamBtn = (c: Page) => btn(c, /^Kịch bản lừa đảo: tín hiệu tiếp theo/);
    const harmlessBtn = (c: Page) => btn(c, /^Kịch bản vô hại: tín hiệu tiếp theo/);
    const voiceBtn = (c: Page) => btn(c, /^Tín hiệu: giọng tổng hợp/);
    const banner = (p: Page) => p.getByRole('status').filter({ hasText: 'Cuộc gọi có dấu hiệu lừa đảo' });
    const overlay = (p: Page) => p.getByRole('alertdialog', { name: 'Cảnh báo đang trong cuộc gọi' });
    const card = (p: Page) => p.getByRole('article', { name: /Kịch bản mới do AI đề xuất, mô phỏng/ });

    async function answerCallFromW(c: Page, b: Page) {
      await btn(c, 'Gọi tới máy B từ SỐ-W').click();
      const answer = btn(b, /Nghe$/);
      await expect(answer).toBeVisible({ timeout: 3000 });
      await answer.click();
      await expect(b.getByText('Đang trong cuộc gọi')).toBeVisible();
    }
    /** Opens Scam Mesh > Hướng dẫn. Retries: a reset that lands just after the click sends the phone back home. */
    async function openGuide(p: Page) {
      await expect(async () => {
        if ((await btn(p, /^Hướng dẫn$/).count()) === 0) await btn(p, /Scam Mesh/).click({ timeout: 2000 });
        await btn(p, /^Hướng dẫn$/).click({ timeout: 2000 });
        await expect(p.getByRole('heading', { name: 'Hướng dẫn', level: 1 })).toBeVisible({ timeout: 1000 });
      }).toPass({ timeout: 15_000 });
    }
    /** Reset from the control page and wait until it is done. */
    async function reset(c: Page) {
      await btn(c, 'Reset').click();
      await expect(c.getByText(/Reset: xong/).first()).toBeVisible({ timeout: 5000 });
      await c.waitForTimeout(500); // let the reset event reach every window
    }
    const reasons = (l: Locator) => l.locator('ul').first().locator('li').allInnerTexts();

    test('SM-057 + SM-056: scam script WARN at 2, DANGER at 3 (<= 2 s); synthetic voice shows 90% + MÔ PHỎNG; End stays usable', async () => {
      const b = await open('B');
      const c = await open('control');
      await phonesOnline(c, 1);
      await reset(c);
      await expect(scamBtn(c)).toBeDisabled(); // SM-057 AC9 / SM-056 AC5: no call yet
      await expect(voiceBtn(c)).toBeDisabled();
      await answerCallFromW(c, b);
      await expect(scamBtn(c)).toHaveText('Kịch bản lừa đảo: tín hiệu tiếp theo (0/3)');
      await expect(b.getByTestId('deepfake-indicator')).toHaveCount(0); // no "analysing..." placeholder

      // signal 1: 40 -> OK, nothing shown
      await scamBtn(c).click();
      await expect(scamBtn(c)).toHaveText(/\(1\/3\)/);
      await b.waitForTimeout(1000);
      await expect(banner(b)).toHaveCount(0);
      await expect(overlay(b)).toHaveCount(0);

      // signal 2: 65 -> WARN, yellow banner, 2 reasons, rules label; End not covered
      await scamBtn(c).click();
      await expect(banner(b)).toBeVisible({ timeout: 2000 });
      await expect(banner(b)).toHaveClass(/bg-amber-400/);
      expect(await reasons(banner(b))).toEqual([R.auth, R.secrecy]);
      await expect(banner(b)).toContainText(RULES_LABEL);
      await expect(overlay(b)).toHaveCount(0);
      await notCovered(btn(b, /Kết thúc$/));
      await shot(b, mode + '-1-call-warn');

      // signal 3: 100 -> DANGER, red overlay within 2 s, 3 reasons strongest first
      const t3 = Date.now();
      await scamBtn(c).click();
      await expect(overlay(b)).toBeVisible({ timeout: 2000 });
      const dangerMs = Date.now() - t3;
      test.info().annotations.push({ type: 'danger-overlay-ms', description: String(dangerMs) });
      expect(dangerMs).toBeLessThanOrEqual(2000);
      expect(await reasons(overlay(b))).toEqual([R.money, R.auth, R.secrecy]);
      await expect(overlay(b)).toContainText(RULES_LABEL);
      await expect(overlay(b).getByTestId('deepfake-indicator')).toHaveCount(0);
      await notCovered(btn(b, 'Kết thúc cuộc gọi'));
      await shot(b, mode + '-2-call-danger');

      // SM-056 AC1: synthetic voice after signal 3 -> indicator INSIDE the red overlay, same row as MÔ PHỎNG
      const tv = Date.now();
      await voiceBtn(c).click();
      const ind = overlay(b).getByTestId('deepfake-indicator');
      await expect(ind).toBeVisible({ timeout: 2000 });
      test.info().annotations.push({ type: 'voice-indicator-ms', description: String(Date.now() - tv) });
      await expect(ind).toContainText(VOICE_TEXT);
      const chip = ind.getByText('MÔ PHỎNG', { exact: true });
      await expect(chip).toBeVisible();
      const [tb, cb] = [await ind.getByText(VOICE_TEXT).boundingBox(), await chip.boundingBox()];
      // design 8.5 asks for "same row"; 8.0 allows wrapping when out of room. Record which one happens, require adjacency.
      const dy = Math.abs(tb!.y + tb!.height / 2 - (cb!.y + cb!.height / 2));
      test.info().annotations.push({ type: 'voice-chip-row', description: dy < 12 ? 'same row' : 'wrapped to next line (dy ' + dy.toFixed(0) + 'px)' });
      expect(dy, 'chip right next to the text (same or next line)').toBeLessThan(60);
      const px = await chip.evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
      expect(px).toBeGreaterThanOrEqual(14);
      test.info().annotations.push({ type: 'mo-phong-chip', description: 'css ' + px + 'px, on-screen height ' + cb!.height.toFixed(1) + 'px' });
      expect(await reasons(overlay(b))).toEqual([R.money, R.voice, R.auth]); // spec 3.3 last scam row
      const label = overlay(b).getByText(RULES_LABEL);
      expect((await ind.boundingBox())!.y).toBeLessThan((await label.boundingBox())!.y);
      await notCovered(btn(b, 'Kết thúc cuộc gọi'));
      await notCovered(btn(b, 'Tôi hiểu, tiếp tục'));
      await expect(voiceBtn(c)).toContainText('đã gửi');
      await shot(b, mode + '-3-call-danger-voice');

      // E3: pressing it again changes nothing
      await voiceBtn(c).click();
      await b.waitForTimeout(800);
      expect(await reasons(overlay(b))).toEqual([R.money, R.voice, R.auth]);
      await expect(overlay(b).getByTestId('deepfake-indicator')).toHaveCount(1);

      // dismiss: the indicator moves to the call screen with its chip; End is not covered
      await btn(b, 'Tôi hiểu, tiếp tục').click();
      await expect(overlay(b)).toHaveCount(0);
      const ind2 = b.getByTestId('deepfake-indicator');
      await expect(ind2).toBeVisible();
      await expect(ind2).toContainText(VOICE_TEXT);
      await expect(ind2.getByText('MÔ PHỎNG', { exact: true })).toBeVisible();
      await notCovered(btn(b, /Kết thúc$/));
      await shot(b, mode + '-4-call-voice-after-dismiss');

      // end the call; a new call starts without any indicator
      await btn(b, /Kết thúc$/).click();
      await expect(b.getByTestId('deepfake-indicator')).toHaveCount(0);
      await expect(b.getByText('Bạn vừa kết thúc một cuộc gọi đáng ngờ')).toBeVisible({ timeout: 3000 }); // SM-054 AC6 prompt
      await shot(b, mode + '-5-after-end');
      await answerCallFromW(c, b);
      await expect(b.getByTestId('deepfake-indicator')).toHaveCount(0);
      await expect(voiceBtn(c)).not.toContainText('đã gửi');
      await expect(scamBtn(c)).toHaveText(/\(0\/3\)/);
    });

    // Regression for BUG-E4-01 (prototype/docs/qa/e4-test-report.md), fixed in CallScreen.tsx.
    test('BUG-E4-01: rules label "luật v0 · mô phỏng" stays in view in the red overlay after the synthetic-voice signal', async () => {
      const b = await open('B');
      const c = await open('control');
      await phonesOnline(c, 1);
      await reset(c);
      await answerCallFromW(c, b);
      for (let i = 0; i < 3; i++) await scamBtn(c).click();
      await expect(overlay(b)).toBeVisible({ timeout: 2000 });
      const inView = () =>
        overlay(b).getByText(RULES_LABEL).evaluate((el) => {
          const r = el.getBoundingClientRect();
          const box = (el.closest('.overflow-y-auto') ?? document.body).getBoundingClientRect();
          return r.top >= box.top && r.bottom <= box.bottom && r.bottom <= innerHeight;
        });
      expect(await inView(), 'label in view before the voice signal').toBe(true);
      await voiceBtn(c).click();
      await expect(overlay(b).getByTestId('deepfake-indicator')).toBeVisible({ timeout: 2000 });
      expect(await inView(), 'label in view after the voice signal (SM-057 AC6)').toBe(true);
      // Every action and the MÔ PHỎNG chip are readable without scrolling either: the middle of the overlay does not overflow.
      const overflow = await overlay(b).locator('.overflow-y-auto').evaluate((el) => el.scrollHeight - el.clientHeight);
      expect(overflow, 'overlay content fits without scrolling at 960 x 1000').toBeLessThanOrEqual(1);
    });

    test('SM-057 AC3: harmless script stays OK (no banner, no overlay); synthetic voice alone shows the indicator but no warning', async () => {
      const b = await open('B');
      const c = await open('control');
      await phonesOnline(c, 1);
      await reset(c);
      await answerCallFromW(c, b);
      await harmlessBtn(c).click();
      await expect(harmlessBtn(c)).toHaveText(/\(1\/1\)/);
      await harmlessBtn(c).click(); // script exhausted: nothing more is sent
      await b.waitForTimeout(1500);
      await expect(banner(b)).toHaveCount(0);
      await expect(overlay(b)).toHaveCount(0);
      await shot(b, mode + '-6-call-harmless');
      await btn(b, /Kết thúc$/).click();
      await expect(b.getByText('Bạn vừa kết thúc một cuộc gọi đáng ngờ')).toHaveCount(0); // not suspicious -> no report prompt

      // spec 5.5: voice alone (15 + 27 = 42) never raises a warning
      await answerCallFromW(c, b);
      await voiceBtn(c).click();
      await expect(b.getByTestId('deepfake-indicator')).toBeVisible({ timeout: 2000 });
      await expect(b.getByTestId('deepfake-indicator')).toContainText(VOICE_TEXT);
      await b.waitForTimeout(800);
      await expect(banner(b)).toHaveCount(0);
      await expect(overlay(b)).toHaveCount(0);
      await notCovered(btn(b, /Kết thúc$/));
      await shot(b, mode + '-7-call-voice-only');

      // Reset drops the call and the indicator (SM-056 AC5)
      await btn(c, 'Reset').click();
      await expect(b.getByText('Đang trong cuộc gọi')).toHaveCount(0, { timeout: 5000 });
      await expect(b.getByTestId('deepfake-indicator')).toHaveCount(0);
      await expect(voiceBtn(c)).toBeDisabled();
    });

    test('SM-055: run agent -> 4 steps <= 20 s, one run only, card on A and B <= 5 s with MÔ PHỎNG, approve, reset everywhere, run again', async () => {
      test.setTimeout(150_000);
      const a = await open('A');
      const b = await open('B');
      const c = await open('control');
      await phonesOnline(c, 2);
      await reset(c);
      for (const p of [a, b]) {
        await openGuide(p);
        await expect(card(p)).toHaveCount(0);
      }
      // count agent.step events actually delivered to a phone (server SSE tap / BroadcastChannel tap)
      let stepEvents = 0;
      const sse = new AbortController();
      if (mode === 'remote') {
        const res = await fetch(srv.base + '/api/stream?deviceId=e2e-e4-tap&slot=T&role=control', { signal: sse.signal });
        void (async () => {
          try {
            for await (const chunk of res.body as any) stepEvents += (Buffer.from(chunk).toString('utf8').match(/event: agent\.step/g) ?? []).length;
          } catch { /* aborted */ }
        })();
      } else {
        await a.evaluate(() => {
          const w = window as any;
          w.__tap = 0;
          new BroadcastChannel('sm.bus').onmessage = (e: MessageEvent) => {
            if (JSON.stringify(e.data).includes('"agent.step"')) w.__tap++;
          };
        });
      }
      const tapCount = async () => (mode === 'remote' ? stepEvents : await a.evaluate(() => (window as any).__tap as number));

      const panel = c.getByRole('region', { name: /Luồng agent phát hiện kịch bản mới/ });
      await expect(panel.getByText(SIM_CHIP)).toBeVisible(); // AC4: visible even before running
      const run = btn(c, 'Chạy agent (mô phỏng)');
      await expect(run).toBeEnabled();
      await shot(c, mode + '-10-control-idle');

      // AC1: two synchronous clicks -> one run
      const t0 = Date.now();
      await c.evaluate(() => {
        const el = [...document.querySelectorAll('button')].find((x) => x.textContent === 'Chạy agent (mô phỏng)')!;
        el.click();
        el.click();
      });
      const running = panel.getByRole('button', { name: /^Đang phát lại bước \d\/4/ });
      await expect(running).toBeDisabled();
      await expect(panel.locator('li[data-step="1"][data-state="done"]')).toBeVisible({ timeout: 6000 });
      await shot(c, mode + '-11-control-running');
      await expect(panel.locator('li[data-step="4"][data-state="done"]')).toBeVisible({ timeout: 20_000 });
      const stepsMs = Date.now() - t0;
      test.info().annotations.push({ type: 'agent-4-steps-ms', description: String(stepsMs) });
      expect(stepsMs).toBeLessThanOrEqual(20_000);

      // step texts + N/K/M (spec 4.5) + redacted evidence (AC2)
      await expect(panel.locator('li[data-step="1"]')).toContainText('Đọc 18 báo cáo chưa phân loại');
      await expect(panel.locator('li[data-step="2"]')).toContainText('Gom 3 nhóm; nhóm 1: 6 báo cáo từ 6 thiết bị');
      await expect(panel.locator('li[data-step="3"]')).toContainText('Hoàn thuế giả qua ứng dụng lạ');
      await expect(panel.locator('li[data-step="4"]')).toContainText('Gửi đề xuất chờ kiểm duyệt');
      const ev = await panel.getByRole('list', { name: 'Bằng chứng đã che' }).locator('li').allInnerTexts();
      expect(ev).toHaveLength(6);
      ev.forEach((line, i) => {
        expect(line.startsWith('[MẪU GIẢ · BC-K0' + (i + 1) + ']')).toBe(true);
        expect(line.replace(/[\s.]/g, '')).not.toMatch(/\d{6,}/);
        expect(line).not.toMatch(/seed-k-|https?:|www\.|@/);
      });
      await expect(panel.getByText(/^Xong 4\/4 sau [\d,]+ giây\.$/)).toBeVisible();

      // AC3: card on both phones within 5 s of step 4, pending chip + MÔ PHỎNG, no evidence, no alert
      const tStep4 = Date.now();
      for (const p of [a, b]) {
        await expect(card(p)).toBeVisible({ timeout: 5000 });
        await expect(card(p)).toContainText(PENDING);
        await expect(card(p).getByText(SIM_CHIP)).toBeVisible();
        await expect(card(p)).toContainText('Hoàn thuế giả qua ứng dụng lạ');
        await expect(card(p)).toContainText('Dựa trên 6 báo cáo ẩn danh');
        await expect(card(p).locator('ul').nth(0).locator('li')).toHaveCount(3);
        await expect(card(p).locator('ul').nth(1).locator('li')).toHaveCount(3);
        expect(await p.evaluate(() => document.body.innerText)).not.toContain('MẪU GIẢ');
        await expect(p.getByRole('alertdialog')).toHaveCount(0);
      }
      test.info().annotations.push({ type: 'card-after-step4-ms', description: String(Date.now() - tStep4) });
      await expect(card(a)).toHaveCount(1);
      await shot(c, mode + '-12-control-proposed');
      await shot(a, mode + '-13-phoneA-card-pending');
      await shot(b, mode + '-13-phoneB-card-pending');

      // still exactly one run: 4 step events, no more after another full step period
      await c.waitForTimeout(3500);
      expect(await tapCount(), 'agent.step events delivered (one run = 4)').toBe(4);
      await expect(btn(c, 'Đã chạy · bấm Reset để chạy lại')).toBeDisabled();

      // approve -> both phones flip within 5 s; MÔ PHỎNG stays
      const tA = Date.now();
      await btn(c, 'Duyệt').click();
      for (const p of [a, b]) {
        await expect(card(p)).toContainText(APPROVED, { timeout: 5000 });
        await expect(card(p).getByText(SIM_CHIP)).toBeVisible();
      }
      test.info().annotations.push({ type: 'approve-to-phones-ms', description: String(Date.now() - tA) });
      await expect(btn(c, '✓ Đã duyệt')).toBeDisabled();
      await shot(c, mode + '-14-control-approved');
      await shot(a, mode + '-15-phoneA-card-approved');
      await shot(b, mode + '-15-phoneB-card-approved');

      // AC4: reset -> card gone everywhere, control back to idle, approval forgotten
      await btn(c, 'Reset').click();
      await expect(run).toBeEnabled({ timeout: 5000 });
      await expect(panel.locator('li[data-state="waiting"]')).toHaveCount(4);
      await expect(panel.getByRole('button', { name: /Duyệt/ })).toHaveCount(0);
      await expect(panel.getByText(SIM_CHIP)).toBeVisible();
      for (const p of [a, b]) {
        await expect(card(p)).toHaveCount(0, { timeout: 5000 });
        // the phone goes back home on reset: open the tab again and check the state, not just the view
        await openGuide(p);
        await expect(card(p)).toHaveCount(0);
      }
      await shot(c, mode + '-16-control-after-reset');

      // ...and it runs again, starting from "pending" (not approved)
      const t1 = Date.now();
      await run.click();
      await expect(panel.locator('li[data-step="4"][data-state="done"]')).toBeVisible({ timeout: 20_000 });
      expect(Date.now() - t1).toBeLessThanOrEqual(20_000);
      for (const p of [a, b]) await expect(card(p)).toContainText(PENDING, { timeout: 5000 });
      sse.abort();
    });

    test('SM-055 E6: reset in the middle of a run cancels it; no proposal shows up later on any window', async () => {
      test.setTimeout(90_000);
      const a = await open('A');
      const c = await open('control');
      await phonesOnline(c, 1);
      await reset(c);
      await openGuide(a);
      const panel = c.getByRole('region', { name: /Luồng agent phát hiện kịch bản mới/ });
      await btn(c, 'Chạy agent (mô phỏng)').click();
      await expect(panel.locator('li[data-step="1"][data-state="done"]')).toBeVisible({ timeout: 6000 });
      await btn(c, 'Reset').click();
      await expect(btn(c, 'Chạy agent (mô phỏng)')).toBeEnabled({ timeout: 5000 });
      // the cancelled run would have finished 9 s after step 1 (3 x 3000 ms): wait past that
      await c.waitForTimeout(11_000);
      await expect(panel.locator('li[data-state="done"]')).toHaveCount(0);
      await openGuide(a);
      await expect(card(a)).toHaveCount(0);
    });
  });
}
