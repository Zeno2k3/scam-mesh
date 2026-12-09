import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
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
    await screen.findByText((_, el) => el?.tagName === 'P' && /không có nghĩa là an toàn/.test(el.textContent ?? ''));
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
});
