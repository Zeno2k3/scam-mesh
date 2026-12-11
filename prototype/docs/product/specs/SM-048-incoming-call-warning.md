# SM-048 — Mô phỏng cuộc gọi đến có lớp cảnh báo

> Trạng thái: **v1.0 — 09/12/2026 — Owner: PO** · Ưu tiên: **Must** (bề mặt chính của cảnh báo ngoài app, U5) · Phạm vi: **IN-DEMO** · Cỡ: M
> Nguồn: [backlog.md](../backlog.md) mục SM-048 (+ SM-053, SM-054, SM-057, SM-049 AC3/AC5/AC6) · [demo-contract.md](../../architecture/api/demo-contract.md) §2, §9 · [demo-script.md](../demo-script.md) cảnh 6 và 7.
> Đối chiếu code (đọc 09/12/2026): `apps/web/src/phone/CallScreen.tsx`, `phone/PhoneApp.tsx`, `hooks/useOs.ts`, `util/ringtone.ts`, `util/routing.ts`, `ControlPage.tsx`.
> Quy ước đánh dấu hiện trạng: **[CÓ]** đã dựng đúng AC · **[MỘT PHẦN]** có nhưng lệch/thiếu · **[THIẾU]** chưa có · **[QUYẾT ĐỊNH]** PO chốt trong tài liệu này (xem mục 11).
> Dữ liệu: 100% giả. Mọi số trong tài liệu là dạng masked (`09x xxx x678`); không ghi số thô.

## 1. Mục tiêu và giá trị

- **Vấn đề**: người lớn tuổi bị lừa phần lớn trong đúng khoảnh khắc nghe máy; tra cứu chủ động (SM-042) đòi hỏi họ phải tự nghĩ tới việc tra cứu. Cảnh báo phải đến *trước khi* bấm nghe, ngay trên màn hình cuộc gọi.
- **Mục tiêu sản phẩm**: khi một số vừa bị cộng đồng báo cáo gọi tới, người dùng thấy cảnh báo rõ ràng và chọn "Từ chối" trong một thao tác, không cần tự tra cứu.
- **Mục tiêu demo**: là "khoảnh khắc wow" của cảnh 6 (demo-script), cho nhà đầu tư thấy chuỗi *báo cáo (Máy A) → cảnh báo lan truyền → số đó gọi tới Máy B → lớp đỏ trên màn cuộc gọi*; cho thấy "trước và sau" (SỐ-X `SUSPICIOUS` → vài báo cáo → `HIGH_RISK`).
- **Vai trò làm nền**: nút "Vẫn nghe" đưa máy vào trạng thái *đang trong cuộc gọi*, là điều kiện cho SM-054 phần B và SM-057 (cảnh 7, số mới SỐ-W). SM-048 chỉ dựng màn cuộc gọi và vòng đời cuộc gọi; **không** chấm điểm hành vi.
- **Success metrics (demo)**: (1) từ lúc bấm "Gọi tới máy B" tới lúc thấy màn cuộc gọi ≤ 3 giây (AC1); (2) 100% lần chạy tổng duyệt (≥ 3 lần) thấy lớp đỏ đúng nội dung với SỐ-X ở `HIGH_RISK`; (3) 0 lần lớp đỏ xuất hiện với số `UNKNOWN`.

## 2. Persona

| Persona | Vai trong SM-048 | Điều cần |
|---|---|---|
| **Bà Lan** (Máy B, người lớn tuổi, ít rành công nghệ) | Người nhận cuộc gọi | Chữ to, một nút nổi bật "Từ chối", không phải đọc nhiều; không bị dọa hoảng |
| **Người thuyết trình** | Kể chuyện trên sân khấu | Màn hình đọc được từ cuối phòng; hành vi lặp lại giống hệt mỗi lần |
| **Người hỗ trợ** (cầm trang điều khiển) | Bấm "Gọi tới máy B từ SỐ-X / SỐ-W" | Nút kích hoạt tin cậy; Reset đưa về trạng thái đầu |
| **Nhà đầu tư / đối tác nhà mạng** (khán giả) | Đánh giá | Hiểu ngay đây là mô phỏng; thấy được vị trí của sản phẩm trong cuộc gọi thật |

## 3. Phạm vi

**Trong phạm vi (IN)**
- Màn cuộc gọi đến toàn màn hình của "hệ điều hành" giả (SM-053), có rung/âm báo nếu trình duyệt cho phép.
- Ba biến thể theo mức rủi ro tại lúc gọi: `HIGH_RISK` (lớp đỏ), `SUSPICIOUS` (nhãn vàng), `UNKNOWN` (bình thường).
- Hành động: Từ chối, Nghe / "Vẫn nghe".
- Màn *đang trong cuộc gọi*: số masked, đồng hồ thời lượng, nút Kết thúc, nhãn "Mô phỏng".
- Thẻ "Bạn vừa tránh được một cuộc gọi lừa đảo" sau khi từ chối số `HIGH_RISK`, kèm "Báo cáo thêm".
- Tương tác với `foregroundApp` (SM-053 AC3), định tuyến cảnh báo (SM-054 AC1–AC3), Reset (SM-049 AC2).

**Ngoài phạm vi (OUT)**
- Chấm điểm hành vi, banner vàng giữa cuộc gọi, lớp phủ `DANGER`, notification "Báo cáo số này?" sau cuộc gọi: thuộc **SM-057 / SM-054 phần B** (Should). SM-048 chỉ cung cấp điểm móc: màn đang gọi + nút Kết thúc về Home.
- Âm thanh/nội dung cuộc gọi thật, danh bạ thật, nhật ký cuộc gọi, caller-ID thật (cần app native/nhà mạng, POST-DEMO SM-032).
- Cuộc gọi chờ, nhiều cuộc gọi cùng lúc, loa ngoài, tắt tiếng, bàn phím số, cuộc gọi nhỡ, tự ngắt chuông sau thời gian chờ (xem mục 11).
- Tự động từ chối/cúp máy thay người dùng (cấm, theo SM-054 chống lạm dụng).

## 4. User flow theo trạng thái

```
Trang điều khiển: "Gọi tới máy B từ SỐ-X | SỐ-W"
        │  bus.demo.call → sự kiện call.incoming { callId, masked, level, scenarioId }   (không có số thô)
        ▼
 [RINGING] (foregroundApp = call; chuông + rung nếu được)
   ├─ level = HIGH_RISK  → lớp đỏ phủ trên giao diện cuộc gọi (nhãn nguồn "Scam Mesh")
   │       ├─ "Từ chối"     → [DECLINED] → app Scam Mesh + thẻ "Bạn vừa tránh được…" → "Báo cáo thêm" | đóng
   │       └─ "Vẫn nghe"    → [ACTIVE] với dải đỏ cố định (không còn lớp phủ)
   ├─ level = SUSPICIOUS → nhãn vàng "Nghi ngờ…" trên giao diện cuộc gọi thường → Từ chối | Nghe
   └─ level = UNKNOWN    → giao diện cuộc gọi thường → Từ chối | Nghe
 [ACTIVE] số masked + đồng hồ mm:ss + nút "Kết thúc"
   ├─ "Kết thúc" → [ENDED] → Home
   ├─ Home / mở app khác → cuộc gọi chạy nền, hiện "viên thuốc" Đang gọi · số masked → bấm để quay lại màn gọi
   └─ (SM-054B/SM-057, ngoài phạm vi) banner/lớp phủ theo điểm hành vi
 Reset từ trang điều khiển ở bất kỳ trạng thái nào → xóa cuộc gọi, dừng chuông, về Home
```

| Trạng thái | Foreground | Hiển thị | Thoát bằng |
|---|---|---|---|
| RINGING | `call` | "Cuộc gọi đến", số masked cỡ lớn, "Di động"; biến thể theo `level` | Từ chối, Nghe/Vẫn nghe, Reset. **Home bị chặn** khi đang đổ chuông |
| ACTIVE (màn gọi ở trước) | `call` | "Đang trong cuộc gọi", số masked, mm:ss, nút Kết thúc | Kết thúc, Home, Reset |
| ACTIVE (nền) | `home` / `other-app` / `scam-mesh` | Pill "Đang gọi · số masked" trên khung | Bấm pill để quay lại; đồng hồ vẫn chạy |
| DECLINED | `scam-mesh` | Thẻ "tránh được" (nếu `HIGH_RISK`) | Báo cáo thêm / đóng |
| ENDED | `home` | Màn hình chính | — |

## 5. Acceptance criteria

AC1–AC5 giữ nguyên số và ý của backlog (có bổ sung điều kiện kiểm thử); AC6 trở đi là bổ sung của PO theo v0.3. Cột cuối là hiện trạng so với code.

| # | Given / When / Then | Hiện trạng |
|---|---|---|
| **AC1** | **Given** trang điều khiển đang mở và Máy B đang ở bất kỳ màn nào, **When** bấm "Gọi tới máy B từ SỐ-X" (hoặc SỐ-W), **Then** trong ≤ 3 giây Máy B hiện màn cuộc gọi đến toàn màn hình (cùng khung điện thoại, che kín thanh Home của app), số masked cỡ lớn, và bắt đầu chuông + rung nếu trình duyệt cho phép. Nếu trình duyệt chặn âm thanh/rung, màn hình vẫn hiện bình thường và không báo lỗi. | **[CÓ]** `onCall` → `incoming`; chuông qua `startRing()`. **Chưa có phép đo ≤ 3 giây** (QA đo ở chế độ local và server). Âm thanh có thể bị chặn nếu chưa ai chạm vào cửa sổ Máy B (xem mục 9) |
| **AC2** | **Given** SỐ-X đang `HIGH_RISK` tại lúc gọi, **When** màn đổ chuông hiện, **Then** có lớp đỏ phủ kín giao diện cuộc gọi gồm: tiêu đề cảnh báo nêu kịch bản (ví dụ "Giả danh công an"), câu khuyến nghị, số masked, nút **"Từ chối"** (to, trắng trên nền đỏ, đặt trên) và **"Vẫn nghe"** (viền, nhỏ hơn, đặt dưới). Lớp có `role="alertdialog"`. Copy theo mục 7 (trung lập). | **[MỘT PHẦN]** Bố cục và nút đúng. Tiêu đề trong code là "…được cộng đồng báo cáo lừa đảo — {kịch bản}." trái nguyên tắc trung lập (xem mục 10, mâu thuẫn M1). Chưa quản lý focus/đọc màn hình (a11y) |
| **AC3** | **Given** SỐ-X chưa `HIGH_RISK` (`SUSPICIOUS` ở seed, hoặc `UNKNOWN`), **When** kích hoạt cùng nút, **Then**: `SUSPICIOUS` → không có lớp đỏ, có nhãn vàng "Nghi ngờ: số này có báo cáo từ cộng đồng" trên màn cuộc gọi; `UNKNOWN` → màn cuộc gọi bình thường, **không** nhãn nào và tuyệt đối không có chữ "An toàn". Sau khi người hỗ trợ bấm "Mô phỏng 1 báo cáo cộng đồng cho SỐ-X" (SM-049 AC3) đủ để số lên `HIGH_RISK` và gọi lại, Then thấy lớp đỏ (trước/sau). | **[CÓ]** nhãn vàng và nhánh `UNKNOWN` đúng. Lưu ý: `level` là ảnh chụp tại lúc gọi (contract §2), cuộc gọi đang đổ chuông không tự nâng cấp khi có báo cáo mới |
| **AC4** | **Given** màn đổ chuông của số `HIGH_RISK`, **When** bấm "Từ chối", **Then** chuông dừng, cuộc gọi kết thúc, Máy B về app Scam Mesh và hiện thẻ "Bạn vừa tránh được một cuộc gọi lừa đảo" với số masked + nút **"Báo cáo thêm"** (mở form báo cáo điền sẵn loại = SĐT, kịch bản, `masked` chỉ đọc) và nút đóng. Với `SUSPICIOUS`/`UNKNOWN` từ chối **không** hiện thẻ này (không khẳng định đã "tránh lừa đảo"). | **[CÓ]** `onDecline` + `avoided` + `onReportAvoided`. Nội dung thẻ nằm ở `ScamMeshApp` (chưa đọc kỹ), QA đối chiếu copy ở mục 7. Với số khác `HIGH_RISK`, app mở tab Tra cứu (xem câu hỏi Q3) |
| **AC5** | **Given** bất kỳ trạng thái RINGING hoặc ACTIVE, **Then** góc trên phải màn cuộc gọi luôn có chữ nhỏ **"Mô phỏng"**; lớp đỏ có thêm nhãn "Mô phỏng thông báo HĐH". Nhãn không bị lớp đỏ che. | **[CÓ]** chip "Mô phỏng" ở `z-20` gốc, lớp đỏ `z-10` bên trong cùng container có nhãn riêng; QA kiểm chip không bị che khi lớp đỏ mở |
| **AC6** | **Given** RINGING, **When** bấm "Nghe" (số `UNKNOWN`/`SUSPICIOUS`) hoặc "Vẫn nghe" (lớp đỏ), **Then** chuông và rung dừng ngay, màn chuyển sang ACTIVE: dòng trạng thái "Đang trong cuộc gọi", số masked giữ nguyên, đồng hồ bắt đầu từ 00:00, nút duy nhất "Kết thúc". | **[CÓ]** `answer` đặt `answeredAt`; `stopRing` chạy khi rời RINGING |
| **AC7** | **Given** ACTIVE, **Then** đồng hồ thời lượng định dạng `mm:ss` (`h:mm:ss` nếu ≥ 1 giờ), tăng mỗi giây, tính theo mốc `answeredAt` (không cộng dồn bộ đếm) nên vẫn đúng sau khi người dùng ra Home rồi quay lại hoặc tab bị trình duyệt giảm tần số. | **[CÓ]** `formatDuration((now − answeredAt)/1000)`. QA kiểm định dạng ≥ 1 giờ (`util/format.ts`) |
| **AC8** | **Given** ACTIVE, **Then** thấy **tên/số masked**: dòng tên là "Số không có trong danh bạ" (demo không có danh bạ thật, SM-053), dòng số là giá trị masked. Không bao giờ hiện số thô; không hiện tên người thật. | **[THIẾU]** hiện chỉ có số masked. Thêm dòng phụ "Số không có trong danh bạ" (câu trung lập, không hàm ý an toàn). Dải đỏ/nhãn vàng của AC10 xếp dưới dòng này |
| **AC9** | **Given** ACTIVE, **When** bấm "Kết thúc", **Then** cuộc gọi kết thúc, đồng hồ dừng, Máy B về màn hình chính (`foregroundApp = home`), không còn pill. Không hiện thẻ "tránh được" (người dùng đã nghe máy). | **[CÓ]** `onEnd` → `end` + `home`. Notification "Bạn vừa kết thúc một cuộc gọi đáng ngờ. Báo cáo số này?" là SM-054 AC6 (phần B, ngoài phạm vi); `Notice.reportCall` đã chừa chỗ |
| **AC10** | **Given** ACTIVE và số đã là `HIGH_RISK` khi gọi, **Then** màn gọi giữ dải đỏ cố định (không phủ toàn màn hình lần nữa — tối đa 1 lớp toàn màn hình mỗi cuộc gọi, SM-054) với câu trung lập "Số này được cộng đồng báo cáo có dấu hiệu lừa đảo". Số `SUSPICIOUS` giữ nhãn vàng. Dải/nhãn không che nút Kết thúc. | **[CÓ]** (code đã có; chỉnh copy theo mục 7). Nhãn vàng và dải đỏ hiển thị đồng thời ở ACTIVE chỉ khi `level` khác nhau nên không chồng |
| **AC11** | **Given** lớp đỏ, **Then** lớp được vẽ **như lớp hệ thống**: nằm trên giao diện cuộc gọi giả, có icon và tên nguồn "Scam Mesh", chip "Mô phỏng thông báo HĐH", phủ kín khung điện thoại nhưng **không vượt ra ngoài khung** và không làm nhảy layout (SM-053 AC5). Khi lớp mở, nút Từ chối/Nghe của OS bên dưới không bấm được. | **[CÓ]** `absolute inset-0 z-10` trong màn gọi |
| **AC12** | **Given** `foregroundApp` ∈ {`home`, `other-app`, `scam-mesh`} khi có `call.incoming`, **Then** màn cuộc gọi vẫn lên trước (`foregroundApp = call`), đóng popup trong app đang mở, đóng heads-up/khay đang mở. Thông báo cảnh báo mới đến trong lúc màn gọi ở trước chỉ vào khay (`tray-only`), **không** heads-up và không popup (không che cuộc gọi bằng cảnh báo của số khác). | **[CÓ]** `incoming` reset tray/headsUp; `onCall` xóa popups; `surfaceForAlert('call')` = `tray-only` |
| **AC13** | **Given** ACTIVE và người dùng bấm Home hoặc mở app khác, **Then** cuộc gọi tiếp tục; hiện pill "Đang gọi · số masked"; `foregroundApp` trở về `home`/`other-app`/`scam-mesh` nên cảnh báo cộng đồng mới hiện đúng bề mặt theo SM-054 AC1/AC2 (heads-up ở `home`/`other-app`, popup trong app ở `scam-mesh`, không trùng 2 lần). Bấm pill quay lại màn gọi với đồng hồ đúng. | **[CÓ]** `front=false` + `callPill` + `showCall` |
| **AC14** | **Given** RINGING, **When** bấm Home hoặc mở khay/app khác, **Then** Home bị chặn (không gạt được cuộc gọi đang đổ chuông). Mở khay thông báo trong lúc đổ chuông không được làm màn gọi biến mất khi chuông vẫn chạy. | **[MỘT PHẦN]** Home bị chặn đúng. Nhưng `open` (ví dụ bấm một thông báo trong khay lúc đang đổ chuông) đặt `front=false`, màn gọi ẩn và chỉ còn pill trong khi chuông đã dừng: cần chặn hoặc giữ RINGING ở trước (xem mục 8, E5) |
| **AC15** | **Given** đang có cuộc gọi (RINGING hoặc ACTIVE), **When** nhận thêm `call.incoming` khác, **Then** (**[QUYẾT ĐỊNH D2]**) bỏ qua sự kiện mới, giữ nguyên cuộc gọi hiện tại; không đổi số trên màn, không reset đồng hồ. | **[THIẾU]** `incoming` hiện **thay thế** cuộc gọi đang có (kể cả ACTIVE). Cần sửa |
| **AC16** | **Given** màn cuộc gọi ở bất kỳ trạng thái, **When** người hỗ trợ bấm Reset (SM-049 AC2), **Then** trong ≤ 10 giây cuộc gọi biến mất, chuông/rung dừng, đồng hồ xóa, thẻ "tránh được" xóa, Máy B về Home; gọi lại SỐ-X sau Reset cho kết quả giống lần đầu (seed). | **[CÓ]** `onReset` → `reset`; `stopRing` qua unmount. QA kiểm không còn bộ đếm treo |
| **AC17** | **Given** `call.signal` (SM-057) gửi tới Máy B, **When** không có cuộc gọi ACTIVE khớp `callId`, **Then** màn cuộc gọi bỏ qua tín hiệu, không lỗi, không đổi giao diện. SM-048 không xử lý nội dung tín hiệu. | **[CÓ]** (chưa có tín hiệu nào được xử lý; contract §2(4)) |
| **AC18** | **Given** mọi trạng thái màn cuộc gọi, **Then** không có PII thô: chỉ hiện `masked` và kịch bản từ `IncomingCall`; không log `masked`/số vào console hay server (kể cả khi tải lỗi); không dùng logo/tên thương mại thật. | **[CÓ]** theo thiết kế `IncomingCall`; QA grep log khi tổng duyệt |

## 6. Hành vi chi tiết cần chốt (để FE/Designer/QA không phải đoán)

- **Thứ tự ưu tiên hiển thị khi RINGING**: lớp đỏ (`HIGH_RISK`) > nhãn vàng (`SUSPICIOUS`) > không gì (`UNKNOWN`). Không có trạng thái "an toàn".
- **Nhãn "tránh được"** chỉ khẳng định điều người dùng *đã làm* ("Bạn đã từ chối một cuộc gọi từ số bị cộng đồng báo cáo"), không khẳng định số đó chắc chắn lừa đảo. Tên thẻ giữ theo backlog/demo-script ("Bạn vừa tránh được một cuộc gọi lừa đảo") vì đã dùng trong lời thoại; dòng phụ bên dưới dùng ngôn ngữ trung lập (mục 7).
- **Chuông**: lặp mỗi 1,8 giây, tiếng bíp 440 Hz ở âm lượng nhỏ, rung `[400, 200, 400]` nếu thiết bị hỗ trợ. Dừng ngay khi rời RINGING (Nghe, Từ chối, Reset, thay cuộc gọi, gỡ màn).
- **Không tự ngắt chuông theo thời gian** (**[QUYẾT ĐỊNH D3]**): màn đổ chuông chờ đến khi người thuyết trình thao tác, vì thuyết trình viên cần thời gian nói. Không có "cuộc gọi nhỡ" trong demo.
- **Từ chối số không `HIGH_RISK`** (**[QUYẾT ĐỊNH D4]**): kết thúc cuộc gọi, về Home (như điện thoại thật), không mở app. Hiện code đưa về tab Tra cứu của Scam Mesh. Đề xuất đổi cho đúng AC4 gốc ("về app" chỉ áp dụng khi `HIGH_RISK` để hiện thẻ); nếu FE không kịp, giữ nguyên hiện trạng và ghi vào runbook (chỉ ảnh hưởng nhánh không dùng trong kịch bản chính).
- **Cuộc gọi từ SỐ-W** (`UNKNOWN`): giao diện cuộc gọi thường, người nghe bấm "Nghe" (cảnh 7); SM-048 dừng ở ACTIVE sạch, không banner.

## 7. UX copy (tiếng Việt, trung lập, chống lạm dụng)

Nguyên tắc: nói *"được cộng đồng báo cáo / có dấu hiệu"*, không nói *"là lừa đảo / đã xác minh"*; không dọa; không khẳng định người gọi là tội phạm; luôn có lựa chọn "Vẫn nghe" (không ép, không tự cúp máy). Khoảng số báo cáo không hiển thị ở màn gọi (không dò được người báo cáo).

| Vị trí | Copy đề xuất | Ghi chú |
|---|---|---|
| Nhãn trạng thái | "Cuộc gọi đến" / "Đang trong cuộc gọi" | [CÓ] |
| Dòng phụ khi đổ chuông | "Di động" | [CÓ] |
| Dòng phụ số lạ | "Số không có trong danh bạ" | **mới** (AC8) |
| Chip nguồn | "Mô phỏng" (góc) / "Mô phỏng thông báo HĐH" (lớp đỏ) | [CÓ] |
| Nhãn vàng | "Nghi ngờ: số này có báo cáo từ cộng đồng" | [CÓ] |
| Lớp đỏ, tiêu đề | "Cảnh báo: số này được cộng đồng báo cáo có dấu hiệu lừa đảo — Giả danh công an." | **đổi**: thêm "có dấu hiệu" (code đang thiếu). Nếu không có `scenarioId`: bỏ phần "— …" |
| Lớp đỏ, nội dung | "Đây là mẫu lừa đảo đang lan rộng. Không chuyển tiền, không cài ứng dụng theo yêu cầu." | [CÓ], giữ nguyên vì là câu quote trong demo-script (nói về *kịch bản*, không khẳng định về người gọi) |
| Lớp đỏ, nút | "Từ chối" (chính) / "Vẫn nghe" (phụ) | [CÓ] |
| Dải đỏ khi đang gọi | "Số này được cộng đồng báo cáo có dấu hiệu lừa đảo" | [CÓ] |
| Thẻ sau từ chối, tiêu đề | "Bạn vừa tránh được một cuộc gọi lừa đảo" | theo backlog AC4 |
| Thẻ sau từ chối, phụ | "Bạn đã từ chối cuộc gọi từ số được cộng đồng báo cáo ({masked}). Muốn giúp người khác? Hãy báo cáo thêm." | đề xuất |
| Nút thẻ | "Báo cáo thêm" / "Đóng" | |

Không dùng: "an toàn", "kẻ lừa đảo", "đã xác minh", "chặn", tên nhà mạng/ngân hàng/hệ điều hành thật. Emoji trong lớp phủ (hiện dùng icon khiên và cảnh báo) chấp nhận được vì không là logo thương mại; Designer có thể thay bằng icon vector trung tính.

## 8. Edge case

| # | Tình huống | Hành vi mong đợi |
|---|---|---|
| E1 | `call.incoming` lúc đang RINGING/ACTIVE | Bỏ qua (AC15, D2). **Lệch code** |
| E2 | `level = HIGH_RISK` nhưng `scenarioId = null` hoặc `OTHER` | Tiêu đề không có phần "— kịch bản"; phần còn lại giữ nguyên |
| E3 | Trình duyệt chặn âm thanh/rung (chưa có tương tác với cửa sổ Máy B; desktop không có rung) | Màn vẫn hiện; không lỗi/console đỏ. Runbook: bấm vào cửa sổ Máy B một lần trước khi demo |
| E4 | Reset giữa cuộc gọi | AC16 |
| E5 | Mở khay thông báo rồi bấm một thông báo khi đang đổ chuông | Không được làm màn gọi ẩn trong khi chưa trả lời. Đề xuất: khay bị vô hiệu hóa (hoặc `open` bị bỏ qua) khi `phase = ringing`. **Lệch code** (`open` đặt `front=false`) |
| E6 | Cảnh báo cộng đồng mới đến trong lúc đổ chuông/đang gọi (màn gọi ở trước) | Chỉ vào khay thông báo; không che màn gọi (AC12) |
| E7 | Hai cửa sổ cùng slot B | Cả hai cùng đổ chuông (theo contract: `call.*` giao cho điện thoại có slot khớp). Runbook: mỗi slot một cửa sổ |
| E8 | Bấm "Gọi" liên tiếp trên trang điều khiển | Lần đầu hiệu lực, các lần sau bị bỏ qua (E1) |
| E9 | Tải lại cửa sổ Máy B giữa cuộc gọi | Cuộc gọi mất (state OS giả không lưu); coi như Reset cục bộ. Ghi vào runbook, không xử lý |
| E10 | Thời lượng quá dài (> 1 giờ) | `h:mm:ss` (AC7) |
| E11 | Tab Máy B ở nền (trình duyệt giảm tần số timer) | Đồng hồ đúng nhờ tính theo `answeredAt` (AC7) |
| E12 | Lớp đỏ hiện trong lúc khay đang mở | Khay đóng khi `incoming` (AC12) |
| E13 | Chữ không đọc được từ cuối phòng | Cỡ chữ lớp đỏ và số masked giữ ≥ cỡ hiện tại (tiêu đề 26 px, số 34 px trong khung); Designer chốt khi kiểm tra ở độ phân giải máy chiếu (SM-053 AC1) |

## 9. Privacy và chống lạm dụng

**Dữ liệu**
- Sự kiện `call.incoming` chỉ mang `callId`, `masked`, `level`, `scenarioId`. **Số thô không đi qua bus** (contract §1).
- Không truy cập danh bạ, nhật ký cuộc gọi, micro hay camera (web không có quyền; đây là mô phỏng). Không lưu lịch sử cuộc gọi sau khi kết thúc hoặc Reset.
- Không log `masked`/`callId` kèm định danh thiết bị ở console hay server ngoài những gì bus đã làm; `callId` chỉ khớp tín hiệu.
- Giá trị số gọi là số giả công khai trong core (`DEMO_CALLERS`); không dùng số thật của ai trong ảnh chụp, video, slide.
- Nút "Báo cáo thêm" mở form điền sẵn loại, kịch bản, `masked` chỉ đọc; người dùng **phải tự nhập lại số** và FE kiểm `maskIndicator(...) === call.masked` (contract §2(2)) hoặc dùng nút "Dùng số đang gọi" chỉ trong demo (chờ PO, xem Q2). Báo cáo đi qua SM-045 như mọi báo cáo khác.

**Chống lạm dụng**
- Cảnh báo chỉ dựa trên mức rủi ro đã chấm từ báo cáo cộng đồng ẩn danh; không do một người dùng đơn lẻ quyết định (SM-045/SM-046).
- Màn cuộc gọi **không tự cúp máy, không chặn** thay người dùng; luôn có "Vẫn nghe".
- Ngôn ngữ trung lập (mục 7). Tránh bị dùng để bôi nhọ: người có số bị gắn nhầm xem quy trình khiếu nại ở SM-016 (POST-DEMO; slide + Q&A thay cho SM-052).
- Nhãn "Mô phỏng" luôn hiển thị (trung thực với nhà đầu tư): demo **không** đọc caller-ID thật; trên điện thoại thật khả năng hiện lớp phủ trên màn gọi khác nhau giữa Android/iOS và có thể cần nhà mạng/OEM (Q-AI4, chưa kiểm chứng, không hứa trong pitch).
- Lớp đỏ chỉ hiện tối đa 1 lần mỗi cuộc gọi (tránh nhờn cảnh báo).

## 10. Mâu thuẫn và lệch giữa các tài liệu (không sửa backlog/plan trong task này)

| # | Mâu thuẫn | Đề xuất |
|---|---|---|
| M1 | backlog SM-048 AC2 yêu cầu câu "số này được cộng đồng báo cáo **lừa đảo**", trong khi dòng Privacy/chống lạm dụng của cùng story yêu cầu trung lập như SM-042 AC5 ("có dấu hiệu lừa đảo", không "là lừa đảo") | Theo mục 7: thêm "có dấu hiệu" vào tiêu đề; cập nhật AC2 trong backlog ở lần sửa tới (PO) |
| M2 | `prototype/docs/pm/plan.md` (dòng bảng ưu tiên) ghi SM-048 là **Should #1** và liệt kê thứ tự cắt "… → SM-047 → SM-048"; backlog v0.3 và demo-script v0.3.1 ghi **Must**, không cắt | Backlog là nguồn đúng. PM cập nhật plan (file thuộc PM, PO không sửa). Ảnh hưởng: nếu SM-048 vẫn nằm trong danh sách "có thể cắt" thì cảnh 6, 7 mất bề mặt |
| M3 | plan.md dòng "Không cắt Must (SM-041…046, SM-049)" chưa liệt kê SM-048, SM-053, SM-054A | PM bổ sung |
| M4 | AC4 backlog nói "về app" cho mọi lần từ chối; chỉ `HIGH_RISK` có thẻ "tránh được" | Theo D4 ở mục 6 |
| M5 | Cuộc gọi mới trong lúc đang gọi: contract §9.6 đề xuất "thay thế, chờ PO"; code đang thay thế | PO quyết **bỏ qua** (D2) |

## 11. Quyết định của PO và câu hỏi mở

**Quyết định (có hiệu lực ngay, đổi được nếu chi phí lớn)**
- **D1**: SM-048 dừng ở màn ACTIVE sạch; mọi cảnh báo giữa cuộc gọi là SM-054B/SM-057.
- **D2**: `call.incoming` khi đang có cuộc gọi bị bỏ qua (AC15).
- **D3**: không tự ngắt chuông, không cuộc gọi nhỡ.
- **D4**: từ chối số không `HIGH_RISK` về Home (hoặc giữ hiện trạng nếu trễ, ghi runbook).
- **D5**: dòng tên là "Số không có trong danh bạ"; demo không có danh bạ giả cho số gọi.

**Câu hỏi mở**
- **Q1 (Designer)**: màn cuộc gọi và lớp đỏ có cần icon vector thay emoji, và cỡ chữ cuối cùng sau khi thử ở độ phân giải máy chiếu? Hạn: sau 17:00 hôm nay (demo-screens phần 2).
- **Q2 (PO, chờ chốt theo contract §9.5)**: sau "Báo cáo thêm" có cho nút "Dùng số đang gọi" chỉ trong demo? Đề xuất PO: **cho phép trong demo, không hiển thị trong video quảng bá**, vì số là số giả công khai; ghi rõ nhãn "Chỉ demo".
- **Q3 (FE/PO)**: D4 có kịp làm trước code freeze 11/12 14:00 không? Nếu không, giữ hiện trạng.
- **Q4 (FE)**: chốt cách xử lý E5 (vô hiệu khay hay bỏ qua `open` khi RINGING).
- **Q5 (QA)**: đo AC1 ≤ 3 giây ở chế độ local và server trên cấu hình laptop demo (Q-PM3, chờ DevOps/người dùng).
- **Q6 (PO/Người dùng)**: có muốn tự ngắt chuông sau ~30 giây cho trường hợp người hỗ trợ quên? Mặc định: không (D3).

## 12. Tóm tắt hiện trạng so với AC

- **Đã đạt**: AC1 (chưa đo thời gian), AC3, AC4, AC5, AC6, AC7, AC9, AC10, AC11, AC12, AC13, AC16, AC17, AC18.
- **Một phần**: AC2 (copy trung lập, a11y), AC14 (mở khay/app lúc đổ chuông).
- **Thiếu**: AC8 (dòng "Số không có trong danh bạ"), AC15 (bỏ qua cuộc gọi mới khi đang gọi).
- **Việc kiểm thử**: `PhoneApp.test.tsx` đã có; bổ sung ca cho AC8, AC14, AC15, và "Từ chối" với `SUSPICIOUS`/`UNKNOWN` không hiện thẻ.
