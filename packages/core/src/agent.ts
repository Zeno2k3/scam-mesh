// SM-055: simulated agent. Fixed, scripted input and output; no LLM and no clustering. Content: PO spec E4 v1.0 (11/12/2026).
import type { AgentStep, AiProposal } from './types.ts';

/** 3 s per step: the 4th step lands at 12 s (AC1 <= 20 s), slow enough for the presenter to read along. */
export const DEFAULT_AGENT_STEP_MS = 3000;

/** Scripted, already-redacted fake "OTHER" reports (SM-049 AC6, decision D-055-1). Not written to the store.
 *  group: 1 = new pattern (proposed), 2 = below the 5-device threshold, 3 = matches an existing scenario, null = isolated.
 *  device: fake seed device label, never displayed. */
export interface AgentCorpusReport { id: string; device: string; group: 1 | 2 | 3 | null; text: string }

export const AGENT_CORPUS: AgentCorpusReport[] = [
  { id: 'BC-K01', device: 'seed-k-01', group: 1, text: 'Nhận SMS báo được hoàn thuế thu nhập cá nhân, kèm [LINK] để tải ứng dụng nhận tiền' },
  { id: 'BC-K02', device: 'seed-k-02', group: 1, text: 'Người gọi từ [SĐT] xưng cán bộ thuế, nói tôi được hoàn thuế và hướng dẫn cài ứng dụng qua [LINK]' },
  { id: 'BC-K03', device: 'seed-k-03', group: 1, text: 'Ứng dụng tải từ [LINK] đòi bật quyền trợ năng, sau đó điện thoại tự thao tác và hiện màn hình chờ' },
  { id: 'BC-K04', device: 'seed-k-04', group: 1, text: 'Được hứa hoàn thuế nhưng phải chuyển phí xác minh hồ sơ vào [STK] trước' },
  { id: 'BC-K05', device: 'seed-k-05', group: 1, text: 'Nhận email từ [EMAIL] tiêu đề thông báo hoàn thuế, đính kèm tệp cài đặt ứng dụng' },
  { id: 'BC-K06', device: 'seed-k-06', group: 1, text: 'Được nhắn qua mạng xã hội gửi [LINK] cập nhật hồ sơ hoàn thuế, yêu cầu nhập mã OTP ngân hàng' },
  { id: 'BC-K07', device: 'seed-k-07', group: 2, text: 'Người gọi từ [SĐT] xưng nhân viên điện lực, báo nợ tiền điện và sắp cắt điện trong hôm nay' },
  { id: 'BC-K08', device: 'seed-k-08', group: 2, text: 'Tin nhắn báo cắt điện vì chậm thanh toán, yêu cầu chuyển khoản vào [STK] để giữ điện' },
  { id: 'BC-K09', device: 'seed-k-09', group: 2, text: 'Gọi báo hóa đơn điện bị tính sai, bảo bấm [LINK] để nhận lại tiền thừa' },
  { id: 'BC-K10', device: 'seed-k-10', group: 3, text: 'Tin nhắn báo tài khoản ngân hàng bị khóa tạm thời, bấm [LINK] để mở khóa' },
  { id: 'BC-K11', device: 'seed-k-11', group: 3, text: 'Người gọi từ [SĐT] xưng nhân viên ngân hàng, mời nâng hạn mức thẻ và hỏi mã OTP' },
  { id: 'BC-K12', device: 'seed-k-12', group: 3, text: 'SMS báo có giao dịch lạ, yêu cầu đăng nhập lại qua [LINK]' },
  { id: 'BC-K13', device: 'seed-k-13', group: null, text: 'Người lạ nói chuyển nhầm tiền, nhờ chuyển trả lại vào một [STK] khác' },
  { id: 'BC-K14', device: 'seed-k-14', group: null, text: 'Bán vé ca nhạc giá rẻ, nhận cọc qua [STK] rồi chặn liên lạc' },
  { id: 'BC-K15', device: 'seed-k-15', group: null, text: 'Tự xưng nhân viên giao hàng, đòi phí giao lại qua [LINK]' },
  { id: 'BC-K16', device: 'seed-k-16', group: null, text: 'Tin nhắn báo trúng thưởng xe máy, yêu cầu nộp phí nhận giải vào [STK]' },
  { id: 'BC-K17', device: 'seed-k-17', group: null, text: 'Mời cho thuê tài khoản mạng xã hội, hứa trả tiền hằng ngày' },
  { id: 'BC-K18', device: 'seed-k-18', group: null, text: 'Email từ [EMAIL] báo trúng học bổng du học, yêu cầu đóng phí hồ sơ' },
];

/** Evidence shown on the control page only (contract §8.9): group 1, labelled as fake, report id instead of device id. */
const EVIDENCE = AGENT_CORPUS.filter((r) => r.group === 1).map((r) => '[MẪU GIẢ · ' + r.id + '] ' + r.text);

export const AGENT_STEPS: AgentStep[] = [
  { step: 1, text: 'Đọc 18 báo cáo chưa phân loại', simulated: true },
  { step: 2, text: 'Gom 3 nhóm; nhóm 1: 6 báo cáo từ 6 thiết bị', evidence: EVIDENCE, simulated: true },
  { step: 3, text: 'Hoàn thuế giả qua ứng dụng lạ', simulated: true },
  { step: 4, text: 'Gửi đề xuất chờ kiểm duyệt', simulated: true },
];

export const AGENT_PROPOSAL: AiProposal = {
  id: 'proposal-tax-refund',
  name: 'Hoàn thuế giả qua ứng dụng lạ',
  signs: [
    'Báo bạn được hoàn thuế dù bạn không làm hồ sơ',
    'Gửi link cài ứng dụng ngoài kho ứng dụng chính thức',
    'Đòi bật quyền trợ năng, nhập OTP hoặc nộp phí xác minh',
  ],
  advice: [
    'Không cài ứng dụng từ link trong tin nhắn, cuộc gọi hay email',
    'Không bật quyền trợ năng, không đọc OTP cho bất kỳ ai',
    'Tự kiểm tra hoàn thuế qua kênh chính thức của cơ quan thuế',
  ],
  evidenceCount: EVIDENCE.length, // 6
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