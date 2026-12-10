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
- **Thẻ AI đề xuất** hiện **trên cùng**, tách khỏi 5 thẻ kịch bản, viền nét đứt, luôn có hai nhãn: "AI đề xuất · chờ kiểm duyệt" (hoặc "· đã kiểm duyệt") và "MÔ PHỎNG — kết quả dựng sẵn theo kịch bản". Không tắt được.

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

Bản tối thiểu: Reset · Mô phỏng 1 báo cáo cộng đồng cho SỐ-X · Gọi tới máy `<slot>` từ SỐ-X / SỐ-W · "Kịch bản lừa đảo: tín hiệu tiếp theo (n/4)" · "Kịch bản vô hại: tín hiệu tiếp theo (n/1)". Nút AI, giọng tổng hợp, kịch bản có sẵn trong backlog SM-049 AC5 chưa có (thuộc E4/E5).

## 7. Cần Design/PO quyết (chưa chốt, đang dùng giá trị tạm)

1. Cỡ chữ cho máy chiếu: đã nâng sàn lên **13 px** (trước đó 10–12 px) và cho khung phóng tới 1,5 lần khi cửa sổ đủ lớn (ở cửa sổ 960 × 1000 phóng 1,14 nên chữ nhỏ nhất ≈ 14,8 px). Nhãn "Mô phỏng…" không còn viết hoa toàn bộ để dễ đọc. Test `phone/minFont.test.ts` chặn chữ nhỏ hơn 13 px. **Vẫn cần thử trên màn chiếu thật** và Design chốt cỡ cuối.
2. Trọng số, ngưỡng `WARN`/`DANGER` và câu lý do của mô hình hành vi (contract §9.7).
3. Hiển thị khi bù nhiều cảnh báo cùng lúc; cuộc gọi mới khi đang có cuộc gọi (hiện: thay thế); tên hiển thị của kịch bản `OTHER` (hiện: "Khác"); ngưỡng ẩn "nhận sau x,x giây" (hiện: 10 giây) (contract §9.6).
4. Nút "Dùng số đang gọi" khi báo cáo sau cuộc gọi (contract §9.5); hiện bắt nhập lại số.
5. Lời khuyên chung 3 dòng cho số `UNKNOWN` / kịch bản `OTHER` (contract §9.2) cũng được dùng làm 3 hành động trên lớp phủ đỏ DANGER.
6. Icon, màu thương hiệu, font: đang dùng emoji và font hệ thống; chưa có bộ icon.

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
