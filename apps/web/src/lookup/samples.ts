import { buildVietQr } from './qrParse.ts';

/**
 * Demo-only sample QR codes (all values are invented). Their hashes must match the seeded fixtures,
 * guarded by samples.test.ts, so a sample really finds the seeded community reports.
 */
export interface QrSample { id: string; title: string; hint: string; payload: string }

export const QR_SAMPLES: QrSample[] = [
  { id: 'link', title: 'QR dẫn tới link', hint: 'Giả khuyến mãi ngân hàng', payload: 'https://khuyen-mai-vcb.example/nhan-thuong' },
  { id: 'bank', title: 'QR chuyển khoản', hint: 'Số tài khoản có báo cáo', payload: buildVietQr('970436', '001122334455', { holder: 'NGUYEN VAN A', purpose: 'Thanh toan don hang' }) },
  { id: 'unknown', title: 'QR chuyển khoản lạ', hint: 'Chưa có báo cáo nào', payload: buildVietQr('970415', '9876543210', { holder: 'TRAN THI B' }) },
  { id: 'invest', title: 'QR dẫn tới link đầu tư', hint: 'Giả đầu tư sinh lời', payload: 'https://dau-tu-sieu-loi-nhuan.example' },
];
