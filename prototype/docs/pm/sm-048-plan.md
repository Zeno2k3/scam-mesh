# SM-048 — Kế hoạch triển khai: mô phỏng cuộc gọi đến có lớp cảnh báo

> Trạng thái: **v1 — 2026-12-09 (tối) — Owner: PM**. Story: SM-048 (Must, M) = Jira [SM-17](https://quantmforwork.atlassian.net/browse/SM-17); subtask T-048-1…5 = SM-56, SM-61, SM-70, SM-76, SM-81 ([jira-issues.md](./jira-issues.md)).
> Đầu vào: [backlog.md §SM-048](../product/backlog.md), spec PO (đang viết song song): `prototype/docs/product/specs/SM-048-incoming-call-warning.md` (chưa có tại thời điểm viết; nếu spec khác kế hoạch này thì **spec PO thắng**, PM cập nhật lại), [plan.md](./plan.md) v3, [demo-contract.md](../architecture/api/demo-contract.md), [demo-script.md](../product/demo-script.md) cảnh 6–7.
> Quy ước: mọi SĐT/STK trong tài liệu này chỉ là giá trị giả hoặc masked. Ước lượng là giờ người; không gán tên người.

## 1. Tóm tắt

- SM-048 là **bề mặt cảnh báo chính ngoài app** (cảnh 6, Must; cảnh 7 dùng lại màn "đang trong cuộc gọi").
- **Phần lớn AC đã có code** (commit `db4f6d0`): màn cuộc gọi đến/đang gọi, lớp đỏ HIGH_RISK, nhãn vàng SUSPICIOUS, thẻ "vừa tránh", nhãn "Mô phỏng", âm/rung, nút điều khiển `call`. Chưa có QA, chưa có spec design, chưa đo ≤ 3 giây, thiếu các điểm nối cho SM-054B/SM-057.
- Ước lượng gốc 10 h → **còn lại ≈ 7,5 h** (xem §3). Rủi ro chính không phải khối lượng mà là: (1) xác nhận trên laptop demo (âm thanh bị chặn autoplay, độ đọc được trên máy chiếu), (2) điểm nối với SM-057/054B (Should) làm phình phạm vi.
- Đề xuất: **đóng phần Must của SM-048 trước G3 (10/12 20:00)**, thực tế mục tiêu xong QA trước **10/12 14:00** để cảnh 6 không nằm trên critical path buổi tối.

## 2. Hiện trạng thực tế so với AC (đọc từ code, 09/12)

Nguồn: `apps/web/src/phone/CallScreen.tsx`, `phone/PhoneApp.tsx`, `hooks/useOs.ts`, `ControlPage.tsx`, `util/ringtone.ts`, `util/routing.ts`, `phone/PhoneApp.test.tsx`, `screens/ScamMeshApp.tsx`.

| AC / yêu cầu | Trạng thái | Bằng chứng / còn thiếu |
|---|---|---|
| AC1 — nút trang điều khiển "Gọi tới máy B từ SỐ-X" | **Có (chưa đo)** | `ControlPage` có nút gọi từ X và W gọi `bus.demo.call(target, caller)`; `PhoneApp.onCall` dispatch `incoming`. Chưa có phép đo ≤ 3 s ở bản local và bản server/SSE. |
| AC1 — toàn màn hình, giống giao diện gọi | **Có** | `CallScreen` `absolute inset-0 z-20`. Cỡ chữ cho máy chiếu **chưa do Design chốt**. |
| AC1 — rung/âm | **Có, mong manh** | `ringtone.ts` (WebAudio beep 440 Hz + `navigator.vibrate`). Trình duyệt chặn AudioContext trước cử chỉ người dùng; chưa có cách "mở khóa âm" (ví dụ bấm 1 lần vào khung trước demo) — không tạo lỗi nhưng có thể **im lặng** khi demo. Laptop không có rung. |
| AC2 — lớp đỏ HIGH_RISK, đúng câu chữ, "Từ chối" nổi bật + "Vẫn nghe" | **Có** | Overlay `role="alertdialog"`, có nhãn nguồn "Scam Mesh" + "Mô phỏng thông báo HĐH" (đáp SM-054 AC3). Câu chữ khớp backlog. Có 1 unit test (`PhoneApp.test.tsx`). |
| AC2/AC5 — "Vẫn nghe" → trạng thái đang trong cuộc gọi (tên/số masked, đồng hồ, nút kết thúc) | **Có** | `answer` → `phase:'active'`, `formatDuration`, nút "Kết thúc", dải đỏ "được cộng đồng báo cáo" còn lại trong cuộc gọi. Chưa có test. |
| AC3 — SỐ chưa HIGH_RISK: màn bình thường hoặc nhãn vàng | **Có** | SUSPICIOUS → nhãn vàng "Nghi ngờ…"; UNKNOWN → không có lớp. Chưa có test "trước/sau" (cùng số X, trước và sau báo cáo). |
| AC4 — "Từ chối" → về app + thẻ "vừa tránh" + "Báo cáo thêm" | **Có một phần** | Thẻ chỉ hiện khi `level==='HIGH_RISK'`; nút "Báo cáo thêm" nối `reportFrom` (điền sẵn loại phone + kịch bản + `expectedMask`). **Câu hỏi cho PO (Q1)**: từ chối cuộc gọi SUSPICIOUS/UNKNOWN có hiện thẻ không? Hiện là không (đúng ý "không khẳng định lừa đảo khi chưa đủ báo cáo"). |
| AC5 — chữ "Mô phỏng" ở góc | **Có** | Badge góc phải trên màn cuộc gọi; PhoneFrame có nhãn "Giả lập điện thoại trên web" (SM-053). |
| Chống lạm dụng — ngôn ngữ trung lập | **Cần PO/QA rà** | Lớp đỏ dùng đúng câu backlog ("được cộng đồng báo cáo lừa đảo") nhưng dải đỏ trong cuộc gọi dùng "có dấu hiệu lừa đảo" — hai câu khác nhau; thống nhất theo SM-042 AC5 (Q2). |
| Privacy — không số thô | **Đạt (theo code)** | `IncomingCall` chỉ có `masked`; hiển thị `call.masked`; hợp đồng bus cố ý không truyền số thô. QA vẫn quét PII (T-QA-3). |
| Vòng đời cuộc gọi (contract §8.4: không có `call.end`) | **Có phần lớn** | `useOs` giữ `ringing/active`, `front`, pill "Đang gọi" khi về Home. Thiếu: cuộc gọi đến mới trong lúc đang gọi (contract đề xuất *thay thế*; reducer đang thay thế — chờ PO §9.6), cuộc gọi đổ chuông mãi không "nhỡ máy" (Q3). Reset giữa cuộc gọi → `reset` về `initialOs` (đúng). |
| Điểm nối SM-054 AC6 (kết thúc cuộc gọi đáng ngờ → notification "Báo cáo số này?") | **Thiếu** | `onEnd` chỉ `end` + `home`; `Notice.reportCall` đã khai báo kiểu nhưng chưa dùng. Thuộc SM-054B (Should) nhưng móc nối nằm trong luồng SM-048. |
| Điểm nối SM-057 / 054B (nhận `call.signal`, banner vàng, lớp phủ đỏ, 1 lớp/cuộc gọi) | **Thiếu** | `PhoneApp` chỉ đăng ký `onAlert/onCall/onReset`, chưa xử lý `call.signal`; `BehaviorRiskModel` chưa có. |
| Trang điều khiển: nút gọi X (SM-049 AC3), gọi W (AC5) | **Có** | Hai nút gọi + ô slot. Còn thiếu các nút khác của SM-049 AC5 (kịch bản tín hiệu, "tín hiệu tiếp theo"…) — **ngoài phạm vi SM-048**, thuộc SM-049/057. |
| Test | **Mỏng** | 1 ca (HIGH_RISK + từ chối). Chưa có: AC3, "Vẫn nghe", AC5 nhãn, ringing→Home chặn, đo độ trễ. |
| Design spec | **Thiếu** | Chưa có thư mục `prototype/docs/design/`. Code đã dựng trước spec → T-048-1 chuyển thành "chốt + rà soát bản dựng" (xem §3). |

## 3. Phân rã task theo vai trò (đã điều chỉnh theo hiện trạng)

Giờ còn lại = ước lượng cho phần **chưa làm**. Cột "Gốc" lấy từ [jira-issues.md](./jira-issues.md). Mọi task ≤ 4 giờ.

| ID | Vai trò | Việc | Gốc (h) | Còn (h) | Phụ thuộc | Jira | Ghi chú |
|---|---|---|---|---|---|---|---|
| T-048-1 | Design | Chốt spec màn cuộc gọi đến / đang gọi / lớp đỏ / thẻ "vừa tránh" bằng cách **rà bản dựng** và viết spec text vào `prototype/docs/design/demo-screens.md`; chốt cỡ chữ đọc được từ cuối phòng, thứ tự nút, độ tương phản lớp đỏ, trạng thái SUSPICIOUS/UNKNOWN | 2 | 1,5 | Spec PO | SM-56 | Không cần Figma. Có thể song song với FE vì code đã có; thay đổi của Design phát sinh → vào T-048-2b. |
| T-048-2a | FE | **Hardening màn cuộc gọi**: mở khóa âm (một thao tác trước demo hoặc gợi ý trên trang điều khiển), tránh đổ chuông vô hạn (tuỳ Q3), xử lý `call.incoming` khi đang gọi theo quyết định PO, dọn timer khi reset/unmount | 3 | 1 | T-048-1 (Q3, §9.6) | SM-61 | Phần "màn cuộc gọi, âm/rung, Từ chối/Nghe/Kết thúc" của T-048-2 đã xong; chỉ còn hardening. |
| T-048-2b | FE | Áp chỉnh sửa Design (cỡ chữ, khoảng cách, tương phản), thống nhất câu chữ trung lập (Q2) | — | 1 | T-048-1 | SM-61 | Gộp vào SM-61; không tạo issue mới trừ khi vượt 1 h. |
| T-048-3 | FE | Lớp cảnh báo theo mức + thẻ sau Từ chối: bổ sung theo Q1 (thẻ cho mức khác?), "Báo cáo thêm" điền sẵn đúng (đã có), kiểm lớp phủ không vượt khung (SM-053 AC5) | 3 | 0,5 | T-048-2a, T-INFRA-4 | SM-70 | Phần lớn đã xong. |
| T-048-3x | FE | **Điểm nối cho Should** (làm **sau** khi Must xong, hoặc giao cho FE làm SM-054B): đăng ký `call.signal` trong `PhoneApp`, khung state `behavior` gắn `callId`, bỏ qua tín hiệu `callId` lạ; `onEnd` phát notice `reportCall` | — | 2 | T-048-3, T-057-1 (interface) | thuộc SM-054B (T-054B-2/3) | **Không tính vào DoD SM-048**; chỉ làm khi G3 đã chắc. Tránh làm hai lần: giao cùng người làm T-054B. |
| T-048-4 | BE | Xác nhận lệnh `demo.call` ở **cả 2 bản SignalBus** (local, server/SSE): giao đúng slot, `level`/`scenarioId` đúng theo store, **chưa** HIGH_RISK trước báo cáo; thêm test contract nếu thiếu | 1 | 0,5 | T-INFRA-4, T-INFRA-6 | SM-76 | Trong code, `demo.call` đã dùng ở `ControlPage`; còn kiểm bản SSE (sau G2). |
| T-049-6 (liên quan) | FE | Trang điều khiển: nút gọi X/W đã có; phần còn lại thuộc SM-049 | 3 | (thuộc SM-049) | T-048-4 | — | Không tính vào SM-048. |
| T-048-5 | QA | Kiểm AC1–AC5 trên laptop demo, cả 2 chế độ; đo ≤ 3 s (≥ 10 lần); kiểm trước/sau báo cáo (AC3); kiểm máy chiếu/cửa sổ chia đôi; quét PII trên log/DOM | 1 | 2 | T-048-3, T-048-4, T-QA-1 | SM-81 | Tăng từ 1 → 2 h vì phải đo độ trễ + thử âm thanh + hai chế độ bus. |
| T-048-6 | QA/FE | Bổ sung unit/integration test: AC3 (trước/sau báo cáo), "Vẫn nghe" → đồng hồ + nút Kết thúc, "Từ chối" không có thẻ khi không HIGH_RISK (theo Q1), nhãn "Mô phỏng", Reset giữa cuộc gọi | — | 1 | T-048-3 | thêm subtask mới (đề xuất) | Dùng khung test sẵn có (`PhoneApp.test.tsx`). |
| **Tổng** | | | **10** | **≈ 7,5** (Design 1,5 · FE 3 · BE 0,5 · QA 3; thêm 2 FE tuỳ chọn T-048-3x) | | | |

Ghi chú: tổng gốc 10 h của story không đổi trong [plan.md](./plan.md); phần chênh (còn ≈ 7,5 h so với 10 h) là giờ đã tiêu trong commit `db4f6d0`.

## 4. Phụ thuộc

| Story/Task | Quan hệ với SM-048 | Tình trạng (code 09/12) | Hệ quả |
|---|---|---|---|
| **SM-053** khung điện thoại + `foregroundApp` (T-053-3) | SM-048 **cần** | Có: `PhoneFrame`, `HomeScreen`, `NotificationTray`, `useOs`, `foregroundOf` | Không chặn. QA SM-053 AC1/AC5 (máy chiếu) cần xong để T-048-5 có ý nghĩa. |
| **SM-054A** (heads-up, định tuyến) | SM-048 **cần một phần** (AC3 của 054: lớp đỏ nằm trên UI cuộc gọi) | Có: `routing.ts` (`call → tray-only`), `HeadsUp`; lớp đỏ đã nằm trong `CallScreen` | Không chặn. Quy tắc "không phủ cuộc gọi bằng cảnh báo số khác" đã có. |
| **SM-049** seed + trang điều khiển | SM-048 **cần** (SỐ-X `SUSPICIOUS` có 2 báo cáo seed; nút gọi; Reset) | Nút gọi X/W có; seed/Reset phía BE: tạm thời `demo.reset`, `simulateReport` | Cần SỐ-X seed ở SUSPICIOUS đúng (AC3: trước/sau). Nếu seed chưa đúng, QA dùng `simulateReport`. |
| **SM-054B** banner/lớp phủ đỏ trong cuộc gọi | **Phụ thuộc ngược**: cần SM-048 (màn "đang gọi") | Chưa làm | SM-048 phải để lại điểm nối sạch (§3, T-048-3x), không hard-code. |
| **SM-057** đánh giá hành vi | **Phụ thuộc ngược**: cần SM-048 + SM-049 AC5 | Chưa làm (`BehaviorRiskModel` chờ PO §9.7) | Không chặn SM-048. |
| **SM-046/SM-043** | Thẻ "Báo cáo thêm" mở form báo cáo điền sẵn | Có (`reportFrom`) | Phụ thuộc quyết định PO §9.5: nút "Dùng số đang gọi" có được dùng không. |
| **T-INFRA-4/6** (LocalSignalBus / server SSE) | SM-048 AC1 ≤ 3 s trên cả 2 bản | Local có; server chờ G2 | Phép đo bản server **chỉ làm được sau G2 (10/12 12:00)**. |

Câu hỏi mở (ghi cho PO, không tự quyết): **Q1** thẻ "vừa tránh" khi từ chối cuộc gọi SUSPICIOUS/UNKNOWN? **Q2** thống nhất câu trong dải đỏ lúc đang gọi với câu của lớp phủ. **Q3** cuộc gọi không ai nghe: tự "nhỡ máy" sau X giây hay chờ? Và cuộc gọi đến mới khi đang gọi: thay thế hay bỏ qua (contract §9.6)? **Q4** "Vẫn nghe" cần xác nhận lần 2? (Đề xuất: không, tránh vòng dài.)

## 5. Lịch và mốc

Cổng theo [plan.md v3.2](./plan.md): G1 09/12 20:00 · G2 10/12 12:00 · **G3 10/12 20:00** · G4 11/12 10:00 · **freeze 11/12 14:00**.

| Thời điểm | Việc | Mốc ra |
|---|---|---|
| 09/12 tối (trước G1 20:00) | Design T-048-1 (rà bản dựng, chốt cỡ chữ); PO chốt Q1–Q4 trong spec; PM đẩy subtask còn lại lên Jira (§8) | Spec có; câu hỏi mở được trả lời hoặc ghi giả định |
| 10/12 sáng (đến 12:00) | FE T-048-2a/2b/3; BE T-048-4 bản local; test T-048-6 | Code xong bản local |
| 10/12 12:00 | **G2** (bus server) | Quyết định remote/local |
| 10/12 12:00–14:00 | BE T-048-4 bản server (nếu giữ remote) | AC1 đo được ở 2 chế độ |
| 10/12 chiều (14:00–17:00) | **QA T-048-5**: AC1–AC5, đo ≤ 3 s ≥ 10 lần, trước/sau báo cáo, máy chiếu, PII | Danh sách lỗi; FE sửa trong ngày |
| 10/12 17:00–19:00 | FE sửa lỗi QA; QA kiểm lại; **T-048-3x** nếu SM-054B được chọn làm | SM-048 "Done" trước G3 |
| 10/12 20:00 | **G3**: cảnh 6 chạy 3/3 lần sau Reset (T-QA-2) | Nghiệm thu |
| 11/12 sáng | Chỉ sửa lỗi phát sinh từ tổng duyệt sớm; G4 10:00 | Không thêm tính năng |
| 11/12 14:00 | **Freeze** (tag `demo-freeze`) | SM-048 đóng băng |
| 11/12 14:30/16:00/17:00 | Tổng duyệt ×3 — cảnh 6 (và 7 nếu có) | Lỗi chặn demo → quy trình ngoại lệ |

**Đường găng của riêng SM-048**: T-048-1 (spec) → T-048-2b → T-048-3 → T-048-5 (QA, cần G2 cho bản server) → G3. Dự phòng ≈ 6 giờ trong ngày 10/12 nếu QA bắt đầu 14:00.

## 6. Definition of Done (SM-048)

- [ ] AC1–AC5 đạt trên **laptop demo** (không phải môi trường dev của người viết), cả **chế độ local** và **chế độ server/SSE** (nếu G2 đạt).
- [ ] AC1: màn cuộc gọi hiện ≤ 3 s sau nút trên trang điều khiển, **10/10 lần**; có âm hoặc có ghi chú "đã thử âm thanh: kết quả" trong runbook (âm không phải điều kiện nghiệm thu nếu trình duyệt chặn, có thể bù bằng thao tác mở khóa).
- [ ] AC3 kiểm cả hai nhánh: trước báo cáo cho SỐ-X (SUSPICIOUS: nhãn vàng) và sau khi đủ báo cáo (HIGH_RISK: lớp đỏ); số mới SỐ-W (UNKNOWN) không có lớp.
- [ ] Sau **Reset**, cuộc gọi đang hiện/đang gọi bị xóa trên mọi máy; chạy lại được 3/3 lần (T-QA-2).
- [ ] Câu chữ trung lập, nhãn "Mô phỏng" thấy được; PO đã duyệt câu chữ cuối (Q2).
- [ ] 0 SĐT/STK thô trong DOM, console, log, ảnh chụp/ video (T-QA-3); chỉ giá trị giả và masked.
- [ ] Lớp đỏ không vượt khung, không nhảy layout ở cửa sổ chia đôi độ phân giải máy chiếu (SM-053 AC1/AC5).
- [ ] Test tự động của §3 (T-048-6) chạy bằng một lệnh và xanh; review code đã làm.
- [ ] Tài liệu cập nhật: spec Design (`prototype/docs/design/demo-screens.md`), `demo-checklist.md` có dòng cho từng AC, runbook có bước "Gọi SỐ-X" và ghi chú âm thanh.
- [ ] Jira SM-17 và subtask đã đóng với kết quả thật; story ID `SM-048` ghi trong tiêu đề, issue key ghi trong tài liệu (liên kết hai chiều).
- Không thuộc DoD SM-048 (thuộc SM-054B/SM-057): banner vàng/lớp phủ DANGER, notification "Báo cáo số này?", chấm điểm hành vi.

## 7. Rủi ro và giảm thiểu

| # | Rủi ro | Mức | Xác suất | Giảm thiểu | Owner |
|---|---|---|---|---|---|
| R-48-1 | Âm báo bị trình duyệt chặn (autoplay) → cuộc gọi im lặng khi demo, mất hiệu ứng | Thấp | Cao | Bước runbook: bấm 1 lần vào khung điện thoại trước demo; dựa chính vào hình ảnh, không dựa âm; thử trên đúng trình duyệt/laptop demo | FE + QA |
| R-48-2 | Độ trễ cuộc gọi > 3 s ở chế độ server/SSE | TB | Thấp | Đo ở G2; nếu vượt → dùng bản local (U1, phương án C); kiểm 10/10 lần | BE + QA |
| R-48-3 | Lỗi UI chỉ xuất hiện ở máy chiếu/chia đôi cửa sổ (chữ nhỏ, tràn khung) | TB | TB | Design chốt cỡ chữ; QA thử ở độ phân giải máy chiếu (tối 10/12); cuối cùng dùng zoom trình duyệt trong runbook | Design + QA |
| R-48-4 | Phạm vi trượt: FE bị kéo sang SM-054B/057 (Should) trước khi SM-048 Must nghiệm thu | Cao | TB | Chỉ làm T-048-3x sau khi T-048-5 xong; nếu 10/12 14:00 chưa QA thì dừng việc Should | PM-PO |
| R-48-5 | Lệch câu chữ giữa lớp đỏ, dải đỏ, và spec PO (ngôn ngữ trung lập) → bị hiểu là gán nhãn kết luận | TB | TB | Thống nhất câu trong spec PO (Q2); QA đối chiếu từng câu với SM-042 AC5; vẫn là "được cộng đồng báo cáo"/"có dấu hiệu", không khẳng định chắc chắn | PO + QA |
| R-48-6 | Trạng thái cuộc gọi kẹt sau Reset hoặc khi cuộc gọi mới đến lúc đang gọi (không có `call.end` trong bus) | TB | TB | Reset đã xóa `initialOs`; T-048-6 kiểm; quyết định thay thế/bỏ qua (Q3) ghi trong spec | FE + QA |
| R-48-7 | Seed SỐ-X chưa ở `SUSPICIOUS` đúng như SM-049 AC1 → AC3 "trước/sau" không dựng được | TB | Thấp | QA dùng `simulateReport` bù; kiểm seed ở T-049; đưa vào checklist Reset | BE + QA |
| R-48-8 | Nhà đầu tư hiểu nhầm là tính năng caller-ID thật | Cao (uy tín) | TB | Giữ nhãn "Mô phỏng" + câu trung thực cảnh 6 ("Màn cuộc gọi là mô phỏng trên web"); không hứa Android/iOS (Q-AI4) | Người thuyết trình |

Các rủi ro này nên được gộp vào [risks.md](./risks.md) (xem đề xuất §9).

## 8. Phương án cắt giảm nếu trễ

Thứ tự cắt (từ ít đau nhất; **không cắt AC1–AC2** vì cảnh 6 là Must và là khoảnh khắc wow):

1. **Bỏ** điểm nối Should (T-048-3x) và test mở rộng không thuộc AC (T-048-6 chỉ giữ ca AC2/AC3/AC4) — không ảnh hưởng demo.
2. **Bỏ** hardening thứ yếu (nhỡ máy tự động, xử lý cuộc gọi chồng): giữ hành vi hiện tại, ghi vào runbook "chờ cuộc gọi kết thúc trước khi gọi lại / bấm Reset".
3. **Bỏ** âm/rung (AC1 phần "nếu trình duyệt cho phép" là điều kiện mềm).
4. **Bỏ** nhãn vàng SUSPICIOUS (AC3 chỉ giữ "màn bình thường") nếu cần; nhưng giữ vì nó là cách "trước và sau" nhìn thấy được — chỉ cắt khi G3 trượt.
5. **Rút gọn QA** còn: AC1 (10 lần, 1 chế độ bus), AC2, AC4, nhãn Mô phỏng; dồn đo ở máy chiếu sang sáng 11/12.
6. **Điểm dừng cuối**: nếu cảnh 6 lỗi 2 lần sau freeze → quy tắc plan v3 ("lỗi 2 lần → video"): chiếu video dự phòng cảnh 6; trình bày bằng slide mockup có nhãn rõ "mockup", **không** nói đây là chạy thật.

Cổng quyết định cắt: **10/12 17:00** (PM-PO) nếu T-048-5 chưa bắt đầu; **G4 11/12 10:00** cắt cuối.

## 9. Đề xuất cập nhật tài liệu khác (chỉ liệt kê, PM chưa sửa)

- [jira-issues.md](./jira-issues.md) / [jira-issues.json](./jira-issues.json): điều chỉnh T-048-2 (3 h → còn 2 h, ghi "đã dựng trong `db4f6d0`"), T-048-3 (3 h → 0,5 h), T-048-1 (2 → 1,5 h: rà bản dựng), T-048-5 (1 → 2 h); thêm subtask **T-048-6** (test, 1 h, QA/FE). Nếu giữ tổng 10 h trên story thì ghi chú "đã tiêu ≈ 3–4 h ở commit `db4f6d0`".
- [plan.md](./plan.md): dòng trạng thái đầu (v3, "chưa có code") đã lạc hậu — repo đã có `apps/web`, `apps/api`, `packages/core`; cập nhật hiện trạng. Nêu SM-048 nghiệm thu mục tiêu **10/12 14:00** (sớm hơn G3 6 giờ).
- [risks.md](./risks.md): thêm R-48-1, R-48-4, R-48-5, R-48-6 (hoặc tham chiếu file này).
- [backlog.md](../product/backlog.md) (việc của PO): Q1–Q4; nếu Q1 là "có", cập nhật AC4 cho mọi mức; ghi trong AC1 điều kiện đo (10/10 lần, 2 chế độ).
- Jira SM-17: đồng bộ trạng thái thật khi PM-PO cho phép (đọc từ Jira trước khi báo cáo tiến độ; file này chưa đọc Jira — **trạng thái ở §2 chỉ dựa trên repo**).
- QA: thêm dòng vào `demo-checklist.md` (T-QA-1) cho SM-048 AC1–AC5, kèm bước thử âm thanh.
