import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import type { Device } from '@scam-mesh/core';
import { createLocalSignalBus } from '../bus/local.ts';
import { PhoneApp } from './PhoneApp.tsx';

const mem = () => {
  const m = new Map<string, string>();
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v) };
};
const dev = (slot: string, role: Device['role'] = 'phone'): Device => ({ deviceId: `device-${slot}-0001`, slot, role });

function setup() {
  const storage = mem();
  const channelName = `sm.nav.${Math.random()}`;
  const phoneBus = createLocalSignalBus(dev('B'), { storage, channelName });
  const control = createLocalSignalBus(dev('control', 'control'), { storage, channelName });
  render(<PhoneApp bus={phoneBus} device={dev('B')} />);
  return { control };
}
const back = () => fireEvent.click(screen.getByRole('button', { name: 'Quay lại' }));
const home = () => fireEvent.click(screen.getByRole('button', { name: 'Màn hình chính' }));
const recents = () => fireEvent.click(screen.getByRole('button', { name: 'Đa nhiệm' }));

afterEach(cleanup);

describe('phone navigation keys', () => {
  it('Back steps out of a tab, then out of the app; Home leaves at once', async () => {
    setup();
    fireEvent.click(screen.getByText('Scam Mesh'));
    fireEvent.click(screen.getByRole('button', { name: /Báo cáo/ }));
    await screen.findByRole('heading', { name: 'Báo cáo' });
    back();
    await screen.findByRole('heading', { name: 'Tra cứu' });
    back();
    expect(await screen.findByText('Ngân hàng')).toBeTruthy(); // home screen icon
    fireEvent.click(screen.getByText('Scam Mesh'));
    await screen.findByRole('heading', { name: 'Tra cứu' });
    home();
    expect(screen.getByText('Ngân hàng')).toBeTruthy();
  });

  it('Back leaves a lookup result before leaving the app', async () => {
    setup();
    fireEvent.click(screen.getByText('Scam Mesh'));
    fireEvent.change(await screen.findByLabelText('Giá trị cần kiểm tra'), { target: { value: '0933333333' } });
    fireEvent.click(screen.getByRole('button', { name: 'Kiểm tra' }));
    await screen.findByRole('region', { name: 'Kết quả tra cứu' });
    back();
    expect(screen.queryByRole('region', { name: 'Kết quả tra cứu' })).toBeNull();
    expect(screen.getByRole('heading', { name: 'Tra cứu' })).toBeTruthy();
  });

  it('Back closes the notification tray first, and other apps have their own back button', async () => {
    setup();
    fireEvent.click(screen.getByRole('button', { name: 'Mở khay thông báo' }));
    expect(screen.getByRole('dialog', { name: /thông báo/i })).toBeTruthy();
    back();
    expect(screen.queryByRole('dialog', { name: /thông báo/i })).toBeNull();
    fireEvent.click(screen.getByText('Tin nhắn'));
    fireEvent.click(screen.getByRole('button', { name: '‹ Quay lại' }));
    expect(screen.getByText('Ngân hàng')).toBeTruthy();
  });

  it('Recents lists opened apps, switches, closes one and clears all', async () => {
    setup();
    fireEvent.click(screen.getByText('Scam Mesh'));
    home();
    fireEvent.click(screen.getByText('Tin nhắn'));
    recents();
    const dlg = await screen.findByRole('dialog', { name: 'Ứng dụng gần đây' });
    expect(within(dlg).getByRole('button', { name: 'Mở Scam Mesh' })).toBeTruthy();
    expect(within(dlg).getByRole('button', { name: 'Mở Tin nhắn' })).toBeTruthy();
    fireEvent.click(within(dlg).getByRole('button', { name: 'Mở Scam Mesh' }));
    await screen.findByRole('heading', { name: 'Tra cứu' });
    recents();
    fireEvent.click(await screen.findByRole('button', { name: 'Đóng Tin nhắn' }));
    expect(screen.queryByRole('button', { name: 'Mở Tin nhắn' })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Xóa tất cả' }));
    expect(screen.getByText('Ngân hàng')).toBeTruthy();
    recents();
    expect(await screen.findByText('Không có ứng dụng nào gần đây')).toBeTruthy();
  });

  it('a ringing call cannot be dismissed with Back or Home', async () => {
    const { control } = setup();
    await act(async () => { await control.demo.call('B', 'W'); });
    await screen.findByRole('button', { name: /Nghe/ });
    back();
    home();
    expect(screen.getByRole('button', { name: /Nghe/ })).toBeTruthy();
  });
});

describe('statistics, evidence and QR', () => {
  it('Hướng dẫn shows what to do, including after losing money, plus scenario cards', async () => {
    setup();
    fireEvent.click(screen.getByText('Scam Mesh'));
    fireEvent.click(await screen.findByRole('button', { name: /Hướng dẫn/ }));
    await screen.findByRole('heading', { name: 'Hướng dẫn' });
    expect(screen.getByRole('region', { name: 'Nếu đã lỡ chuyển tiền hoặc lộ thông tin' }).textContent).toMatch(/tổng đài ngân hàng/);
    const cards = within(screen.getByRole('region', { name: 'Theo kiểu lừa đảo' })).getAllByRole('article');
    expect(cards.length).toBe(5);
  });

  it('the bell at the top right opens alerts (no Cảnh báo tab at the bottom), Cài đặt tab is at the bottom', async () => {
    setup();
    fireEvent.click(screen.getByText('Scam Mesh'));
    const nav = await screen.findByRole('navigation', { name: 'Điều hướng' });
    expect(within(nav).queryByRole('button', { name: /Cảnh báo/ })).toBeNull();
    expect(within(nav).getByRole('button', { name: /Cài đặt/ })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Cảnh báo' }));
    expect(await screen.findByRole('heading', { name: 'Cảnh báo' })).toBeTruthy();
    back();
    expect(await screen.findByRole('heading', { name: 'Tra cứu' })).toBeTruthy();
  });

  it('Cài đặt: demo sign-up validates, signs in, signs out; Back leaves the form', async () => {
    setup();
    fireEvent.click(screen.getByText('Scam Mesh'));
    fireEvent.click(await screen.findByRole('button', { name: /Cài đặt/ }));
    fireEvent.click(await screen.findByRole('button', { name: 'Đăng ký' }));
    fireEvent.click(screen.getByRole('button', { name: 'Tạo tài khoản' }));
    expect((await screen.findAllByRole('alert')).length).toBeGreaterThan(2);
    back();
    expect(await screen.findByRole('heading', { name: 'Cài đặt' })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Đăng nhập' }));
    fireEvent.change(screen.getByLabelText('Số điện thoại hoặc email'), { target: { value: '0912345678' } });
    fireEvent.change(screen.getByLabelText('Mật khẩu'), { target: { value: 'matkhau-demo' } });
    fireEvent.click(screen.getAllByRole('button', { name: 'Đăng nhập' }).at(-1)!);
    expect(await screen.findByText('Đã đăng nhập (mô phỏng)')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Đăng xuất' }));
    expect(await screen.findByRole('button', { name: 'Đăng ký' })).toBeTruthy();
  });

  it('switching lookup type clears what was typed, and STK needs a bank before checking', async () => {
    setup();
    fireEvent.click(screen.getByText('Scam Mesh'));
    fireEvent.click(await screen.findByRole('radio', { name: 'Link' }));
    fireEvent.change(screen.getByLabelText('Giá trị cần kiểm tra'), { target: { value: 'https://abc.example/' } });
    fireEvent.click(screen.getByRole('radio', { name: 'STK' }));
    expect((screen.getByLabelText('Số tài khoản') as HTMLInputElement).value).toBe('');
    fireEvent.change(screen.getByLabelText('Số tài khoản'), { target: { value: '001122334455' } });
    expect((screen.getByRole('button', { name: 'Kiểm tra' }) as HTMLButtonElement).disabled).toBe(true);
    fireEvent.click(screen.getByRole('button', { name: 'Chọn Vietcombank' }));
    fireEvent.change(screen.getByLabelText(/Tên chủ tài khoản/), { target: { value: 'NGUYEN VAN A' } });
    fireEvent.click(screen.getByRole('button', { name: 'Kiểm tra' }));
    const res = await screen.findByRole('region', { name: 'Kết quả tra cứu' });
    expect(res.textContent).toMatch(/Vietcombank/);
    expect(res.textContent).toMatch(/NGUYEN VAN A/);
  });

  it('a seeded link shows the evidence people shared, plus technical signs, separate from the community level', async () => {
    setup();
    fireEvent.click(screen.getByText('Scam Mesh'));
    fireEvent.click(await screen.findByRole('radio', { name: 'Link' }));
    fireEvent.change(screen.getByLabelText('Giá trị cần kiểm tra'), { target: { value: 'khuyen-mai-vcb.example/nhan-thuong' } });
    fireEvent.click(screen.getByRole('button', { name: 'Kiểm tra' }));
    const res = await screen.findByRole('region', { name: 'Kết quả tra cứu' });
    expect(within(res).getByLabelText('Bằng chứng từ báo cáo')).toBeTruthy();
    expect(within(res).getByText(/Dấu hiệu kỹ thuật/)).toBeTruthy();
  });

  it('the QR sample for a seeded account reads the bank and finds the community reports', async () => {
    setup();
    fireEvent.click(screen.getByText('Scam Mesh'));
    fireEvent.click(await screen.findByRole('radio', { name: 'QR' }));
    const sample = await screen.findByRole('button', { name: 'Quét mã mẫu: QR chuyển khoản' });
    await act(async () => { await new Promise((r) => setTimeout(r, 50)); });
    fireEvent.click(sample);
    const card = await screen.findByRole('region', { name: 'Nội dung mã QR' });
    expect(card.textContent).toContain('Vietcombank');
    const res = await screen.findByRole('region', { name: 'Kết quả tra cứu' });
    expect(res.textContent).toMatch(/Rủi ro cao|Nghi ngờ/);
    expect(res.textContent).toMatch(/chưa phân biệt ngân hàng/);
  });

  it('the report form carries optional evidence into the preview and the lookup afterwards', async () => {
    setup();
    fireEvent.click(screen.getByText('Scam Mesh'));
    fireEvent.click(await screen.findByRole('button', { name: /Báo cáo/ }));
    fireEvent.change(await screen.findByLabelText('Giá trị cần báo cáo'), { target: { value: '0966123456' } });
    fireEvent.change(screen.getByLabelText('Kịch bản'), { target: { value: 'IMPERSONATE_POLICE' } });
    fireEvent.click(screen.getByRole('button', { name: /Bằng chứng \(tùy chọn\)/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Tin nhắn SMS' }));
    fireEvent.click(screen.getByRole('button', { name: 'Đòi mã OTP' }));
    fireEvent.change(screen.getByLabelText('Trích đoạn tin nhắn hoặc lời thoại'), { target: { value: 'Gọi 0988777666 ngay' } });
    fireEvent.click(screen.getByRole('button', { name: 'Xem trước' }));
    const text = (await screen.findByText(/Được chia sẻ với cộng đồng/)).closest('section')!.textContent!;
    expect(text).toContain('Tin nhắn SMS');
    expect(text).toContain('Đòi mã OTP');
    expect(text).not.toContain('0988777666');
    fireEvent.click(screen.getByRole('button', { name: 'Gửi báo cáo' }));
    expect(await screen.findByText('Cảm ơn bạn')).toBeTruthy();
  });
});
