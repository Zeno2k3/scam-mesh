import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { DEMO_CALLERS, type Device } from '@scam-mesh/core';
import { createLocalSignalBus } from '../bus/local.ts';
import { PhoneApp } from './PhoneApp.tsx';

const mem = () => {
  const m = new Map<string, string>();
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v) };
};
const dev = (slot: string, role: Device['role'] = 'phone'): Device => ({ deviceId: `device-${slot}-0001`, slot, role });

function setup() {
  const storage = mem();
  const channelName = `sm.ui.${Math.random()}`;
  const phoneBus = createLocalSignalBus(dev('B'), { storage, channelName });
  const control = createLocalSignalBus(dev('control', 'control'), { storage, channelName });
  render(<PhoneApp bus={phoneBus} device={dev('B')} />);
  return { phoneBus, control };
}

afterEach(cleanup);

describe('PhoneApp (E2/E3 flows on the local bus)', () => {
  it('shows a heads-up when the phone is on the home screen, then opens the alert', async () => {
    const { control } = setup();
    await act(async () => { await control.demo.simulateReport('X'); });
    const headsUp = await screen.findByText('Cảnh báo lừa đảo mới');
    fireEvent.click(headsUp);
    expect(await screen.findByRole('heading', { name: 'Cảnh báo' })).toBeTruthy();
    expect(screen.getAllByText(/Giả danh công an/).length).toBeGreaterThan(0);
  });

  it('shows an in-app popup, not a heads-up, while Scam Mesh is in front', async () => {
    const { control } = setup();
    fireEvent.click(screen.getByText('Scam Mesh'));
    await screen.findByRole('heading', { name: 'Tra cứu' });
    await act(async () => { await control.demo.simulateReport('X'); });
    expect(await screen.findByRole('alertdialog', { name: 'Cảnh báo mới' })).toBeTruthy();
    expect(screen.queryByText('Cảnh báo lừa đảo mới')).toBeNull();
  });

  it('looks up a number, never labels unknown numbers as safe, and validates format', async () => {
    setup();
    fireEvent.click(screen.getByText('Scam Mesh'));
    const input = await screen.findByLabelText('Giá trị cần kiểm tra');
    fireEvent.change(input, { target: { value: 'abc' } });
    fireEvent.click(screen.getByRole('button', { name: 'Kiểm tra' }));
    expect(await screen.findByRole('alert')).toBeTruthy();
    fireEvent.change(input, { target: { value: DEMO_CALLERS.W } });
    fireEvent.click(screen.getByRole('button', { name: 'Kiểm tra' }));
    expect((await screen.findAllByText((_, el) => el?.tagName === "P" && /không có nghĩa là an toàn/.test(el.textContent ?? ""))).length).toBeGreaterThan(0);
    expect(screen.queryByText('An toàn')).toBeNull();
  });

  it('overlays a red warning on an incoming call from a HIGH_RISK number and shows the avoided card on decline', async () => {
    const { control } = setup();
    await act(async () => { await control.demo.simulateReport('X'); });
    await act(async () => { await control.demo.call('B', 'X'); });
    const overlay = await screen.findByRole('alertdialog', { name: 'Cảnh báo cuộc gọi' });
    expect(overlay.textContent).toMatch(/cộng đồng báo cáo lừa đảo/);
    fireEvent.click(screen.getAllByRole('button', { name: 'Từ chối' })[0]!);
    await waitFor(() => expect(screen.getByText('Bạn vừa tránh được một cuộc gọi lừa đảo')).toBeTruthy());
  });

  describe('escalation inside a call from an unreported number (SM-054B)', () => {
    async function answerCallFromW() {
      const { control } = setup();
      let callId = '';
      await act(async () => { callId = (await control.demo.call('B', 'W')).callId; });
      fireEvent.click(await screen.findByRole('button', { name: /Nghe$/ }));
      await screen.findByText('Đang trong cuộc gọi');
      const send = (code: 'KW_AUTHORITY_THREAT' | 'KW_SECRECY' | 'KW_MONEY_TRANSFER_URGENT' | 'LONG_CALL' | 'DEEPFAKE_SCORE', value?: number) =>
        act(async () => { await control.demo.signal('B', { callId, code, ...(value === undefined ? {} : { value }) }); });
      return { send };
    }

    it('shows a yellow banner on the 2nd signal and the red overlay on the 3rd, once per call', async () => {
      const { send } = await answerCallFromW();
      await send('KW_AUTHORITY_THREAT');
      expect(screen.queryByRole('status')).toBeNull();
      await send('KW_SECRECY');
      expect((await screen.findByRole('status')).textContent).toMatch(/Cuộc gọi có dấu hiệu lừa đảo/);
      expect(screen.queryByRole('alertdialog')).toBeNull();
      await send('KW_MONEY_TRANSFER_URGENT');
      const overlay = await screen.findByRole('alertdialog', { name: 'Cảnh báo đang trong cuộc gọi' });
      expect(overlay.textContent).toMatch(/Có thể bạn đang bị lừa đảo/);
      expect(overlay.textContent).toMatch(/Tín hiệu cuộc gọi: mô phỏng/);
      fireEvent.click(screen.getByRole('button', { name: 'Tôi hiểu, tiếp tục' }));
      await waitFor(() => expect(screen.queryByRole('alertdialog')).toBeNull());
      await send('KW_SECRECY'); // more signals never bring the full-screen layer back
      expect(screen.queryByRole('alertdialog')).toBeNull();
    });

    it('shows no banner or overlay for the harmless script', async () => {
      const { send } = await answerCallFromW();
      await send('LONG_CALL');
      expect(screen.queryByRole('status')).toBeNull();
      expect(screen.queryByRole('alertdialog')).toBeNull();
    });

    it('shows the synthetic-voice indicator with a MÔ PHỎNG chip only after a DEEPFAKE_SCORE signal >= 0.5 (SM-056)', async () => {
      const { send } = await answerCallFromW();
      expect(screen.queryByText(/Giọng nói/)).toBeNull();
      await send('DEEPFAKE_SCORE', 0.3);
      expect(screen.queryByText(/Giọng nói/)).toBeNull();
      await send('DEEPFAKE_SCORE', 0.9);
      const indicator = await screen.findByTestId('deepfake-indicator');
      expect(indicator.textContent).toMatch(/Giọng nói: có dấu hiệu tổng hợp \(90%\)/);
      expect(within(indicator).getByText('MÔ PHỎNG')).toBeTruthy();
      expect(indicator.getAttribute('aria-label')).toBe('Giọng nói có dấu hiệu tổng hợp, 90 phần trăm. Mô phỏng.');
      expect(screen.queryByRole('alertdialog')).toBeNull(); // the voice signal alone never raises the red layer
      expect(screen.getByRole('button', { name: /Kết thúc$/ })).toBeTruthy();
    });

    it('shows the indicator inside the red overlay after signal 3, then on the call screen once dismissed', async () => {
      const { send } = await answerCallFromW();
      await send('KW_AUTHORITY_THREAT');
      await send('KW_SECRECY');
      await send('KW_MONEY_TRANSFER_URGENT');
      const overlay = await screen.findByRole('alertdialog', { name: 'Cảnh báo đang trong cuộc gọi' });
      await send('DEEPFAKE_SCORE', 0.9);
      await waitFor(() => expect(within(overlay).getByTestId('deepfake-indicator').textContent).toMatch(/\(90%\)MÔ PHỎNG$/));
      expect(screen.getAllByTestId('deepfake-indicator')).toHaveLength(1);
      fireEvent.click(screen.getByRole('button', { name: 'Tôi hiểu, tiếp tục' }));
      await waitFor(() => expect(screen.queryByRole('alertdialog')).toBeNull());
      expect(screen.getByTestId('deepfake-indicator').textContent).toMatch(/có dấu hiệu tổng hợp \(90%\)/);
    });

    it('ending from the overlay offers to report the number, with the form prefilled for phone', async () => {
      const { send } = await answerCallFromW();
      await send('KW_AUTHORITY_THREAT');
      await send('KW_SECRECY');
      await send('KW_MONEY_TRANSFER_URGENT');
      await screen.findByRole('alertdialog', { name: 'Cảnh báo đang trong cuộc gọi' });
      fireEvent.click(screen.getByRole('button', { name: 'Kết thúc cuộc gọi' }));
      const notice = await screen.findByText('Bạn vừa kết thúc một cuộc gọi đáng ngờ');
      fireEvent.click(notice);
      expect(await screen.findByRole('heading', { name: 'Báo cáo' })).toBeTruthy();
      expect(screen.getByText(/Số vừa gọi:/)).toBeTruthy();
    });
  });
});
