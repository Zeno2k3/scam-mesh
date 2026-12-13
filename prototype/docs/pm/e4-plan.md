# E4 — Kế hoạch hoàn thành "AI trong demo" tới code freeze 11/12 14:00

> Trạng thái: **v1.1 — 2026-12-11 ~09:55 — Owner: PM** (v1.1: thêm §0 trạng thái task, đề xuất Jira, R-E4-10/11; cập nhật DoD §6). v1 — 09:00. Epic E4 = Jira [SM-4](https://quantmforwork.atlassian.net/browse/SM-4): SM-057 = [SM-19](https://quantmforwork.atlassian.net/browse/SM-19), SM-055 = [SM-20](https://quantmforwork.atlassian.net/browse/SM-20), SM-056 = [SM-21](https://quantmforwork.atlassian.net/browse/SM-21). Nhánh `feat(ai)`.
> Đầu vào: [backlog.md](../product/backlog.md) §0.1–0.3, SM-049 AC5/AC6, SM-055/056/057 · [demo-contract.md](../architecture/api/demo-contract.md) §6, §8 điểm 9 và 11, §9.3, §9.7 · [demo-script.md](../product/demo-script.md) cảnh 7, 8 · [plan.md](./plan.md) v3.2 (G4 10:00, freeze 14:00) · [jira-issues.md](./jira-issues.md).
> Quy ước: mọi SĐT/STK chỉ là giá trị giả hoặc masked; ước lượng là giờ người; không gán tên người. Hiện trạng ở §1 đọc từ **code** (commit `5cb2ea4`) và **Jira** (đọc lúc 09:00, không sửa). Nếu PO đổi AC, **backlog thắng**, PM cập nhật file này.

## 0. Cập nhật trạng thái — v1.1, 11/12 ~09:55 (PM)

Nguồn: [e4-test-report.md](../qa/e4-test-report.md), lần chạy lại của main session 09:47–09:52 trên working tree (`pnpm test` 155/155, typecheck/lint/build OK, `pnpm pii-scan` 0, e2e 59/59, không còn `test.fail`), `git status` (chưa commit), Jira đọc ~09:53. Status report: [status/2026-12-11-e4.md](./status/2026-12-11-e4.md). §1 bên dưới giữ nguyên làm ảnh chụp lúc 09:00.

### 0.1 Trạng thái task (§3)

| ID | Trạng thái | Bằng chứng |
|---|---|---|
| E4-PO-1 | ✅ Xong | Nội dung agent trong spec v1.0 §4.4 → `agent.ts` (18 / 3 nhóm / 6 báo cáo từ 6 thiết bị), không còn "Placeholder" |
| E4-PO-2 | ✅ Xong | Spec v1.1: giữ trọng số/ngưỡng, kịch bản lừa đảo 3 tín hiệu, deepfake 0,9 → "(90%)" |
| E4-PO-3 | ✅ Xong | demo-script v0.3.2 cảnh 7–8 (tab "Hướng dẫn", ~12 s); BUG-E4-05 chốt theo design §8.2 (spec v1.1) |
| E4-DS-1 | ✅ Xong (còn lệch nhỏ) | demo-screens §8.2/§8.5; còn "khoảng 8 giây" ở §8.2 (code 12 s) — Design sửa |
| E4-BE-1 | ✅ Xong | `behavior/deepfake.ts` + `deepfake.test.ts` |
| E4-BE-2 | ✅ Xong | `packages/core/src/agent.ts` + `agent.test.ts` (N/K/M, AC6 redact) |
| E4-BE-3 | ✅ Xong | `model.ts`/`model.test.ts` (3 tín hiệu, vô hại siết về OK) |
| E4-BE-4 | ✅ Xong | e2e Reset giữa chừng (local + remote), bấm đúp chỉ 1 lượt; `bus.spec.ts` sửa thời gian chờ |
| E4-BE-5 | ✅ Xong (sớm hơn kế hoạch) | [deepfake-detector.md](../architecture/deepfake-detector.md) v0.1 (SM-056 AC4) |
| E4-FE-1 | ✅ Xong | `ControlPage.tsx` + `util/agentPanel.ts`; BUG-E4-04/06 đã sửa |
| E4-FE-2 | ✅ Xong | `screens/Guide.tsx` + `Guide.test.tsx`; thẻ trên A và B ≤ 0,1 s |
| E4-FE-3 | ✅ Xong | `CallScreen.tsx` chỉ báo giọng nói + chip MÔ PHỎNG; BUG-E4-01/03 đã sửa |
| E4-FE-4 | ✅ Xong | `ControlPage.test.tsx`, `Guide.test.tsx`, `agentPanel.test.ts`, `PhoneApp.test.tsx` |
| E4-QA-0 | 🟡 Xong headless | e4-test-report (remote + local). **Chưa** chạy trên laptop demo + máy chiếu → tổng duyệt 14:30 |
| E4-QA-1 | 🟡 Xong headless | Như trên; **chưa ngắt Wi-Fi thật**; chưa đủ 5 lượt đo (đo 3 lượt, 12,36–12,45 s) |
| E4-QA-2 | 🟡 Xong headless | Như trên; chưa nhìn trên máy chiếu |
| E4-QA-3 | 🟡 Đã chạy trên working tree | Phải chạy lại trên **commit freeze** + tag `demo-freeze` |

SM-056 **không** bị cắt (G4): cả ba story vào bản demo. Không bước nào ở §5 được kích hoạt.

### 0.2 Jira — trạng thái thật (đọc ~09:53) và đề xuất (PM **chưa** sửa, cần người dùng cho phép)

| Issue | Hiện tại | Đề xuất | Lý do |
|---|---|---|---|
| SM-4 (Epic E4) | To Do | In Progress → Done sau tổng duyệt 14:30 đạt | Cả 3 story đạt AC trên headless |
| SM-19 (SM-057) | In Progress | Done sau khi commit (hoặc giữ In Progress tới tổng duyệt) | AC1–AC9 đạt (AC6 sau sửa BUG-E4-01) |
| SM-65, SM-69, SM-74, SM-80 | In Progress | Done | Code + test đã có (BE-3, PO-2, FE-3) |
| SM-85 (QA SM-057) | In Progress | Done (comment: headless; máy chiếu ở tổng duyệt) | e4-test-report |
| SM-20 (SM-055) | To Do | In Progress → Done sau commit | AC1–AC4, AC6 đạt; AC5 chờ ngắt Wi-Fi |
| SM-31, SM-38, SM-44 | In Progress | Done | BE-2, BE-4 |
| SM-55 (FE thẻ + bảng bước) | To Do | Done | FE-1, FE-2 |
| SM-62 (QA replay mock) | To Do | Done (comment: Wi-Fi thật ở tổng duyệt) | QA-1 |
| SM-37 (PO 15–25 báo cáo "Khác", 1 câu injection) | To Do | Done với ghi chú phạm vi: báo cáo chỉ trong file kịch bản agent, bỏ câu injection (v0.3.1, Q-E4-2) — **PO xác nhận** | Không nạp vào seed |
| SM-43, SM-63, SM-67 | To Do | PM rà lại (thuộc SM-049, ngoài E4): SM-63 nút điều khiển đã có, SM-67 Reset đã kiểm trong e4 | Chỉ đề xuất |
| SM-21 (SM-056) | To Do | In Progress → Done sau commit | AC1–AC5 đạt |
| SM-103, SM-109, SM-113 | To Do | Done | BE-1, FE-3, BE-5 |
| SM-114 (QA SM-056) | To Do | Done (comment: headless) hoặc giữ tới tổng duyệt | QA-2 |
| SM-49, SM-68, SM-73 (bản LLM cũ, tiêu đề "[BỎ]") | Done | Không đổi trạng thái; (tùy) thêm resolution "Won't Do"/nhãn `obsolete` + comment trỏ SM-25 để báo cáo velocity không tính là việc đã làm | Đã bỏ khi đóng Q-AI1 |
| SM-25 | Done | Không đổi | — |

Mỗi issue chuyển Done nên có comment: commit hash (sau khi commit), liên kết e4-test-report, giới hạn "headless, chưa máy chiếu" nếu có. Tổng cộng ~20 issue → cần người dùng cho phép sửa hàng loạt.

### 0.3 Việc còn lại cho người dùng
1. **Commit trước freeze 14:00** (nên trước C3 12:45): kiểm `git status` không sót file mới (`??`), chạy lại bộ kiểm trên commit, tag `demo-freeze`.
2. **Tổng duyệt 14:30** trên laptop demo + máy chiếu: cảnh 5–8 ×2 sau Reset, **ngắt Wi-Fi** khi chạy cảnh 8, nhìn nhãn từ cuối phòng.
3. **Quay video dự phòng** cảnh 5–8 trên bản `demo-freeze`.
4. Cho phép cập nhật Jira theo §0.2.

## 1. Hiện trạng thật (09:00)

`pnpm vitest run apps/web/src/behavior apps/api/contract.test.ts packages/core` → **69/69 test xanh** (7 file).

| Story | Jira (trạng thái thật) | Đã có trong code | Còn thiếu |
|---|---|---|---|
| **SM-057** hành vi luật v0 | SM-19 **In Progress**; SM-65, SM-69, SM-74, SM-80, SM-85 In Progress | `apps/web/src/behavior/model.ts`: `BehaviorRiskModel`, trọng số, ngưỡng WARN 50/DANGER 80, 10 câu `reasons`, `SCAM_SCRIPT` (4 mã), `HARMLESS_SCRIPT` (1 mã), `DEEPFAKE_SCORE` có trọng số (đáp SM-056 AC3 ở tầng mô hình). `model.test.ts` 8 ca (≥ 6 ca AC4). `CallScreen.tsx`: banner vàng/đỏ + nhãn "Đánh giá hành vi (luật v0) · Tín hiệu cuộc gọi: mô phỏng". `ControlPage.tsx`: nút "tín hiệu tiếp theo" lừa đảo/vô hại. Tính tay AC1: 15 → 40 (OK) → 65 (WARN) → 100 (DANGER) | QA AC1–AC5 trên laptop demo (SM-85); PO duyệt trọng số/ngưỡng/câu lý do (contract §9.7 vẫn "chờ PO"); PO chốt kịch bản tín hiệu (4 mã trong code, demo-script nói 3 + giọng tổng hợp) |
| **SM-055** agent mô phỏng | SM-20 **To Do**; SM-31, SM-38, SM-44, SM-55, SM-62, SM-63 To Do | `packages/core/src/agent.ts` (`AGENT_STEPS`, `AGENT_PROPOSAL`, `playAgent`, 2 s/bước → 8 s ≤ 20 s); `store.ts` `propose/approve`, Reset xóa đề xuất; `bus/local.ts`, `bus/remote.ts`, `apps/api/app.ts` có `runAgent/approveProposal`, `agent.step` (evidence chỉ tới `role: control`); contract test có. `screens/Guide.tsx` `ProposalCard` có nhãn "AI đề xuất · chờ/đã kiểm duyệt" + "MÔ PHỎNG — kết quả dựng sẵn theo kịch bản" | (a) **Nội dung là GIỮ CHỖ** của BE ("Placeholder content until PO delivers it", contract §9.3) — chưa qua PO. (b) Seed **không có** báo cáo "Khác" nào → AC2 "N, K, M khớp dữ liệu seed" chưa kiểm được. (c) `ControlPage` **chưa có** nút "Chạy agent (mô phỏng)", "Duyệt", timeline 4 bước, danh sách bằng chứng. (d) Thẻ thiếu chữ "Kịch bản mới"; sau Duyệt chỉ đổi nhãn tại chỗ trong tab **Hướng dẫn** — tab "Đang lan rộng" mà AC3/demo-script nhắc **không còn** (commit `5cb2ea4` đổi thành Hướng dẫn). (e) Chưa có QA (checklist dòng SM-047(AI): "chưa thử") |
| **SM-056** deepfake mô phỏng | SM-21 **To Do**; SM-103, SM-109, SM-113, SM-114 To Do | Chỉ có mã `DEEPFAKE_SCORE` + trọng số + 1 test trong `model.test.ts`; bus đã chuyển được `value` của tín hiệu (`parseSignal`) | Không có `DeepfakeDetector`/`SimulatedDeepfakeDetector`; không có nút "Tín hiệu: giọng tổng hợp"; không có chỉ báo + nhãn MÔ PHỎNG trên màn cuộc gọi; không có ghi chú kỹ thuật (AC4) |

Nhận xét PM: SM-057 gần xong (chỉ còn nghiệm thu + PO ký), phần nặng còn lại là **FE trang điều khiển cho SM-055** và **toàn bộ SM-056**. FE là nút thắt (§4).

## 2. Phân chia sở hữu file (BE và FE làm song song không đụng nhau)

| Vùng | Owner | Quy tắc |
|---|---|---|
| `packages/core/**` (gồm `agent.ts`, `types.ts`, `store.ts`, seed) | **BE** | FE không sửa; cần đổi kiểu → nhắn BE |
| `apps/api/**` | **BE** | — |
| `apps/web/src/bus/**` | **BE** | — |
| `apps/web/src/behavior/**` (`model.ts`, `deepfake.ts` mới, test) | **BE** | FE chỉ `import`; BE đổi tên/chữ ký export phải báo FE trước |
| `apps/web/src/ControlPage.tsx` | **FE** | — |
| `apps/web/src/phone/**`, `apps/web/src/screens/**` | **FE** | — |
| `apps/web/src/hooks/**`, `apps/web/src/util/**`, `App.tsx` | **FE** | Ít khả năng phải đụng |
| `tests/e2e/**`, `prototype/docs/qa/**` | **QA** | — |
| `prototype/docs/architecture/**` | BE · `prototype/docs/design/**` Design · `prototype/docs/product/**` PO · `prototype/docs/pm/**` PM | Tài liệu **không** bị code freeze |
| `package.json`, lockfile, cấu hình lint/TS/vite | **Không ai** trước freeze | Cần thêm dependency → dừng, hỏi PM-PO |

**Điểm chạm duy nhất BE → FE** (contract-first, BE đẩy trước 09:45): từ `apps/web/src/behavior` FE dùng `SCAM_SCRIPT`, `HARMLESS_SCRIPT`, `baseSignals`, `createBehaviorModel` (đã có) + **mới**: interface `DeepfakeDetector` (đúng contract §6), `createSimulatedDeepfakeDetector()`, hằng giá trị tín hiệu demo (ví dụ `DEEPFAKE_DEMO_VALUE`). Nội dung agent **không** đi qua import: FE chỉ đọc từ sự kiện `agent.step`/`trending`, nên BE thay nội dung không đụng file FE.
Nhịp tích hợp: commit nhỏ, pull/rebase mỗi ~45 phút; trước khi push chạy `pnpm test && pnpm lint && pnpm typecheck`; review chéo BE↔FE ≤ 15 phút/PR (DoD plan v3.7).

## 3. Phân rã task (mỗi task ≤ 2 h)

Ước lượng là phần **còn lại**. Cột Jira ghi subtask gần nhất (đề xuất gộp/đổi ở §8).

| ID | Vai trò | Việc | Giờ | Phụ thuộc | Story · Jira | Xong khi |
|---|---|---|---|---|---|---|
| E4-PO-1 | PO | Chốt nội dung agent: tên kịch bản, 3 dấu hiệu, 3 hành động, N/K/M, 6–8 bằng chứng giả **đã che** (`[SĐT]`, `[STK]`, `[LINK]`), không tên tổ chức thật. Đơn giản nhất: **duyệt hoặc sửa bản giữ chỗ** trong `agent.ts` | 0,75 | — | SM-055 · SM-31, SM-37, SM-38 | Nội dung gửi BE **trước 10:00**; nếu không, PO xác nhận dùng bản giữ chỗ (Q-E4-1) |
| E4-PO-2 | PO | Ký trọng số/ngưỡng/câu `reasons` hiện có (§9.7); chốt kịch bản tín hiệu (3 hay 4 mã) và giá trị deepfake demo (ví dụ 0,9 → "90%") | 0,5 | — | SM-057, SM-056 · SM-69 | Ghi quyết định vào backlog; hạn 10:00 |
| E4-PO-3 | PO | Chốt vị trí thẻ AI (tab Hướng dẫn thay "Đang lan rộng"), câu chữ "Kịch bản mới · …", hiển thị sau Duyệt; sửa demo-script cảnh 7/8 cho khớp bản dựng (tên tab, thứ tự nút) | 0,75 | E4-DS-1 | SM-055 | Demo-script khớp UI; trước 12:00 (tài liệu, không bị freeze) |
| E4-DS-1 | Design | Spec text (trong `prototype/docs/design/demo-screens.md`): timeline 4 bước trên trang điều khiển (chữ đọc được khi chiếu nhanh), thẻ AI trước/sau Duyệt, chỉ báo "Giọng nói: có dấu hiệu tổng hợp (xx%)" + nhãn MÔ PHỎNG cạnh banner hành vi, không che lớp đỏ | 1 | — | SM-055, SM-056 · (SM-47 T-047-1) | Spec có trước 10:15; FE không chờ spec để bắt đầu, chỉnh sau |
| E4-BE-1 | BE | **Contract-first** `apps/web/src/behavior/deepfake.ts`: interface `DeepfakeDetector` (contract §6), `SimulatedDeepfakeDetector` (`modelId: "simulated-v0"`, `simulated: true`, nhãn chỉ nói "có dấu hiệu tổng hợp", không bao giờ "là deepfake"), hằng giá trị demo; unit test | 0,5 | — | SM-056 · SM-103 | Push trước 09:45; test xanh |
| E4-BE-2 | BE | Thay nội dung giữ chỗ trong `agent.ts` bằng nội dung E4-PO-1; cấu trúc dữ liệu kịch bản có danh sách N báo cáo giả (đã che, ID thiết bị giả) + nhóm; **test nhất quán**: N/K/M trên timeline = số trong dữ liệu, `evidenceCount` ≥ 5, từ ≥ 5 thiết bị khác nhau, 0 giá trị thô; bỏ chú thích "Placeholder" | 1,5 | E4-PO-1 | SM-055 · SM-31, SM-38, SM-43 | Test xanh; không logic gom cụm thật (A-v031-1); không đổi shape `AgentStep`/`AiProposal` |
| E4-BE-3 | BE | Cập nhật `SCAM_SCRIPT`/`HARMLESS_SCRIPT`/trọng số theo E4-PO-2 (nếu PO đổi); giữ 8 test xanh | 0,5 | E4-PO-2 | SM-057 · SM-65 | Test xanh; nếu PO không đổi → 0 h |
| E4-BE-4 | BE | Kiểm `runAgent`/`approveProposal`/Reset ở **cả local và remote**: Reset giữa lúc đang chạy không sinh đề xuất; bấm "Chạy" hai lần chỉ một lượt; bổ sung test nếu thiếu. Hỗ trợ FE review | 0,5 | — | SM-055 · SM-44 | Test xanh; SM-44 có bằng chứng Done |
| E4-BE-5 | BE | Ghi chú kỹ thuật SM-056 AC4 (`prototype/docs/architecture/`): interface, cách thay mô hình thật, ứng viên **cần kiểm chứng license/độ chính xác tiếng Việt** | 1 | E4-BE-1 | SM-056 · SM-113 | **Sau freeze** (tài liệu), trước 18:00 |
| E4-FE-1 | FE | `ControlPage`: nút "Chạy agent (mô phỏng)" (khóa khi đang chạy), timeline 4 bước từ `agent.step` + danh sách bằng chứng đã che, nhãn "MÔ PHỎNG — kết quả dựng sẵn theo kịch bản" luôn hiện; nút "Duyệt" lấy `id` từ `trending.proposals` (chỉ bật khi `AI_PROPOSED`); Reset xóa timeline | 1,5 | — (dùng API bus sẵn có) | SM-055 · SM-55, SM-63 | Chạy được ở local + remote; 4 bước ≤ 20 s |
| E4-FE-2 | FE | Thẻ AI trên điện thoại: tiêu đề "Kịch bản mới · AI đề xuất · chờ kiểm duyệt", trạng thái sau Duyệt theo E4-PO-3; không gây cảnh báo/heads-up; (tùy PO) dấu báo trên tab Hướng dẫn để thẻ thấy được khi máy đang ở tab khác | 1 | E4-PO-3, E4-DS-1 | SM-055 · SM-55 | Nhãn MÔ PHỎNG còn sau Duyệt; Reset xóa thẻ trên mọi máy |
| E4-FE-3 | FE | SM-056 UI: nút "Tín hiệu: giọng tổng hợp" trên `ControlPage` (gửi `DEEPFAKE_SCORE` + giá trị demo cho cuộc gọi hiện tại); chỉ báo "Giọng nói: có dấu hiệu tổng hợp (xx%)" + nhãn **MÔ PHỎNG** trên `CallScreen`, đọc qua `DeepfakeDetector`; không có prop/cấu hình nào tắt nhãn khi `simulated: true` | 1,5 | E4-BE-1 | SM-056 · SM-109, SM-63 | AC1–AC2 đạt trên máy chiếu |
| E4-FE-4 | FE | Test component: trang điều khiển chạy/duyệt/reset agent (local bus, `agentStepMs` nhỏ); `CallScreen` luôn có nhãn MÔ PHỎNG khi `simulated` | 1 | E4-FE-1, E4-FE-3 | SM-055, SM-056 | Test xanh bằng `pnpm test` |
| E4-QA-0 | QA | **Ngay bây giờ**: nghiệm thu SM-057 AC1–AC5 + SM-054B trên laptop demo (lừa đảo: OK→WARN→DANGER; vô hại: không vượt WARN; ≤ 3 lý do tiếng Việt; nhãn đọc được trên máy chiếu) | 1 | — | SM-057 · SM-85 | Kết quả ghi vào `demo-checklist.md` |
| E4-QA-1 | QA | SM-055 AC1–AC5: 5 lượt đo ≤ 20 s; bấm đúp; thẻ trên 2 máy ≤ 5 s; Duyệt ≤ 5 s; Reset sạch rồi chạy lại; **ngắt Wi-Fi** + DevTools Network 0 request ngoài localhost; đối chiếu N/K/M; 0 giá trị thô/`deviceId` trên DOM; chạy ở local và remote | 1,5 | E4-FE-1, E4-FE-2, E4-BE-2 | SM-055 · SM-62, SM-67 | Ghi checklist + ảnh chụp nhãn |
| E4-QA-2 | QA | SM-056 AC1–AC3 trên máy chiếu (nhãn MÔ PHỎNG cạnh chỉ báo, không tắt được; `DEEPFAKE_SCORE` vào mô hình) | 0,5 | E4-FE-3 | SM-056 · SM-114 | Ghi checklist + ảnh |
| E4-QA-3 | QA | Hồi quy trước freeze: cảnh 5–8 theo demo-script ×2 sau Reset; `pnpm test`, `lint`, `typecheck`, e2e, `pnpm pii-scan` = 0 | 1 | Mọi task code | E4 + Must · SM-23 | Kết quả go/no-go lúc 13:45 |

Tổng còn lại: PO 2 h · Design 1 h · BE 3 h trước freeze (+1 h sau freeze) · **FE 5 h** · QA 4,5 h.

## 4. Lịch, phụ thuộc và đường găng

| Giờ | PO / Design | BE | FE | QA |
|---|---|---|---|---|
| 09:00–09:45 | PO-1, PO-2 · DS-1 | **BE-1** (contract deepfake, push 09:45) | **FE-1** bắt đầu | **QA-0** (SM-057) |
| **10:00 — G4** | PM-PO quyết SM-056 đi tiếp hay cắt (§5) | BE-2 (nhận nội dung PO) | FE-1 | QA-0 xong |
| 10:00–11:00 | PO-3 | BE-2, BE-4 | FE-1 xong ~10:45 → FE-2 | Chuẩn bị kịch bản test QA-1, thử offline |
| **11:30 — C2** | PM kiểm: timeline chạy được? | BE-3 (nếu cần), review FE | FE-2 xong → FE-3 (nếu SM-056 còn) | QA-1 bắt đầu (khi FE-1 + BE-2 đã merge) |
| 11:30–12:45 | — | Review, hỗ trợ sửa lỗi | FE-3 → FE-4 | QA-1 → QA-2 |
| **12:45 — C3** | **Hết hạn merge tính năng.** Sau mốc này chỉ sửa lỗi QA báo | | | |
| 13:00–13:45 | PO duyệt câu nói cảnh 7–8 theo UI thật | Sửa lỗi | Sửa lỗi | **QA-3** hồi quy |
| 13:45 | Go/no-go: QA báo xanh/đỏ từng story | | | |
| **14:00** | **Code freeze**, tag `demo-freeze` trên commit xanh cuối | BE-5 (tài liệu) sau freeze | — | Tổng duyệt 14:30 |

**Đường găng E4**: E4-FE-1 (1,5 h) → E4-FE-2 (1 h) → E4-QA-1 (1,5 h) → E4-QA-3 (1 h) = 5 h, khớp đúng 09:15 → 14:00, **gần như không có dự phòng**. Nhánh song song: E4-PO-1 → E4-BE-2 phải merge trước 11:30 để QA-1 đối chiếu N/K/M. SM-056 (BE-1 → FE-3 → QA-2) **không** nằm trên đường găng nếu có FE thứ hai; nếu chỉ có **1 FE**, FE-3 + FE-4 (2,5 h) không vừa → SM-056 bị cắt mặc định ở G4.

Phụ thuộc ngoài E4 (đã có trong code, chỉ cần không bị phá): SM-048/SM-054B (màn cuộc gọi), SM-049 (Reset, trang điều khiển), SM-047 (thẻ trong tab Hướng dẫn), kênh real-time SM-046 ở cả hai chế độ (G5 tối nay mới chốt local/remote → QA phải chạy cả hai).

## 5. Thứ tự cắt giảm (backlog §0.2 v0.3.1) và mốc quyết định

| Bước | Cắt | Kích hoạt | Hệ quả cho demo |
|---|---|---|---|
| 1 | **SM-056** toàn bộ UI (giữ BE-1 nếu đã merge: file riêng, không ai dùng → vô hại; tài liệu BE-5 vẫn viết) | G4 10:00 nếu chỉ 1 FE, hoặc C2 11:30 nếu FE-1 chưa xong | Cảnh 7 bỏ bước "giọng tổng hợp"; câu trung thực cảnh 7 bỏ vế deepfake (PO sửa demo-script) |
| 2 | **SM-055 rút gọn**: ẩn timeline, giữ nút "Chạy agent (mô phỏng)" + thẻ đề xuất + "Duyệt" + nhãn MÔ PHỎNG | C2 11:30 nếu timeline chưa chạy ổn, hoặc QA-1 đỏ ở 12:45 | Người thuyết trình nói 4 bước bằng lời, vẫn nói câu "mô phỏng" |
| 3 | **SM-054B + SM-057** (ẩn nút tín hiệu trên trang điều khiển) | Chỉ khi hồi quy làm hỏng cảnh 6–7 và không sửa kịp trước 13:45 | Bỏ cảnh 7; nói trên slide lộ trình |
| 4 | **SM-047** (kéo theo bỏ hẳn SM-055 và cảnh 8) | Thẻ AI/feed lỗi trên sân khấu thử | Bỏ cảnh 8; không chiếu mockup thiếu nhãn |

**Không cắt Must.** Cắt = gỡ/ẩn nút, không để code dở; nếu cần, revert về commit xanh gần nhất thay vì sửa vội. Quyết định cắt do PM-PO, ghi vào status cuối ngày.

## 6. Definition of Done cho E4

- [x] **SM-057** (headless; máy chiếu ở tổng duyệt): AC1–AC5 đạt trên laptop demo (QA-0); PO đã ký trọng số/ngưỡng/câu lý do (hoặc ghi rõ "chấp nhận mặc định" trong backlog); `model.test.ts` ≥ 6 ca xanh.
- [ ] **SM-055** (xong trừ ngắt Wi-Fi thật ở tổng duyệt): AC1–AC5 đạt ở chế độ sẽ dùng ngày 12/12 (và chế độ còn lại nếu G5 chưa chốt); nội dung **đã qua PO** (không còn chú thích "Placeholder"); test nhất quán N/K/M/`evidenceCount`; chạy khi ngắt Internet, 0 request ra ngoài localhost; không có API key/biến môi trường LLM.
- [x] **SM-056** (không bị cắt; AC4: deepfake-detector.md): AC1–AC3 đạt; nhãn MÔ PHỎNG không tắt được; AC4 (ghi chú kỹ thuật) có trước 18:00.
- [ ] (e2e đạt; ảnh ở scratchpad QA, chưa đưa vào repo — người dùng quyết) Mọi thành phần `simulated: true` hiện nhãn trên màn hình — QA chụp ảnh trong `prototype/docs/qa/`; không câu nào nói "là deepfake", "AI đang phân tích", "kết quả thật".
- [x] Không đầu ra AI nào tự đổi mức rủi ro hay phát cảnh báo cộng đồng (thẻ `AI_PROPOSED` không gây popup/heads-up).
- [ ] `pnpm test`, `pnpm lint`, `pnpm typecheck`, e2e xanh; `pnpm pii-scan` = 0 trên commit freeze. (Xanh trên working tree 09:52; chưa có commit.)
- [ ] Mỗi PR có review của người khác vai trò; tag `demo-freeze` trên commit QA-3 xanh.
- [ ] (BUG-E4-02 đã sửa; chờ tổng duyệt) Chạy bằng `pnpm demo` trên **laptop demo** (thay cho "deploy staging": demo chỉ localhost, U3).
- [ ] Tài liệu khớp bản dựng: `demo-checklist.md`, `demo-screens.md`, demo-script cảnh 7–8, contract §8.11/§9.3/§9.7.
- [ ] Trạng thái Jira SM-19/20/21 và subtask được cập nhật theo kết quả thật (sau khi người dùng cho phép sửa hàng loạt, xem §8).

## 7. Rủi ro E4

Thang đo như [risks.md](./risks.md): I, P = 1 Thấp / 2 TB / 3 Cao; Điểm = I × P.

| ID | Rủi ro | I | P | Điểm | Giảm thiểu | Owner |
|---|---|---|---|---|---|---|
| R-E4-1 | FE quá tải (5 h việc trong 5 h, đường găng không dự phòng) → trượt freeze | 3 | 3 | **9** | Cắt SM-056 mặc định ở G4 nếu 1 FE; BE nhận review + test BE; C2/C3 cứng; FE-1 trước mọi việc khác | PM-PO |
| R-E4-2 | Hồi quy phá cảnh Must (5–6) hoặc SM-054B khi sửa `CallScreen`/`ControlPage` sát freeze | 3 | 2 | **6** | Sở hữu file §2; commit nhỏ; test + lint trước push; QA-3 chạy cảnh 5–8; revert về commit xanh thay vì sửa vội | FE + QA |
| R-E4-3 | Nội dung agent không qua PO → chiếu bản giữ chỗ, có thể lệch câu chuyện hoặc vô tình giống tổ chức/người thật | 2 | 2 | 4 | Hạn 10:00; mặc định PO duyệt bản giữ chỗ; cấm tên tổ chức thật trong bằng chứng | PO |
| R-E4-4 | Thiếu nhãn MÔ PHỎNG hoặc người thuyết trình dùng câu cấm → hiểu nhầm là AI thật (D-R11) | 3 | 2 | **6** | Nhãn đọc cờ `simulated`, không tắt được; QA chụp ảnh; tổng duyệt đánh dấu câu bắt buộc | QA + người thuyết trình |
| R-E4-5 | Số liệu timeline (N/K/M) lệch `evidenceCount` hoặc lệch dữ liệu → nhà đầu tư/QA bắt lỗi (AC2) | 2 | 2 | 4 | Test nhất quán ở E4-BE-2; QA đối chiếu | BE + QA |
| R-E4-6 | Chế độ local: agent chạy bằng bộ đếm giờ trong cửa sổ trang điều khiển; đóng/tải lại tab giữa chừng → dừng agent (contract §8 điểm 9) | 2 | 2 | 4 | Runbook: không tải lại trang điều khiển trong cảnh 8; lỗi → Reset, chạy lại 1 lần, lỗi lần 2 → video | Người hỗ trợ + QA |
| R-E4-7 | Thẻ AI chỉ có ở tab Hướng dẫn → máy đang ở tab khác không thấy, AC3 "mọi máy thấy ≤ 5 s" trượt trên sân khấu | 2 | 2 | 4 | PO chọn: runbook chuyển 2 máy sang tab Hướng dẫn trước cảnh 8, hoặc FE thêm dấu báo trên tab (E4-FE-2) | PO + FE |
| R-E4-8 | Tài liệu lệch bản dựng (demo-script còn "tab Đang lan rộng", contract §8.11 nói FE cài mô hình, §9.3 "giữ chỗ") → người hỗ trợ bấm sai khi tổng duyệt | 2 | 3 | **6** | PO-3 sửa demo-script trước 13:00; BE sửa contract sau freeze; bản in thứ tự nút cập nhật | PO + BE |
| R-E4-9 | Thời gian freeze tràn sang tổng duyệt 14:30 | 3 | 2 | **6** | C3 12:45 hết merge tính năng; 14:00 tag dù còn việc, phần chưa xong → cắt theo §5 | PM-PO |
| R-E4-10 | (v1.1) Toàn bộ E4 chưa commit lúc 09:55 → mất thay đổi hoặc commit thiếu file mới `??` | 3 | 2 | **6** | Commit ngay; kiểm `git status`; chạy lại bộ kiểm trên commit; tag `demo-freeze` | Người dùng |
| R-E4-11 | (v1.1) Nghiệm thu chỉ headless 960 × 1000; chưa máy chiếu, chưa ngắt Wi-Fi thật | 2 | 2 | 4 | Tổng duyệt 14:30 trên laptop demo; video dự phòng | QA + người dùng |

v1.1: R-E4-1, R-E4-3, R-E4-5, R-E4-7 đóng (code xong, nội dung qua PO, N/K/M có test, runbook chuyển tab Hướng dẫn); R-E4-2, R-E4-4, R-E4-8 giảm còn P = 1; R-E4-6, R-E4-9 giữ.

## 8. Câu hỏi cho PO và đề xuất cập nhật tài liệu khác (PM chưa sửa)

**Câu hỏi PO (hạn 10:00 trừ khi ghi khác)** — PM không tự quyết:
- **Q-E4-1**: Duyệt nội dung agent giữ chỗ ("Hoàn thuế giả qua ứng dụng lạ", 18 báo cáo / 3 nhóm / 6 báo cáo từ 6 thiết bị) hay thay bằng nội dung mới? Câu báo cáo chứa prompt injection: bỏ (v0.3.1 cho phép)?
- **Q-E4-2**: 15–25 báo cáo "Khác" có cần nạp vào store seed (ảnh hưởng thống kê/`Trending.stats`) hay chỉ nằm trong file kịch bản agent? PM đề xuất **chỉ trong file kịch bản** để tránh hồi quy sát freeze; AC2 đối chiếu với file đó.
- **Q-E4-3** (hạn 11:00): Thẻ AI hiện ở tab Hướng dẫn; sau "Duyệt" đổi nhãn tại chỗ có đạt AC3 ("vào feed Đang lan rộng") không? Có cần dấu báo trên tab?
- **Q-E4-4**: Kịch bản tín hiệu lừa đảo 3 hay 4 mã (`KW_INSTALL_APP` thứ 4)? Ký trọng số/ngưỡng §9.7 như hiện tại?
- **Q-E4-5**: Giá trị deepfake demo và câu chữ chỉ báo ("có dấu hiệu tổng hợp (90%)")?

**Đề xuất cập nhật** (chỉ liệt kê):
- [jira-issues.md](./jira-issues.md) / `jira-issues.json`: bảng E4 còn là bản v0.3 (S-055 = 25 h, T-055-0…8 gọi LLM) → thay bằng subtask v0.3.1 đã có trên Jira (SM-31, SM-38, SM-44, SM-55, SM-62); S-055 = 8 h. T-057-1/SM-65, T-057-3/SM-74, T-057-4/SM-80 đã có code → chuyển Done sau review/QA-0. T-056-1/SM-103 đổi vai trò AI → BE (theo sở hữu `behavior/`). SM-113 ghi "sau freeze". SM-37: bỏ yêu cầu "1 câu injection" theo v0.3.1. Thêm subtask cho E4-FE-4 (test component) nếu muốn theo dõi riêng.
- Jira (cần người dùng cho phép, > 3 issue): cập nhật trạng thái SM-65/74/80/85/44 theo kết quả thật; SM-4 sang In Progress. PM chưa sửa.
- [plan.md](./plan.md): §v3.5 và §v3.6 vẫn mô tả SM-055 gọi LLM/bản ghi, §v3.2 G5 còn "SM-055 chạy trực tiếp hay bản ghi" — cập nhật theo v0.3.1; §v3.11 thêm tiến độ 10–11/12 và liên kết file này.
- [risks.md](./risks.md): thêm R-E4-1…9; đóng D-R9, D-R10 (không còn LLM/API key) nếu chưa đóng.
- [demo-contract.md](../architecture/api/demo-contract.md): §8 điểm 11 ("FE cài mô hình") và §9.3 (nội dung giữ chỗ), §9.7 (chờ PO) — BE cập nhật sau freeze.
- [demo-script.md](../product/demo-script.md): "tab Đang lan rộng" → "Hướng dẫn"; thứ tự nút cảnh 7 theo Q-E4-4; biến thể khi cắt SM-056/SM-055 rút gọn.
- `prototype/docs/design/demo-screens.md` dòng 100 và `prototype/docs/qa/demo-checklist.md` (dòng SM-047 AI, thêm SM-055/056) — Design/QA cập nhật trong E4-DS-1/E4-QA-1.
