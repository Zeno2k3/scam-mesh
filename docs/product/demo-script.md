# Scam Mesh — Demo Script Prototype (≈ 5 phút)

> Trạng thái: Draft v0.1 — 2026-12-09 — Owner: PO
> Story liên quan: xem [backlog.md](./backlog.md). Toàn bộ dữ liệu là **dữ liệu giả** (SM-020), hiển thị dạng masked.

## Chuẩn bị

- Chạy reset demo (SM-020) ngay trước buổi demo.
- Màn hình chia 4 cửa sổ: **(1)** app của *Bình* (người báo cáo), **(2)** app của *cô Lan* (người dùng có nguy cơ, đã đăng ký chủ đề "Giả danh công an"), **(3)** console moderator, **(4)** console ngân hàng đối tác mock + dashboard.
- Kịch bản chat mẫu, nút "Mô phỏng báo cáo" (bắn báo cáo từ tài khoản seed) và nút "Mô phỏng tấn công spam" đã sẵn.
- **Phương án dự phòng**: video quay sẵn toàn bộ luồng; nếu real-time lỗi, chuyển sang video và tiếp tục thuyết minh.

## Kịch bản

| Thời gian | Cảnh | Người demo làm | Điều khán giả thấy | Story |
|---|---|---|---|---|
| 0:00–0:30 | **Vấn đề** | Mở dashboard: "Lừa đảo lan theo kịch bản, không chỉ theo từng số." | Top kịch bản đang lan, số báo cáo 24h | SM-019 |
| 0:30–1:30 | **Báo cáo** | Bình dán đoạn chat giả danh công an (có 1 SĐT, 1 STK, 1 link) | Hệ thống trích 3 indicator, hiển thị bản đã redact, gán kịch bản "Giả danh công an" + lời khuyên; Bình bấm gửi | SM-006, SM-007, SM-011 |
| 1:30–2:00 | **Xác minh cộng đồng** | Bấm "Mô phỏng báo cáo": 3 tài khoản tin cậy báo cáo cùng STK/SĐT | Mức rủi ro đổi `SUSPICIOUS` → `HIGH_RISK`, hiện lý do chấm điểm | SM-009, SM-010 |
| 2:00–2:45 | **Cảnh báo real-time** | Chuyển sang app cô Lan (không thao tác gì) | Cảnh báo bật lên: "Kịch bản giả danh công an đang lan rộng. SĐT 09xx xxx 678 được cộng đồng báo cáo. Không chuyển tiền, không cài ứng dụng theo yêu cầu." Đồng hồ time-to-alert hiển thị < 60 giây. Cô Lan tra cứu STK người lạ gửi → `HIGH_RISK` | SM-013, SM-014, SM-015 |
| 2:45–3:30 | **Đối tác ngân hàng** | Mở console ngân hàng mock; chạy 1 lệnh gọi Lookup API | Webhook đã nhận sự kiện STK `****4321` `HIGH_RISK` (payload chỉ có masked + token); API trả mức rủi ro < 500 ms → "ngân hàng có thể cảnh báo trước khi khách bấm chuyển" | SM-017, SM-018 |
| 3:30–4:15 | **Chống đầu độc + khiếu nại** | Bấm "Mô phỏng tấn công spam": 10 tài khoản mới báo cáo số của "chị Hoa" (vô hại) | Không có cảnh báo nào phát ra; console moderator hiện mục cờ `BURST`. Chị Hoa gửi khiếu nại → moderator bác bỏ báo cáo → tra cứu số chị Hoa hiển thị đã gỡ; audit log ghi lại | SM-010, SM-012, SM-016, SM-021 |
| 4:15–4:45 | **Quyền riêng tư** | Mở bảng indicator trong DB (hoặc màn "privacy view") | Chỉ có HMAC + masked, không có số/STK thô; chat đã redact; không lưu ảnh QR | SM-008 |
| 4:45–5:00 | **Kết** | Quay về dashboard | Tóm tắt: báo cáo → xác minh → cảnh báo < 1 phút; mô hình API/feed cho đối tác | SM-019 |

## Thông điệp chính (nói khi demo)

1. "Một người báo cáo, nhiều người được bảo vệ — trong chưa tới một phút."
2. "Chúng tôi nhận diện kịch bản, nên số mới vẫn bị phát hiện."
3. "Spam và vu khống không tự biến thành cảnh báo; ai bị báo cáo nhầm có quyền khiếu nại."
4. "Không lưu số điện thoại hay STK thô — thiết kế theo Nghị định 13/2023."

## Tiêu chí demo đạt (cho tester)

- Chạy đủ 8 cảnh, 3 lần liên tiếp sau reset, không lỗi.
- Time-to-alert ở cảnh 2:00–2:45 và cảnh webhook ≤ 60 giây.
- Cảnh chống đầu độc: 0 cảnh báo push được phát.
- Không có giá trị thô của SĐT/STK nào xuất hiện trên màn hình hay trong log trong suốt buổi demo.
