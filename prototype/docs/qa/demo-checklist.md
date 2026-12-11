# Demo checklist — E2 (SM-2), E3 (SM-3) và E4 (SM-4)

> Trạng thái: **v0.1 — 2026-12-09 — mới có kết quả tự chạy của người viết code** (Claude, theo yêu cầu của chủ dự án). Theo Definition of Done (plan v3.7), **Story chỉ Done khi người khác tác giả kiểm lại**: cột "QA độc lập" để trống cho tới khi có người làm. Không dùng bảng này như bằng chứng nghiệm thu.
> Nguồn AC: [backlog.md](../product/backlog.md). Spec màn hình: [demo-screens.md](../design/demo-screens.md).

Ký hiệu: ✅ đã chạy và đạt · 🟡 đạt một phần / chỉ kiểm bằng test tự động · ⬜ chưa kiểm · ❌ không đạt.
"Tự kiểm" = người viết code (test tự động `pnpm test` + chạy tay trên Chrome/Edge, 2–4 cửa sổ). "Local" = `?mode=local` (BroadcastChannel); "Remote" = `?mode=remote` (server `apps/api`, localhost).

## Cách chạy

1. `npx pnpm@12.17.0 install` rồi `npx pnpm@12.17.0 --filter @scam-mesh/web dev` (http://localhost:5173).
2. Chế độ remote: thêm server `cd apps/api && npx tsx --env-file-if-exists=../../.env server.ts` (cổng 3001; `.env` cần `INDICATOR_PEPPER`, `DEMO_MODE=1`; `pnpm demo` chạy cả hai nhưng cần `pnpm` trong PATH) và thêm `&mode=remote` vào mọi URL.
3. Máy A `/?device=A&label=Máy A`, Máy B `/?device=B&label=Máy B`, điều khiển `/?view=control`. Mở các tab **cùng trình duyệt, cùng profile, không ẩn danh** (chế độ local).
4. Bắt đầu mỗi lượt bằng nút **Reset** trên trang điều khiển.

## E3 — Tra cứu, báo cáo, cảnh báo (SM-3)

| AC | Kiểm gì | Local | Remote | Ghi chú | QA độc lập |
|---|---|---|---|---|---|
| SM-041 AC1 | Thấy 4 tab Tra cứu · Báo cáo · Hướng dẫn · Cài đặt, chuông Cảnh báo ở góc trên phải (v0.4) | ✅ | 🟡 | | ⬜ |
| SM-041 AC3 | deviceId giữ khi tải lại; A và B là 2 thiết bị | 🟡 | ⬜ | Test bus + helper Device | ⬜ |
| SM-041 AC4 | `?label=` hiện phía trên khung | ✅ | ✅ | | ⬜ |
| SM-042 AC1 | Kết quả ≤ 1 giây | 🟡 | ⬜ | Hiện gần như tức thì khi chạy tay; **chưa đo thời gian cụ thể** | ⬜ |
| SM-042 AC2–3 | Huy hiệu đỏ/vàng, giá trị che, kịch bản, khoảng, 3 hành động, nút báo cáo | ✅ | ⬜ | `0900 000 001` ra "Nghi ngờ" | ⬜ |
| SM-042 AC4 | `UNKNOWN`: "không có nghĩa là an toàn", không chữ "An toàn" | ✅ | ⬜ | Có test tự động | ⬜ |
| SM-042 AC5 | Ngôn ngữ trung lập | ✅ | | Đọc bằng mắt | ⬜ |
| SM-042 AC6 | 3 dạng SĐT cùng kết quả | 🟡 | | Test của `packages/core` | ⬜ |
| SM-042 AC7 | Sai định dạng: lỗi tại chỗ, không gọi bus | ✅ | | Có test tự động | ⬜ |
| SM-043 AC1 | Chọn loại, giá trị, kịch bản → bật "Xem trước"; từ tra cứu điền sẵn | ✅ | | | ⬜ |
| SM-043 AC2 | Xem trước có "Được chia sẻ" / "Không bao giờ chia sẻ", mô tả đã redact | ✅ | | `[SĐT]`, `[STK]` hiển thị đúng | ⬜ |
| SM-043 AC3 | Gửi ≤ 2 giây, thấy mức mới + "Đã cảnh báo N thiết bị" | ✅ | ⬜ | N lấy từ bus | ⬜ |
| SM-043 AC4 | Báo cáo trùng: thông báo, số đếm không tăng | 🟡 | ⬜ | Logic ở bus (có test); chưa thử trên giao diện | ⬜ |
| SM-043 AC5 | Thiếu kịch bản / sai định dạng: lỗi tại trường | ✅ | | | ⬜ |
| SM-046 AC1 | Cảnh báo tới ≤ 5 giây, 10/10 lần liên tiếp | ✅ 10/10, tối đa 71 ms | ✅ 10/10, tối đa 91 ms | Xem "Số đo" bên dưới | ⬜ |
| SM-046 AC2 | Popup có giá trị che, kịch bản, 3 hành động, "nhận sau x,x giây" | ✅ | ✅ | | ⬜ |
| SM-046 AC3 | Tab Cảnh báo giữ 24 giờ | ✅ | ⬜ | Mở lại app vẫn thấy: chưa thử remote | ⬜ |
| SM-046 AC4 (Should) | Tự nối lại, bù cảnh báo lỡ | n/a | ✅ | Cắt kết nối SSE thật 6 giây, xem "Số đo"; local không có khái niệm nối lại | ⬜ |
| SM-046 AC5 | ≥ 2 thiết bị cùng nhận | ✅ | ✅ | 3 máy (A, B, D) | ⬜ |
| SM-047 AC1 | 5 thẻ sắp theo số báo cáo 24 giờ, 3 dấu hiệu, 3 hành động | ✅ | ⬜ | | ⬜ |
| SM-047 AC2 | Báo cáo mới → số đếm tăng + sáng nổi bật ≤ 5 giây trên mọi máy | 🟡 | ⬜ | Thấy tăng 2 → 4 khi báo cáo; chưa đo riêng cho tab này | ⬜ |
| SM-047 AC3 | Nhãn "Đang lan rộng" theo ngưỡng N | ⬜ | ⬜ | Ngưỡng `SPREADING_PER_HOUR = 5`, chưa PO chốt; seed hiện không vượt ngưỡng | ⬜ |
| SM-047 (AI) | Thẻ AI tách riêng, có nhãn MÔ PHỎNG | ✅ | ✅ | Thẻ ở đầu tab Hướng dẫn, tách khỏi 5 kịch bản; xem dòng SM-055 bên dưới | ✅ 11/12 ([e4-test-report](./e4-test-report.md)) |

## E2 — Khung điện thoại, cuộc gọi, cảnh báo ngoài app (SM-2)

| AC | Kiểm gì | Local | Remote | Ghi chú | QA độc lập |
|---|---|---|---|---|---|
| SM-053 AC1 | 1 khung dọc căn giữa, không thanh cuộn ở cửa sổ chia đôi màn hình | ✅ | ✅ | Đã kiểm 960 × 800 và 960 × 1000. Chữ nhỏ nhất 13 px (≈ 14,8 px khi khung phóng 1,14 ở cửa sổ 960 × 1000), có test chặn chữ nhỏ hơn 13 px. **Chưa thử máy chiếu thật**, chưa kiểm đọc được từ cuối phòng | ⬜ |
| SM-053 AC2 | Màn hình chính giả, mở app, Home về nền (app vẫn nhận cảnh báo) | ✅ | | | ⬜ |
| SM-053 AC3 | `foregroundApp` 4 trạng thái + khay thông báo | ✅ | | Có test định tuyến | ⬜ |
| SM-053 AC4 | Nhãn thiết bị phía trên khung | ✅ | | | ⬜ |
| SM-053 AC5 | Overlay không làm nhảy bố cục, không vượt khung | ✅ | | Quan sát ảnh chụp | ⬜ |
| SM-054A AC1 | Ở home/app khác: heads-up ≤ 5 giây, thu vào khay sau ~8 giây, bấm mở chi tiết | ✅ | ✅ | Thu sau 8 giây: chưa chờ đo, đọc từ code | ⬜ |
| SM-054A AC2 | Đang ở Scam Mesh: popup trong app, không heads-up, không hiện trùng | ✅ | ⬜ | Có test | ⬜ |
| SM-054A AC3 | Số `HIGH_RISK` gọi tới: lớp đỏ nằm trên màn cuộc gọi, nguồn "Scam Mesh" | ✅ | ⬜ | Có test | ⬜ |
| SM-048 AC1 | Gọi từ điều khiển → màn cuộc gọi ≤ 3 giây, rung/âm nếu được | ✅ | ⬜ | Âm báo cần thao tác người dùng trước; chưa nghe thử | ⬜ |
| SM-048 AC2 | Lớp đỏ đúng nội dung + "Từ chối" nổi bật + "Vẫn nghe" | ✅ | ⬜ | | ⬜ |
| SM-048 AC3 | Số chưa `HIGH_RISK`: bình thường hoặc nhãn vàng | ✅ | ⬜ | SỐ-W ra bình thường; SỐ-X `SUSPICIOUS` ra nhãn vàng | ⬜ |
| SM-048 AC4 | Từ chối → thẻ "Bạn vừa tránh được…" + "Báo cáo thêm" | ✅ | ⬜ | Có test | ⬜ |
| SM-048 AC5 | Chữ "Mô phỏng" ở góc | ✅ | | | ⬜ |
| SM-054B AC4 | `WARN` → banner vàng + 1–2 lý do, không che nút kết thúc | ✅ | ⬜ | Có test + ảnh chụp | ⬜ |
| SM-054B AC5 | `DANGER` → lớp phủ đỏ ≤ 2 giây sau tín hiệu | ✅ | ⬜ | Hiện ngay khi nhận tín hiệu (local) | ⬜ |
| SM-054B AC6 | Kết thúc → thông báo "Báo cáo số này?" → form điền sẵn (người dùng tự gửi) | ✅ | | Điền sẵn loại; số phải nhập lại | ⬜ |
| SM-054B AC7 | Kịch bản vô hại: không banner, không lớp phủ | ✅ | | Có test | ⬜ |
| SM-057 AC4 | ≥ 6 ca test chấm điểm (3 lừa đảo, 3 vô hại) | ✅ | | Test ở `behavior/model.test.ts` (đã siết vô hại về `OK`) | ✅ 11/12 |

## E4 (SM-4) — AI trong demo: SM-057, SM-055, SM-056

> **QA độc lập 11/12/2026** (agent tester, không phải tác giả code), trên app thật `apps/web/dist` + server thật `apps/api` (`DEMO_MODE=1`, nhịp agent 3000 ms), Chromium headless 960 × 1000. Chi tiết, số đo, bug: [e4-test-report.md](./e4-test-report.md). Tự động: `tests/e2e/specs/e4.spec.ts` (cần `pnpm --filter @scam-mesh/web build` trước). URL điều khiển: `?view=control` (`pnpm demo` và runbook nay in đúng URL này — BUG-E4-02 đã sửa).
> **Kiểm lại 11/12 ~09:50** (QA độc lập): BUG-E4-01…06 **đóng**; tự chạy lại `e4.spec.ts` 11/11 pass (e2e toàn bộ 59/59, không còn `test.fail`). Chi tiết: mục "Kiểm lại 11/12 ~09:50" trong [e4-test-report.md](./e4-test-report.md). Còn mở: ngắt Wi-Fi thật + máy chiếu thật ở tổng duyệt 14:30.

| AC | Kiểm gì | Local | Remote | Ghi chú | QA độc lập |
|---|---|---|---|---|---|
| SM-057 AC1 | SỐ-W → Nghe → tín hiệu 1 không gì; 2 → banner vàng; 3 → lớp đỏ ≤ 2 giây | ✅ 27 ms | ✅ 38–47 ms | Điểm 15/40/65/100 khớp bảng §3.3 (unit test) | ✅ 11/12 |
| SM-057 AC2 | Lý do đúng câu, mạnh nhất trước; banner 2, lớp đỏ 3 | ✅ | ✅ | So nguyên văn trong e2e | ✅ 11/12 |
| SM-057 AC3 | Vô hại: không banner, không lớp phủ, không hỏi báo cáo | ✅ | ✅ | | ✅ 11/12 |
| SM-057 AC6 | Nhãn "Đánh giá hành vi (luật v0) · Tín hiệu cuộc gọi: mô phỏng" đọc được | ✅ | ✅ | Banner vàng, lớp đỏ, và lớp đỏ sau "giọng tổng hợp": nhãn trong khung, lớp đỏ không cần cuộn ở 960 × 1000 (BUG-E4-01 đã sửa; ca hồi quy trong e4) | ✅ 11/12 (kiểm lại 09:55) |
| SM-057 AC7 | Số đã báo cáo không chấm điểm hành vi | 🟡 | | Chỉ đối chiếu code | ⬜ |
| SM-057 AC8–AC9 | Kết thúc/Reset xóa tín hiệu; nút "(i/3)", "(i/1)" vô hiệu khi chưa gọi | ✅ | ✅ | | ✅ 11/12 |
| SM-055 AC1 | 4 bước ≤ 20 giây; bấm đúp chỉ 1 lượt | ✅ 12,4 s | ✅ 12,4 s | Đếm sự kiện thật trên điện thoại: đúng 4 bước. Nhật ký điều khiển đúng thứ tự, 1 dòng/lượt (BUG-E4-04 đã sửa) | ✅ 11/12 |
| SM-055 AC2 | 1 đề xuất, 6 bằng chứng `[MẪU GIẢ · BC-K0x]` đã che; N/K/M = 18 / 3 / 6 từ 6 thiết bị | ✅ | ✅ | Điện thoại không nhận bằng chứng | ✅ 11/12 |
| SM-055 AC3 | Thẻ trên A và B ≤ 5 giây, "Kịch bản mới · AI đề xuất · chờ kiểm duyệt"; Duyệt → "✓ … đã kiểm duyệt" ≤ 5 giây; không popup | ✅ 43–83 ms / 97–132 ms | ✅ 58–75 ms / 88–117 ms | Cần mở sẵn tab **Hướng dẫn** trên 2 máy | ✅ 11/12 |
| SM-055 AC4 | MÔ PHỎNG luôn thấy; Reset → mất trên mọi máy, chạy lại được; Reset giữa chừng không sinh đề xuất | ✅ | ✅ | Trang điều khiển: dải MÔ PHỎNG ghim đầu màn khi cuộn tới Duyệt (BUG-E4-06 đã sửa, kiểm bằng ảnh). Timeline vẫn cần cuộn ở 960 × 1000 | ✅ 11/12 |
| SM-055 AC5 | Không request ngoài localhost, không API key | ✅ 0 `/api` | ✅ | Theo dõi mọi request trong Playwright. **Chưa ngắt Wi-Fi thật** — làm ở tổng duyệt 14:30 (`?mode=local`, Wi-Fi tắt, chạy cảnh 7–8) | 🟡 11/12 |
| SM-055 AC6 | Mọi chuỗi đã redact, không `seed-k-` | ✅ | | Unit `core/agent.test.ts` | ✅ 11/12 |
| SM-056 AC1 | "Giọng nói: có dấu hiệu tổng hợp (90%)" + chip MÔ PHỎNG ≤ 2 giây, trong lớp đỏ khi lớp đỏ mở | ✅ 16 ms | ✅ 16 ms | Chip 14 px (≈ 16 px trên màn), **cùng hàng** với chữ (BUG-E4-03 đã sửa); không đẩy nhãn luật v0 (BUG-E4-01 đã sửa) | ✅ 11/12 (kiểm lại 09:55) |
| SM-056 AC2 | Chip không tắt được; điểm < 0,5 không hiện | ✅ | ✅ | Code + unit test | ✅ 11/12 |
| SM-056 AC3 | Lý do "Giọng nói có dấu hiệu tổng hợp (mô phỏng)" vào lớp đỏ | ✅ | ✅ | | ✅ 11/12 |
| SM-056 AC4 | Ghi chú kỹ thuật | ✅ | | [deepfake-detector.md](../architecture/deepfake-detector.md): interface, hướng thay mô hình thật, ứng viên kèm "cần kiểm chứng license + tiếng Việt" | ✅ 11/12 (đọc đối chiếu) |
| SM-056 AC5 | Nút vô hiệu khi chưa gọi; bấm nhiều lần không cộng; Reset xóa; giọng nói một mình không cảnh báo | ✅ | ✅ | | ✅ 11/12 |
| PII (E4) | `pnpm pii-scan` = 0 | ✅ | | Hit "x=1" là `var min = Infinity` của thư viện jsQR đã minify — needle sửa thành khớp tham số truy vấn (xem báo cáo) | ✅ 11/12 |

## Số đo (người viết code, headless Chrome trên 1 laptop)

- **SM-046 AC1 — thời gian từ lúc bấm "Mô phỏng 1 báo cáo" tới khi cảnh báo hiện** (3 máy cùng nhận: A ở màn hình chính → heads-up; B, D trong app → popup), mỗi lượt bắt đầu bằng Reset:
  - Local: 10/10 lượt ≤ 5 giây, lâu nhất 71 ms.
  - Remote (server localhost): 10/10 lượt ≤ 5 giây, lâu nhất 91 ms.
  - Giới hạn: một laptop, localhost, trình duyệt headless, các tab cùng một cửa sổ. **Chưa đo trên đúng máy và màn hình sẽ dùng để demo**, chưa đo khi chiếu 2 cửa sổ thật. Task SM-51 vẫn cần QA làm lại.
- **SM-046 AC4 — nối lại và bù cảnh báo (remote)**: dùng một proxy cắt đứt thật mọi kết nối `/api/stream` của Máy B rồi từ chối kết nối lại trong 6 giây (tắt mạng bằng công cụ giả lập không cắt được kết nối SSE đang mở nên không dùng). Trong lúc bị cắt, trang điều khiển tạo báo cáo làm số X lên `HIGH_RISK`. Kết quả: Máy B **không** có popup khi bị cắt; sau khi nối lại, popup của cảnh báo bị lỡ hiện ra (khoảng 3,4 giây sau khi bắt đầu chờ, gồm cả thời gian chờ hết 6 giây chặn), **không hiện lại lần hai** và tab Cảnh báo có đúng 1 mục. Chỉ chạy 1 lần, chưa lặp 10 lần; script proxy chỉ nằm trong thư mục tạm của người viết, chưa đưa vào repo.

## Chưa làm / ngoài phạm vi lần kiểm này

- Kiểm trên màn chiếu thật, cỡ chữ cuối phòng (SM-107, SM-053 AC1).
- Quét PII toàn bộ (SM-111) và kiểm log server.
- Mọi QA độc lập (cột cuối): cần một người khác tác giả chạy lại và đánh dấu.

## Bổ sung v0.4 (phím hệ thống, QR, bằng chứng, thống kê)

Trạng thái: ✅ có test tự động hoặc đã chạy thật · 🟡 chỉ kiểm bằng test/mô phỏng · ⬜ chưa kiểm. Chưa có kiểm thử độc lập.

| Mục | Nội dung | Trạng thái | Ghi chú |
|---|---|---|---|
| NAV-1 | Phím ◁ ○ □ hiện ở mọi màn; Back theo thứ tự tray → popup → bước trong app → tab → home | ✅ | `Nav.test.tsx` |
| NAV-2 | Cuộc gọi đang đổ chuông không thoát được bằng Back/Home | ✅ | `Nav.test.tsx` |
| NAV-3 | Đa nhiệm: chuyển, đóng một, xóa tất cả | ✅ | `Nav.test.tsx` |
| QR-1 | Mã mẫu (link, STK có báo cáo, STK lạ, link đầu tư) cho đúng kết quả | ✅ | `lookup.test.ts`, `Nav.test.tsx` |
| QR-2 | VietQR đọc đúng ngân hàng/STK/CRC, sai CRC cảnh báo | ✅ | `lookup.test.ts` |
| QR-3 | Quét camera thật và ảnh chụp thật | ⬜ | jsdom không có camera/canvas: cần thử tay trên Chrome và điện thoại thật |
| QR-4 | Độ chính xác dấu hiệu kỹ thuật (link/SĐT) | 🟡 | Là heuristic, có thể sót hoặc báo nhầm; chỉ gợi ý |
| EVD-1 | Báo cáo kèm bằng chứng; xem trước không lộ số/email trong trích đoạn | ✅ | `Nav.test.tsx`, `evidence.test.ts` |
| EVD-2 | Tra cứu hiện tổng hợp bằng chứng (không lộ giá trị thô) | ✅ | `Nav.test.tsx` |
| GUIDE-1 | Hướng dẫn: 3 bước, khối "đã lỡ chuyển tiền", 5 thẻ kiểu lừa đảo | ✅ | `Nav.test.tsx` |
| SET-1 | Cài đặt: đăng ký/đăng nhập mô phỏng có kiểm tra, đăng xuất, công tắc cảnh báo | 🟡 | Form có test; công tắc chưa có test riêng |
| BANK-1 | Tra STK có chọn ngân hàng + tên chủ TK; đổi loại thì xóa ô nhập | ✅ | `Nav.test.tsx` |
