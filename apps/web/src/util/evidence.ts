import type { EvidenceChannel, EvidenceLoss, EvidenceSign, EvidenceWhen } from '@scam-mesh/core';

export const CHANNEL_LABEL: Record<EvidenceChannel, string> = {
  CALL: 'Cuộc gọi', SMS: 'Tin nhắn SMS', MESSAGING: 'Zalo/Messenger', SOCIAL: 'Mạng xã hội', EMAIL: 'Email', WEBSITE: 'Trang web', QR: 'Mã QR', OTHER: 'Khác',
};
export const WHEN_LABEL: Record<EvidenceWhen, string> = { TODAY: 'Hôm nay', WEEK: 'Trong tuần', OLDER: 'Lâu hơn' };
export const LOSS_LABEL: Record<EvidenceLoss, string> = {
  NONE: 'Không mất tiền', LT_1M: 'Dưới 1 triệu', M1_10: '1–10 triệu', M10_100: '10–100 triệu', GT_100M: 'Trên 100 triệu',
};
export const SIGN_LABEL: Record<EvidenceSign, string> = {
  ASKED_OTP: 'Đòi mã OTP', THREATENED: 'Đe dọa', URGENT_TRANSFER: 'Giục chuyển tiền', INSTALL_APP: 'Bắt cài ứng dụng', SUSPICIOUS_LINK: 'Gửi link lạ', FAKE_IDENTITY: 'Giả danh', TOO_GOOD_OFFER: 'Lãi/lương quá cao', ASKED_DEPOSIT: 'Đòi nạp/đặt cọc',
};
