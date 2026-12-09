// SM-055: simulated agent. Fixed, scripted output; no LLM and no clustering. Placeholder content until PO delivers it.
import type { AgentStep, AiProposal } from './types.ts';

export const DEFAULT_AGENT_STEP_MS = 2000;

const EVIDENCE = [
  '[MẪU GIẢ 1] Nhắn mời nhận quà hoàn thuế, gửi [LINK] yêu cầu cài ứng dụng',
  '[MẪU GIẢ 2] Gọi từ [SĐT] báo được hoàn thuế, hướng dẫn cài ứng dụng',
  '[MẪU GIẢ 3] Bảo tải ứng dụng từ [LINK] để nhận tiền hoàn thuế',
  '[MẪU GIẢ 4] Yêu cầu cấp quyền trợ năng cho ứng dụng "hoàn thuế"',
  '[MẪU GIẢ 5] Hứa hoàn thuế, đòi chuyển phí xác minh vào [STK]',
  '[MẪU GIẢ 6] Email từ [EMAIL] đính kèm ứng dụng hoàn thuế',
];

export const AGENT_STEPS: AgentStep[] = [
  { step: 1, text: 'Đọc 18 báo cáo chưa phân loại', simulated: true },
  { step: 2, text: 'Gom 3 nhóm; nhóm 1: 6 báo cáo từ 6 thiết bị', evidence: EVIDENCE, simulated: true },
  { step: 3, text: 'Hoàn thuế giả qua ứng dụng lạ', simulated: true },
  { step: 4, text: 'Gửi đề xuất chờ kiểm duyệt', simulated: true },
];

export const AGENT_PROPOSAL: AiProposal = {
  id: 'proposal-tax-refund',
  name: 'Hoàn thuế giả qua ứng dụng lạ',
  signs: ['Hứa hoàn thuế bất ngờ', 'Yêu cầu cài ứng dụng ngoài kho chính thức', 'Đòi quyền trợ năng hoặc phí xác minh'],
  advice: ['Không cài ứng dụng từ link lạ', 'Không cấp quyền trợ năng', 'Tự liên hệ cơ quan thuế qua kênh chính thức'],
  evidenceCount: EVIDENCE.length,
  status: 'AI_PROPOSED',
  modelId: 'scripted-agent-v0',
  simulated: true,
};

/** Plays the scripted steps; returns a cancel function. */
export function playAgent(stepMs: number, onStep: (step: AgentStep) => void, onDone: () => void): () => void {
  const timers = AGENT_STEPS.map((step, i) =>
    setTimeout(() => {
      onStep(step);
      if (i === AGENT_STEPS.length - 1) onDone();
    }, stepMs * (i + 1)),
  );
  return () => timers.forEach(clearTimeout);
}
