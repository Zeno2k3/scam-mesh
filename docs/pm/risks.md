# Scam Mesh — Risk Register (Prototype)

> Trạng thái: Draft v0.1 — 2026-12-09 — Owner: PM. Rà lại mỗi thứ Sáu cùng status report.
> Thang đo: Tác động (I) và Xác suất (P) = 1 Thấp / 2 Trung bình / 3 Cao; Điểm = I × P (≥ 6 = theo dõi hằng ngày). Quyết định D1–D10 xem [plan.md §8](./plan.md#8-quyết-định-người-dùng-cần-chốt).

| ID | Rủi ro | Loại | I | P | Điểm | Giảm thiểu | Dấu hiệu kích hoạt | Owner | Trạng thái |
|---|---|---|---|---|---|---|---|---|---|
| R01 | Phương án A (4 tuần, 67 SP) không kịp; velocity team agent chưa biết | Tiến độ | 3 | 3 | 9 | Khuyến nghị B; S1–S3 giống nhau nên chuyển A→B được tới cuối S1; thứ tự cắt backlog có sẵn; QR dời cuối | S1 đạt < 70% SP | PM | Open |
| R02 | Quyết định D1–D6 chốt muộn → design/contract bị chặn | Tiến độ | 3 | 2 | 6 | Mỗi quyết định có mặc định; làm `packages/core` (không phụ thuộc) trong lúc chờ | Quá 11/12 chưa có D1–D5 | PM / người dùng | Open |
| R03 | SM-015 real-time (8 SP) dồn vào S3 chỉ 4 ngày (nghỉ 01/01) | Tiến độ / Kỹ thuật | 3 | 2 | 6 | Backend dựng SSE + pub/sub "khung" từ S2; frontend làm UI cảnh báo trên mock từ S2; fallback polling 5 s | Cuối S2 chưa có SSE stream chạy thử | Backend | Open |
| R04 | SSE bị proxy/mạng buffer hoặc chặn khi demo tại chỗ đối tác | Kỹ thuật | 3 | 2 | 6 | Chạy local trên laptop (D7); heartbeat, `X-Accel-Buffering: no`; fallback polling; video dự phòng | Tổng duyệt time-to-alert > 60 s | Devops | Open |
| R05 | Rò rỉ PII: redact bỏ sót (đặc biệt họ tên), log body/error chứa SĐT/STK | Pháp lý (NĐ 13) / Kỹ thuật | 3 | 2 | 6 | HMAC + mask tại biên; pino redact + `scrubPII()`; PII scan DB + log trong CI (gate DoD); preview redacted cho người báo cáo | PII scan ≠ 0 | Backend + Tester | Open |
| R06 | Nhãn cảnh báo bị hiểu là cáo buộc → rủi ro vu khống/uy tín khi demo công khai | Pháp lý | 3 | 1 | 3 | Ngôn ngữ trung lập (SM-013 AC4); chỉ "đã xác minh" khi moderator duyệt; rà soát pháp lý D9 | Đối tác/luật sư phản hồi về nhãn | PO | Open |
| R07 | Dữ liệu giả trùng SĐT/STK của người thật, hiển thị trên màn hình demo/video | Pháp lý | 2 | 2 | 4 | Chỉ hiển thị masked; seed deterministic gắn nhãn DEMO; không đưa danh sách thô vào slide/video; tester rà video trước khi dùng | Thấy giá trị thô trên màn hình/video | Backend (seed) + Tester | Open |
| R08 | Keyword matcher tiếng Việt FP cao hoặc trượt biến thể câu chữ → cảnh demo "Giả danh công an" thất bại | Kỹ thuật | 2 | 2 | 4 | Bỏ dấu + chuẩn hóa; đo FP trên bộ vô hại trong CI; ngưỡng cấu hình; đoạn chat demo là ca kiểm thử cố định | FP > 5% hoặc chat demo không khớp | Backend | Open |
| R09 | Logic burst/trust có edge case → cảnh chống đầu độc phát cảnh báo nhầm trước khán giả | Kỹ thuật / Uy tín | 3 | 2 | 6 | `shouldNotify()` dùng chung push + webhook; E2E tự động kịch bản spam (SM-010 AC1) chạy mỗi PR | E2E poisoning đỏ | Tester | Open |
| R10 | OpenAPI thay đổi sau freeze → frontend/tester làm lại | Tiến độ | 2 | 2 | 4 | Freeze 15/12; đổi contract qua PR có thông báo; type sinh tự động để lỗi lộ ở `tsc` | > 2 PR đổi contract/sprint | Backend | Open |
| R11 | Agent làm lệch nhau (frontend/backend/tester hiểu khác AC), thiếu tích hợp | Tiến độ / Chất lượng | 2 | 3 | 6 | Contract-first; CI integration + E2E; demo nội bộ cuối sprint trên staging; PM kiểm tra trạng thái theo repo, không theo báo cáo miệng | Lỗi tích hợp phát hiện ở demo nội bộ | PM | Open |
| R12 | Máy demo hỏng/mất mạng trong buổi demo | Vận hành | 3 | 1 | 3 | Máy dự phòng cùng image; reset < 1'; video dự phòng; demo chạy offline được (không phụ thuộc dịch vụ ngoài) | — | Devops | Open |
| R13 | Khán giả hiểu nhầm mock là tích hợp thật với ngân hàng/nhà mạng, hoặc precision trên dữ liệu giả là hiệu quả thực tế | Uy tín / Pháp lý | 2 | 2 | 4 | Gắn nhãn "mock"/"dữ liệu giả" trên console đối tác và slide; disclaimer metrics (vision §6) | — | PO | Open |
| R14 | Số liệu thị trường trong README chưa có nguồn bị dùng trong pitch | Uy tín | 2 | 2 | 4 | D10: tìm nguồn hoặc bỏ số khỏi pitch | Đến hạn D10 chưa có nguồn | PO | Open |
| R15 | Commit nhầm secret (`.env`, key HMAC) | Bảo mật | 3 | 1 | 3 | `.env` trong `.gitignore`; `.env.example`; secret scan trong CI; app từ chối khởi động nếu thiếu key | Secret scan cảnh báo | Devops | Open |
| R16 | Cuối năm: người dùng ít thời gian duyệt/chốt (lễ 01/01, cuối năm) | Tiến độ | 2 | 2 | 4 | Gom quyết định một lần (plan §8) với mặc định; lịch duyệt cố định thứ Sáu | Quyết định quá hạn > 2 ngày | PM | Open |
| R17 | Phạm vi phình do phản hồi đối tác/nhà đầu tư giữa chừng | Tiến độ | 2 | 2 | 4 | Mọi yêu cầu mới vào backlog qua PO, xét sau demo; feature freeze cố định | Story mới chen vào sprint đang chạy | PO + PM | Open |
| R18 | Quyết định D6 (cho dùng LLM) đến muộn → làm lại matcher | Kỹ thuật | 1 | 1 | 1 | Interface `ScenarioClassifier`; mặc định keyword | D6 = có sau 15/12 | Backend | Open |
| R19 | VietQR parse sai mẫu thực tế | Kỹ thuật | 1 | 2 | 2 | Unit test mẫu VietQR giả; lỗi → nhập tay (SM-005 AC3); QR không nằm trong demo-script | — | Backend | Open |

## Rủi ro ngoài phạm vi prototype (ghi nhận cho giai đoạn pilot)

- Hợp tác dữ liệu thật với ngân hàng/nhà mạng: cần thỏa thuận xử lý dữ liệu, đánh giá tác động xử lý DLCN theo NĐ 13/2023, có thể cần cơ chế chia sẻ token HMAC giữa các bên.
- Quản lý key HMAC (KMS/HSM, rotation) và trách nhiệm pháp lý khi cảnh báo sai trên quy mô thật.
- Lạm dụng có tổ chức (farm tài khoản) khi không có eKYC/OTP thật (SM-033 OUT).
