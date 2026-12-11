import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import type { AiProposal } from '@scam-mesh/core';
import { Guide } from './Guide.tsx';

const proposal = (status: AiProposal['status']): AiProposal => ({
  id: 'proposal-test',
  name: 'Kịch bản giả để test',
  signs: ['Dấu hiệu A'],
  advice: ['Hành động B'],
  evidenceCount: 6,
  status,
  modelId: 'scripted-agent-v0',
  simulated: true,
});

afterEach(cleanup);

describe('ProposalCard on the Guide tab (SM-055 AC3/AC4, design §8.3)', () => {
  it('shows the pending label, dashed border, headings, fake-data note and status line', () => {
    render(<Guide trending={{ scenarios: [], proposals: [proposal('AI_PROPOSED')] }} />);
    const card = screen.getByRole('article', { name: 'Kịch bản mới do AI đề xuất, mô phỏng: Kịch bản giả để test' });
    expect(card.className).toMatch(/border-dashed/);
    expect(screen.getByText('Kịch bản mới · AI đề xuất · chờ kiểm duyệt')).toBeTruthy();
    expect(screen.getByText('MÔ PHỎNG — kết quả dựng sẵn theo kịch bản')).toBeTruthy();
    expect(card.textContent).toMatch(/Dấu hiệu nhận biết/);
    expect(card.textContent).toMatch(/Nên làm/);
    expect(screen.getByText('Dựa trên 6 báo cáo ẩn danh (dữ liệu giả).')).toBeTruthy();
    expect(screen.getByText('Chưa dùng để cảnh báo — đang chờ người kiểm duyệt.')).toBeTruthy();
  });

  it('switches to the approved label and solid border, and keeps the MÔ PHỎNG label', () => {
    render(<Guide trending={{ scenarios: [], proposals: [proposal('APPROVED')] }} />);
    const card = screen.getByRole('article', { name: /Kịch bản giả để test$/ });
    expect(card.className).toMatch(/border-solid/);
    expect(card.className).not.toMatch(/border-dashed/);
    expect(screen.getByText('✓ Kịch bản mới · AI đề xuất · đã kiểm duyệt')).toBeTruthy();
    expect(screen.queryByText('Kịch bản mới · AI đề xuất · chờ kiểm duyệt')).toBeNull();
    expect(screen.getByText('MÔ PHỎNG — kết quả dựng sẵn theo kịch bản')).toBeTruthy();
    expect(screen.getByText('Đã qua người kiểm duyệt. Không số nào bị gắn cờ chỉ vì AI.')).toBeTruthy();
  });

  it('renders no proposal card without proposals', () => {
    render(<Guide trending={{ scenarios: [], proposals: [] }} />);
    expect(screen.queryByText(/AI đề xuất/)).toBeNull();
  });
});
