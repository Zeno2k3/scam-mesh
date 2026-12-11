# E4 — AI trong demo: đánh giá hành vi (SM-057), agent mô phỏng (SM-055), deepfake mô phỏng (SM-056)

> Trạng thái: **v1.1 — 11/12/2026 ~09:45 — Owner: PO**. v1.1: chốt BUG-E4-05 — câu chữ trang điều khiển theo design §8.2 (bản đã implement + test, §4.6, §6); §5.3 `label` khớp code ("Giọng nói: có dấu hiệu tổng hợp"); làm rõ câu cấm "phát hiện"; L3–L5 đã xử lý. Cột "Hiện trạng" ở §3.4/§4.7/§5.4 vẫn là đối chiếu code lúc 09:00 — kết quả nghiệm thu thật xem [e4-test-report.md](../../qa/e4-test-report.md). v1.0 — 11/12/2026 09:30 · Epic Jira: [SM-4](https://quantmforwork.atlassian.net/browse/SM-4) · Story: SM-057 = [SM-19](https://quantmforwork.atlassian.net/browse/SM-19), SM-055 = [SM-20](https://quantmforwork.atlassian.net/browse/SM-20), SM-056 = [SM-21](https://quantmforwork.atlassian.net/browse/SM-21) · Ưu tiên: **Should** (#1 SM-057, #2 SM-055, #3 SM-056) · Phạm vi: **IN-DEMO**
> **Hạn: code freeze 11/12/2026 14:00.** Mọi quyết định dưới đây chọn hướng ít thay đổi code nhất.
> Nguồn: [backlog.md](../backlog.md) §0.1–0.3, SM-049 AC5/AC6, SM-054 phần B, SM-055, SM-056, SM-057 · [demo-contract.md](../../architecture/api/demo-contract.md) §2, §4 quy tắc 8, §6, §8 điểm 4/9/11, §9.2/9.3/9.7 · [demo-script.md](../demo-script.md) cảnh 7, 8 · [jira-issues.md](../../pm/jira-issues.md) · mẫu: [SM-048 spec](./SM-048-incoming-call-warning.md).
> Đối chiếu code (đọc 11/12/2026 ~09:00, nhánh `feat(ai)`): `apps/web/src/behavior/model.ts` + `model.test.ts`, `apps/web/src/phone/CallScreen.tsx`, `apps/web/src/hooks/useOs.ts`, `apps/web/src/hooks/useBusData.ts`, `apps/web/src/ControlPage.tsx`, `apps/web/src/screens/Guide.tsx`, `packages/core/src/agent.ts`, `packages/core/src/store.ts`, `packages/core/src/seed.ts`, `packages/core/src/demo-fixtures.ts`, `packages/core/src/redact.ts`, `apps/web/src/bus/local.ts`, `apps/api/app.ts`.
> Quy ước hiện trạng: **[CÓ]** đúng AC · **[MỘT PHẦN]** có nhưng lệch/thiếu · **[THIẾU]** chưa có · **[QĐ]** PO chốt trong tài liệu này (mục 7).
> Dữ liệu: 100% giả. SĐT/STK/link chỉ xuất hiện dạng masked hoặc placeholder `[SĐT]`, `[STK]`, `[LINK]`, `[EMAIL]`.

## 0. Tóm tắt cho người đang code (đọc mục này nếu chỉ có 2 phút)

| Story | Hiện trạng | Việc **bắt buộc** trước 14:00 | Owner |
|---|---|---|---|
| SM-057 | Gần xong: luật + trọng số + lý do + banner/lớp đỏ + nhãn đã có, test chạy | Không đổi trọng số. (Nên) bỏ `KW_INSTALL_APP` khỏi `SCAM_SCRIPT`; (nên) siết test vô hại về `OK` | FE/QA |
| SM-055 | Bus/server/core xong; **nội dung giữ chỗ**; trang điều khiển **chưa có nút, timeline, Duyệt**; nhãn thẻ thiếu chữ "Kịch bản mới" | BE: thay nội dung `agent.ts` bằng khối ở mục 4.4 (copy thẳng). FE: nút "Chạy agent (mô phỏng)" + timeline 4 bước + nhãn MÔ PHỎNG + nút "Duyệt"; sửa nhãn thẻ | BE, FE |
| SM-056 | Chưa có code (chỉ có trọng số `DEEPFAKE_SCORE` trong model) | FE: `DeepfakeDetector` + `SimulatedDeepfakeDetector`, nút "Tín hiệu: giọng tổng hợp", dòng chỉ báo + chip MÔ PHỎNG trên màn gọi **và** trong lớp đỏ | FE |

**Thứ tự cắt nếu trễ (giữ nguyên backlog §0.2):** SM-056 trước → SM-055 rút gọn (bỏ timeline, giữ nút Chạy + Duyệt + thẻ có nhãn MÔ PHỎNG) → SM-057/SM-054B. Mốc kiểm: **12:30** chưa merge SM-056 thì bỏ SM-056 (demo-script cảnh 7 đã có nhánh "bỏ bước giọng tổng hợp"); **13:15** chưa có timeline thì làm SM-055 rút gọn.

## 1. Mục tiêu chung của E4 và nguyên tắc trung thực

- **Mục tiêu sản phẩm**: cho nhà đầu tư thấy Scam Mesh "hơn một danh sách đen": (1) nhận ra hành vi lừa đảo khi kẻ gian dùng số mới (SM-057), (2) có luồng phát hiện *phương thức* lừa đảo mới từ báo cáo ẩn danh, luôn qua con người duyệt (SM-055), (3) có chỗ cắm sẵn cho mô hình deepfake (SM-056).
- **Mục tiêu demo**: cảnh 7 (wow 2) và cảnh 8 của demo-script chạy giống hệt nhau mỗi lần sau Reset, offline, mọi thành phần mô phỏng đều có nhãn.
- **Mức thực hiện (không đổi so với backlog §0.1/§0.3)**:

| Story | Mức | Cái gì chạy thật | Cái gì mô phỏng | Nhãn bắt buộc trên UI |
|---|---|---|---|---|
| SM-057 | `AI-RULES` (thật-tối-giản) | Hàm chấm điểm luật có trọng số trên client | Tín hiệu đầu vào (mã tín hiệu phát từ trang điều khiển) | "Đánh giá hành vi (luật v0) · Tín hiệu cuộc gọi: mô phỏng" |
| SM-055 | `SIMULATED` | Kênh real-time, trạng thái đề xuất/duyệt, Reset | Toàn bộ dữ liệu đầu vào và kết quả agent (dựng sẵn, cố định) | "MÔ PHỎNG — kết quả dựng sẵn theo kịch bản" |
| SM-056 | `SIMULATED` | Interface + đưa điểm vào SM-057 | Điểm deepfake (hằng số) | "MÔ PHỎNG" ngay cạnh chỉ báo |

- **Không tự động trừng phạt**: không đầu ra nào của E4 đổi mức rủi ro của SĐT/STK/link, tự báo cáo, hay phát cảnh báo cộng đồng (contract §4 quy tắc 8).
- **Không có dữ liệu nào rời laptop**: không LLM, không API key, không request ra ngoài localhost.
- **Success metrics (demo)**: (1) cảnh 7: banner vàng ở tín hiệu 2, lớp đỏ ≤ 2 giây sau tín hiệu 3, 3/3 lần tổng duyệt; kịch bản vô hại 0 banner; (2) cảnh 8: timeline xong ≤ 20 giây (mục tiêu 12 giây), thẻ trên cả 2 máy ≤ 5 giây, Duyệt → đổi nhãn ≤ 5 giây; (3) 100% ảnh chụp QA thấy nhãn MÔ PHỎNG / "luật v0" đọc được trên máy chiếu; (4) 0 giá trị thô trong bằng chứng hiển thị.

## 2. Persona

| Persona | Vai trong E4 | Điều cần |
|---|---|---|
| **Bà Lan** (Máy B) | Đang nghe cuộc gọi từ SỐ-W (số mới, `UNKNOWN`) | Cảnh báo tăng dần, chữ to, lý do dễ hiểu, không bị ép cúp máy |
| **Anh Minh** (Máy A) | Thành viên cộng đồng | Thấy thẻ kịch bản mới chỉ sau khi được duyệt mới thành "đã kiểm duyệt" |
| **Người hỗ trợ** (trang điều khiển, đóng vai moderator ở cảnh 8) | Bấm tín hiệu, giọng tổng hợp, Chạy agent, Duyệt | Nút rõ ràng, chống bấm đúp, Reset sạch |
| **Người thuyết trình** | Kể chuyện | Hành vi cố định, timeline đủ chậm để đọc |
| **Nhà đầu tư** | Khán giả | Phân biệt được cái chạy thật và cái mô phỏng |

---

## 3. SM-057 — Đánh giá hành vi trong cuộc gọi v0 (Jira SM-19)

### 3.1 Mục tiêu
Khi kẻ gian gọi từ số **chưa ai báo cáo**, máy vẫn cảnh báo dựa trên *hành vi* (đe dọa, giữ bí mật, giục chuyển tiền…). Kết quả nối vào SM-054 phần B (banner vàng, lớp đỏ).

### 3.2 Phạm vi
**IN**: `BehaviorRiskModel.score(signals)` chạy trên client; bảng trọng số + ngưỡng + câu lý do (mục 3.3); 2 kịch bản tín hiệu (lừa đảo, vô hại) phát từ trang điều khiển; nhãn trung thực; unit test.
**OUT**: phân tích âm thanh/nội dung thật; học máy (POST-DEMO SM-034); lưu tín hiệu; gửi tín hiệu/điểm lên server; tự báo cáo số; đổi mức rủi ro cộng đồng; áp dụng điểm hành vi cho số đã `SUSPICIOUS`/`HIGH_RISK` (những số này đã có cảnh báo riêng của SM-048).

### 3.3 Bảng trọng số và lý do — **CHỐT** (giữ nguyên `DEFAULT_BEHAVIOR_CONFIG` và `REASON` trong code)

Ngưỡng: `WARN` ≥ 50, `DANGER` ≥ 80. Mỗi mã chỉ tính một lần (lấy `value` lớn nhất). Tổng chặn ở 100. Lý do: tối đa 3, sắp theo điểm giảm dần.

| Mã | Điểm | Lý do hiển thị (nguyên văn) |
|---|---|---|
| `UNKNOWN_CALLER` | 15 | Số lạ, chưa có trong danh bạ |
| `NUMBER_RISK_LEVEL` | 10 × value (0..2) | Số này đã được cộng đồng báo cáo |
| `LONG_CALL` | 10 | Cuộc gọi kéo dài từ số lạ |
| `KW_AUTHORITY_THREAT` | 25 | Người gọi tự xưng cơ quan chức năng và đe dọa |
| `KW_SECRECY` | 25 | Người gọi yêu cầu giữ bí mật |
| `KW_MONEY_TRANSFER_URGENT` | 35 | Người gọi giục chuyển tiền gấp |
| `KW_INSTALL_APP` | 25 | Người gọi yêu cầu cài ứng dụng |
| `KW_OTP_REQUEST` | 30 | Người gọi yêu cầu đọc mã OTP |
| `SCENARIO_MATCH` | 10 | Nội dung khớp mẫu lừa đảo đang lan rộng |
| `DEEPFAKE_SCORE` | 30 × value (0..1) | Giọng nói có dấu hiệu tổng hợp (mô phỏng) |

**Kịch bản tín hiệu — CHỐT**
- Lừa đảo (`SCAM_SCRIPT`): `KW_AUTHORITY_THREAT` → `KW_SECRECY` → `KW_MONEY_TRANSFER_URGENT`. **[QĐ D-057-2]** bỏ `KW_INSTALL_APP` (tín hiệu thứ 4 không đổi điểm hay lý do nào trên màn hình, chỉ làm bộ đếm "3/4" lệch với bản in thứ tự nút). Nếu FE không kịp sửa trước 14:00: giữ nguyên, người hỗ trợ dừng ở 3/4 — không chặn demo.
- Vô hại (`HARMLESS_SCRIPT`): `LONG_CALL` (giữ nguyên).

**Điểm mong đợi từng bước (QA đối chiếu, cuộc gọi từ SỐ-W `UNKNOWN`)**

| Bước | Điểm | Level | Màn hình | Lý do (theo thứ tự) |
|---|---|---|---|---|
| Bấm Nghe | 15 | OK | Không banner | — |
| Tín hiệu 1 `KW_AUTHORITY_THREAT` | 40 | OK | Không banner | — |
| Tín hiệu 2 `KW_SECRECY` | 65 | WARN | Banner vàng, 2 lý do | Người gọi tự xưng cơ quan chức năng và đe dọa · Người gọi yêu cầu giữ bí mật |
| Tín hiệu 3 `KW_MONEY_TRANSFER_URGENT` | 100 | DANGER | Lớp đỏ toàn màn hình, 3 lý do | Người gọi giục chuyển tiền gấp · Người gọi tự xưng cơ quan chức năng và đe dọa · Người gọi yêu cầu giữ bí mật |
| "Tín hiệu: giọng tổng hợp" (SM-056, value 0,9) | 100 | DANGER | Lớp đỏ giữ nguyên, thêm dòng giọng nói + chip MÔ PHỎNG | Người gọi giục chuyển tiền gấp · Giọng nói có dấu hiệu tổng hợp (mô phỏng) · Người gọi tự xưng cơ quan chức năng và đe dọa |
| Vô hại: Nghe → `LONG_CALL` | 15 → 25 | OK | Không banner, không lớp phủ | — |

### 3.4 Acceptance criteria

| # | Given / When / Then | Hiện trạng |
|---|---|---|
| **AC1** | **Given** cuộc gọi từ SỐ-W (`UNKNOWN`) đã bấm Nghe, **When** phát lần lượt `KW_AUTHORITY_THREAT`, `KW_SECRECY`, `KW_MONEY_TRANSFER_URGENT`, **Then** điểm tăng sau mỗi tín hiệu (40 → 65 → 100), đạt `WARN` ở tín hiệu 2 và `DANGER` ở tín hiệu 3 (→ SM-054 AC4–AC5). | **[CÓ]** `model.ts` + test "scam 1". QA đo lớp đỏ ≤ 2 giây sau tín hiệu 3 ở cả local và server |
| **AC2** | **Given** mỗi lần đổi level, **Then** `reasons` là câu tiếng Việt ở bảng 3.3, tối đa 3, mạnh nhất trước. Banner vàng hiện 2 lý do đầu, lớp đỏ hiện đủ (tối đa 3). | **[CÓ]** `REASON`, `slice(0, 2)` ở banner, đủ ở lớp đỏ |
| **AC3** | **Given** kịch bản vô hại (giao hàng; người thân hỏi thăm), **Then** điểm **< 50 (OK)** — không banner, không lớp phủ (thống nhất với SM-054 AC7). *(Backlog ghi "không vượt WARN"; PO siết lại vì SM-054 AC7 yêu cầu không có banner nào.)* | **[CÓ]** về hành vi (25 điểm). **[MỘT PHẦN]** về test: "harmless 1" chấp nhận cả `WARN` → siết về `OK` |
| **AC4** | Unit test ≥ 6 ca (3 lừa đảo, 3 vô hại) chạy bằng một lệnh `pnpm test`. | **[CÓ]** 8 ca trong `model.test.ts` |
| **AC5** | UI chỉ gọi interface `BehaviorRiskModel`; thay implementation không sửa UI. | **[CÓ]** `CallScreen` dùng `createBehaviorModel()` |
| **AC6** | **Given** banner vàng hoặc lớp đỏ do điểm hành vi, **Then** luôn có dòng nhãn "Đánh giá hành vi (luật v0) · Tín hiệu cuộc gọi: mô phỏng" đọc được trên máy chiếu. | **[CÓ]** ở cả banner và lớp đỏ |
| **AC7** | **Given** số gọi tới đã `SUSPICIOUS`/`HIGH_RISK`, **Then** không chạy điểm hành vi (đã có cảnh báo cộng đồng của SM-048). | **[CÓ]** chỉ chấm khi `call.level === 'UNKNOWN'` |
| **AC8** | **Given** cuộc gọi kết thúc hoặc Reset, **Then** tín hiệu và điểm bị xóa, không lưu localStorage, không gửi server. | **[CÓ]** `signals` nằm trong state cuộc gọi (`useOs`) |
| **AC9** | **Given** trang điều khiển, **Then** có "Kịch bản lừa đảo: tín hiệu tiếp theo (i/3)" và "Kịch bản vô hại: tín hiệu tiếp theo (i/1)", vô hiệu khi chưa có cuộc gọi (SM-049 AC5). | **[CÓ]** (bộ đếm hiện "/4" cho tới khi làm D-057-2) |

### 3.5 Privacy và chống lạm dụng
- Chỉ mã tín hiệu trừu tượng, không transcript. Bus chuyển mã từ trang điều khiển tới máy B; server (chế độ remote) không lưu, không log.
- Kết quả chỉ cảnh báo chính người đang nghe; không tự báo cáo; báo cáo sau cuộc gọi (SM-054 AC6) người dùng tự xác nhận và đi qua SM-045.
- Ngôn ngữ trung lập: "có dấu hiệu", "Có thể bạn đang bị lừa đảo"; không tự cúp máy; luôn có "Tôi hiểu, tiếp tục".
- Sản phẩm thật: phân tích nội dung cuộc gọi cần đồng ý rõ ràng + đánh giá pháp lý (Q-AI3, Nghị định 13/2023).

---

## 4. SM-055 — Agentic AI phát hiện kịch bản mới, luồng mô phỏng (Jira SM-20)

### 4.1 Mục tiêu
Cho thấy **luồng sản phẩm**: báo cáo chưa phân loại → gom cụm → đặt tên → đề xuất → **con người duyệt** → vào feed. Không chứng minh năng lực mô hình. Kết quả cố định mọi lần chạy (A-v031-1 đã xác nhận).

### 4.2 Phạm vi
**IN**: nội dung dựng sẵn (mục 4.4); trang điều khiển: nút "Chạy agent (mô phỏng)", timeline 4 bước, danh sách bằng chứng đã che, nút "Duyệt", nhãn MÔ PHỎNG; thẻ đề xuất trên tab "Hướng dẫn" của mọi máy; Reset.
**OUT**: gọi LLM/embedding, logic gom cụm thật (kể cả luật đơn giản), bản ghi lần chạy thật, prompt injection test, đo độ đúng; ghi 18 báo cáo "Khác" vào store (xem D-055-1); hiển thị timeline trên điện thoại; heads-up/cảnh báo cho thẻ đề xuất.

### 4.3 Dữ liệu đầu vào: seed **không** có báo cáo "Khác" → quyết định D-055-1

Đối chiếu code: `packages/core/src/seed.ts` chỉ có `DEMO_CALLERS` (X, W), `SEED_X_REPORTERS` (2 thiết bị) và 9 `DEMO_SEED_INDICATORS` đều có kịch bản có tên (kiểu dữ liệu loại trừ `OTHER`); `demo-fixtures.ts` không thêm gì. Store không lưu `description` (contract §2). Vậy **không có báo cáo "Khác" nào** để N/K/M khớp.

**[QĐ D-055-1]** Không thêm báo cáo vào store. Bộ 18 báo cáo "Khác" là **dữ liệu dựng sẵn nằm trong chính file kịch bản agent** (`packages/core/src/agent.ts`, hằng `AGENT_CORPUS`), đúng với backlog v0.3.1 "một file kịch bản tĩnh nằm trong seed SM-049". N/K/M trên timeline phải khớp `AGENT_CORPUS` (QA đối chiếu bảng 4.5 và unit test), **không** khớp tab Thống kê.
- Lý do: thêm báo cáo `OTHER` vào store sẽ đổi `Trending.stats`, kết quả tra cứu, buộc sinh lại `apps/web/src/bus/fixtures.ts` và chạy lại pii-scan — quá rủi ro trước freeze, trong khi không tăng giá trị trên sân khấu.
- Hệ quả cho thuyết trình: số "18 báo cáo" là **dựng sẵn**, đã được bao bởi câu bắt buộc cảnh 8 ("dữ liệu và kết quả được dựng sẵn theo kịch bản"). Không nói "18 báo cáo trong hệ thống", không chỉ sang tab Thống kê.
- Backlog SM-049 AC6 + SM-055 AC2 hiểu theo D-055-1 (PO cập nhật backlog ở lần sửa tới).
- **[QĐ D-055-2]** Bỏ báo cáo chứa prompt injection (không gọi LLM nên vô nghĩa trong demo; giữ cho agent thật sau demo).

### 4.4 NỘI DUNG CHỐT — BE copy thẳng vào `packages/core/src/agent.ts`

Giữ nguyên: `playAgent`, `AgentStep`, `AiProposal`, `id`, `modelId`, `status`, `simulated`. Chủ đề giữ như bản giữ chỗ (hoàn thuế giả qua ứng dụng lạ) — đủ mới so với 5 kịch bản, không trùng tên tổ chức thật. Mọi chuỗi đã redact sẵn: `redact(s) === s` phải đúng với từng chuỗi (không có chữ số ≥ 6 ký tự, không có domain, email, SĐT).

```ts
// SM-055: simulated agent. Fixed, scripted input and output; no LLM and no clustering. Content: PO spec E4 v1.0 (11/12/2026).
import type { AgentStep, AiProposal } from './types.ts';

/** 3 s per step: the 4th step lands at 12 s (AC1 <= 20 s), slow enough for the presenter to read along. */
export const DEFAULT_AGENT_STEP_MS = 3000;

/** Scripted, already-redacted fake "OTHER" reports (SM-049 AC6, decision D-055-1). Not written to the store.
 *  group: 1 = new pattern (proposed), 2 = below the 5-device threshold, 3 = matches an existing scenario, null = isolated.
 *  device: fake seed device label, never displayed. */
export interface AgentCorpusReport { id: string; device: string; group: 1 | 2 | 3 | null; text: string }

export const AGENT_CORPUS: AgentCorpusReport[] = [
  { id: 'BC-K01', device: 'seed-k-01', group: 1, text: 'Nhận SMS báo được hoàn thuế thu nhập cá nhân, kèm [LINK] để tải ứng dụng nhận tiền' },
  { id: 'BC-K02', device: 'seed-k-02', group: 1, text: 'Người gọi từ [SĐT] xưng cán bộ thuế, nói tôi được hoàn thuế và hướng dẫn cài ứng dụng qua [LINK]' },
  { id: 'BC-K03', device: 'seed-k-03', group: 1, text: 'Ứng dụng tải từ [LINK] đòi bật quyền trợ năng, sau đó điện thoại tự thao tác và hiện màn hình chờ' },
  { id: 'BC-K04', device: 'seed-k-04', group: 1, text: 'Được hứa hoàn thuế nhưng phải chuyển phí xác minh hồ sơ vào [STK] trước' },
  { id: 'BC-K05', device: 'seed-k-05', group: 1, text: 'Nhận email từ [EMAIL] tiêu đề thông báo hoàn thuế, đính kèm tệp cài đặt ứng dụng' },
  { id: 'BC-K06', device: 'seed-k-06', group: 1, text: 'Được nhắn qua mạng xã hội gửi [LINK] cập nhật hồ sơ hoàn thuế, yêu cầu nhập mã OTP ngân hàng' },
  { id: 'BC-K07', device: 'seed-k-07', group: 2, text: 'Người gọi từ [SĐT] xưng nhân viên điện lực, báo nợ tiền điện và sắp cắt điện trong hôm nay' },
  { id: 'BC-K08', device: 'seed-k-08', group: 2, text: 'Tin nhắn báo cắt điện vì chậm thanh toán, yêu cầu chuyển khoản vào [STK] để giữ điện' },
  { id: 'BC-K09', device: 'seed-k-09', group: 2, text: 'Gọi báo hóa đơn điện bị tính sai, bảo bấm [LINK] để nhận lại tiền thừa' },
  { id: 'BC-K10', device: 'seed-k-10', group: 3, text: 'Tin nhắn báo tài khoản ngân hàng bị khóa tạm thời, bấm [LINK] để mở khóa' },
  { id: 'BC-K11', device: 'seed-k-11', group: 3, text: 'Người gọi từ [SĐT] xưng nhân viên ngân hàng, mời nâng hạn mức thẻ và hỏi mã OTP' },
  { id: 'BC-K12', device: 'seed-k-12', group: 3, text: 'SMS báo có giao dịch lạ, yêu cầu đăng nhập lại qua [LINK]' },
  { id: 'BC-K13', device: 'seed-k-13', group: null, text: 'Người lạ nói chuyển nhầm tiền, nhờ chuyển trả lại vào một [STK] khác' },
  { id: 'BC-K14', device: 'seed-k-14', group: null, text: 'Bán vé ca nhạc giá rẻ, nhận cọc qua [STK] rồi chặn liên lạc' },
  { id: 'BC-K15', device: 'seed-k-15', group: null, text: 'Tự xưng nhân viên giao hàng, đòi phí giao lại qua [LINK]' },
  { id: 'BC-K16', device: 'seed-k-16', group: null, text: 'Tin nhắn báo trúng thưởng xe máy, yêu cầu nộp phí nhận giải vào [STK]' },
  { id: 'BC-K17', device: 'seed-k-17', group: null, text: 'Mời cho thuê tài khoản mạng xã hội, hứa trả tiền hằng ngày' },
  { id: 'BC-K18', device: 'seed-k-18', group: null, text: 'Email từ [EMAIL] báo trúng học bổng du học, yêu cầu đóng phí hồ sơ' },
];

/** Evidence shown on the control page only (contract §8.9): group 1, labelled as fake, report id instead of device id. */
const EVIDENCE = AGENT_CORPUS.filter((r) => r.group === 1).map((r) => '[MẪU GIẢ · ' + r.id + '] ' + r.text);

export const AGENT_STEPS: AgentStep[] = [
  { step: 1, text: 'Đọc 18 báo cáo chưa phân loại', simulated: true },
  { step: 2, text: 'Gom 3 nhóm; nhóm 1: 6 báo cáo từ 6 thiết bị', evidence: EVIDENCE, simulated: true },
  { step: 3, text: 'Hoàn thuế giả qua ứng dụng lạ', simulated: true },
  { step: 4, text: 'Gửi đề xuất chờ kiểm duyệt', simulated: true },
];

export const AGENT_PROPOSAL: AiProposal = {
  id: 'proposal-tax-refund',
  name: 'Hoàn thuế giả qua ứng dụng lạ',
  signs: [
    'Báo bạn được hoàn thuế dù bạn không làm hồ sơ',
    'Gửi link cài ứng dụng ngoài kho ứng dụng chính thức',
    'Đòi bật quyền trợ năng, nhập OTP hoặc nộp phí xác minh',
  ],
  advice: [
    'Không cài ứng dụng từ link trong tin nhắn, cuộc gọi hay email',
    'Không bật quyền trợ năng, không đọc OTP cho bất kỳ ai',
    'Tự kiểm tra hoàn thuế qua kênh chính thức của cơ quan thuế',
  ],
  evidenceCount: EVIDENCE.length, // 6
  status: 'AI_PROPOSED',
  modelId: 'scripted-agent-v0',
  simulated: true,
};
```

Ghi chú cho BE:
- Nếu không muốn thêm `AGENT_CORPUS` vào code (tối thiểu nhất): thay `EVIDENCE` bằng 6 chuỗi đã ghép sẵn (`'[MẪU GIẢ · BC-K01] Nhận SMS báo…'`, …) và cập nhật `AGENT_STEPS`, `AGENT_PROPOSAL`. QA khi đó đối chiếu N/K/M với bảng 4.5 thay vì test. PO khuyến nghị thêm `AGENT_CORPUS` + test (≈ 20 phút).
- `DEFAULT_AGENT_STEP_MS = 3000` là **[QĐ D-055-3]**; nếu đổi làm vỡ test nào thì giữ 2000 (bước 4 ở 8 giây vẫn đạt AC1). Cập nhật contract §8 điểm 9 ("2/4/6/8 giây" → "3/6/9/12 giây").
- Test nhất quán đề xuất (core): `AGENT_CORPUS.length === 18`; số nhóm khác `null` = 3; nhóm 1 có 6 báo cáo từ 6 `device` khác nhau (≥ 5); `AGENT_PROPOSAL.evidenceCount === 6`; text bước 1/2 chứa đúng các số này; mọi chuỗi `EVIDENCE`, `signs`, `advice` thỏa `redact(s) === s`; không chuỗi nào chứa `seed-k-`.

### 4.5 Bảng đối chiếu N/K/M (QA)

| Số trên timeline | Giá trị | Cách đếm trên `AGENT_CORPUS` |
|---|---|---|
| N (bước 1) | 18 | Tổng số báo cáo |
| K (bước 2) | 3 | Số nhóm khác `null`: nhóm 1 (6), nhóm 2 (3), nhóm 3 (3); 6 báo cáo lẻ tẻ không thuộc nhóm nào |
| M (bước 2) | 6 báo cáo từ 6 thiết bị | Nhóm 1, `device` seed-k-01…06 khác nhau → đạt quy tắc ≥ 5 báo cáo từ ≥ 5 thiết bị |
| Số kịch bản đề xuất | 1 | Chỉ nhóm 1 đạt: nhóm 2 dưới ngưỡng 5 thiết bị; nhóm 3 trùng kịch bản "Giả danh ngân hàng / khóa tài khoản" đã có |
| `evidenceCount` trên thẻ | 6 | = M |

Khớp backlog SM-049 AC6: 15–25 báo cáo (18), 6–8 báo cáo cụm mới từ ≥ 5 thiết bị (6/6), 5–8 báo cáo lẻ tẻ (6).

### 4.6 Hành vi trang điều khiển (cảnh 8)

> **v1.1 (chốt BUG-E4-05)**: câu chữ trang điều khiển lấy **theo design [demo-screens.md](../../design/demo-screens.md) §8.2** — bản đã implement trong `apps/web/src/ControlPage.tsx` và có test. Các câu in đậm dưới đây là nguyên văn đã chốt (thay bản v1.0); kiểu chữ, màu, kích thước theo design §8.2.

- Khu agent đặt **dưới** khu tín hiệu cuộc gọi (nhóm "Cảnh 8"), tiêu đề **"Cảnh 8 · Luồng agent phát hiện kịch bản mới"**. Ngay dưới tiêu đề là dải cố định **"MÔ PHỎNG — kết quả dựng sẵn theo kịch bản"** (hiện ở mọi trạng thái, kể cả chưa chạy; không có nút tắt) và dòng **"Không có AI nào đang chạy: không gọi LLM, không gửi dữ liệu ra khỏi máy này."**
- Nút **"Chạy agent (mô phỏng)"**: gọi `bus.demo.runAgent()`. Trong lúc phát: chữ nút đổi thành **"Đang phát lại bước i/4…"** và vô hiệu. Sau bước 4: **"Đã chạy · bấm Reset để chạy lại"**, vẫn vô hiệu tới khi Reset (D-055-6, tránh phát lại 4 bước trước khán giả).
- Dòng trạng thái dưới nút: **"Chưa chạy. 4 bước, khoảng 12 giây."** (số giây tính từ `DEFAULT_AGENT_STEP_MS`; design §8.2 còn ghi "khoảng 8 giây" — xem L7) → **"Đang phát lại kịch bản dựng sẵn."** → **"Xong 4/4 sau x,x giây."** → sau Duyệt: **"Đã duyệt. Thẻ trên điện thoại chuyển sang 'đã kiểm duyệt'."**
- **Timeline**: luôn hiện 4 dòng; dòng chưa tới ghi "Chờ". Khi nhận `agent.step`: tiêu đề bước + `text`:
  1. **Thu thập** — Đọc 18 báo cáo chưa phân loại
  2. **Gom cụm** — Gom 3 nhóm; nhóm 1: 6 báo cáo từ 6 thiết bị — kèm danh sách **"Bằng chứng: 6 báo cáo giả, đã che"** (số = số dòng `evidence`) gồm 6 dòng `[MẪU GIẢ · BC-K0x] …`
  3. **Đặt tên** — Hoàn thuế giả qua ứng dụng lạ
  4. **Đề xuất** — Gửi đề xuất chờ kiểm duyệt
- Khối đề xuất (sau bước 4): chip **"Kịch bản mới · AI đề xuất · chờ kiểm duyệt"** / **"✓ Kịch bản mới · AI đề xuất · đã kiểm duyệt"** (cùng chữ với thẻ trên điện thoại), tên, dòng **"6 báo cáo bằng chứng · không phát cảnh báo · không đổi mức rủi ro của số/STK/link nào"**, dòng phụ khi chờ duyệt **"Bạn đang đóng vai người kiểm duyệt."**
- Nút **"Duyệt"**: chỉ bật khi `trending.proposals[0].status === 'AI_PROPOSED'` (lấy `id` từ sự kiện `trending`, không hardcode). Sau khi duyệt: **"✓ Đã duyệt"**, vô hiệu.
- Sự kiện `reset`: xóa timeline, bằng chứng, khối đề xuất; trạng thái nút về ban đầu; dải MÔ PHỎNG vẫn còn.
- Câu cấm (khớp demo-script cảnh 8): "AI đang phân tích", "agent vừa phát hiện", "kết quả thật", hoặc câu nào ngụ ý agent đang/đã chạy trên dữ liệu. Tên khu "Luồng agent phát hiện kịch bản mới" **được phép**: gọi tên luồng sản phẩm, luôn đi cùng dải MÔ PHỎNG và dòng "Không có AI nào đang chạy…".

### 4.7 Acceptance criteria

| # | Given / When / Then | Hiện trạng |
|---|---|---|
| **AC1** | **Given** đã Reset, **When** bấm "Chạy agent (mô phỏng)", **Then** timeline 4 bước phát lần lượt với text ở 4.6 và bước 4 xong ≤ 20 giây (mục tiêu 12 giây). Bấm lại khi đang phát không tạo lượt thứ hai. | Bus/server/core **[CÓ]** (`runAgent` bỏ qua khi đang chạy; 4 `agent.step`). Trang điều khiển **[THIẾU]** nút + timeline. Text bước **[MỘT PHẦN]** (giữ chỗ, số giống bản chốt nhưng chưa có corpus) |
| **AC2** | **Given** timeline xong, **Then** đúng 1 kịch bản đề xuất, kèm 6 báo cáo bằng chứng dạng `[MẪU GIẢ · BC-Kxx] …` (0 giá trị thô, 0 `deviceId`, 0 HMAC); N/K/M khớp `AGENT_CORPUS` (bảng 4.5, quyết định D-055-1). | **[MỘT PHẦN]** đúng 1 đề xuất + bằng chứng chỉ gửi tới `role: control` đã có; nội dung là giữ chỗ; seed không có báo cáo "Khác" (D-055-1) |
| **AC3** | **Given** bước 4 xong, **Then** ≤ 5 giây mọi máy đang mở tab "Hướng dẫn" thấy thẻ có chip **"Kịch bản mới · AI đề xuất · chờ kiểm duyệt"**, tên, 3 dấu hiệu, 3 hành động, "Dựa trên 6 báo cáo ẩn danh."; không hiện nội dung báo cáo; thẻ tách khỏi danh sách kịch bản đã kiểm duyệt; không popup/heads-up/cảnh báo nào. **When** bấm "Duyệt", **Then** ≤ 5 giây chip đổi thành **"Kịch bản mới · AI đề xuất · đã kiểm duyệt"** trên mọi máy. | Bus **[CÓ]** (`trending` sau bước 4; `approve` → `APPROVED`; không `alert`). Thẻ **[MỘT PHẦN]**: chip đang là "AI đề xuất · chờ kiểm duyệt" / "AI đề xuất · đã kiểm duyệt" — thiếu tiền tố "Kịch bản mới · "; thiếu tiêu đề phụ dấu hiệu/hành động (Should). Nút "Duyệt" **[THIẾU]** |
| **AC4** | **Given** timeline hoặc thẻ (trước và sau duyệt) đang hiện, **Then** chip "MÔ PHỎNG — kết quả dựng sẵn theo kịch bản" luôn thấy, không tắt được, đọc được trên máy chiếu. **When** Reset, **Then** timeline, thẻ và trạng thái duyệt biến mất trên mọi máy và chạy lại được AC1. | Thẻ **[CÓ]** chip; điện thoại tải lại `trending` khi `reset` **[CÓ]** (`useBusData`), core xóa đề xuất + hủy lượt chạy **[CÓ]**. Chip trên timeline + xóa timeline khi reset **[THIẾU]** |
| **AC5** | **Given** ngắt Internet, **When** chạy AC1–AC4, **Then** vẫn đạt; không API key/biến môi trường LLM; DevTools Network không có request ra ngoài localhost. | **[CÓ]** theo thiết kế (không có code gọi ra ngoài). QA kiểm khi tổng duyệt |
| **AC6** *(mới)* | **Given** mọi chuỗi bằng chứng, tên, dấu hiệu, hành động, **Then** `redact(s) === s`, không chứa tên tổ chức/thương hiệu thật, không chứa `seed-k-`. | **[THIẾU]** (test mới, mục 4.4) |

### 4.8 Privacy và chống lạm dụng
- Không dữ liệu nào rời laptop. Bằng chứng là câu giả đã che sẵn; điện thoại không nhận `evidence` (contract §8.9).
- Thẻ ở `AI_PROPOSED` không phát cảnh báo, không đổi mức rủi ro, không gắn cờ SĐT/STK/link nào; chỉ thành "đã kiểm duyệt" khi người (trang điều khiển đóng vai moderator) bấm Duyệt.
- Quy tắc sản phẩm được tôn trọng trong dữ liệu dựng sẵn: cụm chỉ được đề xuất khi ≥ 5 báo cáo từ ≥ 5 thiết bị khác nhau (nhóm 2 bị loại vì dưới ngưỡng), không đề xuất trùng kịch bản đã có (nhóm 3).
- Agent thật sau demo: chỉ dữ liệu đã ẩn danh; đồng ý + DPA + đánh giá chuyển dữ liệu ra nước ngoài theo Nghị định 13/2023 (Q-AI2); thiết kế chống injection ở backlog SM-055 phần v0.3.

---

## 5. SM-056 — Deepfake giọng nói: interface + mô phỏng có nhãn (Jira SM-21)

### 5.1 Mục tiêu
Có sẵn chỗ cắm mô hình deepfake thật (interface `DeepfakeDetector`), và trong cảnh 7 cho thấy giọng tổng hợp là **một tín hiệu** đi vào đánh giá hành vi — luôn có nhãn MÔ PHỎNG, không khẳng định "đây là deepfake".

### 5.2 Phạm vi
**IN**: interface + `SimulatedDeepfakeDetector` trong `apps/web` (contract §8 điểm 11: FE cài, chạy trên client); nút "Tín hiệu: giọng tổng hợp" trên trang điều khiển; dòng chỉ báo + chip "MÔ PHỎNG" trên màn đang gọi và trong lớp đỏ; điểm vào SM-057 qua `DEEPFAKE_SCORE`.
**OUT**: mô hình DL thật, ghi âm, truy cập micro, phân tích video, công bố độ chính xác (POST-DEMO SM-030); chỉ báo "giọng thật"/"an toàn"; ghi chú kỹ thuật AC4 **không** chặn freeze (tài liệu, làm sau 14:00 được).

### 5.3 Interface và hằng số — **CHỐT**

```ts
// apps/web/src/behavior/deepfake.ts — contract §6 DeepfakeDetector.
export interface DeepfakeResult {
  score: number;      // 0..1
  label: string;      // 'Giọng nói: có dấu hiệu tổng hợp' (DEEPFAKE_LABEL)
  modelId: string;    // 'simulated-v0'
  simulated: boolean; // true → UI must show "MÔ PHỎNG"
}
export interface DeepfakeDetector { analyze(chunk: unknown): Promise<DeepfakeResult> }

/** Fixed simulated score sent by the control page button (D-056-1). */
export const SIMULATED_DEEPFAKE_SCORE = 0.9;
/** Below this the UI shows nothing: never claim a voice is genuine. */
export const DEEPFAKE_SHOW_THRESHOLD = 0.5;
export const SIMULATED_DEEPFAKE_MODEL_ID = 'simulated-v0';
/** v1.1: matches the code; the UI appends the percentage: "Giọng nói: có dấu hiệu tổng hợp (90%)" (formatDeepfake). */
export const DEEPFAKE_LABEL = 'Giọng nói: có dấu hiệu tổng hợp';
```

Luồng: trang điều khiển gửi `bus.demo.signal(target, { callId, code: 'DEEPFAKE_SCORE', value: SIMULATED_DEEPFAKE_SCORE })` → máy B nhận `call.signal` (đã vào `call.signals`, SM-057 tự cộng điểm) → máy B gọi `SimulatedDeepfakeDetector.analyze(signal)` → trả `{ score: value (chặn 0..1), label: 'Giọng nói: có dấu hiệu tổng hợp', modelId: 'simulated-v0', simulated: true }` → UI hiển thị `label` + ` (90%)` (`formatDeepfake`) kèm chip MÔ PHỎNG. Không thêm sự kiện bus mới, không đổi contract.

### 5.4 Acceptance criteria

| # | Given / When / Then | Hiện trạng |
|---|---|---|
| **AC1** | **Given** đang trong cuộc gọi (đã Nghe), **When** bấm "Tín hiệu: giọng tổng hợp", **Then** ≤ 2 giây màn cuộc gọi hiện dòng **"Giọng nói: có dấu hiệu tổng hợp (90%)"** với chip **"MÔ PHỎNG"** ngay cạnh, đọc được trên máy chiếu. Nếu lớp đỏ đang mở, dòng + chip hiện **trong lớp đỏ** (ngay trên dòng "Đánh giá hành vi (luật v0) · Tín hiệu cuộc gọi: mô phỏng"). | **[THIẾU]** |
| **AC2** | **Given** kết quả `simulated: true`, **Then** chip "MÔ PHỎNG" luôn hiện; không cấu hình/prop nào tắt được. **Given** `score < 0.5`, **Then** không hiện gì (không bao giờ hiện "giọng thật"). | **[THIẾU]** |
| **AC3** | **Given** SM-057, **Then** điểm deepfake vào `BehaviorRiskModel` như `DEEPFAKE_SCORE` với trọng số 30 × value (0,9 → 27 điểm); lý do "Giọng nói có dấu hiệu tổng hợp (mô phỏng)". | **[MỘT PHẦN]** trọng số + lý do + test "scam 3" đã có; chưa có đường phát tín hiệu (nút) |
| **AC4** | Ghi chú kỹ thuật ngắn (owner AI) trong `prototype/docs/architecture/`: interface, cách thay mô hình thật, ứng viên anti-spoofing (ASVspoof) cần kiểm license + độ chính xác tiếng Việt trước khi nêu đối ngoại. | **[THIẾU]** — không chặn freeze |
| **AC5** *(mới)* | **Given** trang điều khiển, **Then** nút "Tín hiệu: giọng tổng hợp" vô hiệu khi chưa có cuộc gọi (như nút tín hiệu khác); bấm nhiều lần không cộng thêm điểm (SM-057 tính mỗi mã 1 lần). Reset xóa chỉ báo. | **[THIẾU]** nút; hành vi không cộng dồn **[CÓ]** trong model; xóa khi Reset **[CÓ]** vì nằm trong state cuộc gọi |

### 5.5 Privacy và chống lạm dụng
- Demo không ghi âm, không truy cập micro; "chunk" là mã tín hiệu mô phỏng.
- Điểm deepfake chỉ là một tín hiệu: một mình nó không bao giờ gây cảnh báo (15 + 27 = 42 < 50), cộng thêm một từ khóa bất kỳ cũng không tới `DANGER` (tối đa 15 + 27 + 35 = 77). Không tự gắn cờ số.
- Câu chữ: "Giọng nói: có dấu hiệu tổng hợp" (v1.1, khớp `DEEPFAKE_LABEL`), không dùng "deepfake", "giả mạo", "giọng thật".
- Sản phẩm thật: phân tích trên thiết bị, không lưu audio, cần đồng ý rõ ràng + đánh giá pháp lý (Q-AI3).

---

## 6. Câu chữ UI chốt (nguyên văn)

| Vị trí | Câu chữ | Hiện trạng |
|---|---|---|
| Màn gọi — banner WARN/DANGER, tiêu đề | Cuộc gọi có dấu hiệu lừa đảo | [CÓ] |
| Màn gọi — nhãn dưới banner và trong lớp đỏ | Đánh giá hành vi (luật v0) · Tín hiệu cuộc gọi: mô phỏng | [CÓ] |
| Lớp đỏ — tiêu đề | Có thể bạn đang bị lừa đảo | [CÓ] |
| Lớp đỏ — 3 hành động | Không chuyển tiền khi chưa xác minh người nhận · Không cung cấp OTP/mật khẩu · Tự liên hệ tổ chức qua kênh chính thức (`GENERAL_ADVICE`, PO duyệt dùng cho lớp đỏ — D-057-3) | [CÓ] |
| Lớp đỏ — nút | Kết thúc cuộc gọi / Tôi hiểu, tiếp tục | [CÓ] |
| Lý do (10 câu) | Bảng 3.3 | [CÓ] |
| Chỉ báo giọng nói | Giọng nói: có dấu hiệu tổng hợp (90%) (`DEEPFAKE_LABEL` + điểm) | [CÓ] (QA 11/12) |
| Chip cạnh chỉ báo giọng nói | MÔ PHỎNG | [CÓ] (QA 11/12; bố cục: BUG-E4-01, BUG-E4-03) |
| Trang điều khiển — nút deepfake | Tín hiệu: giọng tổng hợp (dòng phụ: mô phỏng · điểm 90% [· đã gửi]) | [CÓ] (QA 11/12) |
| Trang điều khiển — nút tín hiệu | Kịch bản lừa đảo: tín hiệu tiếp theo (i/3) · Kịch bản vô hại: tín hiệu tiếp theo (i/1) | [CÓ] (D-057-2 đã làm, QA 11/12) |
| Trang điều khiển — tiêu đề khu agent | Cảnh 8 · Luồng agent phát hiện kịch bản mới | [CÓ] — v1.1 theo design §8.2 (BUG-E4-05) |
| Trang điều khiển — chip | MÔ PHỎNG — kết quả dựng sẵn theo kịch bản | [CÓ] (khi cuộn tới Duyệt ở 960 × 1000 thì ra khỏi màn: BUG-E4-06) |
| Trang điều khiển — dòng dưới chip | Không có AI nào đang chạy: không gọi LLM, không gửi dữ liệu ra khỏi máy này. | [CÓ] — v1.1 theo design §8.2 |
| Trang điều khiển — nút chạy | Chạy agent (mô phỏng) → Đang phát lại bước i/4… → Đã chạy · bấm Reset để chạy lại | [CÓ] — v1.1 theo design §8.2 (BUG-E4-05) |
| Trang điều khiển — dòng trạng thái | Chưa chạy. 4 bước, khoảng 12 giây. → Đang phát lại kịch bản dựng sẵn. → Xong 4/4 sau x,x giây. → Đã duyệt. Thẻ trên điện thoại chuyển sang 'đã kiểm duyệt'. | [CÓ] — v1.1 theo design §8.2 (design ghi "8 giây", code tính 12: L7) |
| Trang điều khiển — tiêu đề 4 bước | Thu thập · Gom cụm · Đặt tên · Đề xuất | [CÓ] (QA 11/12) |
| Trang điều khiển — danh sách bằng chứng | Bằng chứng: 6 báo cáo giả, đã che | [CÓ] — v1.1 theo design §8.2 (BUG-E4-05) |
| Trang điều khiển — nút duyệt | Duyệt → ✓ Đã duyệt | [CÓ] — v1.1 theo design §8.2 |
| Thẻ đề xuất — chip trạng thái | Kịch bản mới · AI đề xuất · chờ kiểm duyệt / ✓ Kịch bản mới · AI đề xuất · đã kiểm duyệt | [CÓ] (dấu "✓ " theo design §8.3; QA 11/12) |
| Thẻ đề xuất — chip trung thực | MÔ PHỎNG — kết quả dựng sẵn theo kịch bản | [CÓ] |
| Thẻ đề xuất — dòng nguồn | Dựa trên 6 báo cáo ẩn danh (dữ liệu giả). | [CÓ] (theo design §8.3) |
| Thẻ đề xuất — tiêu đề phụ (Should) | Dấu hiệu nhận biết / Nên làm | [CÓ] |
| Thẻ đề xuất — dòng trạng thái (Should) | Chờ duyệt: Chưa dùng để cảnh báo — đang chờ người kiểm duyệt. / Đã duyệt: Đã qua người kiểm duyệt. Không số nào bị gắn cờ chỉ vì AI. | [CÓ] (theo design §8.3) |

Không dùng ở bất kỳ màn nào của E4: "deepfake" (trên màn điện thoại), "AI đang phân tích", "agent vừa phát hiện", "phát hiện deepfake" (v1.1: thay chữ "phát hiện" đứng riêng — tên luồng "Luồng agent phát hiện kịch bản mới" trên trang điều khiển được phép, xem 4.6), "kết quả thật", "an toàn", "giọng thật", "đã xác minh", tên tổ chức/thương hiệu thật.

## 7. Quyết định PO (trả lời contract §9.3, §9.7 và câu hỏi mở của E4)

| ID | Câu hỏi | Quyết định | Lý do (ít rủi ro cho freeze) |
|---|---|---|---|
| **D-057-1** | Trọng số, ngưỡng, `reasons` (contract §9.7) | **Duyệt nguyên** `DEFAULT_BEHAVIOR_CONFIG` (WARN 50, DANGER 80) và 10 câu `REASON` (bảng 3.3) | Đã đạt AC1–AC3, có test; không đổi code |
| **D-057-2** | `SCAM_SCRIPT` có giữ `KW_INSTALL_APP`? | **Bỏ** (kịch bản = 3 tín hiệu, khớp bản in cho người hỗ trợ). Không kịp thì giữ, không chặn demo | Tín hiệu 4 không đổi gì trên màn; 1 dòng code, không test nào phụ thuộc |
| **D-057-3** | 3 hành động trong lớp đỏ (`GENERAL_ADVICE`, contract §9.2) | **Duyệt** dùng `GENERAL_ADVICE` nguyên văn cho lớp đỏ SM-054B. Nội dung `GENERAL_ADVICE` cho `UNKNOWN`/`OTHER` ở tra cứu: cũng duyệt cho demo | Câu trung lập, đúng ngữ cảnh; không đổi code |
| **D-057-4** | Vô hại "không vượt WARN" hay "OK"? | **OK (< 50)**, thống nhất SM-054 AC7; siết test "harmless 1" | Code đã đạt (25 điểm) |
| **D-056-1** | Điểm deepfake mô phỏng bao nhiêu? | **0,9 → hiển thị "90%"**, hằng `SIMULATED_DEEPFAKE_SCORE` | Khớp test "scam 3" và contract §8 điểm 4; có chip MÔ PHỎNG ngay cạnh nên không đọc như độ chính xác |
| **D-056-2** | Trọng số `DEEPFAKE_SCORE` | **Giữ 30 × value** (27 điểm) | Một mình không gây cảnh báo; khi vào lớp đỏ thì lý do giọng nói hiện ra → thấy được AC3; không đổi code |
| **D-056-3** | Nút "Tín hiệu: giọng tổng hợp" hoạt động thế nào? | Gửi `call.signal` `DEEPFAKE_SCORE` value 0,9 qua `bus.demo.signal` tới cuộc gọi đang có; máy B chạy `SimulatedDeepfakeDetector` và hiện chỉ báo; SM-057 tự cộng điểm. Không thêm sự kiện/endpoint | Dùng lại đường tín hiệu sẵn có, 0 thay đổi contract |
| **D-056-4** | Bấm giọng tổng hợp lúc nào trong cảnh 7? | **Sau tín hiệu 3** (lớp đỏ đã mở): chỉ báo hiện trong lớp đỏ, lý do cập nhật. **Không** bấm trước tín hiệu 3 (sẽ làm `DANGER` đến sớm ở bước giọng nói: 65 + 27 = 92) | Giữ nguyên nhịp AC1 của SM-057 (vàng ở 2, đỏ ở 3) |
| **D-056-5** | Chỉ báo có hiện khi điểm thấp? | Không: `score < 0.5` → không hiện gì | Không bao giờ khẳng định "giọng thật" |
| **D-055-1** | Seed không có báo cáo "Khác" — làm sao N/K/M khớp? | Bộ 18 báo cáo dựng sẵn nằm trong `agent.ts` (`AGENT_CORPUS`), **không** ghi vào store; N/K/M khớp corpus (bảng 4.5); số liệu được nói rõ là dựng sẵn | Không đụng store, fixtures, stats, pii-scan trước freeze |
| **D-055-2** | Giữ báo cáo prompt injection? | **Bỏ** cho demo | Không gọi LLM |
| **D-055-3** | Nhịp bước | 3 giây/bước (xong ở 12 giây); đổi được về 2 giây nếu vỡ test | Người thuyết trình đọc kịp; vẫn ≤ 20 giây |
| **D-055-4** | Nội dung kịch bản đề xuất (contract §9.3) | Mục 4.4 (tên giữ nguyên "Hoàn thuế giả qua ứng dụng lạ"; dấu hiệu, hành động, 6 bằng chứng mới) | Chủ đề giữ như giữ chỗ, chỉ thay câu chữ |
| **D-055-5** | Thẻ sau khi duyệt nằm ở đâu? | Giữ vị trí hiện tại (đầu tab "Hướng dẫn", tách khỏi danh sách kịch bản), chỉ đổi chip sang "đã kiểm duyệt"; **không** trộn vào danh sách 5 kịch bản | Không đổi cấu trúc `Trending` hay sắp xếp |
| **D-055-6** | Trang điều khiển sau khi chạy xong | Nút chạy vô hiệu tới khi Reset | Tránh phát lại 4 bước trước khán giả (contract §8 điểm 9) |

## 8. Thứ tự bấm trên trang điều khiển (bản in cho người hỗ trợ, thay dòng "Phân vai" của demo-script)

1. Reset → Home Máy B.
2. (Cảnh 6) Gọi tới máy B từ SỐ-X → (bà Lan Từ chối).
3. (Cảnh 7) Gọi tới máy B từ SỐ-W → **chờ bà Lan bấm Nghe** → Kịch bản lừa đảo: tín hiệu tiếp theo ×3 theo lời kể (1 xưng cán bộ, 2 dặn giữ bí mật → banner vàng, 3 giục chuyển tiền → lớp đỏ) → **Tín hiệu: giọng tổng hợp** (tùy chọn, chỉ sau bước 3) → bà Lan bấm "Kết thúc cuộc gọi".
4. Trước cảnh 8: mở Scam Mesh → tab **Hướng dẫn** trên **cả Máy A và Máy B** (thẻ đề xuất chỉ nằm ở tab này).
5. (Cảnh 8) Chạy agent (mô phỏng) → đợi bước 4 + thẻ hiện trên 2 máy → (sau câu "AI chỉ đề xuất…") Duyệt.

## 9. Edge case

| # | Tình huống | Hành vi mong đợi |
|---|---|---|
| E1 | Bấm tín hiệu khi máy B chưa bấm Nghe | Tín hiệu bị bỏ qua (`useOs` chỉ nhận khi `phase = active`), bộ đếm trang điều khiển vẫn tăng → người hỗ trợ phải chờ Nghe. Không sửa trước freeze; ghi runbook |
| E2 | Bấm giọng tổng hợp trước tín hiệu 3 | `DANGER` đến ở bước giọng nói (92). Chấp nhận; người thuyết trình tiếp tục câu chuyện |
| E3 | Bấm giọng tổng hợp nhiều lần | Không cộng thêm; chỉ báo giữ nguyên |
| E4 | Giọng tổng hợp với cuộc gọi từ SỐ-X | Chỉ báo vẫn hiện (detector không phụ thuộc mức rủi ro); điểm hành vi không chạy (SM-057 AC7). Không dùng trong kịch bản |
| E5 | Bấm "Chạy agent" hai lần nhanh | Lần 2 bị bỏ qua (bus + nút vô hiệu) |
| E6 | Reset giữa lúc timeline đang phát | Lượt chạy bị hủy, timeline xóa, không đề xuất nào xuất hiện sau đó (`generation` trong store) |
| E7 | Đóng cửa sổ trang điều khiển giữa lúc phát (chế độ local) | Agent dừng (contract §8 điểm 9). Runbook: không đóng tab điều khiển |
| E8 | Máy đang ở tab khác khi thẻ đến | Thẻ không báo hiệu (đúng AC3: không cảnh báo); người hỗ trợ chuyển tab theo mục 8 bước 4 |
| E9 | Bấm Duyệt trước khi có đề xuất | Nút vô hiệu; nếu gọi được thì bus trả `INVALID_INPUT` field `id`, nhật ký ghi lỗi, không đổi gì |

## 10. Mâu thuẫn/lệch tài liệu cần cập nhật (không sửa trong task này)

| # | Lệch | Ai sửa |
|---|---|---|
| L1 | Contract §9.3 và §9.7 ghi "Chờ PO" | BE đánh dấu "Đã chốt — xem spec E4 §7" |
| L2 | Contract §8 điểm 9: nhịp "2/4/6/8 giây" | BE cập nhật nếu áp dụng D-055-3 |
| L3 | Backlog SM-055 AC2 "N, K, M khớp dữ liệu seed"; SM-049 AC6 nói báo cáo "Khác" nằm trong seed | PO cập nhật backlog theo D-055-1 (khớp `AGENT_CORPUS`) — **đã sửa v1.1** (backlog SM-055 AC2, SM-049 AC6) |
| L4 | Backlog SM-057 AC3 "không vượt WARN" vs SM-054 AC7 "không banner" | PO cập nhật theo D-057-4 — **đã sửa v1.1** (backlog SM-057 AC3) |
| L5 | Demo-script cảnh 7 viết "(3) … → (tùy chọn) giọng tổng hợp → lớp phủ đỏ" (đọc như giọng nói trước lớp đỏ) | PO sửa thứ tự theo D-056-4 và mục 8; thêm bước "mở tab Hướng dẫn trên 2 máy" trước cảnh 8 — **đã sửa v1.1** (demo-script v0.3.2) |
| L6 | Jira SM-20 còn subtask của bản v0.3 (SM-31, SM-38, SM-44 — LLM/endpoint/schema) | PM đối chiếu trạng thái; PO không sửa Jira trong task này |
| L7 | Design §8.2 dòng trạng thái idle ghi "khoảng 8 giây"; code tính 12 giây (3000 ms/bước, D-055-3) | Designer cập nhật design §8.2 (code đúng) |
| L8 | BUG-E4-05: spec v1.0 §4.6/§6 lệch câu chữ trang điều khiển với design §8.2/code | **Đã chốt v1.1**: theo design/code; spec sửa §4.6, §6. Không cần sửa code |

## 11. Việc còn thiếu theo vai trò (trước 14:00)

**BE (≈ 45 phút)**
1. Thay nội dung `packages/core/src/agent.ts` theo mục 4.4 (Must).
2. Test nhất quán corpus/bước/đề xuất + `redact(s) === s` (Should, mục 4.4).
3. Cập nhật contract §8.9, §9.3, §9.7 (sau freeze được).

**FE (≈ 3,5–4 giờ, theo thứ tự ưu tiên)**
1. SM-055: khu agent trên `ControlPage` — chip MÔ PHỎNG, nút "Chạy agent (mô phỏng)", timeline 4 bước (nghe `agent.step`), danh sách bằng chứng, nút "Duyệt" (nghe `trending`), xóa khi `reset` (≈ 2 giờ).
2. SM-055: `Guide.tsx` `ProposalCard` thêm tiền tố "Kịch bản mới · " cho chip trạng thái (≈ 5 phút); (Should) tiêu đề phụ + dòng "Chưa được kiểm duyệt, chưa dùng để cảnh báo."
3. SM-056: `apps/web/src/behavior/deepfake.ts` (mục 5.3) + nút "Tín hiệu: giọng tổng hợp" + chỉ báo trong màn gọi và lớp đỏ (≈ 1,5 giờ). Cắt nếu 12:30 chưa xong.
4. SM-057: bỏ `KW_INSTALL_APP` khỏi `SCAM_SCRIPT` (≈ 2 phút, Could).

**QA (≈ 2 giờ, sau merge)**
1. SM-057: đối chiếu bảng điểm 3.3 trên màn hình (local + server), lớp đỏ ≤ 2 giây, vô hại 0 banner; siết test "harmless 1" về `OK`.
2. SM-055: AC1–AC6, đo thời gian (≤ 20 giây, mục tiêu 12), thẻ trên 2 máy ≤ 5 giây, Duyệt ≤ 5 giây, đối chiếu N/K/M với bảng 4.5, test ngắt mạng + DevTools Network, Reset giữa chừng (E6), ảnh chụp nhãn trên máy chiếu.
3. SM-056: AC1–AC3, AC5; chip MÔ PHỎNG thấy được cả khi lớp đỏ mở.
4. Chạy `pnpm pii-scan` sau khi BE đổi `agent.ts`.

**AI owner**: ghi chú kỹ thuật SM-056 AC4 (sau freeze, trước tổng duyệt nếu kịp; không chặn demo).
**PM**: cập nhật trạng thái Jira SM-19/20/21 theo kết quả thật; quyết mốc cắt 12:30/13:15.
**PO**: sửa backlog (L3, L4) và demo-script (L5) sau khi spec được chấp nhận — **đã làm 11/12 ~09:45 (v1.1)**.

## 12. Câu hỏi mở

- **Q1 (FE)**: E1 — có muốn trang điều khiển chỉ tăng bộ đếm khi máy B đã Nghe? Cần thêm phản hồi qua bus → **không làm cho demo**; runbook dặn chờ Nghe.
- **Q2 (Designer)**: kích thước chip MÔ PHỎNG cạnh chỉ báo giọng nói khi nằm trong lớp đỏ (đề xuất: nền trắng chữ đỏ đậm, ≥ 13 px như các nhãn hiện có).
- **Q3 (Người dùng/PM)**: có chiếu trang điều khiển trong cảnh 8 không (demo-script nói "chiếu nhanh")? Nếu không chiếu, timeline chỉ để người thuyết trình đọc theo; chip MÔ PHỎNG trên thẻ điện thoại vẫn là nhãn chính cho khán giả.
