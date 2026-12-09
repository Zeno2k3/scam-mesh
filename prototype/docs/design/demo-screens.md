# Demo screens — spec màn hình (E2, E3)

> Trạng thái: **v0.1 — 2026-12-09 — viết lại từ bản đã dựng trong `apps/web`** (không phải spec có trước). Mục đích: để Design xem và chỉnh, và để QA có chuẩn đối chiếu. Mọi giá trị cỡ chữ, màu, thời gian dưới đây là giá trị **đang có trong code**; mục "Cần Design/PO quyết" liệt kê chỗ chưa chốt.
> Story: SM-041, 042, 043, 046, 047, 048, 053, 054 (A, B). Jira: SM-2 (E2), SM-3 (E3). Subtask Design: SM-89, 87, 56, 91 (E2); SM-79, 75, 28, 78 (E3).
> Mã nguồn: `apps/web/src/{phone,screens,behavior}`. Hợp đồng dữ liệu: [demo-contract.md](../architecture/api/demo-contract.md).

## 1. Khung điện thoại (SM-053, SM-89)

- Khung dọc 390 × 820 px (viền 10 px, bo 52 px), đặt giữa cửa sổ trên nền tối `#0b0f17`. Tự co hoặc phóng (tối đa 150 %) để cả khung + nhãn + chú thích vừa cửa sổ, **không thanh cuộn**.
- Phía trên khung: nhãn thiết bị từ `?label=` (ví dụ "Máy A — Anh Minh"), mặc định không hiện. Phía dưới: "Giả lập điện thoại trên web".
- Thanh trạng thái 44 px: giờ (trái), lỗ camera (giữa), sóng + pin (phải), chấm đỏ khi có thông báo trong khay. Chữ trắng trên màn tối (màn hình chính, cuộc gọi), chữ đen trên màn sáng (app, app giả). Bấm vào thanh trạng thái để mở khay thông báo.
- Thanh Home ở đáy: về màn hình chính. Khi đang đổ chuông không bấm được (không vuốt bỏ cuộc gọi). Khi đang trong cuộc gọi, Home đưa cuộc gọi xuống nền và thanh trạng thái hiện nút xanh "Đang gọi · số" để quay lại.
- Màn hình chính: lưới 4 cột, icon Scam Mesh (có số chưa đọc) + 4 app giả trung tính (Điện thoại, Tin nhắn, Ngân hàng, Ảnh). Không logo/tên thương mại thật. Bấm app giả mở màn "Ứng dụng giả" (trạng thái `other-app`).
- Trạng thái `foregroundApp` ∈ {`home`, `scam-mesh`, `other-app`, `call`}; `call` thắng khi màn cuộc gọi đang ở trước.
- Mọi lớp phủ (heads-up, khay, popup, cuộc gọi) nằm **trong** khung, không làm nhảy bố cục.

## 2. Định tuyến cảnh báo (SM-054 phần A, SM-87)

| `foregroundApp` | Cảnh báo cộng đồng mới hiện ở |
|---|---|
| `scam-mesh` | Popup trong app (§4.4) |
| `home`, `other-app` | Heads-up trượt từ đỉnh khung; sau 8 giây thu vào khay |
| `call` | Chỉ vào khay (không che cuộc gọi) |
| máy vừa gửi báo cáo kích hoạt | Không popup, không heads-up (chỉ màn cảm ơn) |

- Heads-up: icon Scam Mesh, "Scam Mesh · bây giờ", nhãn "Mô phỏng thông báo HĐH", tiêu đề **"Cảnh báo lừa đảo mới"**, nội dung `<masked> — <kịch bản>`. Bấm → mở Scam Mesh ở tab Cảnh báo, làm nổi bật cảnh báo đó.
- Khay thông báo: danh sách, nút "Xóa tất cả" và "Đóng". Mở khay thì heads-up ẩn.
- Một cảnh báo chỉ hiện đúng một nơi (khử trùng theo `Alert.id`).

## 3. Cuộc gọi đến và đang gọi (SM-048, SM-56)

- **Đang đổ chuông**: nền tối, "Cuộc gọi đến", số đã che (34 px), nút Từ chối (đỏ) và Nghe (xanh, nhấp nháy). Góc phải có nhãn "MÔ PHỎNG". Rung và âm báo nếu trình duyệt cho phép.
- **Số `HIGH_RISK`**: lớp đỏ phủ lên màn cuộc gọi, nhãn nguồn "Scam Mesh" + "Mô phỏng thông báo HĐH". Nội dung đúng AC:
  - Tiêu đề: "Cảnh báo: số này được cộng đồng báo cáo lừa đảo — <kịch bản>."
  - Phụ: "Đây là mẫu lừa đảo đang lan rộng. Không chuyển tiền, không cài ứng dụng theo yêu cầu."
  - Nút "Từ chối" (trắng, lớn, nổi bật) và "Vẫn nghe" (viền, nhỏ). "Vẫn nghe" = nghe máy.
- **Số `SUSPICIOUS`**: nhãn vàng "Nghi ngờ: số này có báo cáo từ cộng đồng". **Số `UNKNOWN`**: màn cuộc gọi bình thường.
- **Đang trong cuộc gọi**: "Đang trong cuộc gọi", số đã che, đồng hồ mm:ss, nút Kết thúc. Với `HIGH_RISK`, có dải đỏ nhỏ "Số này được cộng đồng báo cáo có dấu hiệu lừa đảo" (không phủ toàn màn hình lần nữa).
- **Từ chối** (số `HIGH_RISK`): về app, thẻ xanh "Bạn vừa tránh được một cuộc gọi lừa đảo" + nút "Báo cáo thêm" / "Đóng".
- "Báo cáo thêm" mở form Báo cáo, điền sẵn loại SĐT + kịch bản. Bus không chuyển số thô, nên người dùng **nhập lại số** và app kiểm số đó có cùng dạng đã che với số cuộc gọi.

## 4. App Scam Mesh trong khung (SM-041, 042, 043, 046, 047)

### 4.1 Thanh điều hướng
4 tab đáy: **Tra cứu · Báo cáo · Đang lan rộng · Cảnh báo**. Tab Cảnh báo có huy hiệu số chưa đọc.

### 4.2 Tra cứu (SM-042, SM-79)
- Chọn loại (SĐT / STK / Link), ô nhập, nút "Kiểm tra". Sai định dạng: lỗi đỏ ngay dưới ô, **không gọi bus**.
- Kết quả có huy hiệu mức, giá trị đã che, kịch bản, khoảng số báo cáo ("1–2", "3–10", "> 10"), giờ báo cáo gần nhất, 3 hành động "Nên làm", nút "Báo cáo giá trị này" (chuyển sang form, điền sẵn).
- Màu: `HIGH_RISK` nền đỏ nhạt + huy hiệu đỏ "Rủi ro cao"; `SUSPICIOUS` nền vàng nhạt + huy hiệu vàng "Nghi ngờ"; `UNKNOWN` nền xám + "Chưa có báo cáo".
- `UNKNOWN` hiện: "Chưa có báo cáo nào. Điều này **không** có nghĩa là an toàn." Tuyệt đối không có nhãn "An toàn".
- Ngôn ngữ trung lập: "được cộng đồng báo cáo có dấu hiệu lừa đảo", không "là lừa đảo" / "đã xác minh".

### 4.3 Báo cáo (SM-043, SM-75)
- Form: loại, giá trị, kịch bản (5 kịch bản + "Khác"), mô tả tùy chọn ≤ 500 ký tự (có bộ đếm), dòng nhắc "Báo cáo sai sự thật có thể gây hại cho người khác." Nút "Xem trước" bật khi đã có giá trị và kịch bản; lỗi hiện tại đúng trường.
- Xem trước: khối xanh **"Được chia sẻ với cộng đồng"** (loại, giá trị đã che, kịch bản) và khối xám **"Không bao giờ chia sẻ"** (danh tính, thiết bị, vị trí, nội dung mô tả). Mô tả hiện bản đã redact (`[SĐT]`, `[STK]`, `[EMAIL]`, `[LINK]`), ghi rõ không hiển thị cho người khác.
- Màn cảm ơn: mức rủi ro mới, "Đã cảnh báo **N** thiết bị đang trực tuyến"; báo cáo trùng: "Bạn đã báo cáo giá trị này. Số báo cáo độc lập không tăng."

### 4.4 Popup cảnh báo trong app (SM-046, SM-28)
Lớp phủ giữa màn hình, nền mờ. Nội dung: nhãn "Cảnh báo mới"; "Cảnh báo mới: SĐT `09x xxx x001` vừa được cộng đồng báo cáo — <kịch bản>"; 3 hành động; "nhận sau x,x giây kể từ khi được báo cáo". Nút "Đóng" và "Xem cảnh báo". Nhiều cảnh báo xếp hàng: hiện "+N cảnh báo khác". Nếu thời gian nhận > 10 giây thì thay bằng "nhận bù lúc hh:mm:ss"; cảnh báo lấy từ lịch sử hiện "lúc hh:mm:ss".

### 4.5 Tab Cảnh báo
Danh sách 24 giờ gần nhất, mới nhất trên cùng, mỗi thẻ có huy hiệu "Rủi ro cao", giá trị đã che, kịch bản, 3 hành động, thời điểm nhận. Rỗng: "Chưa có cảnh báo nào trong 24 giờ qua."

### 4.6 Đang lan rộng (SM-047, SM-78)
- 5 thẻ kịch bản sắp theo số báo cáo 24 giờ giảm dần: tên, số đếm + mũi tên (↑ có báo cáo trong 1 giờ gần nhất, → còn lại), 3 dấu hiệu, 3 hành động. Số đếm sáng nền vàng ngắn khi tăng. Nhãn đỏ "Đang lan rộng" khi vượt ngưỡng.
- **Thẻ AI đề xuất** hiện **trên cùng**, tách khỏi 5 thẻ kịch bản, viền nét đứt, luôn có hai nhãn: "AI đề xuất · chờ kiểm duyệt" (hoặc "· đã kiểm duyệt") và "MÔ PHỎNG — kết quả dựng sẵn theo kịch bản". Không tắt được.

## 5. Cảnh báo leo thang khi đang gọi (SM-054 phần B, SM-91)

Chỉ áp dụng cho cuộc gọi từ số `UNKNOWN`, sau khi người dùng bấm Nghe. Điểm tính trên máy bằng luật `behavior-rules-v0` (không phải học máy), từ **mã tín hiệu mô phỏng** phát từ trang điều khiển.

| Mức | Hiển thị |
|---|---|
| `OK` (< 50) | Không có gì |
| `WARN` (≥ 50) | Dải vàng dưới đồng hồ: "Cuộc gọi có dấu hiệu lừa đảo" + tối đa 2 lý do; **không che nút Kết thúc** |
| `DANGER` (≥ 80) | Lớp phủ đỏ toàn màn hình **một lần mỗi cuộc gọi**: "Có thể bạn đang bị lừa đảo", tối đa 3 lý do, 3 hành động chung, nút "Kết thúc cuộc gọi" (lớn) và "Tôi hiểu, tiếp tục". Sau khi bỏ qua, chỉ còn dải đỏ |

- Mọi dải/lớp phủ ghi "Đánh giá hành vi (luật v0) · Tín hiệu cuộc gọi: mô phỏng".
- Không tự cúp máy. Kết thúc từ lớp phủ đỏ: về màn hình chính + heads-up "Bạn vừa kết thúc một cuộc gọi đáng ngờ — Báo cáo số này?"; bấm → form Báo cáo điền sẵn loại SĐT, người dùng tự nhập lại số và tự xác nhận gửi.
- Kịch bản vô hại không bao giờ hiện dải hay lớp phủ.
- Tín hiệu, trọng số, ngưỡng: [`apps/web/src/behavior/model.ts`](../../../apps/web/src/behavior/model.ts).

## 6. Trang điều khiển ẩn (`?view=control`)

Bản tối thiểu: Reset · Mô phỏng 1 báo cáo cộng đồng cho SỐ-X · Gọi tới máy `<slot>` từ SỐ-X / SỐ-W · "Kịch bản lừa đảo: tín hiệu tiếp theo (n/4)" · "Kịch bản vô hại: tín hiệu tiếp theo (n/1)". Nút AI, giọng tổng hợp, kịch bản có sẵn trong backlog SM-049 AC5 chưa có (thuộc E4/E5).

## 7. Cần Design/PO quyết (chưa chốt, đang dùng giá trị tạm)

1. Cỡ chữ cho máy chiếu: đã nâng sàn lên **13 px** (trước đó 10–12 px) và cho khung phóng tới 1,5 lần khi cửa sổ đủ lớn (ở cửa sổ 960 × 1000 phóng 1,14 nên chữ nhỏ nhất ≈ 14,8 px). Nhãn "Mô phỏng…" không còn viết hoa toàn bộ để dễ đọc. Test `phone/minFont.test.ts` chặn chữ nhỏ hơn 13 px. **Vẫn cần thử trên màn chiếu thật** và Design chốt cỡ cuối.
2. Trọng số, ngưỡng `WARN`/`DANGER` và câu lý do của mô hình hành vi (contract §9.7).
3. Hiển thị khi bù nhiều cảnh báo cùng lúc; cuộc gọi mới khi đang có cuộc gọi (hiện: thay thế); tên hiển thị của kịch bản `OTHER` (hiện: "Khác"); ngưỡng ẩn "nhận sau x,x giây" (hiện: 10 giây) (contract §9.6).
4. Nút "Dùng số đang gọi" khi báo cáo sau cuộc gọi (contract §9.5); hiện bắt nhập lại số.
5. Lời khuyên chung 3 dòng cho số `UNKNOWN` / kịch bản `OTHER` (contract §9.2) cũng được dùng làm 3 hành động trên lớp phủ đỏ DANGER.
6. Icon, màu thương hiệu, font: đang dùng emoji và font hệ thống; chưa có bộ icon.
