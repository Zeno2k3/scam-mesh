# SM-16 (SM-054 phần A) — Báo cáo kiểm thử AC1–AC3 ở chế độ local và server

> Ngày: 2026-12-09. Subtask Jira: SM-105. Người thực hiện: **người viết code** (Claude, theo yêu cầu của chủ dự án), **không phải QA độc lập** — theo plan v3.7 vẫn cần người khác tác giả kiểm lại trước khi story Done. Phạm vi: backlog SM-054 AC1–AC3. Không sửa code sản phẩm trong lần kiểm này.

## Kết luận: PASS cả hai chế độ (1 lần chạy mỗi chế độ, kiểm tự động bằng Playwright)

## Môi trường
- Chrome headless (Playwright), 1 laptop Windows, cửa sổ 960 × 1000, `localhost`.
- **Local**: `?mode=local` (BroadcastChannel). **Server**: `?mode=remote` qua server `apps/api` cổng 3001 (dev server Vite proxy `/api`), `DEMO_MODE=1`.
- Máy B là điện thoại được kiểm; trang điều khiển `?view=control` kích hoạt báo cáo / cuộc gọi. Mỗi tình huống bắt đầu bằng **Reset**.

## Kết quả

| AC | Điều kiện | Kiểm | Local | Server |
|---|---|---|---|---|
| AC1 | Máy B ở màn hình chính, có cảnh báo mới | Heads-up hiện ≤ 5 giây | ✅ 88 ms | ✅ 76 ms |
| AC1 | Máy B ở app khác ("Ảnh") | Heads-up hiện ≤ 5 giây | ✅ 59 ms | ✅ 40 ms |
| AC1 | Nội dung heads-up | Có "Scam Mesh", nhãn "Mô phỏng thông báo HĐH", "Cảnh báo lừa đảo mới", `09x xxx x001 — Giả danh công an / cơ quan nhà nước` | ✅ | ✅ |
| AC1 | Tự thu vào khay | Ẩn sau ~8 giây, thông báo còn trong khay | ✅ 8009 ms, còn 1 thông báo | ✅ 8000 ms, còn 1 thông báo |
| AC1 | Bấm mở chi tiết | Bấm heads-up hoặc thẻ trong khay → tab Cảnh báo, thẻ đó được làm nổi | ✅ | ✅ |
| AC2 | Máy B đang ở Scam Mesh | Popup trong app hiện ≤ 5 giây | ✅ 62 ms | ✅ 57 ms |
| AC2 | Không heads-up | Số heads-up khi popup đang hiện = 0, số popup = 1 | ✅ | ✅ |
| AC2 | Không hiện trùng | Đóng popup, chờ 3 giây: không popup/heads-up nào hiện lại; khay không có thông báo cho cảnh báo này | ✅ 0 / 0 | ✅ 0 / 0 |
| AC3 | Số `HIGH_RISK` gọi tới | Lớp cảnh báo hiện trên màn cuộc gọi | ✅ | ✅ |
| AC3 | Nằm trên giao diện cuộc gọi | Điểm giữa lớp cảnh báo thuộc về lớp cảnh báo (không bị màn cuộc gọi che) | ✅ | ✅ |
| AC3 | Nguồn "Scam Mesh" + nhãn mô phỏng | Có cả "Scam Mesh" và "Mô phỏng thông báo HĐH" | ✅ | ✅ |
| AC3 | Hành động | Có đúng 1 nút "Từ chối" và 1 nút "Vẫn nghe" | ✅ | ✅ |

## Chưa kiểm / giới hạn
- **Chỉ chạy 1 lần mỗi chế độ**; chưa lặp 10 lần cho riêng SM-054 (SM-046 AC1 đã đo 10/10 ở báo cáo khác, xem `demo-checklist.md`).
- Headless Chrome trên 1 laptop, localhost: **chưa thử đúng máy và màn hình demo**, chưa nhìn bằng mắt trên máy chiếu.
- Heads-up khi đang đổ chuông / đang gọi: theo thiết kế không hiện, chỉ vào khay (đã có test tự động ở `phone/PhoneApp.test.tsx` cho định tuyến); chưa thêm ca kiểm tay.
- Số đo thời gian là từ lúc bấm nút trên trang điều khiển tới lúc phần tử xuất hiện trong DOM, chưa tính thời gian dựng hình.
- Kịch bản kiểm tay nằm ở thư mục tạm của người viết (script Playwright), chưa đưa vào repo.
- Âm báo/rung của cuộc gọi chưa kiểm (trình duyệt headless không phát âm).
