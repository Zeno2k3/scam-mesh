import { describe, expect, it } from 'vitest';
import { evidenceParts, formatSecondsVi, isRedactedEvidence } from './agentPanel.ts';

describe('isRedactedEvidence (SM-055 AC2 UI guard)', () => {
  it('accepts lines that only carry redaction tokens', () => {
    expect(isRedactedEvidence('[MẪU GIẢ 1] Gọi từ [SĐT] báo hoàn thuế, gửi [LINK]')).toBe(true);
    expect(isRedactedEvidence('Gom 3 nhóm; nhóm 1: 6 báo cáo')).toBe(true);
  });
  it('rejects 6+ digit runs, also split by spaces or dots, and URLs', () => {
    expect(isRedactedEvidence('chuyển vào 123456')).toBe(false);
    expect(isRedactedEvidence('gọi 09x 123 456')).toBe(false);
    expect(isRedactedEvidence('gọi 0.12.34.56')).toBe(false);
    expect(isRedactedEvidence('vào https://example.test')).toBe(false);
    expect(isRedactedEvidence('vào www.example.test')).toBe(false);
  });
});

describe('evidenceParts', () => {
  it('marks only redaction tokens', () => {
    expect(evidenceParts('[MẪU GIẢ 2] Gọi từ [SĐT] rồi gửi [LINK]')).toEqual([
      { text: '[MẪU GIẢ 2] Gọi từ ', token: false },
      { text: '[SĐT]', token: true },
      { text: ' rồi gửi ', token: false },
      { text: '[LINK]', token: true },
    ]);
  });
});

describe('formatSecondsVi', () => {
  it('uses one decimal with a comma', () => {
    expect(formatSecondsVi(12_345)).toBe('12,3');
  });
});
