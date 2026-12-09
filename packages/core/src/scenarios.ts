// Content from backlog §5 (PO). General prevention advice for demo data only.
import type { ScenarioId } from './types.ts';

export interface Scenario {
  name: string;
  signs: string[];
  advice: string[];
}

export const SCENARIOS: Record<Exclude<ScenarioId, 'OTHER'>, Scenario> = {
  IMPERSONATE_POLICE: {
    name: 'Giả danh công an / cơ quan nhà nước',
    signs: ['Gọi báo bạn liên quan vụ án, rửa tiền', 'Đe dọa bắt giữ', 'Yêu cầu giữ bí mật'],
    advice: ['Không chuyển tiền', 'Không cài ứng dụng hay bấm link theo yêu cầu', 'Cúp máy và tự liên hệ cơ quan công an nơi cư trú'],
  },
  INVESTMENT: {
    name: 'Đầu tư / tiền ảo / chứng khoán',
    signs: ['Hứa lợi nhuận cao, cam kết không lỗ', 'Mời vào nhóm "chuyên gia"', 'Cho rút lãi nhỏ lúc đầu'],
    advice: ['Không nạp tiền vào nền tảng lạ', 'Không chuyển tiền cho cá nhân', 'Kiểm tra giấy phép của tổ chức'],
  },
  TASK_JOB: {
    name: 'Việc làm online / làm nhiệm vụ',
    signs: ['Việc nhẹ lương cao', '"Làm nhiệm vụ" like/đơn hàng', 'Yêu cầu nạp tiền để nhận hoa hồng'],
    advice: ['Không nạp tiền để nhận việc', 'Không cung cấp CCCD/OTP', 'Dừng ngay khi bị yêu cầu đóng thêm tiền'],
  },
  IMPERSONATE_BANK: {
    name: 'Giả danh ngân hàng / khóa tài khoản',
    signs: ['Tin nhắn báo khóa tài khoản', 'Mời nâng hạn mức', 'Link đăng nhập lạ'],
    advice: ['Không bấm link', 'Không cung cấp OTP/mật khẩu', 'Gọi tổng đài in trên thẻ ngân hàng'],
  },
  ONLINE_SHOPPING: {
    name: 'Mua bán online / đặt cọc',
    signs: ['Giá rẻ bất thường', 'Giục đặt cọc', 'STK không trùng tên người bán'],
    advice: ['Không đặt cọc cho người lạ', 'Ưu tiên thanh toán qua sàn/COD', 'Tra cứu STK trước khi chuyển'],
  },
};

export const TREND_SCENARIOS = Object.keys(SCENARIOS) as Exclude<ScenarioId, 'OTHER'>[];
export const SCENARIO_IDS: ScenarioId[] = [...TREND_SCENARIOS, 'OTHER'];

// Placeholder general advice (backlog does not define it); needs PO review.
export const GENERAL_ADVICE = [
  'Không chuyển tiền khi chưa xác minh người nhận',
  'Không cung cấp OTP/mật khẩu',
  'Tự liên hệ tổ chức qua kênh chính thức',
];

export function adviceFor(scenarioId: ScenarioId | null): string[] {
  return [...(scenarioId && scenarioId !== 'OTHER' ? SCENARIOS[scenarioId].advice : GENERAL_ADVICE)];
}
