# Scam Mesh — Kịch bản pitch nhà đầu tư (12/12/2026, 5–7 phút)

> Trạng thái: **v0.3.2 — 2026-12-11 — Owner: PO**. v0.3.2 (11/12 ~09:45, theo [spec E4 v1.1](./specs/E4-ai-in-demo.md) và [báo cáo QA E4](../qa/e4-test-report.md)): cảnh 7 — kịch bản lừa đảo còn **3 tín hiệu**, "giọng tổng hợp" chỉ bấm **sau** tín hiệu 3; cảnh 8 — thẻ đề xuất nằm ở tab **"Hướng dẫn"** (không phải "Đang lan rộng"), timeline ~12 giây, thêm câu bắt buộc "số liệu dựng sẵn". v0.3.1 (09/12 chiều, Q-AI1 đóng): cảnh 8 là **mô phỏng luồng agent theo kịch bản dựng sẵn**, không gọi LLM, không cần Internet; thêm bảng câu trung thực bắt buộc và Q&A về AI. v0.3 áp dụng U1–U6 + hướng AI (backlog [§0](./backlog.md#0-quyết-định-09122026-sáng--u1u6--ai-v03)): thêm cảnh cảnh báo ngoài app, cảnh "đang bị lừa" với số mới (hành vi + deepfake mô phỏng), cảnh AI phát hiện kịch bản mới. Kịch bản v0.2 giữ bên dưới, đánh dấu Superseded. v0.2: thay thế kịch bản 4 cửa sổ v0.1 (giữ ở [Phụ lục](#phụ-lục--kịch-bản-demo-v01-superseded)).
> Quyết định nền: D1–D5 trong [vision.md §0](../../../docs/product/vision.md#0-quyết-định-09122026). Story: [backlog.md](./backlog.md). Toàn bộ dữ liệu là **dữ liệu giả** (SM-049).

## Nhân vật và dữ liệu

- **Máy A — Anh Minh** (Hà Nội): vừa nhận cuộc gọi giả danh công an. Là người báo cáo.
- **Máy B — Bà Lan** (62 tuổi, Cần Thơ): không quen anh Minh, chỉ đã cài Scam Mesh. Là người được bảo vệ.
- **SỐ-X**: SĐT giả, kịch bản "Giả danh công an", seed sẵn 2 báo cáo → `SUSPICIOUS`. Báo cáo của anh Minh là thứ 3 → `HIGH_RISK`.
- **STK-Y**: STK giả, đã `HIGH_RISK` (kịch bản "Đầu tư/tiền ảo").
- Trên màn hình mọi giá trị hiển thị dạng che (ví dụ `09x xxx x678`). Giá trị thô chỉ có trong ghi chú của người demo.
- **SỐ-W** (v0.3): SĐT giả **chưa ai báo cáo** (`UNKNOWN`) — số mới của kẻ gian, dùng cho cảnh 7.
- **Bộ báo cáo "Khác"** (v0.3): 15–25 báo cáo giả đã redact, trong đó 6–8 báo cáo cùng một phương thức mới (nội dung do PO viết trong SM-049 AC6) — đầu vào của AI agent ở cảnh 8. **v0.3.1**: cả dữ liệu đầu vào lẫn kết quả agent (timeline 4 bước + 1 kịch bản đề xuất) đều **dựng sẵn theo kịch bản** (SM-049 AC6, SM-055).

## Chuẩn bị (T-15 phút)

1. **Phương án chính — ĐÃ CHỐT (U2, U3, U4)**: laptop chiếu 2 cửa sổ trình duyệt cạnh nhau, mỗi cửa sổ là **một khung điện thoại giả lập** đứng giữa (SM-053), nhãn "Máy A — Anh Minh" / "Máy B — Bà Lan" phía trên khung. Chạy **localhost** (có thể qua docker compose), không deploy, không tunnel. **v0.3.1: không cảnh nào cần Internet** — SM-055 là mô phỏng offline. *(v0.3, Superseded: "Nếu dùng SM-055 chạy trực tiếp: laptop cần Internet để gọi API LLM; không có → tự chạy bản ghi.")*
   - *(v0.2, Superseded)* **Phương án chính (khuyến nghị, chờ người dùng chốt — Q8)**: laptop chiếu 2 cửa sổ trình duyệt cạnh nhau, mỗi cửa sổ là một khung điện thoại có nhãn "Máy A — Anh Minh", "Máy B — Bà Lan" (SM-041 AC4). Chạy localhost → không phụ thuộc wifi hội trường.
2. ~~Phương án bổ sung: 2 điện thoại thật~~ — **Bỏ (U2, U3, U6)**. Nội dung v0.2: Phương án bổ sung: 2 điện thoại thật (cần URL truy cập được) — chỉ dùng nếu đã tập 3 lần thành công trên đúng mạng đó.
3. Trang điều khiển demo (SM-049) mở trên tab riêng/điện thoại của người hỗ trợ, khán giả không thấy.
4. Bấm **Reset**. Máy A để ở tab "Tra cứu". **v0.3**: Máy B mở Scam Mesh ở tab "Tra cứu" cho cảnh 3, sau cảnh 3 người hỗ trợ bấm Home để Máy B về màn hình chính (cho cảnh 5). Kiểm tra sau Reset không còn thẻ AI/kịch bản đã duyệt trên máy nào (SM-055 AC4). *(v0.3, Superseded: "Chạy SM-055 thật một lần trước giờ demo để có bản ghi mới nhất.")* *(v0.2: Máy B để ở tab "Đang lan rộng".)*
5. Slide: vấn đề, (demo), tầm nhìn, mô hình kinh doanh, lộ trình, ask.
6. **Dự phòng**: video quay sẵn toàn bộ phần demo (quay tối 11/12). Quy tắc: lỗi lần thứ nhất → Reset và thử lại 1 lần; lỗi lần hai → chuyển ngay sang video, không xin lỗi dài, tiếp tục thuyết minh.

## Kịch bản v0.3 (áp dụng — U2–U5 + AI)

Quy ước nhãn khi nói: thành phần **thật** (chạy thật trên dữ liệu giả) — báo cáo, ẩn danh hóa, chấm điểm, cảnh báo real-time, luật hành vi v0; **mô phỏng** — cuộc gọi, tín hiệu nội dung cuộc gọi, thông báo hệ điều hành, deepfake, **luồng AI agent phát hiện kịch bản mới** (v0.3.1: dữ liệu và kết quả dựng sẵn theo kịch bản; v0.3 xếp agent vào "thật nếu chạy trực tiếp" — Superseded). Câu in *nghiêng* trong cột "nói" là **câu trung thực bắt buộc**, không được bỏ khi cắt giờ.

| Thời gian | Cảnh | Người demo nói / làm | Khán giả thấy | Story | Nếu story chưa xong |
|---|---|---|---|---|---|
| 0:00–0:45 | **1. Vấn đề** (slide) | Như v0.2 cảnh 1, rút gọn. Thêm: "Và giờ kẻ gian còn dùng giọng nói giả bằng AI." | 1 slide số liệu có nguồn | — | — |
| 0:45–1:00 | **2. Giải pháp** (slide) | "Một người báo cáo, mọi người được bảo vệ — kể cả khi kẻ gian đổi số, nhờ hành vi và kịch bản." | Sơ đồ: Báo cáo → Ẩn danh → Cảnh báo; + Hành vi, + AI kịch bản mới | — | — |
| 1:00–1:20 | **3. Tra cứu** (Máy B) | Dán STK-Y → Kiểm tra. | Huy hiệu đỏ, kịch bản, 3 hành động | SM-042 | Must |
| 1:20–2:05 | **4. Báo cáo ẩn danh** (Máy A) | Như v0.2 cảnh 4 (dừng 3 giây ở màn xem trước ẩn danh). | Màn xem trước có `[STK]`; "Đã cảnh báo N thiết bị" | SM-043/044/045 | Must |
| 2:05–2:30 | **5. Cảnh báo ngoài app** (Máy B) | Trước cảnh 4, người hỗ trợ đã bấm Home trên Máy B (Bà Lan đang ở màn hình chính, **không mở Scam Mesh**). "Bà Lan không mở app, không quen anh Minh." *"Thông báo bạn thấy là mô phỏng thông báo của hệ điều hành trên khung điện thoại giả lập."* Bấm vào thông báo. | Heads-up notification trượt từ đỉnh khung ≤ 5 giây; bấm → chi tiết cảnh báo, "nhận sau ~2 giây" | SM-053, SM-054A, SM-046 | Must; nếu heads-up lỗi → mở app, dùng popup trong app (SM-046) |
| 2:30–3:05 | **6. Cuộc gọi từ số đã bị báo cáo** (Máy B) | Như v0.2 cảnh 6: "Gọi tới máy B từ SỐ-X" → lớp đỏ → "Từ chối". *"Màn cuộc gọi là mô phỏng trên web."* | Màn gọi + lớp đỏ cấp hệ thống → "Bạn vừa tránh được một cuộc gọi lừa đảo" | SM-048, SM-054A | Must |
| 3:05–4:05 | **7. Đang bị lừa — số mới chưa ai báo cáo** (Máy B) — **khoảnh khắc wow 2** | "Kẻ gian đổi số. Số này chưa ai báo cáo, nên không có lớp đỏ." Người hỗ trợ bấm "Gọi tới máy B từ SỐ-W" → **chờ** bà Lan bấm "Nghe" (tín hiệu gửi trước khi Nghe bị bỏ qua). Kịch bản lừa đảo có **3 tín hiệu** (nút "Kịch bản lừa đảo: tín hiệu tiếp theo (i/3)"), bấm theo lời kể: (1) "Hắn xưng cán bộ, nói bà liên quan vụ án" → chưa có cảnh báo → (2) "Dặn bà không được nói với ai" → banner vàng với 2 lý do → (3) "Giục chuyển tiền gấp vào tài khoản 'tạm giữ'" → **lớp phủ đỏ toàn màn hình** "Có thể bạn đang bị lừa đảo" với 3 lý do. **Sau đó** (tùy chọn, chỉ khi lớp đỏ đã mở) người hỗ trợ bấm "Tín hiệu: giọng tổng hợp" — người thuyết trình: "Giọng nói này còn có dấu hiệu do máy tổng hợp" → trong lớp đỏ hiện "Giọng nói: có dấu hiệu tổng hợp (90%)" + chip "MÔ PHỎNG", danh sách lý do cập nhật. **Không** bấm giọng tổng hợp trước tín hiệu 3 (lớp đỏ sẽ bật sớm ở bước giọng nói — spec E4 D-056-4). Bấm "Kết thúc cuộc gọi" → thông báo "Báo cáo số này?". *"Các tín hiệu cuộc gọi ở đây là mô phỏng — demo không nghe nội dung cuộc gọi thật. Phần chấm điểm hành vi là luật có trọng số chạy thật, phiên bản đầu; sẽ thay bằng mô hình học máy khi có dữ liệu. Chỉ báo deepfake có nhãn Mô phỏng: chúng tôi chưa chạy mô hình deepfake thật."* | Tín hiệu 2: banner vàng; tín hiệu 3: lớp đỏ (≤ 2 giây); mỗi bước có lý do tiếng Việt; nhãn "Đánh giá hành vi (luật v0) · Tín hiệu cuộc gọi: mô phỏng"; sau giọng tổng hợp: "Giọng nói: có dấu hiệu tổng hợp (90%)" + "MÔ PHỎNG" trong lớp đỏ | SM-057, SM-054B, SM-056 | Không có SM-057/054B → bỏ cảnh, nói ý "số mới vẫn bị nhận ra" trên slide lộ trình, **không** chiếu mockup như thật. Không có SM-056 → bỏ bước giọng tổng hợp. (BUG-E4-01 — nhãn "luật v0" bị đẩy khỏi lớp đỏ sau giọng tổng hợp — đã sửa và kiểm lại 11/12, xem [e4-test-report.md](../qa/e4-test-report.md)) |
| 4:05–4:50 | **8. Luồng AI phát hiện kịch bản mới — MÔ PHỎNG** (trang điều khiển chiếu nhanh → Máy A và B) — v0.3.1 | Trước cảnh: người hỗ trợ đã mở Scam Mesh ở tab **"Hướng dẫn"** trên **cả Máy A và Máy B** (thẻ đề xuất chỉ hiện ở tab này). *"Phần tiếp theo là mô phỏng luồng sản phẩm: dữ liệu và kết quả được dựng sẵn theo kịch bản — không có AI nào đang chạy trên màn hình này."* "Mỗi ngày có những cách lừa chưa ai đặt tên. Trong sản phẩm, một AI agent sẽ đọc các báo cáo chưa phân loại — đã ẩn danh — gom những báo cáo giống nhau và đề xuất một kịch bản mới." Người hỗ trợ bấm "Chạy agent (mô phỏng)"; người thuyết trình đọc theo 4 bước (khoảng 3 giây/bước, xong sau ~12 giây): thu thập → gom cụm → đặt tên → đề xuất, và nói: *"Các con số trên màn hình — 18 báo cáo, 3 nhóm, 6 báo cáo từ 6 thiết bị — là số liệu dựng sẵn cho mô phỏng, không phải dữ liệu trong hệ thống."* Khi thẻ hiện trên cả hai máy: *"AI chỉ đề xuất; con người duyệt trước khi cảnh báo. Không có số điện thoại nào bị gắn cờ chỉ vì AI."* Người hỗ trợ bấm "Duyệt" → "Chỉ khi người kiểm duyệt bấm Duyệt, kịch bản này mới được dùng để hướng dẫn mọi người." | Trang điều khiển (nếu chiếu): timeline 4 bước dưới dải "MÔ PHỎNG — kết quả dựng sẵn theo kịch bản", xong sau ~12 giây (ngưỡng ≤ 20 giây), danh sách "Bằng chứng: 6 báo cáo giả, đã che". Máy A và B: thẻ ở **đầu tab "Hướng dẫn"** "Kịch bản mới · AI đề xuất · chờ kiểm duyệt" (tên, 3 dấu hiệu, 3 hành động, "Dựa trên 6 báo cáo ẩn danh (dữ liệu giả)", chip MÔ PHỎNG), không popup/thông báo; sau Duyệt (≤ 5 giây) **cùng thẻ, tại chỗ** đổi thành "✓ Kịch bản mới · AI đề xuất · đã kiểm duyệt", chip MÔ PHỎNG vẫn còn. Thẻ **không** xuất hiện ở tab "Đang lan rộng"/Thống kê | SM-055, SM-047 | Lỗi giữa chừng → Reset, chạy lại 1 lần (không phụ thuộc mạng), lỗi lần hai → video. SM-055 rút gọn (không có timeline) → nói 4 bước bằng lời, vẫn nói câu "mô phỏng" và câu "số liệu dựng sẵn". Nếu chiếu trang điều khiển: chiếu lúc timeline chạy, chuyển về 2 điện thoại **trước** khi bấm Duyệt (khi cuộn tới Duyệt, dải MÔ PHỎNG có thể ra khỏi màn — BUG-E4-06). Không có SM-055 → bỏ cảnh, nhắc trên slide lộ trình; **không** chiếu ảnh/mockup thiếu nhãn MÔ PHỎNG |
| 4:50–5:40 | **9. Tầm nhìn + mô hình kinh doanh** (slide) | Như v0.2 cảnh 8. Thêm: nhà mạng/OEM là kênh để cảnh báo trong cuộc gọi trở thành thật. | Bảng gói, không có giá | — | — |
| 5:40–6:25 | **10. Niềm tin + AI có trách nhiệm + lộ trình** (slide) | Như v0.2 cảnh 9 (chống đầu độc, privacy), thêm 1 slide "AI hôm nay / AI lộ trình": hôm nay = hành vi = luật v0 chạy thật (tín hiệu mô phỏng); lộ trình = **agent phát hiện kịch bản mới trên báo cáo thật đã ẩn danh** (ghi chú "đã mô phỏng luồng trong demo"), mô hình hành vi học máy, mô hình deepfake (đánh giá trên dữ liệu tiếng Việt), duyệt bởi con người. Sản phẩm thật: dữ liệu gửi AI chỉ là dữ liệu đã ẩn danh; demo không gửi dữ liệu nào ra ngoài. *(v0.3, Superseded: "hôm nay = agent đề xuất kịch bản (thật, dữ liệu giả)".)* Slide "Privacy view" thay SM-051; quy trình khiếu nại thay SM-052. | Bảng 2 cột "Đã chạy trong demo / Lộ trình", timeline 3 mốc không ghi ngày | Backlog | — |
| 6:25–6:55 | **11. Ask** (slide) | Như v0.2 cảnh 10. | — | — | Người dùng cung cấp (Q9) |

Tổng: ~6:55. **Bản 5 phút**: bỏ cảnh 3; cảnh 1 còn 30 giây; cảnh 8 còn 30 giây (vẫn nói câu mở đầu "mô phỏng" + câu "số liệu dựng sẵn" + câu "AI chỉ đề xuất", không đọc từng bước; v0.3 "chạy bản ghi, đọc 1 câu" — Superseded); gộp 9+10 còn 60 giây. **Không bỏ** các câu trung thực in nghiêng.

**Phân vai khi demo** (đề xuất): 1 người thuyết trình + 1 người hỗ trợ cầm trang điều khiển (tab riêng, không chiếu, trừ lúc chiếu nhanh bước agent ở cảnh 8). Người hỗ trợ có bản in thứ tự nút: Reset → Home Máy B → (cảnh 6) Gọi SỐ-X → (cảnh 7) Gọi SỐ-W, **chờ Nghe**, tín hiệu 1, 2, 3 (lớp đỏ) → (tùy chọn, chỉ sau tín hiệu 3) giọng tổng hợp → Kết thúc cuộc gọi → trước cảnh 8: mở Scam Mesh tab **Hướng dẫn** trên Máy A và Máy B → (cảnh 8) Chạy agent (mô phỏng) → đợi bước 4 + thẻ trên 2 máy → Duyệt. Bản đầy đủ: [spec E4 §8](./specs/E4-ai-in-demo.md).

> **Cảnh 8 bản v0.3 (SUPERSEDED 09/12 chiều bởi Q-AI1 — SM-055 không gọi LLM)**: Nói: "Mỗi ngày có những cách lừa chưa ai đặt tên. Hệ thống có một AI agent đọc các báo cáo chưa phân loại — đã ẩn danh — và tự gom nhóm." Bấm "Chạy AI phân tích"; đọc to các bước đang chạy. Khi thẻ mới hiện: "AI chỉ đề xuất; con người duyệt trước khi cảnh báo. Không có số điện thoại nào bị gắn cờ chỉ vì AI." Nếu chạy bản ghi: "Đây là bản ghi lần chạy thật lúc HH:MM, trên dữ liệu giả." Dự phòng: API lỗi → bản ghi có nhãn (SM-055 AC5 cũ). **Không dùng câu "AI agent đọc… và tự gom nhóm" ở thì hiện tại nữa** — trong demo không có agent nào chạy.

### Câu trung thực bắt buộc (v0.3.1 — tester đánh dấu khi tổng duyệt; không được bỏ khi cắt giờ)

| Cảnh | Câu bắt buộc (được diễn đạt lại, không được đổi nghĩa) |
|---|---|
| 5 | "Thông báo bạn thấy là mô phỏng thông báo của hệ điều hành trên khung điện thoại giả lập." |
| 6 | "Màn cuộc gọi là mô phỏng trên web." |
| 7 | "Các tín hiệu cuộc gọi ở đây là mô phỏng — demo không nghe nội dung cuộc gọi thật. Phần chấm điểm hành vi là luật có trọng số chạy thật, phiên bản đầu… Chỉ báo deepfake có nhãn Mô phỏng: chúng tôi chưa chạy mô hình deepfake thật." |
| 8 (mở đầu) | "Phần tiếp theo là mô phỏng luồng sản phẩm: dữ liệu và kết quả được dựng sẵn theo kịch bản — không có AI nào đang chạy trên màn hình này." |
| 8 (khi đọc 4 bước, v0.3.2) | "Các con số trên màn hình — 18 báo cáo, 3 nhóm, 6 báo cáo từ 6 thiết bị — là số liệu dựng sẵn cho mô phỏng, không phải dữ liệu trong hệ thống." |
| 8 (khi thẻ hiện) | "AI chỉ đề xuất; con người duyệt trước khi cảnh báo. Không có số điện thoại nào bị gắn cờ chỉ vì AI." |
| 10 | Agent phát hiện kịch bản mới nằm ở cột **Lộ trình** ("đã mô phỏng luồng trong demo"), không ở cột "Đã chạy trong demo". |

Câu **cấm** dùng ở cảnh 8 (v0.3.1): "AI đang phân tích…", "agent vừa phát hiện…", "kết quả thật", "bản ghi lần chạy thật" hoặc bất kỳ câu nào ngụ ý mô hình đang chạy hay đã chạy trên dữ liệu. v0.3.2: không nói "18 báo cáo trong hệ thống", không chỉ sang tab Thống kê để đối chiếu số liệu cảnh 8 (số liệu dựng sẵn, không nằm trong store — spec E4 D-055-1).

## Kịch bản v0.2 (SUPERSEDED 09/12 bởi v0.3 — giữ để đối chiếu)

| Thời gian | Cảnh | Người demo nói / làm | Khán giả thấy | Story | Nếu story chưa xong |
|---|---|---|---|---|---|
| 0:00–1:00 | **1. Vấn đề** (slide) | Kể chuyện bà Lan: "Một cuộc gọi tự xưng công an, nói tài khoản của bà liên quan đường dây rửa tiền, yêu cầu cài một ứng dụng để 'xác minh'." Số liệu thiệt hại **có nguồn** (xem mục Số liệu). "Kẻ gian đổi số mỗi ngày, danh sách đen cập nhật không kịp — nhưng cùng một kịch bản thì lặp lại hàng nghìn lần." | 1 slide: số liệu + nguồn; ảnh minh họa cuộc gọi | — | — |
| 1:00–1:20 | **2. Giải pháp** (slide) | "Scam Mesh biến mỗi người dùng thành một cảm biến. Một người báo cáo, mọi người khác được cảnh báo — trong vài giây, không lộ danh tính ai." | Sơ đồ 3 bước: Báo cáo → Ẩn danh hóa → Cảnh báo | — | — |
| 1:20–1:50 | **3. Tra cứu** (Máy B) | "Bà Lan được một người lạ nhắn đầu tư, gửi STK." Dán STK-Y → Kiểm tra. | Huy hiệu đỏ "Rủi ro cao", kịch bản "Đầu tư/tiền ảo", 3 hành động khuyến nghị | SM-042 | Bắt buộc có (Must) |
| 1:50–2:50 | **4. Báo cáo ẩn danh** (Máy A) | "Cùng lúc ở Hà Nội, anh Minh vừa cúp máy một cuộc gọi giả danh công an." Tra SỐ-X → "Nghi ngờ, 1–2 báo cáo". Bấm "Báo cáo", chọn "Giả danh công an", gõ mô tả có chứa một STK. Bấm "Xem trước": **dừng 3 giây ở màn ẩn danh** — "Thứ được chia sẻ: số đã che và kịch bản. Thứ không bao giờ rời máy anh Minh: danh tính, vị trí, nội dung — kể cả STK anh vừa gõ cũng đã bị che." Bấm Gửi. | Màn xem trước với mô tả đã redact `[STK]`; màn cảm ơn "Đã cảnh báo N thiết bị đang trực tuyến" | SM-043, SM-044, SM-045 | Bắt buộc có |
| 2:50–3:20 | **5. Cảnh báo real-time** (Máy B) | Chỉ tay sang Máy B, **không chạm**. "Bà Lan không quen anh Minh, không đăng ký gì cả." | Popup "Cảnh báo mới: SĐT `09x xxx x678` vừa được cộng đồng báo cáo — Giả danh công an", dòng "nhận sau ~2 giây" | SM-046 | Bắt buộc có; lỗi → video |
| 3:20–4:10 | **6. Cuộc gọi đến** (Máy B) — **khoảnh khắc wow** | "Năm phút sau, chính số đó gọi cho bà Lan." Người hỗ trợ bấm "Gọi tới máy B" trên trang điều khiển. "Đây là mô phỏng trên web; với nhà mạng và app native, lớp cảnh báo này nằm trên màn hình gọi thật." Bấm "Từ chối". | Màn hình cuộc gọi toàn màn hình, lớp đỏ: "Đây là mẫu lừa đảo đang lan rộng. Không chuyển tiền, không cài ứng dụng theo yêu cầu." → thẻ "Bạn vừa tránh được một cuộc gọi lừa đảo" | SM-048 | Bỏ cảnh; nói câu này trên slide ảnh mockup |
| 4:10–4:30 | **7. Kịch bản đang lan** (Máy B) | Mở tab "Đang lan rộng". "Chúng tôi không chỉ chặn từng số — chúng tôi theo dõi kịch bản. Số mới, kịch bản cũ, vẫn bị nhận ra." | Thẻ "Giả danh công an" vừa tăng 1, nhãn "Đang lan rộng" | SM-047 | Bỏ cảnh; nói ý này ở slide Tầm nhìn |
| 4:30–5:30 | **8. Tầm nhìn + mô hình kinh doanh** (slide) | B2B2C: "Người dùng dùng miễn phí; tiền đến từ đối tác cần tín hiệu này." Ngân hàng/ví: Risk Lookup API — cảnh báo **trước khi khách bấm chuyển tiền**. Nhà mạng: caller-ID cảnh báo như cảnh 6. Sàn TMĐT: chặn link/STK lừa đảo trong chat. Cơ quan chức năng: xu hướng kịch bản. | Bảng gói (vision §7), **không có giá** | — | — |
| 5:30–6:15 | **9. Niềm tin + lộ trình** (slide) | "Câu hỏi đầu tiên luôn là: lỡ có người vu khống thì sao?" Chống đầu độc (trust score người báo cáo, phát hiện báo cáo dồn dập, moderator xác minh, khiếu nại và gỡ), privacy theo Nghị định 13/2023 (chỉ lưu hash). Lộ trình: giai đoạn 1 → chống đầu độc + khiếu nại + phân tích đoạn chat/QR; giai đoạn 2 → API/webhook đối tác pilot; giai đoạn 3 → app native/caller-ID với nhà mạng. | Timeline 3 mốc, **không ghi ngày cụ thể** cho tới khi PM chốt | Backlog phụ lục | — |
| 6:15–6:45 | **10. Ask** (slide) | Số vốn, mục đích sử dụng, đội ngũ, đối tác đang trao đổi (nếu có). | — | — | **Người dùng cung cấp (Q9)** |

Tổng: ~6:45. Nếu bị giới hạn 5 phút: rút cảnh 1 còn 40 giây, bỏ cảnh 7, gộp 8+9 còn 60 giây.

## Thông điệp chính (lặp lại khi có thể)

1. "Một người báo cáo, mọi người được bảo vệ — trong vài giây."
2. "Cảnh báo đến đúng lúc: ngay trên màn hình cuộc gọi lừa đảo."
3. "Chúng tôi theo dõi kịch bản, không chỉ danh sách số."
4. "Không lưu số điện thoại hay STK thô; người báo cáo luôn ẩn danh."
5. (v0.3) "Kẻ gian đổi số, nhưng không đổi được cách lừa — chúng tôi nhận ra hành vi và kịch bản."
6. (v0.3) "AI đề xuất, con người duyệt; cái gì mô phỏng, chúng tôi ghi rõ là mô phỏng."

## Câu hỏi nhà đầu tư dễ hỏi (chuẩn bị trả lời)

| Câu hỏi | Hướng trả lời | Trạng thái |
|---|---|---|
| Vu khống/báo cáo sai thì sao? | Demo: 1 thiết bị = 1 phiếu, cần ≥ 3 nguồn độc lập mới cảnh báo, ngôn ngữ trung lập. Sản phẩm: trust score, burst detection, moderator, khiếu nại (backlog SM-010, SM-012, SM-016). | Có |
| Khác gì các app/cổng tra cứu hiện có? | Cần bảng so sánh với các giải pháp đang có ở Việt Nam và quốc tế (cổng cảnh báo của cơ quan nhà nước, app nhận diện cuộc gọi). Điểm khác: real-time từ cộng đồng + kịch bản + phân phối qua đối tác. | **Cần nghiên cứu — PO làm nếu được giao; không nêu tên đối thủ khi chưa kiểm chứng** |
| Vì sao người dùng cài app? | B2B2C: phân phối trong app ngân hàng/ví/nhà mạng, người dùng không cần cài thêm. | Có (giả thuyết, cần kiểm chứng với đối tác) |
| Dữ liệu cá nhân, pháp lý? | HMAC + masking, redact, không log PII, thiết kế theo Nghị định 13/2023; tư vấn pháp lý về nhãn cảnh báo trước khi ra mắt (vision Q7). *Câu trung thực (SM-044, 09/12)*: HMAC với pepper bí mật nằm ngoài code chỉ có ở **chế độ server**; **chế độ local/dự phòng** dùng pepper trong bundle, chỉ minh họa luồng, không phải bảo mật thật. Bộ lọc redact là bản tối thiểu, chưa phủ mọi dạng viết biến thể (chữ số Unicode, dãy số rất dài, `evil[.]com`) — nằm trong lộ trình. Đã quét tự động (`pnpm pii-scan`): 0 giá trị thô trong log, response, SSE, bản build. | Có |
| Đã có khách hàng/đối tác chưa? | Người dùng trả lời; không nói quá. | **Người dùng cung cấp** |
| (v0.3.1) AI của các bạn là thật hay mô phỏng? | Nói đúng từng phần: **luồng agent phát hiện kịch bản mới là mô phỏng** — dữ liệu và kết quả dựng sẵn theo kịch bản để cho thấy luồng sản phẩm (đề xuất → con người duyệt), trong demo không có LLM nào chạy; *(v0.3, Superseded: "agent chạy thật bằng LLM trên dữ liệu giả… hoặc bản ghi")*; đánh giá hành vi là luật có trọng số v0 chạy thật, tín hiệu cuộc gọi mô phỏng; deepfake là mô phỏng, đã có interface, mô hình thật nằm trong lộ trình. Không nêu độ chính xác nào chưa đo. | Có |
| (v0.3) Các bạn gửi dữ liệu người dùng cho AI bên ngoài? | Demo (v0.3.1): **không gửi dữ liệu nào ra ngoài** — toàn bộ demo chạy offline trên laptop, dữ liệu giả. *(v0.3, Superseded: "chỉ dữ liệu giả, đã redact, kiểm tra lại trước khi gửi, không log".)* Sản phẩm thật: chỉ với đồng ý của người dùng, thỏa thuận xử lý dữ liệu với nhà cung cấp và đánh giá theo Nghị định 13/2023; ưu tiên xử lý trên thiết bị cho dữ liệu cuộc gọi. | Có (định hướng; cần tư vấn pháp lý) |
| (v0.3) Trên điện thoại thật có hiện được cảnh báo trong cuộc gọi không? | Khả năng khác nhau giữa Android và iOS, có thể cần nhà mạng/OEM; đây là lý do kênh B2B nhà mạng quan trọng. Chưa cam kết kỹ thuật trước khi kiểm chứng. | Có (chưa kiểm chứng — Q-AI4) |
| Đây là sản phẩm thật hay mockup? | Luồng báo cáo → cảnh báo, tra cứu, ẩn danh chạy thật trên server; dữ liệu là giả; màn cuộc gọi là mô phỏng; luồng AI agent (cảnh 8) là mô phỏng dựng sẵn (v0.3.1). | Có |
| (v0.3.1) Vì sao agent chưa chạy AI thật? | Chủ đích cho demo: tập trung cho thấy luồng sản phẩm và cơ chế con người duyệt. Agent thật cần báo cáo thật đã ẩn danh, đánh giá pháp lý về chuyển dữ liệu cho nhà cung cấp AI (Nghị định 13/2023, Q-AI2) và bộ đo chất lượng gom cụm — nằm trong lộ trình. Không hứa mốc thời gian khi PM chưa chốt. | Có |
| (v0.3.1) Kết quả cảnh 8 là chọn sẵn cho đẹp à? | Đúng — kết quả dựng sẵn theo kịch bản, và chúng tôi ghi nhãn "MÔ PHỎNG" ngay trên màn hình. Thứ được chứng minh là trải nghiệm: đề xuất không tự gắn cờ ai, phải qua người duyệt, rồi mới tới cộng đồng. Không nêu độ chính xác nào. | Có |
| (v0.3.1) Agent thật sẽ chống bị đầu độc hay bị prompt injection thế nào? | Chỉ đếm báo cáo từ thiết bị độc lập, ngưỡng tối thiểu trước khi đề xuất, nội dung báo cáo coi là dữ liệu (không phải lệnh), đầu ra qua schema, con người duyệt trước khi cảnh báo (thiết kế ở backlog SM-055 phần v0.3). Chưa kiểm thử — chưa có agent thật. | Có (thiết kế, chưa kiểm chứng) |

## Số liệu dùng trên slide

- **Không dùng** "1.500 vụ / 1.600 tỷ đồng" trong README khi chưa có nguồn.
- Ứng viên (dẫn số liệu Bộ Công an qua báo chí, PO mới đọc tóm tắt kết quả tìm kiếm, **người dùng cần mở bài gốc xác minh** và chọn 1 con số): 11 tháng 2025 thiệt hại > 6.000 tỷ đồng (CafeF, Dân trí); cả năm 2025 > 8.000 tỷ đồng (VOV, Tiền Phong); 2020–2025: 24.295 vụ, gần 40.000 tỷ đồng (Người Lao Động); mạo danh công an là hình thức phổ biến nhất 2025 (Hiệp hội An ninh mạng Quốc gia, theo báo chí). Ghi nguồn + ngày ngay trên slide.

## Tiêu chí demo đạt (cho tester)

- Cảnh 3–7 chạy đúng thứ tự, **3 lần liên tiếp sau Reset**, trên đúng laptop/trình duyệt dùng ngày 12/12.
- Cảnh 5: popup trên Máy B ≤ 5 giây sau khi bấm Gửi ở Máy A (10/10 lần thử).
- Cảnh 6: màn cuộc gọi xuất hiện ≤ 3 giây sau khi bấm nút trên trang điều khiển; trước khi anh Minh báo cáo thì **không** có lớp đỏ.
- Không có giá trị thô của SỐ-X/STK-Y trong log server sau buổi tập (SM-044 AC4).
- Có video dự phòng xem lại được trên laptop chiếu (không phụ thuộc mạng).
- **v0.3** — Cảnh 5: heads-up trên Máy B (đang ở màn hình chính) ≤ 5 giây sau khi bấm Gửi ở Máy A; không hiện trùng popup trong app.
- **v0.3** — Cảnh 7: banner vàng sau tín hiệu 2, lớp phủ đỏ ≤ 2 giây sau tín hiệu 3; chạy kịch bản vô hại thì không có cảnh báo; nhãn "Tín hiệu cuộc gọi: mô phỏng" và "MÔ PHỎNG" (deepfake) đọc được trên máy chiếu.
- **v0.3.1** — Cảnh 8: timeline 4 bước xong ≤ 20 giây sau khi bấm "Chạy agent (mô phỏng)"; đúng 1 kịch bản, ≥ 5 báo cáo bằng chứng đã che; thẻ hiện trên cả 2 máy ≤ 5 giây; Duyệt → cùng thẻ đổi "đã kiểm duyệt" trên tab Hướng dẫn của cả 2 máy ≤ 5 giây (v0.3.2; v0.3.1: "vào feed"); nhãn "MÔ PHỎNG — kết quả dựng sẵn theo kịch bản" đọc được trên máy chiếu suốt cảnh; chạy đạt khi ngắt Internet; Reset xóa sạch; người thuyết trình nói đủ 3 câu bắt buộc của cảnh 8 (v0.3.2: thêm câu "số liệu dựng sẵn"). *(v0.3, Superseded: "chạy trực tiếp ≤ 60 giây hoặc tự chuyển bản ghi…; payload gửi LLM có 0 giá trị thô".)*
- **v0.3** — Rà toàn bộ màn hình theo danh sách thành phần mô phỏng: không thành phần mô phỏng nào thiếu nhãn.

---

# Phụ lục — Kịch bản demo v0.1 (SUPERSEDED)

> **Superseded 2026-12-09** bởi D1–D5: kịch bản 4 cửa sổ dưới đây dành cho prototype 4–6 tuần và đối tác B2B; giữ làm tham khảo cho buổi demo đối tác sau này (POST-DEMO).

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
