import type { ReportEvidence, ScenarioId } from './types.ts';

// Minimal FAKE fixture for numbers X and W only; the full seed is T-049-2.
// Patterned values chosen to be obviously fake. Illustration data, never use for real people.
export const DEMO_CALLERS = {
  X: '0900 000 001', // seeded with 2 reporting devices (SUSPICIOUS)
  W: '0900 000 002', // no reports (UNKNOWN)
} as const;

export const SEED_X_REPORTERS = ['seed-device-1', 'seed-device-2'];

/**
 * More FAKE indicators so the statistics tab has something to show (nothing here is a real number, account or site).
 * Phones are patterned, accounts are patterned, links use the reserved .example TLD. These never create alerts and
 * are not counted in the scenario trend (the documented seed trend stays X only).
 */
export interface DemoSeedIndicator {
  type: 'phone' | 'bank' | 'url';
  value: string;
  scenarioId: Exclude<ScenarioId, 'OTHER'>;
  reporters: number;
  hoursAgo: number;
  /** Evidence carried by the first reporters (already redacted). */
  evidence: ReportEvidence[];
}

export const DEMO_SEED_INDICATORS: DemoSeedIndicator[] = [
  {
    type: 'url', value: 'khuyen-mai-vcb.example/nhan-thuong', scenarioId: 'IMPERSONATE_BANK', reporters: 6, hoursAgo: 1,
    evidence: [
      { channel: 'SMS', when: 'TODAY', signs: ['SUSPICIOUS_LINK', 'FAKE_IDENTITY'], excerpt: 'Quý khách được tặng điểm thưởng, bấm [LINK] để nhận trước hôm nay.', attachments: 1 },
      { channel: 'SMS', when: 'TODAY', signs: ['SUSPICIOUS_LINK', 'ASKED_OTP'], loss: 'NONE' },
    ],
  },
  {
    type: 'bank', value: '0011 2233 4455', scenarioId: 'ONLINE_SHOPPING', reporters: 5, hoursAgo: 2,
    evidence: [
      { channel: 'SOCIAL', when: 'WEEK', loss: 'LT_1M', signs: ['TOO_GOOD_OFFER', 'ASKED_DEPOSIT'], excerpt: 'Giá rẻ hơn thị trường, yêu cầu đặt cọc 30% rồi chặn liên lạc.', attachments: 2 },
      { channel: 'MESSAGING', when: 'WEEK', loss: 'M1_10', signs: ['ASKED_DEPOSIT'] },
    ],
  },
  {
    type: 'phone', value: '0911 000 101', scenarioId: 'INVESTMENT', reporters: 4, hoursAgo: 5,
    evidence: [{ channel: 'MESSAGING', when: 'TODAY', signs: ['TOO_GOOD_OFFER', 'URGENT_TRANSFER'], excerpt: 'Mời vào nhóm đầu tư, cam kết lãi 5% mỗi ngày, nạp tối thiểu trong hôm nay.' }],
  },
  {
    type: 'phone', value: '0933 000 303', scenarioId: 'TASK_JOB', reporters: 3, hoursAgo: 9,
    evidence: [{ channel: 'MESSAGING', when: 'WEEK', loss: 'M1_10', signs: ['ASKED_DEPOSIT', 'TOO_GOOD_OFFER'], attachments: 1 }],
  },
  {
    type: 'bank', value: '5566 7788 99', scenarioId: 'INVESTMENT', reporters: 3, hoursAgo: 7,
    evidence: [{ channel: 'WEBSITE', when: 'WEEK', loss: 'M10_100', signs: ['URGENT_TRANSFER'], excerpt: 'Nền tảng báo "nạp thêm để mở khóa rút tiền".' }],
  },
  {
    type: 'url', value: 'dau-tu-sieu-loi-nhuan.example', scenarioId: 'INVESTMENT', reporters: 3, hoursAgo: 12,
    evidence: [{ channel: 'WEBSITE', when: 'OLDER', signs: ['TOO_GOOD_OFFER'] }],
  },
  { type: 'phone', value: '0966 000 606', scenarioId: 'IMPERSONATE_BANK', reporters: 2, hoursAgo: 20, evidence: [] },
  { type: 'url', value: 'viec-nhe-luong-cao.example/nv', scenarioId: 'TASK_JOB', reporters: 2, hoursAgo: 15, evidence: [] },
  { type: 'bank', value: '1000 2000 3000', scenarioId: 'TASK_JOB', reporters: 1, hoursAgo: 30, evidence: [] },
];
