# Scam Mesh — Risk Register (Demo nhà đầu tư 12/12/2026)

> Trạng thái: **v0.3 — 2026-12-09 (sáng) — Owner: PM**. v0.3: team người thật + U1–U6 + AI — xem [Cập nhật v0.3](#cập-nhật-v03-0912-sáng--team-người-u1u6-ai--áp-dụng). v0.2: Rà lại tại mỗi cổng G0–G5 và trong status cuối ngày. Kế hoạch: [plan.md](./plan.md). Bảng rủi ro prototype 4–6 tuần (R01–R19) giữ ở [Phụ lục — SUPERSEDED](#phụ-lục--risk-register-prototype-46-tuần-v01-superseded).
> Thang đo: Tác động (I) và Xác suất (P) = 1 Thấp / 2 Trung bình / 3 Cao; Điểm = I × P. Với 3 ngày, mọi rủi ro ≥ 6 được kiểm tại từng cổng.

## Cập nhật v0.3 (09/12 sáng — team người, U1–U6, AI) — áp dụng

> Bảng này **có hiệu lực cao hơn** bảng "Top 8" bên dưới với các ID trùng. Kế hoạch: [plan.md — Kế hoạch v3](./plan.md#kế-hoạch-v3--team-người).

**Chấm lại rủi ro cũ**

| ID | Thay đổi | I | P | Điểm mới | Ghi chú |
|---|---|---|---|---|---|
| D-R1 | Real-time qua mạng thật → chỉ còn localhost (U3); bỏ spike tunnel/hotspot | 3 | 1 | 3 | Còn rủi ro SSE trên localhost và 2 bản `SignalBus` lệch hành vi; cổng G2 giữ nguyên, bậc lùi = local |
| D-R2 | Không kịp Must: nay phụ thuộc **số người thật** (gộp vào D-R13) | 3 | 3 | **9** | Xem D-R13 |
| D-R3 | Lỗi trên sân khấu: bỏ phần điện thoại/pin; thêm lỗi lớp OS giả (overlay chồng nhau, khung vỡ ở độ phân giải máy chiếu) | 3 | 2 | **6** | T-053-4 kiểm trên máy chiếu/màn ngoài; runbook T-PITCH-5 |
| D-R4 | U1–U6 đã chốt; còn mở Q-PM0 (số người) và Q-AI1 (API key) | 3 | 2 | **6** | Hạn Q-PM0: 09/12 12:00; Q-AI1: 10/12 10:00, mặc định nhánh dự phòng |
| D-R7 | Nghi ngờ tính thật: mở rộng sang AI (xem D-R11) | 3 | 2 | **6** | — |

**Rủi ro mới**

| ID | Rủi ro | Loại | I | P | Điểm | Giảm thiểu | Dấu hiệu kích hoạt | Owner (role) | Trạng thái |
|---|---|---|---|---|---|---|---|---|---|
| D-R9 | Không có / có muộn API key LLM (Q-AI1) → SM-055 không chạy thật được | Phụ thuộc bên thứ ba | 2 | 2 | 4 | Hạn 10/12 10:00; nhánh dự phòng T-055-8 (LLM cục bộ hoặc gom cụm không LLM, nhãn đúng mức); T-055-1 làm schema/prompt không cần key; không có lần chạy thật nào → bỏ cảnh 8 | 10/12 10:00 chưa có key | Người dùng (PM-PO) | Open |
| D-R10 | SM-055 chạy trực tiếp trên sân khấu không ổn định: kết quả sai cụm, > 60 s, API lỗi, không có Internet tại địa điểm | Kỹ thuật / Phụ thuộc | 2 | 2 | 4 | AC5 tự chuyển bản ghi có nhãn; T-055-6 chạy 10 lần; G5 chốt live hay bản ghi (mặc định **bản ghi** nếu < 9/10 đạt hoặc địa điểm không có mạng ổn định); chạy lại sáng 12/12 để bản ghi mới | T-055-6 < 9/10; Q-PM4 = không có mạng | AI | Open |
| D-R11 | Trình bày phần mô phỏng/luật như AI thật (deepfake, tín hiệu cuộc gọi, lớp OS, "deep learning") → mất uy tín khi bị hỏi, rủi ro quảng cáo sai với nhà đầu tư | Uy tín / Pháp lý | 3 | 2 | **6** | Cờ `simulated` bắt buộc nhãn trên UI (SM-056 AC2); câu trung thực in nghiêng trong demo-script không được cắt; slide "AI hôm nay / lộ trình"; QA kiểm nhãn trong video (T-PITCH-10); không chiếu mockup thay story bị cắt | Tổng duyệt thiếu câu trung thực; video thiếu nhãn | PM-PO + QA | Open |
| D-R12 | Dữ liệu gửi LLM bên ngoài chứa PII hoặc bị hiểu là chuyển dữ liệu cá nhân ra nước ngoài (NĐ 13/2023) | Pháp lý / Bảo mật | 3 | 1 | 3 | Chỉ báo cáo giả đã redact; lọc regex trước khi gửi, còn sót thì chặn; không gửi deviceId/HMAC/thời điểm; không log prompt/response; key chỉ trong `.env` máy demo; grep payload (SM-055 AC6); dữ liệu thật chỉ sau DPA + đánh giá chuyển dữ liệu ra nước ngoài (Q-AI2, POST-DEMO) | PII scan payload ≠ 0; key xuất hiện trong git | AI + BE | Open |
| D-R13 | Năng lực team chưa biết; nhu cầu 202 h (Must 144 h) trong khi 6 người ≈ 180 h; ngày 10/12 cần 86 h; FE là nút thắt (61 h) | Tiến độ | 3 | 3 | **9** | Chốt Q-PM0 trước 09/12 12:00 rồi cắt Should theo bảng plan v3.4; Should `day2` được trượt sang sáng 11/12, Must thì không; người fullstack nhận task FE ít UI; thứ tự cắt v3.6; G1/G3 lộ trễ sớm | G1 chưa có luồng local; Must `day2` chưa xong lúc 18:00 10/12 | PM-PO | Open |
| D-R14 | Đầu ra AI sai hoặc bị prompt injection lan tới người dùng (gắn tên kịch bản sai, "đánh dấu an toàn") | Kỹ thuật / Chống lạm dụng | 2 | 1 | 2 | `AI_PROPOSED` + duyệt thủ công; output qua JSON schema; dữ liệu báo cáo có phân cách; ca test injection trong seed (SM-055 AC7); AI không đổi mức rủi ro, không phát cảnh báo | T-055-6 phát hiện output làm theo chỉ dẫn trong báo cáo | AI + QA | Open |
| D-R15 | Phối hợp người thật: người vắng/ốm, bàn giao chậm, xung đột merge, Jira không cập nhật → PM báo tiến độ sai | Tiến độ / Vận hành | 2 | 2 | 4 | Subtask ≤ 4 h, 1 người; PR nhỏ, review bởi người khác trong 1 giờ; cập nhật Jira khi xong; status đọc Jira + git log, không theo lời kể; làn việc tách thư mục (`apps/web` theo màn hình, `packages/core`, `apps/api`) | Task "In progress" > 6 h; PR chờ review > 1 h | PM-PO | Open |
| D-R16 | Lớp cảnh báo "hệ điều hành" khiến nhà đầu tư nghĩ cảnh báo trong cuộc gọi đã khả thi trên iOS/Android thật | Uy tín / Sản phẩm | 2 | 2 | 4 | Nhãn "Mô phỏng thông báo hệ điều hành"; câu trung thực ở cảnh 5–7; slide nêu cần đối tác nhà mạng/OEM (Q-AI4 chưa kiểm chứng) | Câu hỏi Q&A về khả thi kỹ thuật không trả lời được | PM-PO (PO) | Open |

Rủi ro ≥ 6 kiểm tại mỗi cổng: D-R2/D-R13, D-R3, D-R4, D-R7/D-R11, D-R8.

## Top 8 rủi ro (bối cảnh 3 ngày) — v0.2 (một phần Superseded bởi Cập nhật v0.3)

| ID | Rủi ro | Loại | I | P | Điểm | Giảm thiểu | Dấu hiệu kích hoạt | Owner | Trạng thái |
|---|---|---|---|---|---|---|---|---|---|
| D-R1 | Real-time qua mạng thật (hotspot/tunnel/Wi-Fi hội trường) trễ > 5 s, rớt SSE hoặc bị buffer → cảnh 5 thất bại trước nhà đầu tư | Kỹ thuật / Vận hành | 3 | 2 | **6** | Build theo thứ tự A → C (local trước); spike mạng ngay 09/12 chiều; cổng **G2 10/12 12:00** với 4 tiêu chí; bậc lùi: remote nhiều máy → remote localhost → local; heartbeat 15 s + bù cảnh báo khi reconnect; mặc định U3 = không tin mạng hội trường | G2 không đạt 10/10; spike cho thấy tunnel > 2 s | Backend + Devops | Open |
| D-R2 | Không kịp Must trước G3 (frontend là nút thắt, mọi story có UI; 3 agent cùng scaffold repo trống gây xung đột) | Tiến độ | 3 | 2 | **6** | Backend gánh toàn bộ logic thuần + 2 bản `SignalBus`; designer viết sẵn copy; devops không đụng `apps/web`; contract v0 trước 11:00 ngày 1; thứ tự cắt PO; không cắt Must; G1 tối ngày 1 lộ trễ sớm | G1 (09/12 20:00) chưa có cảnh 3–5 local | PM + Frontend | Open |
| D-R3 | Lỗi trực tiếp trên sân khấu: laptop sleep, quên Reset, tab cũ còn state, trình duyệt chặn âm thanh/rung (autoplay, iOS không có vibrate), pin điện thoại | Vận hành | 3 | 2 | **6** | Runbook + checklist T-60; Reset ≤ 10 s; tổng duyệt 3 lần trên **đúng** thiết bị; người dùng chạm màn hình trước khi demo để mở khóa âm thanh; quy tắc 2 lỗi → video | Tổng duyệt < 3/3 đạt | Devops + Tester | Open |
| D-R4 | Người dùng chốt quyết định muộn hoặc không có mặt cho thử điện thoại thật / tổng duyệt → cổng G2, G5 quyết định trên thông tin thiếu | Tiến độ / Phụ thuộc | 3 | 2 | **6** | Mỗi quyết định U1–U15 có hạn theo giờ + mặc định; công việc ngày 1 không phụ thuộc stack (plan §9); xin trước 3 khung giờ (U13) | Quá hạn U1/U2 > 2 giờ; khung 10/12 11:00 bị hủy | PM | Open |
| D-R5 | Video dự phòng không có hoặc không dùng được (quay muộn, lộ giá trị thô, không phát offline) → mất lưới an toàn | Vận hành / Uy tín | 3 | 1 | 3 | Quay 11/12 17:00–18:30 sau code freeze; nếu G3 không đạt thì quay sớm tối 10/12 ("video-first"); tester xem lại video; 2 bản offline | 11/12 19:00 chưa có video đã kiểm | Devops + Tester | Open |
| D-R6 | Lộ PII / dữ liệu giả trùng người thật trên màn chiếu, slide, video, log (NĐ 13/2023, rủi ro vu khống) | Pháp lý / Uy tín | 3 | 1 | 3 | U8: domain `.example`/`.test`, giá trị sinh ngẫu nhiên, luôn hiện masked; server HMAC + không log body; mô tả tự do không lưu/không phát; quét PII trong checklist và trên video | Quét PII ≠ 0; thấy giá trị thô trên màn hình | Backend + Tester | Open |
| D-R7 | Nhà đầu tư nghi ngờ tính thật hoặc hỏi khó: "mockup hay chạy thật?", "vu khống thì sao?", số liệu không nguồn | Uy tín | 2 | 2 | 4 | Nói rõ: luồng báo cáo → cảnh báo chạy thật, dữ liệu giả, cuộc gọi là "Mô phỏng" (nhãn trên màn); slide chống đầu độc + khiếu nại ở lộ trình; chỉ dùng số liệu có nguồn (U9); Q&A trong demo-script | U9 quá hạn chưa có nguồn; tổng duyệt không trả lời được Q&A | PO | Open |
| D-R8 | Phạm vi phình / polish không dừng: thêm "wow", sửa giao diện sau code freeze, phá vỡ bản đã tổng duyệt | Tiến độ / Chất lượng | 2 | 3 | **6** | Cổng G4 cắt phạm vi 11/12 12:00; code freeze 14:00 có tag; sau freeze chỉ sửa lỗi chặn demo, tester xác nhận + PM đồng ý + chạy lại checklist; yêu cầu mới → backlog POST-DEMO | Commit mới sau 14:00 không gắn bug chặn demo | PM | Open |

Rủi ro đã ghi nhận nhưng nằm ngoài top 8: hai bản `SignalBus` lệch hành vi (tester chạy cùng checklist cả hai chế độ — gộp vào D-R1); quyết định chọn B (Next.js) sau G0 làm dời mốc 2 giờ (gộp vào D-R4); secret `INDICATOR_PEPPER` bị commit (`.env` trong `.gitignore`, `.env.example` — devops).

## Rủi ro ngoài phạm vi demo (ghi nhận cho giai đoạn sau)

- Hợp tác dữ liệu thật với ngân hàng/nhà mạng: thỏa thuận xử lý dữ liệu, đánh giá tác động xử lý DLCN theo NĐ 13/2023, cơ chế chia sẻ token HMAC giữa các bên.
- Quản lý key HMAC (KMS/HSM, rotation) và trách nhiệm pháp lý khi cảnh báo sai trên quy mô thật.
- Lạm dụng có tổ chức (farm thiết bị/tài khoản): bản demo chỉ đếm `deviceId` — giả mạo được; giải pháp thật (tài khoản, trust score, burst, moderator) ở backlog POST-DEMO.

---

# Phụ lục — Risk Register prototype 4–6 tuần v0.1 (SUPERSEDED)

> **Superseded 2026-12-09** bởi D1–D5. Giữ nguyên để dùng lại khi lập kế hoạch sau demo; nhiều mục (R05, R06, R09, R11, R15) vẫn đúng cho giai đoạn đó.


> Trạng thái: Draft v0.1 — 2026-12-09 — Owner: PM. Rà lại mỗi thứ Sáu cùng status report.
> Thang đo: Tác động (I) và Xác suất (P) = 1 Thấp / 2 Trung bình / 3 Cao; Điểm = I × P (≥ 6 = theo dõi hằng ngày). Quyết định D1–D10 (v0.1) xem [plan.md — Phụ lục A](./plan.md#phụ-lục-a--kế-hoạch-46-tuần-v01-superseded).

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

### Cập nhật 09/12 tối — tồn đọng sau SM-044 (SM-9 Done)

| ID | Rủi ro / việc tồn đọng | Loại | I | P | Điểm | Giảm thiểu | Owner (role) | Trạng thái |
|---|---|---|---|---|---|---|---|---|
| D-R20 | `redact` còn lọt: chữ số Unicode, dãy ≥ 20 chữ số, dạng `19.03.6543.21.00`, `evil[.]com`. Mô tả tự do không lưu/không phát (ADR) nên chỉ ảnh hưởng màn xem trước; nếu lọt sẽ lộ ở màn hình demo | Kỹ thuật / Privacy | 1 | 2 | 2 | Không dùng các mẫu này trong seed/kịch bản demo; vá regex nếu còn giờ (Should); bổ sung test | Backend | Open (Thấp) |
| D-R21 | `pnpm pii-scan` chưa gắn CI → có thể hồi quy PII sau khi sửa code | Quy trình | 2 | 1 | 2 | Chạy tay trước G3/freeze (T-QA-6, T-049-8); gắn CI nếu còn giờ | Devops / QA | Open (Thấp) |
| D-R22 | Khán giả/người đọc hiểu nhầm AC2 (HMAC) đã đầy đủ ở mọi chế độ: chế độ local dùng pepper trong bundle, chỉ minh họa | Uy tín / Privacy | 2 | 1 | 2 | Ghi rõ trong tài liệu demo/pitch; demo chính chạy chế độ server; không khẳng định bảo mật thật ở chế độ local (liên quan R13) | PO + PM | Open (Thấp) |

### Rủi ro ngoài phạm vi prototype (ghi nhận cho giai đoạn pilot)

- Hợp tác dữ liệu thật với ngân hàng/nhà mạng: cần thỏa thuận xử lý dữ liệu, đánh giá tác động xử lý DLCN theo NĐ 13/2023, có thể cần cơ chế chia sẻ token HMAC giữa các bên.
- Quản lý key HMAC (KMS/HSM, rotation) và trách nhiệm pháp lý khi cảnh báo sai trên quy mô thật.
- Lạm dụng có tổ chức (farm tài khoản) khi không có eKYC/OTP thật (SM-033 OUT).

