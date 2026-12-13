# Demo screens — spec màn hình (E2, E3, E4)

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
4 tab đáy: **Tra cứu · Báo cáo · Hướng dẫn · Cài đặt**. Cảnh báo chuyển lên **chuông ở góc trên bên phải** (huy hiệu số chưa đọc); tab "Đang lan rộng" cũ thành "Hướng dẫn" (xem §4.7). Tab Cảnh báo có huy hiệu số chưa đọc.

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
- **Thẻ AI đề xuất** hiện **trên cùng**, tách khỏi 5 thẻ kịch bản, viền nét đứt, luôn có hai nhãn: "AI đề xuất · chờ kiểm duyệt" (hoặc "· đã kiểm duyệt") và "MÔ PHỎNG — kết quả dựng sẵn theo kịch bản". Không tắt được. Chữ nhãn trạng thái và chỉnh sửa thẻ (v0.4, theo SM-055 AC3): xem §8.3.

### 4.7 Bổ sung v0.4 (theo phản hồi PO)

**Phím hệ thống (khung điện thoại).** Thay thanh ngang bằng thanh 3 phím đáy kiểu Samsung One UI: ||| Đa nhiệm · ○ Màn hình chính · ‹ Quay lại; màn hình chính có thanh Tìm kiếm, lưới app có nhãn, chấm trang và hình nền hoàng hôn. Thứ tự Quay lại: đóng màn Đa nhiệm → đóng khay thông báo → đóng popup trong app → (cuộc gọi đang đổ chuông: không làm gì; đang gọi: về màn hình chính, cuộc gọi giữ nền) → bước lùi trong app (kết quả tra cứu/mã QR về ô nhập, xem trước/cảm ơn về form báo cáo, chi tiết cảnh báo về danh sách) → tab khác về Tra cứu → về màn hình chính. Màn ứng dụng giả có nút "‹ Quay lại". Màn Đa nhiệm liệt kê ứng dụng đã mở (mới nhất trước) và cuộc gọi đang chạy; chạm để chuyển, ✕ để đóng (đóng Scam Mesh đưa app về Tra cứu), "Xóa tất cả".

**Tra cứu.** 4 đoạn: SĐT · STK · Link · QR. Chế độ QR: quét bằng camera (`getUserMedia` + jsQR, đọc trên máy), chọn ảnh QR, hoặc 4 mã mẫu (nhãn "mô phỏng"; mã mẫu được tạo và đọc lại qua cùng đường giải mã). Nội dung QR phân loại: link, VietQR/EMVCo (tag 38, GUID A000000727 → mã ngân hàng, STK, tên, số tiền, nội dung; kiểm CRC16, sai CRC thì cảnh báo "có thể đã bị sửa"), tel:, văn bản (không tra cứu). Chỉ giá trị đã trích (link/STK/SĐT) đi vào `bus.lookup`; app **không tự mở link**. Kết quả có thêm: (a) khối "Dấu hiệu kỹ thuật" do máy tự kiểm (link: http, IP, punycode, rút gọn, `@`, đuôi lạm dụng, tên giống thương hiệu, nhiều tên miền con; SĐT: số quốc tế, đầu số tổng đài) — tách khỏi mức rủi ro cộng đồng, không bao giờ nâng/hạ mức, không bao giờ nói "an toàn"; (b) với STK: nhắc chưa phân biệt ngân hàng, đối chiếu tên chủ tài khoản trên app ngân hàng; (c) khối "Bằng chứng người báo cáo chia sẻ" khi có.

**Báo cáo có bằng chứng (tùy chọn).** Kênh tiếp cận, thời điểm (thô: hôm nay/tuần/lâu hơn), mức thiệt hại (khoảng, không hiện số tiền), dấu hiệu gặp, trích đoạn ≤ 280 ký tự (SĐT/STK/email/link tự che; tên, địa chỉ không), tối đa 3 ảnh chụp: **bản demo chỉ đếm số ảnh, không tải ảnh lên**. Xem trước liệt kê chính xác phần được chia sẻ.

**Hướng dẫn** (thay "Đang lan rộng"/"Thống kê" theo phản hồi PO ngày 10/12). Ba bước khi gặp tình huống đáng ngờ, khối "Nếu đã lỡ chuyển tiền hoặc lộ thông tin" (gọi tổng đài ngân hàng, giữ bằng chứng, báo công an, đổi mật khẩu, báo cáo trong app), rồi thẻ theo kiểu lừa đảo sắp theo số báo cáo 24 giờ (dấu hiệu + nên làm, nhãn "Đang lan rộng", thẻ AI mô phỏng). Số liệu thống kê theo từng mục (`Trending.stats`) vẫn nằm trong contract nhưng UI điện thoại không hiển thị.

**Cài đặt.** Thẻ tài khoản kiểu app phổ biến: chưa đăng nhập có "Đăng nhập" / "Đăng ký" (form có kiểm tra: SĐT VN hoặc email, mật khẩu ≥ 8, nhập lại, đồng ý điều khoản); đã đăng nhập hiện tên + "Đăng xuất". **Đây là mô phỏng**: không gửi, không kiểm tra với máy chủ, không lưu; form ghi rõ. Công tắc "Hiện cảnh báo lừa đảo mới" hoạt động thật (tắt thì không popup/heads-up, cảnh báo vẫn vào chuông). Mục Quyền riêng tư mô tả dữ liệu được/không được chia sẻ.

**STK.** Tra STK có chọn ngân hàng (ô biểu tượng chữ viết tắt, không dùng logo thương hiệu), số tài khoản và tên chủ tài khoản (tùy chọn, chỉ để đối chiếu trên máy). Dữ liệu cộng đồng vẫn khớp theo số tài khoản, chưa theo ngân hàng. Đổi loại tra cứu thì ô nhập được xóa.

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

Bản tối thiểu: Reset · Mô phỏng 1 báo cáo cộng đồng cho SỐ-X · Gọi tới máy `<slot>` từ SỐ-X / SỐ-W · "Kịch bản lừa đảo: tín hiệu tiếp theo (n/4)" · "Kịch bản vô hại: tín hiệu tiếp theo (n/1)". Nút AI, giọng tổng hợp, kịch bản có sẵn trong backlog SM-049 AC5 chưa có (thuộc E4/E5). **Spec nút AI, "Tín hiệu: giọng tổng hợp" và thứ tự nút: xem §8.2, §8.4.**

## 7. Cần Design/PO quyết (chưa chốt, đang dùng giá trị tạm)

1. Cỡ chữ cho máy chiếu: đã nâng sàn lên **13 px** (trước đó 10–12 px) và cho khung phóng tới 1,5 lần khi cửa sổ đủ lớn (ở cửa sổ 960 × 1000 phóng 1,14 nên chữ nhỏ nhất ≈ 14,8 px). Nhãn "Mô phỏng…" không còn viết hoa toàn bộ để dễ đọc. Test `phone/minFont.test.ts` chặn chữ nhỏ hơn 13 px. **Vẫn cần thử trên màn chiếu thật** và Design chốt cỡ cuối.
2. Trọng số, ngưỡng `WARN`/`DANGER` và câu lý do của mô hình hành vi (contract §9.7).
3. Hiển thị khi bù nhiều cảnh báo cùng lúc; cuộc gọi mới khi đang có cuộc gọi (hiện: thay thế); tên hiển thị của kịch bản `OTHER` (hiện: "Khác"); ngưỡng ẩn "nhận sau x,x giây" (hiện: 10 giây) (contract §9.6).
4. Nút "Dùng số đang gọi" khi báo cáo sau cuộc gọi (contract §9.5); hiện bắt nhập lại số.
5. Lời khuyên chung 3 dòng cho số `UNKNOWN` / kịch bản `OTHER` (contract §9.2) cũng được dùng làm 3 hành động trên lớp phủ đỏ DANGER.
6. Icon, màu thương hiệu, font: đang dùng emoji và font hệ thống; chưa có bộ icon.

## 8. E4 — AI trong demo (SM-057, SM-055, SM-056)

> Trạng thái: **v0.2 — 2026-12-11 ~10:00 — Design** (đồng bộ với bản dựng sau khi FE sửa BUG-E4-01/03/04/06: §8.1 thứ tự lớp đỏ + markup chỉ báo, §8.2 thời lượng 12 giây + dải MÔ PHỎNG sticky, §8.5 bảng kiểm). v0.1 — 09:30, viết trước code freeze 14:00. Jira: Epic SM-4; Story SM-19 (SM-057), SM-20 (SM-055), SM-21 (SM-056); subtask FE liên quan: SM-109 (T-056-2 chỉ báo giọng nói), SM-55 (T-055-5 thẻ AI + bảng bước), SM-63 (T-049-7 nút điều khiển mới). Nguồn: backlog SM-055/056/057 + SM-049 AC5, contract §2 (`AgentStep`), §4 quy tắc 8, §6 (`DeepfakeDetector`), §8 điểm 9 và 11; demo-script cảnh 7, 8.
> SM-057 (luật hành vi v0) **không đổi UI**: banner vàng / lớp đỏ / nhãn "Đánh giá hành vi (luật v0) · Tín hiệu cuộc gọi: mô phỏng" giữ như §5 và A6. Mục này chỉ thêm chỉ báo deepfake (SM-056), bảng agent trên trang điều khiển (SM-055) và chỉnh thẻ đề xuất trên điện thoại.

### 8.0 Quy ước chung cho mọi thành phần `simulated: true`

| Token | Dùng ở | Tailwind |
|---|---|---|
| **Nhãn MÔ PHỎNG trên nền tối** (màn cuộc gọi, trang điều khiển) | Chỉ báo giọng nói, bảng agent | `rounded bg-white px-1.5 py-0.5 text-sm font-bold text-slate-900` (14 px, tương phản 17:1) |
| **Nhãn MÔ PHỎNG trên nền đỏ** (lớp phủ DANGER) | Chỉ báo giọng nói trên lớp đỏ | `rounded bg-white px-1.5 py-0.5 text-sm font-bold text-red-800` |
| **Nhãn MÔ PHỎNG trên nền sáng** (app) | Thẻ đề xuất trên tab Hướng dẫn | Giữ như code: `rounded-full bg-slate-800 px-2 py-0.5 text-[13px] font-bold text-white` |

- Nhãn MÔ PHỎNG là màu **trung tính đảo ngược** (trắng/đen), không dùng màu mức rủi ro (vàng/đỏ) để không lẫn với cảnh báo.
- Không có prop, cấu hình hay trạng thái nào ẩn nhãn khi `simulated: true` (SM-056 AC2, SM-055 AC4). Nhãn nằm trong luồng bố cục, không `truncate`, không `hidden sm:inline`; khi hết chỗ thì xuống dòng (`flex-wrap`) — **trừ chỉ báo giọng nói (8.1)**: chip không bao giờ tách khỏi hàng (`shrink-0 whitespace-nowrap`), chỉ phần chữ được xuống dòng.
- Cỡ chữ: sàn 13 px như A7; riêng chữ "MÔ PHỎNG" của SM-056 và bảng agent dùng **14 px đậm** vì là điểm QA chụp ảnh trên máy chiếu (≈ 16 px ở scale 1,14).
- **Câu cấm** trên mọi màn E4 (đồng bộ demo-script §câu trung thực): "AI đang phân tích…", "agent vừa phát hiện…", "kết quả thật", "phát hiện deepfake", "đây là giọng giả". Dùng "đang phát lại", "dựng sẵn theo kịch bản", "có dấu hiệu".

### 8.1 SM-056 — Chỉ báo giọng nói trên màn đang gọi (`CallScreen.tsx`)

**Nguồn dữ liệu.** Trang điều khiển gửi `CallSignal { code: 'DEEPFAKE_SCORE', value: 0.9 }` (8.4). Trên máy nhận, UI gọi `deepfakeFromSignals(call.signals)` (`behavior/deepfake.ts`, đồng bộ khi render) → `DeepfakeResult { score, label: 'Giọng nói: có dấu hiệu tổng hợp', modelId: 'simulated-v0', simulated: true }` hoặc `null` khi chưa có tín hiệu / dưới ngưỡng 0,5; chữ hiển thị qua `formatDeepfake(result)`. `createSimulatedDeepfakeDetector().analyze(...)` trả cùng dạng kết quả (giao diện `DeepfakeDetector`), để sau demo thay detector không phải sửa UI (ghi chú kỹ thuật: `prototype/docs/architecture/deepfake-detector.md`). Điểm này đồng thời vẫn đi vào `BehaviorRiskModel` như tín hiệu `DEEPFAKE_SCORE` (SM-056 AC3, đã có trong `model.ts`). Lấy điểm **cao nhất** đã nhận trong cuộc gọi hiện tại (cùng quy tắc với model).

**Trạng thái**

| Trạng thái | Hiển thị |
|---|---|
| Đang đổ chuông | Không bao giờ hiện |
| Đang gọi, **chưa có tín hiệu** `DEEPFAKE_SCORE` | **Không hiện gì** — không có dòng "Đang phân tích giọng nói…", không có chỗ trống giữ chỗ. Lý do: demo không phân tích âm thanh; một dòng "đang phân tích" sẽ ngụ ý có mô hình chạy thật |
| Có tín hiệu, `score < 0.5` | Không hiện. Detector **không bao giờ** nói "giọng thật" / "an toàn" |
| Có tín hiệu, `score ≥ 0.5` | Hiện chỉ báo (bên dưới) |
| Lớp phủ đỏ DANGER đang mở | Hiện **bản trên nền đỏ** bên trong lớp phủ (xem dưới); bản trên màn cuộc gọi không vẽ — vì theo trọng số hiện tại, lớp đỏ đã bật ở tín hiệu 3 trước khi người hỗ trợ bấm "giọng tổng hợp" (cảnh 7), nên chỉ báo trên màn cuộc gọi sẽ bị lớp đỏ che |
| Cuộc gọi kết thúc / cuộc gọi mới / Reset | Mất; trạng thái gắn theo `callId`, cuộc gọi mới bắt đầu ở "chưa có tín hiệu" |
| Số `HIGH_RISK` / `SUSPICIOUS` đang gọi | Vẫn hiện nếu có tín hiệu (detector độc lập với mức số); vị trí dưới dải đỏ/vàng cộng đồng |

**Copy (đúng chữ):**
- Chữ chính: `Giọng nói: có dấu hiệu tổng hợp (90%)` — phần trăm = `Math.round(score * 100)`, không có khoảng trắng trước `%` (đúng AC1).
- Nhãn bên phải, **cùng hàng**: `MÔ PHỎNG`.
- `aria-label` của khối: "Giọng nói có dấu hiệu tổng hợp, 90 phần trăm. Mô phỏng."

**Vị trí trên màn đang gọi** (thứ tự từ trên xuống, trong cột `flex-col items-center` hiện có):

```
 [Mô phỏng]                          ← nhãn góc phải hiện có (top-12)
 Đang trong cuộc gọi                 ← text-sm
 09x xxx x0W                         ← 34 px
 01:42                               ← đồng hồ
 [dải cộng đồng HIGH_RISK/SUSPICIOUS] ← hiện có, mt-5 (không cùng lúc với banner hành vi)
 [banner hành vi WARN vàng / dải đỏ]  ← hiện có, mt-5, w-full
 [🎙️ Giọng nói: có dấu hiệu tổng hợp (90%) | MÔ PHỎNG]  ← mt-3 / mt-5, một hàng
 ...khoảng trống (mt-auto)...
 (✕) Kết thúc                        ← không bị che
```

- Đặt **ngay dưới** banner hành vi / dải cộng đồng (không phải trên): theo thứ tự cảnh 7 (tín hiệu 1, 2 → banner vàng → 3 → giọng tổng hợp) chỉ báo được **thêm vào cuối**, banner không bị đẩy xuống giữa lúc người xem đang đọc. `mt-3` khi phía trên có banner hành vi, dải vàng `SUSPICIOUS` hoặc dải đỏ `HIGH_RISK`; `mt-5` khi là phần tử đầu tiên sau đồng hồ.
- Phần tử **trong luồng** (không `absolute`), nên nút Kết thúc (đã `mt-auto`) luôn ở dưới. Trường hợp cao nhất (banner hành vi 2 lý do + chỉ báo) ở khung 390 × 820 còn ≥ 200 px trống trên nút Kết thúc.

**Markup chỉ báo (một component `DeepfakeIndicator`, hai biến thể `call` / `overlay`, không có prop ẩn nhãn):**
```
<div role="status" aria-live="polite"            ← aria-live chỉ ở biến thể call (lớp đỏ đã là alertdialog)
     aria-label="Giọng nói có dấu hiệu tổng hợp, 90 phần trăm. Mô phỏng."
     data-testid="deepfake-indicator"
     class="flex max-w-full flex-nowrap items-center gap-2 rounded-2xl px-3 py-1.5 ring-1 {box} {mt}">
  <span aria-hidden="true" class="shrink-0 text-[15px] leading-none">🎙️</span>
  <span class="min-w-0 text-[15px] font-semibold leading-tight {chữ}">Giọng nói: có dấu hiệu tổng hợp (90%)</span>
  <span class="shrink-0 whitespace-nowrap rounded bg-white px-1.5 py-0.5 text-sm font-bold {chip}">MÔ PHỎNG</span>
</div>
```

| Biến thể | `{box}` | `{chữ}` | `{chip}` | Khoảng cách trên |
|---|---|---|---|---|
| `call` — màn cuộc gọi (nền `slate-800 → slate-950`) | `bg-amber-300/10 ring-amber-300/80` | `text-amber-100` (> 12:1) | `text-slate-900` | `mt-3` nếu có dải/banner phía trên, `mt-5` nếu ngay sau đồng hồ |
| `overlay` — lớp đỏ DANGER (`bg-red-700`) | `bg-white/15 ring-white/70` | `text-white` | `text-red-800` | `mt-2.5 self-start` (căn trái) |

- **Một hàng, chip không wrap** (sửa BUG-E4-03): `flex-nowrap`; 🎙️ và chip `shrink-0`, chip `whitespace-nowrap`; chỉ phần chữ (`min-w-0`) được xuống dòng thứ hai khi khung hẹp, chip vẫn ở cùng hàng, căn giữa theo chiều dọc. Vì có thể 2 dòng chữ nên bo `rounded-2xl` (không `rounded-full`).
- Chữ 15 px (không 16 px) để khối gọn trong lớp đỏ ở cửa sổ 960 × 1000; chip giữ 14 px đậm (≈ 16 px trên máy chiếu).
- Viền hổ phách mảnh ở biến thể `call` báo "đáng chú ý" nhưng không phải khối màu đặc như banner mức (vàng đặc = WARN, đỏ đặc = DANGER): chỉ báo là **một tín hiệu**, không phải kết luận. Không chỉ dựa vào màu: chữ đã nói đủ ý.
- Khi lớp đỏ đang mở, biến thể `call` **không vẽ** (chỉ có bản trong lớp đỏ), tránh hai `role="status"` cùng đọc.

**Thứ tự nội dung lớp đỏ DANGER khi đang gọi** (`absolute inset-0 z-10 flex flex-col bg-red-700 px-6 pb-6 pt-14`, `role="alertdialog"`), từ trên xuống:

```
 [🛡️] Scam Mesh                         Mô phỏng thông báo HĐH   ← mb-3, text-sm / 13 px, whitespace-nowrap
 ┌ vùng giữa: min-h-0 flex-1 flex-col overflow-y-auto ─────────────────────┐
 │ ⚠️ Có thể bạn đang bị lừa đảo          ← h2 text-[26px] bold, ⚠️ 30 px    │
 │ • lý do 1 / 2 / 3                     ← ul mt-3 text-lg leading-snug     │
 │ [🎙️ Giọng nói: … (90%) | MÔ PHỎNG]    ← chỉ báo overlay, mt-2.5 (nếu có)  │
 │ Đánh giá hành vi (luật v0) · Tín hiệu cuộc gọi: mô phỏng                 │
 │                                       ← mt-2 text-[13px] text-red-100    │
 │ 1. … 2. … 3. … (3 hành động chung)    ← ol mt-3 text-base text-red-50    │
 └──────────────────────────────────────────────────────────────────────────┘
 [ Kết thúc cuộc gọi ]                  ← vùng nút mt-auto shrink-0 space-y-3 pt-3
 [ Tôi hiểu, tiếp tục ]                   nút chính bg-white py-4 text-xl bold text-red-700; phụ viền white/60 py-3
```

- **Nhãn "luật v0 · mô phỏng" nằm ngay dưới lý do + chỉ báo giọng nói, trước 3 hành động** (sửa BUG-E4-01, khớp spec PO SM-056 AC1 "ngay trên dòng luật v0"): nhãn luôn nằm trong phần đầu của lớp đỏ, không bị chỉ báo đẩy xuống dưới mép. Khi không có chỉ báo, nhãn đứng ngay sau danh sách lý do.
- Cỡ đã chốt để vừa cửa sổ 960 × 1000 **không cần cuộn**, kể cả 3 lý do + chỉ báo: tiêu đề 26 px, lý do 18 px, hành động 16 px. `overflow-y-auto` ở vùng giữa chỉ là dự phòng cho cửa sổ nhỏ hơn; hai nút luôn ghim đáy, không bao giờ bị đẩy ra khỏi khung.
- Danh sách lý do có thể đồng thời chứa "Giọng nói có dấu hiệu tổng hợp (mô phỏng)" (lý do của model). Chấp nhận lặp ý: lý do là kết luận của luật v0, chỉ báo là đầu ra của detector kèm điểm.
- Sau khi bấm "Tôi hiểu, tiếp tục": lớp đỏ đóng, chỉ báo hiện ở vị trí màn cuộc gọi như trên (dưới dải đỏ).

### 8.2 SM-055 — Bảng agent trên trang điều khiển (`ControlPage.tsx`)

Trang điều khiển ở nền tối (`body #0b0f17`, khung `max-w-md`), chiếu nhanh ở cảnh 8, nên chữ trong bảng agent ≥ 14 px, nội dung chính 15–16 px.

**Bố cục bảng** (một `<section aria-labelledby>`, `space-y-3 rounded-xl border border-slate-700 bg-slate-900 p-4`), thứ tự từ trên xuống:

1. Tiêu đề `text-lg font-bold`: **Cảnh 8 · Luồng agent phát hiện kịch bản mới**
2. **Dải MÔ PHỎNG — luôn hiện, ở mọi trạng thái kể cả chưa chạy, và luôn trong khung nhìn khi cuộn** (SM-055 AC4, sửa BUG-E4-06):
   - Khối bọc **sticky**: `sticky top-0 z-10 -mx-4 bg-slate-900 px-4 pb-2 pt-1 shadow-[0_6px_8px_-6px_rgba(0,0,0,0.6)]`, `data-testid="agent-sim-strip"`. Dính vào đỉnh vùng cuộn của trang điều khiển (khung `h-full overflow-y-auto`) khi người hỗ trợ cuộn xuống timeline / nút Duyệt; nền `slate-900` + bóng dưới che nội dung cuộn qua, `-mx-4 px-4` để nền phủ hết bề ngang thẻ.
   - Bên trong: `rounded-lg bg-white px-3 py-2 text-[15px] font-bold text-slate-900` — `MÔ PHỎNG — kết quả dựng sẵn theo kịch bản`
   - Ngay dưới, `mt-1 text-sm text-slate-300`: `Không có AI nào đang chạy: không gọi LLM, không gửi dữ liệu ra khỏi máy này.`
3. Nút **Chạy agent (mô phỏng)** (full width) + dòng trạng thái `role="status" aria-live="polite"` `text-sm`.
4. Timeline 4 bước (`<ol>`).
5. Khối đề xuất + nút **Duyệt** (chỉ hiện sau bước 4).

**Trạng thái nút và dòng trạng thái**

| Trạng thái bảng | Nút "Chạy agent (mô phỏng)" | Dòng trạng thái | Nút "Duyệt" |
|---|---|---|---|
| `idle` (mở trang / sau Reset) | Bật. `bg-indigo-600 hover:bg-indigo-500 text-white` — chữ **Chạy agent (mô phỏng)** | `text-slate-400`: "Chưa chạy. 4 bước, khoảng 12 giây." (4 bước × 3 giây; số giây tính từ `DEFAULT_AGENT_STEP_MS` = 3000 trong `packages/core/src/agent.ts`, không hardcode) | Không hiện |
| `running` (từ lúc bấm tới khi nhận bước 4) | **`disabled`** + `aria-busy="true"`, `bg-indigo-950 text-indigo-200 cursor-progress`, chữ **Đang phát lại bước n/4…** (n = bước kế tiếp) — không tạo lượt thứ hai (AC1): cú bấm thứ hai sát nhau bị chặn đồng bộ ở trang (không gọi `runAgent` lần 2), bus cũng tự bỏ qua | `text-indigo-300`: "Đang phát lại kịch bản dựng sẵn." | Không hiện |
| `proposed` (đã nhận bước 4 và `trending.proposals[0].status = 'AI_PROPOSED'`) | **`disabled`**, `bg-slate-800 text-slate-400 cursor-not-allowed`, chữ **Đã chạy · bấm Reset để chạy lại** | `text-emerald-300`: "Xong 4/4 sau x,x giây." (đo từ lúc bấm, thường ≈ 12 giây; QA đối chiếu ≤ 20 giây). Nếu trang này không bấm Chạy (tab khác bấm / tải lại trang): "Xong 4/4." | Bật: `bg-emerald-700 hover:bg-emerald-600 text-white` (tương phản 5,5:1), chữ **Duyệt** |
| `approved` (`status = 'APPROVED'`) | Như `proposed` | "Đã duyệt. Thẻ trên điện thoại chuyển sang 'đã kiểm duyệt'." | `disabled`, `bg-slate-800 text-emerald-300`, chữ **✓ Đã duyệt** |
| `error` (`runAgent`/`approveProposal` reject, hoặc 25 giây chưa đủ 4 bước → mã `TIMEOUT`) | Bật lại (về `idle`); lỗi khi Duyệt thì giữ `proposed` | `text-red-300`: "Không chạy được (mã: <code>). Bấm Reset rồi chạy lại." — không chứa dữ liệu báo cáo | Giữ trạng thái trước |

- Kiểu chung của hai nút: `w-full rounded-lg px-4 py-3 text-base font-semibold`, `min-h-12`, focus theo `:focus-visible` hiện có. Trong lúc chờ kết quả Duyệt, nút Duyệt `disabled:opacity-60` (chặn bấm đúp).
- Không chạy lại sau khi đã có đề xuất (khác contract §8.9 cho phép phát lại): tránh người hỗ trợ bấm nhầm làm timeline chạy lại khi đang chiếu. Muốn chạy lại thì Reset.
- Trạng thái lấy từ **sự kiện bus**, không chỉ từ cú bấm: nhận `agent.step` khi chưa bấm (tab điều khiển khác bấm) → cũng vào `running`; nhận `trending` có đề xuất → `proposed`/`approved`; nhận `reset` → `idle`.

**Timeline 4 bước** (`<ol class="space-y-3">`, luôn hiện đủ 4 dòng kể cả ở `idle`):

| # | Tên bước (cố định) | Nội dung khi xong (từ `AgentStep.text`, không hardcode) |
|---|---|---|
| 1 | Thu thập | ví dụ "Đọc 18 báo cáo chưa phân loại" |
| 2 | Gom cụm | ví dụ "Gom 3 nhóm; nhóm 1: 6 báo cáo từ 6 thiết bị" + danh sách bằng chứng |
| 3 | Đặt tên | tên kịch bản, hiển thị trong ngoặc kép: “Hoàn thuế giả qua ứng dụng lạ” |
| 4 | Đề xuất | ví dụ "Gửi đề xuất chờ kiểm duyệt" |

Nội dung hiện tại trong `packages/core/src/agent.ts` là **giữ chỗ** (contract §9.3); UI chỉ hiển thị chuỗi từ `AgentStep`, nên khi PO thay nội dung không phải sửa UI.

Mỗi dòng: `grid grid-cols-[32px_1fr] gap-3`.

| Trạng thái bước | Vòng tròn (`h-8 w-8 rounded-full flex items-center justify-center text-sm font-bold`) | Dòng tiêu đề `text-base font-bold` + chữ trạng thái `text-sm` bên phải | Nội dung `text-[15px]` |
|---|---|---|---|
| Chờ | `border-2 border-slate-600 text-slate-400`, số thứ tự | "1 · Thu thập" `text-slate-300` · "Chờ" `text-slate-400` | "—" `text-slate-500` |
| Đang phát lại (bước kế tiếp khi `running`) | `border-2 border-indigo-400 text-indigo-200 animate-pulse motion-reduce:animate-none`, "…" | · "Đang phát lại" `text-indigo-300` | "—" |
| Xong | `bg-emerald-500 text-slate-950`, "✓" | `text-white` · "Xong" `text-emerald-300` | `step.text`, `text-slate-100` |

Không chỉ dựa vào màu: mỗi trạng thái có ký hiệu (số / … / ✓) và chữ ("Chờ" / "Đang phát lại" / "Xong").

**Bằng chứng đã redact** (dưới nội dung bước 2, khi bước 2 xong và `step.evidence` có — chỉ client `role: 'control'` nhận):
- Tiêu đề `mt-2 text-sm font-semibold text-slate-300`: `Bằng chứng: 6 báo cáo giả, đã che` (số = `evidence.length`).
- Mỗi mục `rounded-md bg-slate-800 px-3 py-1.5 text-sm text-slate-100`, `space-y-1.5`; hiện tối đa 8, còn lại ghi "+N báo cáo khác".
- Token che `[SĐT]`, `[STK]`, `[LINK]`, `[EMAIL]` tô nổi: `rounded bg-slate-700 px-1 font-semibold text-amber-200` (để người xem thấy rõ dữ liệu đã che).
- Không hiển thị `deviceId`, HMAC, thời điểm chính xác, giá trị thô (AC2). **Chốt an toàn phía UI**: nếu một chuỗi bằng chứng chứa dãy ≥ 6 chữ số liên tiếp (bỏ qua khoảng trắng/dấu chấm) hoặc `http://`/`https://`/`www.`, **không hiển thị dòng đó**, thay bằng "(ẩn: bằng chứng chưa được che)" `text-red-300`. Không `console.log` chuỗi bằng chứng.

**Khối đề xuất** (hiện khi `proposed`/`approved`, ngay dưới timeline, `space-y-2 rounded-lg border-2 border-dashed border-indigo-400 p-3`; khi `approved` đổi `border-solid border-emerald-500`):
- Nhãn trạng thái `rounded-full px-2 py-0.5 text-sm font-bold text-white`: `bg-indigo-600` "Kịch bản mới · AI đề xuất · chờ kiểm duyệt" / `bg-emerald-700` "✓ Kịch bản mới · AI đề xuất · đã kiểm duyệt" (cùng chữ với thẻ trên điện thoại, 8.3).
- Tên đề xuất `text-lg font-bold text-white`.
- `text-sm text-slate-300`: "{evidenceCount} báo cáo bằng chứng · không phát cảnh báo · không đổi mức rủi ro của số/STK/link nào".
- Nút **Duyệt** (bảng trạng thái ở trên), `mt-1`. Dòng phụ dưới nút khi `proposed`, `text-sm text-slate-400`: "Bạn đang đóng vai người kiểm duyệt."

**Sau Reset** (bấm Reset ở trang này, hoặc nhận sự kiện `reset`): timeline về 4 dòng "Chờ", xóa bằng chứng, xóa khối đề xuất, nút Chạy về `idle`, nút Duyệt ẩn, dòng trạng thái "Chưa chạy…"; dải MÔ PHỎNG vẫn còn. Reset giữa lúc `running` → về `idle` ngay (contract: reset hủy lần chạy dở).

### 8.3 SM-055 — Thẻ đề xuất trên tab Hướng dẫn (`screens/Guide.tsx`, `ProposalCard`)

Rà bản hiện có: đã đúng vị trí (trên cùng, tách khỏi thẻ kịch bản), viền nét đứt, hai nhãn luôn hiện, không phát cảnh báo/heads-up. **Cần chỉnh 5 điểm:**

| # | Hiện tại | Sửa thành | Lý do |
|---|---|---|---|
| 1 | Nhãn "AI đề xuất · chờ kiểm duyệt" / "AI đề xuất · đã kiểm duyệt" | **"Kịch bản mới · AI đề xuất · chờ kiểm duyệt"** (`bg-indigo-600`) / **"✓ Kịch bản mới · AI đề xuất · đã kiểm duyệt"** (`bg-emerald-700`, chữ trắng) | Đúng chữ AC3; đổi màu + "✓" khi duyệt để người xem thấy thay đổi, không chỉ dựa vào màu |
| 2 | Viền `border-dashed border-indigo-400 bg-indigo-50` cả hai trạng thái | `AI_PROPOSED`: giữ nguyên. `APPROVED`: `border-solid border-emerald-600 bg-emerald-50` | Nét đứt = chưa chốt; nét liền = đã qua người duyệt |
| 3 | Hai danh sách dấu hiệu / hành động không có tiêu đề | Thêm `<h3 class="mt-1 text-sm font-bold text-slate-600">` "Dấu hiệu nhận biết" và "Nên làm" trước mỗi `<ul>`; `<ul>` đổi `text-sm` → `text-[15px]` | Giống thẻ kịch bản (đọc được trên máy chiếu); `slate-600` thay `slate-500` vì `slate-500` trên `indigo-50` chỉ ≈ 4,4:1 |
| 4 | "Dựa trên {n} báo cáo ẩn danh." | "Dựa trên {n} báo cáo ẩn danh (dữ liệu giả)." | Trung thực, khớp demo-script |
| 5 | Không có dòng trạng thái | Thêm dòng cuối `text-sm font-semibold`: `AI_PROPOSED` → "Chưa dùng để cảnh báo — đang chờ người kiểm duyệt." (`text-indigo-800`); `APPROVED` → "Đã qua người kiểm duyệt. Không số nào bị gắn cờ chỉ vì AI." (`text-emerald-800`) | Người xem hiểu vì sao thẻ không phát cảnh báo; nhắc nguyên tắc chống lạm dụng |

- Giữ nguyên: nhãn "MÔ PHỎNG — kết quả dựng sẵn theo kịch bản" (`bg-slate-800`, 13 px đậm) ở **cả hai trạng thái**; `flex flex-wrap gap-1.5` để nhãn dài xuống dòng chứ không cắt.
- Thẻ **không** thu gọn bằng `<details>` (khác thẻ kịch bản): là trọng tâm cảnh 8.
- Thẻ đã duyệt **ở nguyên vị trí** trên cùng (không chuyển xuống danh sách "Theo kiểu lừa đảo"): người xem thấy cùng một thẻ đổi trạng thái tại chỗ; vẫn là feed của tab Hướng dẫn (AC3 "vào feed").
- Thêm `aria-label` cho `<article>`: "Kịch bản mới do AI đề xuất, mô phỏng: {name}".
- Không huy hiệu, không heads-up, không popup khi thẻ xuất hiện (AC3 "không gây cảnh báo nào"). Tùy chọn: khi thẻ xuất hiện lần đầu, chạy `sm-bump` một lần trên tiêu đề để thu hút ánh nhìn (tắt khi giảm chuyển động).
- Điện thoại tiếp tục **bỏ qua** `agent.step` (timeline chỉ ở trang điều khiển). Lưu ý cho demo: trước cảnh 8, Máy A và Máy B mở sẵn tab **Hướng dẫn**.

### 8.4 Trang điều khiển — thứ tự nút và nút "Tín hiệu: giọng tổng hợp"

Sắp lại các nút theo thứ tự bản in của người hỗ trợ (demo-script "Phân vai"); tiêu đề nhóm `pt-3 text-sm font-semibold text-slate-400`:

1. "Điều khiển demo" · "Điện thoại đang mở: n" · ô slot (giữ như hiện có).
2. **Reset** (giữ).
3. Nhóm **Báo cáo và cuộc gọi từ số đã bị báo cáo**: "Mô phỏng 1 báo cáo cộng đồng cho SỐ-X" · "Gọi tới máy {slot} từ SỐ-X".
4. Nhóm **Cảnh 7 · Cuộc gọi từ số mới (SỐ-W)**: "Gọi tới máy {slot} từ SỐ-W" · dòng nhắc hiện có ("Tín hiệu cuộc gọi (mô phỏng) — máy nhận phải đã bấm Nghe…") · "Kịch bản lừa đảo: tín hiệu tiếp theo (n/4)" · "Kịch bản vô hại: tín hiệu tiếp theo (n/1)" · **Tín hiệu: giọng tổng hợp** (mới).
5. Nhóm **Cảnh 8**: bảng agent (8.2).
6. Nhật ký (giữ).

**Nút "Tín hiệu: giọng tổng hợp"** — cùng kiểu `btn` hiện có (`rounded-lg bg-slate-700 px-4 py-3 text-left text-base font-semibold text-white hover:bg-slate-600`):
- Chữ: `Tín hiệu: giọng tổng hợp` + `<span class="block text-sm font-normal text-slate-300">mô phỏng · điểm 90%</span>`.
- Gửi `bus.demo.signal(slot, { callId, code: 'DEEPFAKE_SCORE', value: 0.9 })` cho cuộc gọi hiện tại; không đụng bộ đếm kịch bản lừa đảo/vô hại.
- `disabled` khi chưa có cuộc gọi (`disabled:opacity-40`, như hai nút tín hiệu); sau khi gửi trong cuộc gọi hiện tại, dòng phụ đổi thành "mô phỏng · điểm 90% · đã gửi" (vẫn bấm được, gửi lại vô hại vì model lấy giá trị lớn nhất). Gọi cuộc gọi mới hoặc Reset → mất "đã gửi".
- Nhật ký: "hh:mm:ss Tín hiệu giọng tổng hợp: xong".
- **Thứ tự bấm trong cảnh 7**: tín hiệu 1 → 2 (banner vàng) → 3 (lớp đỏ) → **giọng tổng hợp** (chỉ báo hiện trên lớp đỏ, 8.1). **Không** bấm giọng tổng hợp giữa tín hiệu 2 và 3: với trọng số hiện tại (65 + 30 × 0,9 = 92) lớp đỏ sẽ bật ở tín hiệu giọng thay vì ở tín hiệu 3, lệch SM-057 AC1.

### 8.5 Kiểm tra cho QA (chụp ảnh ở cửa sổ 960 × 1000, scale ≈ 1,14)

Trang điều khiển mở bằng `?view=control` (URL do `pnpm demo` và runbook in ra). Đối chiếu tự động: `tests/e2e/specs/e4.spec.ts`.

| Kiểm | Kỳ vọng |
|---|---|
| SM-056 AC1 — chữ, chip | Sau "giọng tổng hợp" ≤ 2 giây: "Giọng nói: có dấu hiệu tổng hợp (90%)" và chip "MÔ PHỎNG" **cùng một hàng** (🎙️, chữ, chip; chip không bao giờ xuống dòng riêng — chỉ phần chữ được ngắt dòng); chữ MÔ PHỎNG ≈ 16 px trên ảnh |
| SM-056 AC1 — vị trí | Lớp đỏ đang mở → chỉ báo nằm **trong lớp đỏ**, ngay dưới danh sách lý do, ngay trên nhãn "Đánh giá hành vi (luật v0) · Tín hiệu cuộc gọi: mô phỏng"; sau "Tôi hiểu, tiếp tục" → chỉ báo nằm trên màn cuộc gọi, dưới dải/banner; không có hai chỉ báo cùng lúc |
| SM-057 AC6 trên lớp đỏ | Thứ tự từ trên xuống: tiêu đề → lý do → (chỉ báo giọng nói) → nhãn luật v0 → 3 hành động. Ở 960 × 1000, sau "giọng tổng hợp", nhãn luật v0 **thấy được mà không cần cuộn**; hai nút "Kết thúc cuộc gọi" / "Tôi hiểu, tiếp tục" luôn ở đáy, bấm được |
| SM-056 AC2 | Không có cách nào ẩn nhãn MÔ PHỎNG khi chỉ báo hiện |
| SM-056 trạng thái | Đang đổ chuông / chưa có tín hiệu / điểm < 0,5 → không có dòng nào về giọng nói; cuộc gọi mới hoặc Reset → chỉ báo mất; nút Kết thúc luôn bấm được |
| SM-055 idle | Dòng trạng thái "Chưa chạy. 4 bước, khoảng 12 giây."; timeline 4 dòng "Chờ" |
| SM-055 AC1 | Bấm Chạy 2 lần liên tiếp → chỉ 1 lượt (điện thoại nhận đúng 4 `agent.step`); nút đổi "Đang phát lại bước n/4…"; bước 4 ≈ 12 giây, "Xong 4/4 sau x,x giây" ≤ 20 giây |
| SM-055 AC2 | Bằng chứng chỉ có token `[SĐT]`/`[STK]`/`[LINK]`/`[EMAIL]`, không dãy số, không `deviceId` |
| SM-055 AC3 | Thẻ trên 2 máy có "Kịch bản mới · AI đề xuất · chờ kiểm duyệt"; Duyệt → "✓ … đã kiểm duyệt", viền liền xanh |
| SM-055 AC4 | Dải "MÔ PHỎNG — kết quả dựng sẵn theo kịch bản" trên trang điều khiển thấy được ở mọi trạng thái, **kể cả khi cuộn xuống nút Duyệt** ở 960 × 1000 (dải sticky ở đỉnh vùng cuộn); nhãn MÔ PHỎNG trên thẻ thấy ở cả hai trạng thái; Reset → về `idle`, thẻ biến mất trên mọi máy, chạy lại được |
| Nhật ký trang điều khiển | Hai dòng giống nhau trong cùng giây vẫn hiện đủ, đúng thứ tự (mới nhất trên cùng, tối đa 8 dòng) |
| Chữ | Không xuất hiện câu cấm ở 8.0 trên bất kỳ màn nào |

### 8.6 Cần PO/AI quyết (đang dùng giá trị tạm)

1. Điểm deepfake mô phỏng: **0,9 (90%)** theo đề xuất contract §8; ngưỡng hiện chỉ báo **≥ 0,5** (Design đề xuất). Chờ PO (contract §9.7).
2. Nội dung 4 bước, bằng chứng, tên và 3 dấu hiệu / 3 hành động của đề xuất đang là **giữ chỗ** trong `packages/core/src/agent.ts` (contract §9.3). UI không phụ thuộc nội dung; PO thay trước tổng duyệt.
3. Demo-script cảnh 7 ghi "(3) … → (tùy chọn) giọng tổng hợp → lớp phủ đỏ": với trọng số hiện tại lớp đỏ bật ở tín hiệu 3. Đề xuất PO sửa câu thành "(3) … → lớp phủ đỏ → (tùy chọn) giọng tổng hợp, chỉ báo hiện ngay trên lớp đỏ".
4. Ghi chú: trang điều khiển không chạy lại agent khi đã có đề xuất (8.2) — chặt hơn contract §8.9; không cần đổi backend.

### 8.7 Truy vết

| Jira | Nội dung | Mục | Mã nguồn sẽ đổi |
|---|---|---|---|
| SM-21 / SM-109 (T-056-2) | Chỉ báo giọng nói + nhãn MÔ PHỎNG | 8.0, 8.1 | `phone/CallScreen.tsx`, detector mới trong `behavior/` |
| SM-20 / SM-55 (T-055-5) | Bảng bước trang điều khiển, thẻ đề xuất | 8.2, 8.3 | `ControlPage.tsx`, `screens/Guide.tsx` |
| SM-63 (T-049-7) | Nút giọng tổng hợp, Chạy agent, Duyệt, thứ tự nút | 8.2, 8.4 | `ControlPage.tsx` |
| SM-19 (SM-057) | Không đổi UI; lưu ý thứ tự tín hiệu | 8.4 | — |


---

# Phụ lục A — Spec chi tiết theo subtask Jira (bổ sung theo review PR #6)

> Bổ sung theo yêu cầu reviewer: spec cho khung điện thoại, màn hình chính giả, heads-up, khay thông báo, `foregroundApp`, cỡ chữ máy chiếu (SM-89, SM-95, SM-101, SM-15) và copy + trạng thái heads-up / lớp hệ thống trên màn cuộc gọi (SM-87, SM-16). Giá trị lấy từ code đang chạy; nguồn là các file trong `apps/web/src/phone`.

## A1. Bố cục và kích thước khung (SM-89, SM-95)

```
 ┌──────────── cửa sổ trình duyệt ─────────────┐
 │        [ nhãn thiết bị — ?label= ]  32 px     │  ← ngoài màn hình điện thoại
 │   ┌────────────────────────────────┐          │
 │   │ 21:11     (o)        ▂▄▆  ▮  ● │ 44 px    │  ← thanh trạng thái, bấm = mở khay
 │   │                                │          │
 │   │        màn hình app / OS       │ 820 px   │
 │   │                                │          │
 │   │          ━━━━━━━━  (Home)      │ 28 px    │  ← thanh Home
 │   └────────────────────────────────┘          │
 │      Giả lập điện thoại trên web              │  ← chú thích dưới khung
 └───────────────────────────────────────────────┘
```

| Thành phần | Giá trị đang dùng |
|---|---|
| Khung (gồm viền) | 390 × 820 px, viền 10 px màu `#262626`, bo 52 px; màn hình bên trong bo 42 px |
| Vùng thiết kế tổng | 410 × 880 px (khung + hàng nhãn 32 px + chú thích) |
| Co giãn | `scale = min(1,5; rộng cửa sổ / 410; cao cửa sổ / 880)`; không bao giờ có thanh cuộn |
| Hai cửa sổ cạnh nhau | Mỗi cửa sổ một khung độc lập, căn giữa; máy chiếu 1920 × 1080 chia đôi → mỗi cửa sổ ≈ 960 × 1000 → scale ≈ 1,14 |
| Nhãn thiết bị | Phía **trên** khung, ngoài màn hình điện thoại; chỉ hiện khi có `?label=`; chữ 18 px đậm |
| Chú thích dưới khung | "Giả lập điện thoại trên web", 14 px |
| Thanh trạng thái | Cao 44 px: giờ (trái, cập nhật mỗi 15 giây), lỗ camera 24 px (giữa), sóng + pin + chấm đỏ khi có thông báo (phải) |
| Màu chữ thanh trạng thái | Trắng khi màn hình chính hoặc cuộc gọi; đen khi trong app hoặc app giả |
| Thanh Home | Cao 28 px, vạch 144 × 6 px; vạch trắng trên màn tối, xám đậm trên màn sáng |

**Thứ tự lớp (z-index, từ dưới lên)**: màn hình app/OS (0) → màn cuộc gọi (20) → popup trong app (30) → thanh trạng thái (35) → lỗ camera (36) → heads-up (40) → khay thông báo (42) → thanh Home (45). Lớp cảnh báo đỏ trên cuộc gọi nằm **bên trong** màn cuộc gọi (z-10 trong lớp 20) nên vẫn dưới thanh trạng thái.

## A2. Màn hình chính giả và `foregroundApp` (SM-101)

Màn hình chính: nền gradient chàm → xám than; lưới 4 cột, cách lề 24 px, ô icon 56 × 56 px bo 16 px; nhãn 12 → **13 px** trắng bên dưới.

| Icon | Màu nền | Hành vi |
|---|---|---|
| Scam Mesh | Trắng, biểu tượng khiên | Mở app (`foregroundApp = scam-mesh`); huy hiệu đỏ là số cảnh báo chưa đọc |
| Điện thoại, Tin nhắn, Ngân hàng, Ảnh | Xanh lá, xanh dương, cam, hồng | Mở màn "Ứng dụng giả" (`other-app`); không có chức năng |

Chuyển trạng thái `foregroundApp` (nguồn: `hooks/useOs.ts`):

| Từ → | Sự kiện | Kết quả |
|---|---|---|
| `home` → `scam-mesh` / `other-app` | Bấm icon | Mở app tương ứng |
| bất kỳ → `home` | Bấm thanh Home | Về màn hình chính; cuộc gọi đang nghe thì xuống nền (vẫn chạy) |
| bất kỳ → `call` | Có cuộc gọi đến, hoặc bấm nút xanh "Đang gọi · số" | Màn cuộc gọi ở trước |
| `call` (đổ chuông) | Bấm Home | **Bỏ qua** — cuộc gọi đến không vuốt bỏ được |
| bất kỳ | Thanh Home khi khay đang mở | Chỉ đóng khay, chưa về màn hình chính |

Sau khi **Reset** từ trang điều khiển: về màn hình chính, xóa khay, xóa cuộc gọi, về tab Tra cứu.

## A3. Heads-up notification (SM-89, SM-87)

| Thuộc tính | Giá trị |
|---|---|
| Vị trí | Cách đỉnh 48 px, cách hai bên 12 px, bo 16 px, nền `neutral-900` 95 % |
| Xuất hiện | Trượt từ trên xuống, 0,3 giây (tắt hiệu ứng khi hệ điều hành bật "giảm chuyển động") |
| Tự thu | Sau **8 giây** thì ẩn khỏi màn hình nhưng **vẫn nằm trong khay** |
| Chiều cao | Tự co theo nội dung (≈ 112 px với 2 dòng nội dung) |
| Cỡ chữ | Hàng đầu 14 px, tiêu đề 16 px đậm, nội dung 14 px |

**Copy (đúng chữ):**

| Phần | Nội dung |
|---|---|
| Hàng đầu | `[khiên] Scam Mesh · bây giờ` — bên phải: `Mô phỏng thông báo HĐH` |
| Tiêu đề (cảnh báo cộng đồng) | **Cảnh báo lừa đảo mới** |
| Nội dung | `<giá trị đã che> — <tên kịch bản>`, ví dụ `09x xxx x001 — Giả danh công an / cơ quan nhà nước` |
| Tiêu đề (sau cuộc gọi đáng ngờ) | **Bạn vừa kết thúc một cuộc gọi đáng ngờ** |
| Nội dung | Báo cáo số này? |

**Trạng thái và quy tắc:**

| Tình huống | Hành vi |
|---|---|
| Cảnh báo tới khi máy ở `home` hoặc `other-app` | Hiện heads-up + thêm vào khay + tăng số chưa đọc |
| Cảnh báo tới khi đang trong app | **Không** heads-up; hiện popup trong app (A5); không thêm vào khay |
| Cảnh báo tới khi đang gọi (`call`) | Không heads-up; chỉ thêm vào khay |
| Máy vừa gửi báo cáo kích hoạt | Không hiện gì |
| Bấm heads-up | Mở Scam Mesh ở tab Cảnh báo, thẻ cảnh báo được viền đỏ; thông báo bị gỡ khỏi khay |
| Heads-up đang hiện, có cảnh báo mới | Heads-up thay bằng cảnh báo mới; cảnh báo cũ vẫn trong khay |
| Mở khay, có cuộc gọi đến, hoặc vào app | Heads-up ẩn ngay |
| Cùng một cảnh báo | Chỉ hiện **một lần** (khử trùng theo `Alert.id`) |

## A4. Khay thông báo (SM-89, SM-101)

Mở bằng cách bấm thanh trạng thái; nền tối phủ toàn màn hình (95 %), trượt từ trên xuống. Gồm: tiêu đề "Thông báo" (18 px đậm), nút "Xóa tất cả", danh sách thẻ, nút "Đóng" ở đáy. Mỗi thẻ: `Scam Mesh · hh:mm`, tiêu đề đậm, nội dung; bấm thẻ = mở chi tiết giống bấm heads-up. Rỗng: "Không có thông báo". Mới nhất trên cùng; đóng bằng nút "Đóng" hoặc thanh Home.

## A5. Popup cảnh báo trong app (SM-28)

Lớp phủ giữa màn hình, nền đen 50 %, thẻ trắng bo 24 px. Xếp hàng: hiện cảnh báo đầu hàng đợi, ghi "+N cảnh báo khác". Rời khỏi app thì hàng đợi bị xóa (cảnh báo vẫn có ở tab Cảnh báo, có huy hiệu chưa đọc).

## A6. Lớp hệ thống trên màn cuộc gọi — copy và trạng thái (SM-87, SM-56)

Màn cuộc gọi do "hệ điều hành" giả vẽ; lớp cảnh báo thuộc Scam Mesh nằm **trên** giao diện cuộc gọi, có nhãn nguồn. Mỗi lớp luôn có hai nhãn: `Scam Mesh` và `Mô phỏng thông báo HĐH` (13 px).

| Trạng thái cuộc gọi | Mức số gọi | Hiển thị |
|---|---|---|
| Đổ chuông | `UNKNOWN` | Màn cuộc gọi thường |
| Đổ chuông | `SUSPICIOUS` | Dải vàng **Nghi ngờ: số này có báo cáo từ cộng đồng** |
| Đổ chuông | `HIGH_RISK` | Lớp đỏ toàn màn hình (copy bên dưới), nút **Từ chối** (trắng, lớn) và **Vẫn nghe** (viền) |
| Đang nghe | `HIGH_RISK` | Dải đỏ **Số này được cộng đồng báo cáo có dấu hiệu lừa đảo**, không phủ toàn màn hình |
| Đang nghe | `UNKNOWN`, điểm `WARN` | Dải vàng **Cuộc gọi có dấu hiệu lừa đảo** + tối đa 2 lý do; nút Kết thúc không bị che |
| Đang nghe | `UNKNOWN`, điểm `DANGER` | Lớp đỏ toàn màn hình, **một lần mỗi cuộc gọi** (copy bên dưới) |

**Lớp đỏ cho số cộng đồng báo cáo (`HIGH_RISK`, đúng AC SM-048 AC2):**
- Tiêu đề (28 px đậm): **Cảnh báo: số này được cộng đồng báo cáo lừa đảo — `<kịch bản>`.**
- Phụ (18 px): Đây là mẫu lừa đảo đang lan rộng. Không chuyển tiền, không cài ứng dụng theo yêu cầu.
- Dưới: số đã che.
- Nút: **Từ chối** (chính) · Vẫn nghe (phụ).

**Lớp đỏ khi đang gọi (`DANGER`, đúng AC SM-054 AC5):**
- Tiêu đề: **Có thể bạn đang bị lừa đảo**
- Tối đa 3 lý do (gạch đầu dòng, mạnh nhất trước), 3 hành động chung (xem §7.5), chú thích "Đánh giá hành vi (luật v0) · Tín hiệu cuộc gọi: mô phỏng".
- Nút: **Kết thúc cuộc gọi** (chính) · Tôi hiểu, tiếp tục (phụ). Không tự cúp máy.

**Câu lý do (tiếng Việt, tối đa 3, mạnh nhất trước):** Số lạ, chưa có trong danh bạ · Số này đã được cộng đồng báo cáo · Cuộc gọi kéo dài từ số lạ · Người gọi tự xưng cơ quan chức năng và đe dọa · Người gọi yêu cầu giữ bí mật · Người gọi giục chuyển tiền gấp · Người gọi yêu cầu cài ứng dụng · Người gọi yêu cầu đọc mã OTP · Nội dung khớp mẫu lừa đảo đang lan rộng · Giọng nói có dấu hiệu tổng hợp (mô phỏng).

**Quy tắc an toàn:** ngôn ngữ trung lập ("có dấu hiệu", không "đây là lừa đảo"); không tự cúp máy; luôn có lựa chọn tiếp tục; tối đa 1 lớp phủ toàn màn hình mỗi cuộc gọi.

## A7. Cỡ chữ cho máy chiếu (SM-89)

| Loại chữ | Cỡ trong thiết kế | Hiển thị ở scale 1,14 (cửa sổ 960 × 1000) |
|---|---|---|
| Chữ nhỏ nhất (nhãn "Mô phỏng…", thanh điều hướng, số báo cáo) | 13 px | ≈ 14,8 px |
| Nội dung | 14–17 px | ≈ 16–19 px |
| Tiêu đề màn | 24 px | ≈ 27 px |
| Số cuộc gọi, tiêu đề lớp đỏ | 28–34 px | ≈ 32–39 px |

Có test tự động (`phone/minFont.test.ts`) chặn chữ nhỏ hơn 13 px. **Chưa kiểm trên máy chiếu thật**; nếu nhỏ, tăng sàn lên 14–16 px (đổi hằng ở một chỗ cho `text-[13px]` và `text-sm`).

## A8. Truy vết subtask Jira → nội dung spec

| Jira | Nội dung | Phần spec | Mã nguồn |
|---|---|---|---|
| SM-15 (SM-053) | Khung + lớp HĐH giả | §1, A1–A4 | `phone/PhoneFrame.tsx`, `HomeScreen.tsx`, `hooks/useOs.ts` |
| SM-89 | Spec khung, màn hình chính, heads-up, khay, cỡ chữ | A1–A4, A7 | — |
| SM-95 | Khung thiết bị, thanh trạng thái, bố cục 2 cửa sổ, nhãn | A1 | `phone/PhoneFrame.tsx`, `hooks/useFitScale.ts` |
| SM-101 | Màn hình chính, Home, `foregroundApp`, khay | A2, A4 | `phone/HomeScreen.tsx`, `hooks/useOs.ts`, `phone/NotificationTray.tsx` |
| SM-16 (SM-054A) | Cảnh báo ngoài app | §2, A3, A6 | `phone/HeadsUp.tsx`, `util/routing.ts`, `phone/PhoneApp.tsx` |
| SM-87 | Copy và trạng thái heads-up, lớp hệ thống trên cuộc gọi | A3, A6 | `phone/HeadsUp.tsx`, `phone/CallScreen.tsx` |
| SM-105 | QA SM-16 AC1–AC3 ở local và server | — | Báo cáo [sm16-test-report.md](../qa/sm16-test-report.md) |
