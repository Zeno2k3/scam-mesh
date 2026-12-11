import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it, onTestFinished } from 'vitest';
import type { Device } from '@scam-mesh/core';
import { createLocalSignalBus } from './bus/local.ts';
import { ControlPage } from './ControlPage.tsx';

const mem = () => {
  const m = new Map<string, string>();
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v) };
};
const dev = (slot: string, role: Device['role'] = 'phone'): Device => ({ deviceId: `device-${slot}-0001`, slot, role });

function setup() {
  const storage = mem();
  const channelName = `sm.ctrl.${Math.random()}`;
  const control = createLocalSignalBus(dev('control', 'control'), { storage, channelName, agentStepMs: 10 });
  render(<ControlPage bus={control} />);
  return { control };
}

const steps = () => [...document.querySelectorAll('li[data-step]')].map((li) => li.getAttribute('data-state'));

afterEach(cleanup);

describe('ControlPage agent panel (SM-055, design §8.2)', () => {
  it('runs 4 steps, shows redacted evidence and the proposal, approves, and Reset brings everything back to idle', async () => {
    setup();
    const banner = 'MÔ PHỎNG — kết quả dựng sẵn theo kịch bản';
    expect(screen.getByText(banner)).toBeTruthy();
    expect(screen.getByText(/^Chưa chạy\./)).toBeTruthy();
    expect(steps()).toEqual(['waiting', 'waiting', 'waiting', 'waiting']);

    const runBtn = screen.getByRole('button', { name: 'Chạy agent (mô phỏng)' });
    fireEvent.click(runBtn);
    const busy = screen.getByRole('button', { name: /^Đang phát lại bước \d\/4…$/ });
    expect((busy as HTMLButtonElement).disabled).toBe(true);
    expect(busy.getAttribute('aria-busy')).toBe('true');
    fireEvent.click(busy); // a second press never starts a second run
    expect(screen.getByText(banner)).toBeTruthy();

    expect(await screen.findByText('Kịch bản mới · AI đề xuất · chờ kiểm duyệt')).toBeTruthy();
    expect(steps()).toEqual(['done', 'done', 'done', 'done']);
    expect(screen.getByText(/^Xong 4\/4 sau \d+,\d giây\.$/)).toBeTruthy();
    const done = screen.getByRole('button', { name: 'Đã chạy · bấm Reset để chạy lại' });
    expect((done as HTMLButtonElement).disabled).toBe(true);

    // Evidence: redaction tokens only, no digit runs, no URLs.
    const evidence = screen.getByRole('list', { name: 'Bằng chứng đã che' });
    expect(within(evidence).getAllByRole('listitem').length).toBeGreaterThan(0);
    expect(evidence.textContent).toMatch(/\[(LINK|SĐT|STK|EMAIL)\]/);
    expect(evidence.textContent).not.toMatch(/\d{6,}|https?:\/\//);
    expect(screen.getByText(/^Bằng chứng: \d+ báo cáo giả, đã che$/)).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Duyệt' }));
    const approved = await screen.findByRole('button', { name: '✓ Đã duyệt' });
    expect((approved as HTMLButtonElement).disabled).toBe(true);
    expect(screen.getByText('✓ Kịch bản mới · AI đề xuất · đã kiểm duyệt')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Reset' }));
    await waitFor(() => expect(screen.getByRole('button', { name: 'Chạy agent (mô phỏng)' })).toBeTruthy());
    expect((screen.getByRole('button', { name: 'Chạy agent (mô phỏng)' }) as HTMLButtonElement).disabled).toBe(false);
    expect(steps()).toEqual(['waiting', 'waiting', 'waiting', 'waiting']);
    expect(screen.queryByText(/AI đề xuất/)).toBeNull();
    expect(screen.queryByRole('button', { name: /Duyệt/ })).toBeNull();
    expect(screen.queryByRole('list', { name: 'Bằng chứng đã che' })).toBeNull();
    expect(screen.getByText(banner)).toBeTruthy();
    expect(screen.getByText(/^Chưa chạy\./)).toBeTruthy();
  });

  it('Reset in the middle of a run cancels it: back to idle and no proposal appears later', async () => {
    const storage = mem();
    const channelName = `sm.ctrl.${Math.random()}`;
    const control = createLocalSignalBus(dev('control', 'control'), { storage, channelName, agentStepMs: 40 });
    render(<ControlPage bus={control} />);
    fireEvent.click(screen.getByRole('button', { name: 'Chạy agent (mô phỏng)' }));
    await waitFor(() => expect(steps()[0]).toBe('done'));
    await act(async () => { await control.demo.reset(); });
    await waitFor(() => expect(steps()).toEqual(['waiting', 'waiting', 'waiting', 'waiting']));
    await act(async () => { await new Promise((r) => setTimeout(r, 250)); });
    expect(screen.queryByText(/AI đề xuất/)).toBeNull();
    expect((screen.getByRole('button', { name: 'Chạy agent (mô phỏng)' }) as HTMLButtonElement).disabled).toBe(false);
  });
});

describe('ControlPage double click and log (BUG-E4-04)', () => {
  it('two clicks in the same tick call runAgent once', async () => {
    const { control } = setup();
    let calls = 0;
    const real = control.demo.runAgent.bind(control.demo);
    control.demo.runAgent = () => {
      calls++;
      return real();
    };
    const runBtn = screen.getByRole('button', { name: 'Chạy agent (mô phỏng)' });
    act(() => {
      runBtn.click();
      runBtn.click();
    });
    expect(await screen.findByText('Kịch bản mới · AI đề xuất · chờ kiểm duyệt')).toBeTruthy();
    expect(calls).toBe(1);
  });

  it('keeps identical log lines as separate entries in order', async () => {
    const errors: string[] = [];
    const origError = console.error;
    console.error = (...a: unknown[]) => void errors.push(a.map(String).join(' '));
    onTestFinished(() => {
      console.error = origError;
    });
    setup();
    const reset = screen.getByRole('button', { name: 'Reset' });
    fireEvent.click(reset);
    fireEvent.click(reset);
    fireEvent.click(reset);
    await waitFor(() => expect(screen.getAllByText(/Reset: xong$/)).toHaveLength(3));
    expect(errors.filter((e) => /same key/.test(e))).toEqual([]);
  });
});

describe('ControlPage synthetic-voice button (SM-056, design §8.4)', () => {
  it('is disabled without a call, marks "đã gửi" after sending, and loses it on a new call or Reset', async () => {
    setup();
    const voice = () => screen.getByRole('button', { name: /^Tín hiệu: giọng tổng hợp/ }) as HTMLButtonElement;
    expect(voice().disabled).toBe(true);
    expect(voice().textContent).toMatch(/mô phỏng · điểm 90%$/);

    fireEvent.click(screen.getByRole('button', { name: 'Gọi tới máy B từ SỐ-W' }));
    await waitFor(() => expect(voice().disabled).toBe(false));
    fireEvent.click(voice());
    await waitFor(() => expect(voice().textContent).toMatch(/mô phỏng · điểm 90% · đã gửi$/));
    expect(await screen.findByText(/Tín hiệu giọng tổng hợp: xong$/)).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Gọi tới máy B từ SỐ-W' }));
    await waitFor(() => expect(voice().textContent).not.toMatch(/đã gửi/));

    fireEvent.click(voice());
    await waitFor(() => expect(voice().textContent).toMatch(/đã gửi$/));
    fireEvent.click(screen.getByRole('button', { name: 'Reset' }));
    await waitFor(() => expect(voice().disabled).toBe(true));
    expect(voice().textContent).not.toMatch(/đã gửi/);
  });

  it('keeps the presenter button order (design §8.4)', () => {
    setup();
    const names = screen.getAllByRole('button').map((b) => b.textContent ?? '');
    const idx = (re: RegExp) => names.findIndex((n) => re.test(n));
    const order = [/^Reset$/, /^Mô phỏng 1 báo cáo/, /từ SỐ-X$/, /từ SỐ-W$/, /^Kịch bản lừa đảo/, /^Kịch bản vô hại/, /^Tín hiệu: giọng tổng hợp/, /^Chạy agent/].map(idx);
    expect(order.every((i) => i >= 0)).toBe(true);
    expect([...order].sort((a, b) => a - b)).toEqual(order);
  });
});
