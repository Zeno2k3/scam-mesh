# Demo checklist — E2 (SM-2) và E3 (SM-3)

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
| SM-047 (AI) | Thẻ AI tách riêng, có nhãn MÔ PHỎNG | 🟡 | ⬜ | Có code hiển thị; **chưa thử** vì nút chạy agent thuộc E5 | ⬜ |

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
| SM-057 AC4 | ≥ 6 ca test chấm điểm (3 lừa đảo, 3 vô hại) | ✅ | | 8 test ở `behavior/model.test.ts` | ⬜ |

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
