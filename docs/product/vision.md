# Scam Mesh — Vision (phạm vi Prototype)

> Trạng thái: Draft v0.1 — 2026-12-09 — Owner: PO
> Tài liệu liên quan: [backlog.md](./backlog.md), [demo-script.md](./demo-script.md)

## 1. Giả định (có thể sai — cần người dùng xác nhận)

| # | Giả định |
|---|---|
| A1 | Prototype dùng để **demo cho đối tác B2B / nhà đầu tư**, thời gian làm **4–6 tuần**. |
| A2 | Luồng cốt lõi chạy **thật đầu-cuối**: báo cáo → chuẩn hóa + ẩn danh → chấm điểm/xác minh đơn giản → tra cứu & cảnh báo gần real-time. |
| A3 | Tích hợp thật với ngân hàng/nhà mạng/ví, phân tích giọng nói/cuộc gọi: **mock hoặc ngoài phạm vi**. |
| A4 | Toàn bộ dữ liệu demo là **dữ liệu giả**; không dùng số điện thoại/STK của người thật. |
| A5 | Nền tảng: **web app responsive** (mô phỏng app người dùng) + console moderator + console đối tác mock. Không làm app native. |
| A6 | "Người dùng có nguy cơ tương tự" trong prototype = người dùng đã **theo dõi (watchlist)** indicator đó, hoặc **đăng ký chủ đề kịch bản** (ví dụ "giả danh công an"). Không dùng profiling hành vi. |
| A7 | Đăng nhập dùng **tài khoản demo** (không OTP thật, không eKYC). |

## 2. Vấn đề

- Lừa đảo qua điện thoại, chuyển khoản, link, QR và chat lan rất nhanh; nạn nhân thường không có cách kiểm tra nhanh một số/STK/link trước khi hành động.
- Danh sách đen hiện có thường tập trung, cập nhật chậm và không nhận diện được **kịch bản** đang lan (cùng một mẫu giả danh công an/đầu tư dùng nhiều số khác nhau).
- Báo cáo cộng đồng có giá trị nhưng dễ bị **đầu độc** (báo cáo sai, vu khống, spam) và dễ lộ dữ liệu cá nhân.
- Quy mô thiệt hại: README nêu "hơn 1.500 vụ, thiệt hại ước tính hơn 1.600 tỷ đồng năm 2025" — **chưa có nguồn trích dẫn; cần xác minh nguồn trước khi dùng trong pitch** (xem câu hỏi mở Q5).

## 3. Persona

| ID | Persona | Nhu cầu chính | Trong prototype |
|---|---|---|---|
| P1 | **Người dùng có nguy cơ** (ví dụ: người lớn tuổi, người hay mua bán online) | Kiểm tra nhanh số/STK/link; được cảnh báo trước khi chuyển tiền | IN |
| P2 | **Người báo cáo** (nạn nhân hoặc người nhận tin nhắn lừa đảo) | Báo cáo nhanh, không bị lộ danh tính | IN |
| P3 | **Moderator nội bộ** | Xác minh/bác bỏ tín hiệu, xử lý khiếu nại, chống spam | IN |
| P4 | **Đối tác B2B** (ngân hàng, ví, nhà mạng, sàn TMĐT) | Tra cứu rủi ro qua API, nhận feed tín hiệu rủi ro cao | IN (mock) |
| P5 | **Chủ indicator bị báo cáo nhầm** (người có số/STK bị gắn nhãn sai) | Khiếu nại, được gỡ nhanh | IN |
| P6 | **Cơ quan chức năng** | Thống kê xu hướng, bằng chứng phục vụ điều tra | OUT (chỉ nhắc trong pitch) |

## 4. Giá trị cốt lõi prototype phải chứng minh

1. **Nhanh**: một tín hiệu đủ tin cậy tới được người có nguy cơ trong vòng dưới 1 phút (môi trường demo).
2. **Hơn danh sách đen**: nhận diện được **kịch bản** (mẫu chat) chứ không chỉ từng số/STK.
3. **Chống đầu độc**: spam/vu khống từ tài khoản kém tin cậy không tự sinh cảnh báo; có quy trình khiếu nại và gỡ.
4. **Privacy-by-design**: hệ thống không lưu giá trị thô của số điện thoại/STK; nội dung chat được redact trước khi lưu.
5. **B2B-ready**: đối tác tra cứu/nhận tín hiệu qua API + webhook (mock).

## 5. Nguyên tắc quyền riêng tư & chống lạm dụng (áp dụng cho mọi story)

- **Tối thiểu hóa** (Nghị định 13/2023/NĐ-CP): indicator (SĐT, STK) chỉ lưu dạng **HMAC-SHA256 với secret key phía server** + chuỗi **masked** để hiển thị (ví dụ `09xx xxx 123`). Không dùng hash trơn vì không gian SĐT nhỏ, dễ brute-force.
- **Nội dung chat**: redact SĐT, STK, email, họ tên (nếu nhận diện được) trước khi lưu; chỉ lưu bản đã redact + indicator đã hash.
- **Ảnh QR**: chỉ decode lấy nội dung, **không lưu ảnh**.
- **Danh tính người báo cáo** không bao giờ hiển thị cho người tra cứu, đối tác hay chủ indicator; moderator chỉ thấy pseudonymous ID + trust score.
- **Không log PII thô** ở application log, error log, analytics.
- **Ngôn ngữ cảnh báo** trung lập, tránh vu khống: "được cộng đồng báo cáo có dấu hiệu lừa đảo" — chỉ dùng "đã xác minh lừa đảo" khi moderator xác minh.
- **Chống lạm dụng**: phải đăng nhập mới báo cáo; rate limit; đếm **người báo cáo độc lập** có trọng số trust; phát hiện burst; mọi cảnh báo push đều qua ngưỡng hoặc moderator; có khiếu nại/gỡ.

## 6. Success metrics cho prototype

| Metric | Định nghĩa | Mục tiêu prototype |
|---|---|---|
| **Time-to-alert** | Từ lúc báo cáo làm indicator vượt ngưỡng "Rủi ro cao" (hoặc moderator xác minh) tới lúc cảnh báo hiển thị trên client người theo dõi | p95 ≤ 60 giây (môi trường demo) |
| **Lookup latency** | Thời gian phản hồi tra cứu (app và partner API) | p95 ≤ 500 ms với dữ liệu seed |
| **Precision cảnh báo** | Tỉ lệ indicator ở mức "Rủi ro cao"/"Đã xác minh" là lừa đảo thật, đo trên **bộ dữ liệu giả có gán nhãn** | ≥ 90% |
| **False positive rate** | Tỉ lệ indicator vô hại (trong bộ test) bị đẩy lên "Rủi ro cao" | ≤ 5% |
| **Kháng đầu độc** | Kịch bản: 10 báo cáo trong 10 phút từ tài khoản mới (< 24h) nhắm một indicator vô hại | 0 cảnh báo push được phát ra; indicator vào hàng đợi moderator |
| **Rò rỉ PII** | Quét DB + log tìm SĐT/STK thô từ bộ seed | 0 kết quả |
| **Độ ổn định demo** | Chạy demo script đầy đủ | 3 lần liên tiếp không lỗi, có nút reset dữ liệu |

Lưu ý: precision/FP trên dữ liệu giả chỉ là kiểm tra hợp lý (sanity check), **không** phải bằng chứng hiệu quả thực tế. Metric kinh doanh (số buổi demo, số LOI/MOU với đối tác) do người dùng/PM đặt.

## 7. Mô hình kinh doanh SaaS (định hướng, chưa build trong prototype)

| Gói | Đối tượng trả tiền | Nội dung |
|---|---|---|
| Consumer (miễn phí) | — (B2B2C: phân phối qua app đối tác) | Tra cứu, báo cáo, cảnh báo |
| Risk Lookup API | Ngân hàng, ví, sàn TMĐT | Tra cứu theo lượt/hạn mức tháng |
| Real-time Signal Feed | Ngân hàng, ví, nhà mạng | Webhook/stream tín hiệu rủi ro cao, theo subscription |
| Partner SDK / white-label | Ngân hàng, ví, nhà mạng | Nhúng cảnh báo vào app/luồng chuyển tiền của đối tác |
| Authority Dashboard | Cơ quan chức năng | Hợp tác, có thể miễn phí; thống kê xu hướng kịch bản |

Giá và đơn vị tính: **chưa xác định** — cần khảo sát với đối tác; không đưa số giá vào pitch khi chưa có cơ sở.

## 8. Câu hỏi mở

- **Q1**: Đối tượng demo chính là nhà đầu tư hay một đối tác cụ thể (ngân hàng/nhà mạng)? → quyết định độ ưu tiên của SM-017/SM-018 (API/webhook) so với SM-019 (dashboard).
- **Q2**: Web responsive có đủ, hay bắt buộc có app mobile?
- **Q3**: Có được dùng LLM/dịch vụ AI bên ngoài để phân tích kịch bản chat không (chỉ với dữ liệu giả)? Sản phẩm thật sẽ cần redact trước hoặc model tự host.
- **Q4**: Ngày demo cụ thể và độ dài (4 hay 6 tuần)?
- **Q5**: Nguồn của số liệu "1.500 vụ / 1.600 tỷ đồng năm 2025" trong README.
- **Q6**: Đồng ý định nghĩa "người có nguy cơ tương tự" = watchlist + đăng ký chủ đề kịch bản (A6)?
- **Q7**: Có cần tư vấn pháp lý về nhãn cảnh báo (rủi ro vu khống) trước khi demo công khai không?
