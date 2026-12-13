# Demo contract v0.1 — SignalBus, dữ liệu, sự kiện

> Trạng thái: **v0.1 — 2026-12-09 — khớp code đã implement, chờ FE xác nhận và PO duyệt §9**. Jira: [SM-30](https://quantmforwork.atlassian.net/browse/SM-30) (T-INFRA-1), [SM-7](https://quantmforwork.atlassian.net/browse/SM-7).
> Code: `packages/core/src` (domain), `apps/web/src/bus` (LocalSignalBus, RemoteSignalBus, helper Device), `apps/api/app.ts` (server). Kiểu và hành vi ở §2-§6 không đổi so với v0; v0.1 bổ sung §7 (API `packages/core` cho FE), §8 (trả lời 12 điểm FE hỏi), §9 (lệch/giả định cần PO duyệt) và §10 (thay đổi so với v0).
> Nguồn: [ADR-0002](../adr/0002-demo-3-day-stack.md), [backlog v0.3.1](../../product/backlog.md), [plan.md §4](../../pm/plan.md). Khi lệch với ADR-0002 thì theo tài liệu này (mức rủi ro dùng `UNKNOWN`, không dùng `SAFE`).

## 1. Nguyên tắc

- UI chỉ gọi interface `SignalBus`. Hai bản cài cùng hành vi: `LocalSignalBus` (BroadcastChannel + localStorage) và `RemoteSignalBus` (fetch + SSE). Chọn bằng `?mode=local|remote`, mặc định `local`.
- Giá trị thô (SĐT/STK/link) chỉ đi **vào** `lookup`/`report`. Không lưu, không log, không xuất hiện trong bất kỳ kết quả hay sự kiện nào.
- Chuẩn hóa, HMAC, mask, redact, chấm điểm, danh mục kịch bản nằm trong `packages/core`, dùng chung cho cả hai bản. HMAC ở bản local chỉ để minh họa.
- Thời gian là epoch milliseconds (mọi cửa sổ chạy trên cùng một laptop).

## 2. Kiểu dữ liệu

```ts
export type IndicatorType = 'phone' | 'bank' | 'url';
export type RiskLevel = 'UNKNOWN' | 'SUSPICIOUS' | 'HIGH_RISK';
export type ScenarioId =
  | 'IMPERSONATE_POLICE' | 'INVESTMENT' | 'TASK_JOB'
  | 'IMPERSONATE_BANK' | 'ONLINE_SHOPPING' | 'OTHER';
export type CountRange = '0' | '1-2' | '3-10' | '>10';

export interface Device {
  deviceId: string;            // ngẫu nhiên, sinh ở client
  slot: string;                // từ ?device=A|B
  role: 'phone' | 'control';   // trang điều khiển không được tính vào presence
}

export interface LookupResult {
  type: IndicatorType;
  masked: string;              // "09x xxx x678" | "xxxx4321" | "fake-bank.example"
  level: RiskLevel;
  reportCount: CountRange;     // không trả số chính xác
  scenarioId: ScenarioId | null;
  lastReportedAt: number | null;
  advice: string[];            // 3 hành động theo kịch bản; lời khuyên chung nếu UNKNOWN
}

export interface ReportInput {
  type: IndicatorType;
  value: string;
  scenarioId: ScenarioId;
  description?: string;        // <= 500 ký tự; không lưu, không phát
}

export interface ReportResult {
  status: 'accepted' | 'duplicate';  // duplicate: thiết bị này đã báo cáo giá trị này
  masked: string;
  hashPrefix: string;          // 8 ký tự hex, chỉ để minh họa ẩn danh
  level: RiskLevel;
  notifiedDevices: number;     // số điện thoại khác đang mở nhận cảnh báo; 0 nếu không phát
}

export interface Alert {
  id: string;
  type: IndicatorType;
  masked: string;
  scenarioId: ScenarioId;
  level: 'HIGH_RISK';
  advice: string[];
  createdAt: number;           // thời điểm báo cáo kích hoạt; dùng cho "nhận sau x,x giây"
}

export interface ScenarioTrend {
  scenarioId: ScenarioId;      // 5 kịch bản, không gồm OTHER
  count24h: number;
  direction: 'up' | 'flat';
  spreading: boolean;          // vượt ngưỡng N báo cáo / 1 giờ
}

export interface AiProposal {  // SM-055, dựng sẵn
  id: string;
  name: string;
  signs: string[];             // 3
  advice: string[];            // 3
  evidenceCount: number;       // >= 5
  status: 'AI_PROPOSED' | 'APPROVED';
  modelId: string;
  simulated: true;
}

export interface Trending {
  scenarios: ScenarioTrend[];  // sắp theo count24h giảm dần
  proposals: AiProposal[];     // hiển thị tách khỏi scenarios
}

export interface AgentStep {
  step: 1 | 2 | 3 | 4;         // thu thập, gom cụm, đặt tên, đề xuất
  text: string;
  evidence?: string[];         // báo cáo giả đã redact, chỉ cho trang điều khiển
  simulated: true;
}

export interface IncomingCall {
  callId: string;
  masked: string;
  level: RiskLevel;            // mức tại thời điểm gọi
  scenarioId: ScenarioId | null;
}

export type SignalCode =
  | 'UNKNOWN_CALLER' | 'NUMBER_RISK_LEVEL' | 'LONG_CALL'
  | 'KW_AUTHORITY_THREAT' | 'KW_SECRECY' | 'KW_MONEY_TRANSFER_URGENT'
  | 'KW_INSTALL_APP' | 'KW_OTP_REQUEST' | 'SCENARIO_MATCH' | 'DEEPFAKE_SCORE';

export interface CallSignal {
  callId: string;
  code: SignalCode;
  value?: number;              // DEEPFAKE_SCORE: 0..1; NUMBER_RISK_LEVEL: 0..2
}
```

## 3. Interface SignalBus

```ts
export type BusEvent =
  | { type: 'alert'; alert: Alert; popup: boolean }  // popup=false cho thiết bị vừa gửi báo cáo
  | { type: 'trending'; trending: Trending }
  | { type: 'presence'; phones: number }
  | { type: 'agent.step'; step: AgentStep }
  | { type: 'call.incoming'; call: IncomingCall }
  | { type: 'call.signal'; signal: CallSignal }
  | { type: 'reset' };                               // xóa state phía client rồi tải lại

export interface SignalBus {
  lookup(type: IndicatorType, value: string): Promise<LookupResult>;
  report(input: ReportInput): Promise<ReportResult>;
  alerts(): Promise<Alert[]>;                        // 24h gần nhất, mới nhất trước
  trending(): Promise<Trending>;
  subscribe(handler: (e: BusEvent) => void): () => void;  // trả về hàm hủy
  close(): void;
  demo: DemoControls;
}

export interface DemoControls {                      // chỉ trang điều khiển dùng
  reset(): Promise<void>;
  simulateReport(key: 'X'): Promise<ReportResult>;   // báo cáo từ một thiết bị seed mới
  call(targetSlot: string, caller: 'X' | 'W'): Promise<{ callId: string }>;
  signal(targetSlot: string, signal: CallSignal): Promise<void>;
  runAgent(): Promise<void>;                         // đang chạy thì bỏ qua
  approveProposal(id: string): Promise<void>;
}

export function createSignalBus(device: Device, mode: 'local' | 'remote'): SignalBus;
```

Lỗi: Promise reject với `{ code: 'INVALID_VALUE' | 'INVALID_INPUT' | 'DEMO_DISABLED' | 'UNAVAILABLE'; field?: string }`. Thông báo lỗi không chứa giá trị đã nhập.

## 4. Quy tắc hành vi (cả hai bản)

| # | Quy tắc | AC |
|---|---|---|
| 1 | 0 thiết bị → `UNKNOWN`; 1–2 → `SUSPICIOUS`; >= 3 → `HIGH_RISK`. Mỗi `deviceId` tính 1 lần cho mỗi giá trị. | SM-045, SM-043 AC4 |
| 2 | `alert` phát đúng 1 lần, khi giá trị **chuyển lên** `HIGH_RISK`. | SM-045 AC1–AC2 |
| 3 | Thiết bị gửi báo cáo kích hoạt vẫn có cảnh báo trong `alerts()` nhưng không popup. | SM-046 |
| 4 | Sau mỗi báo cáo `accepted` có kịch bản khác `OTHER` → phát `trending`. | SM-047 AC2 |
| 5 | Sau khi nối lại, client gọi `alerts()` + `trending()` và khử trùng theo `Alert.id`. Cảnh báo bù không popup lại nếu đã nhận. | SM-046 AC4 |
| 6 | `reset` đưa dữ liệu, cảnh báo, đề xuất AI, cuộc gọi về seed; phát `reset`; <= 10 giây. | SM-049 AC2, AC5 |
| 7 | `call.*` chỉ giao cho điện thoại có `slot` khớp. | SM-048 AC1 |
| 8 | `runAgent` phát 4 `agent.step` (xong trong <= 20 giây), sau đó `trending` có 1 đề xuất `AI_PROPOSED`. `approveProposal` đổi thành `APPROVED` và phát `trending`. Không phát `alert`, không đổi mức rủi ro. Không gọi LLM. | SM-055 AC1–AC4 |

`deviceId` lưu ở localStorage theo slot (`sm.deviceId.<slot>`), để cửa sổ A và B trong cùng một trình duyệt là hai thiết bị. Chế độ local yêu cầu mọi cửa sổ cùng origin, cùng profile (không dùng cửa sổ ẩn danh).

## 5. Bản remote — HTTP + SSE

Cùng origin, JSON. Thiết bị gửi header `X-Device-Id`. Giá trị thô không nằm trên URL (tránh lọt vào access log), nên lookup dùng `POST`, khác ADR-0002.

| Method | Body / query | Trả về |
|---|---|---|
| `POST /api/lookup` | `{ type, value }` | `LookupResult` |
| `POST /api/reports` | `ReportInput` | `ReportResult` |
| `GET /api/alerts` | — | `Alert[]` |
| `GET /api/trending` | — | `Trending` |
| `GET /api/stream` | `?deviceId=&slot=&role=` | SSE |
| `POST /api/demo/reset` | — | `204` |
| `POST /api/demo/simulate-report` | `{ key }` | `ReportResult` |
| `POST /api/demo/call` | `{ targetSlot, caller }` | `{ callId }` |
| `POST /api/demo/signal` | `{ targetSlot, signal }` | `204` |
| `POST /api/demo/agent/run` | — | `202` |
| `POST /api/demo/agent/approve` | `{ id }` | `204` |

- `/api/demo/*` chỉ bật khi `DEMO_MODE=1`, ngược lại `403 DEMO_DISABLED`.
- Lỗi: `400`/`403`/`500` với body `{ code, field? }`.
- SSE: `event:` = `BusEvent.type`, `data:` = JSON của cả `BusEvent`; sự kiện `alert` có `id:`; heartbeat 15 giây.
- Presence: số kết nối SSE `role=phone` (đếm theo `deviceId`). Bản local: heartbeat 2 giây, hết hạn sau 5 giây.

## 6. Chạy trên client, không qua bus

Cảnh báo trong app hay ngoài app (`foregroundApp`) do FE quyết định. Điểm hành vi và deepfake tính trên client; bus chỉ chuyển **mã tín hiệu mô phỏng** từ trang điều khiển tới máy B (ở chế độ remote mã này đi qua server localhost, không lưu, không log).

```ts
export interface BehaviorRiskModel {
  score(signals: CallSignal[]): {
    score: number;             // 0..100; WARN >= 50, DANGER >= 80 (cấu hình được)
    level: 'OK' | 'WARN' | 'DANGER';
    reasons: string[];         // tối đa 3, tiếng Việt
    modelId: string;           // "behavior-rules-v0"
    simulated: boolean;
  };
}

export interface DeepfakeDetector {
  analyze(chunk: unknown): Promise<{
    score: number;             // 0..1
    label: string;
    modelId: string;           // "simulated-v0"
    simulated: boolean;        // true → UI bắt buộc hiện "MÔ PHỎNG"
  }>;
}
```

## 7. API `packages/core` dành cho FE

Import từ `@scam-mesh/core`. FE **không** viết lại các hàm này. Không có hàm async nào cần pepper: HMAC chỉ nằm trong bus.

| Nhóm | Export | Ghi chú |
|---|---|---|
| Validate + chuẩn hóa | `normalizeIndicator(type, value): string` | Ném `BusError` nếu sai. Phone → E.164 (`+84900000001`); bank → bỏ khoảng trắng/gạch, 6-19 chữ số; url → `host[:port]/path`, bỏ scheme, user:pass, query, fragment. Giá trị > 2048 ký tự bị từ chối. Cũng có `normalizePhone`, `normalizeBank`, `normalizeUrl`. |
| Mask | `maskIndicator(type, normalized): string` | Nhận giá trị **đã chuẩn hóa**. Phone VN: `09x xxx x001`; phone ngoài VN: `xxxxxxxx100`; bank: `xxxx4321`; url: chỉ hostname (`fake-bank.example`). Ví dụ: `maskIndicator('phone', normalizeIndicator('phone', v))`. |
| Redact | `redact(text): string` | Thay email, link, SĐT, STK trong văn bản tự do bằng `[EMAIL]`, `[LINK]`, `[SĐT]`, `[STK]`. Bắt domain trần chỉ với một số TLD thường gặp; **không** che tên người, địa chỉ. Dùng cho hiển thị bằng chứng mẫu, không thay cho việc không lưu `description`. |
| Kịch bản | `SCENARIOS`, `SCENARIO_IDS`, `TREND_SCENARIOS`, `GENERAL_ADVICE`, `adviceFor(scenarioId \| null)` | `SCENARIOS[id]` = `{ name, signs: string[3], advice: string[3] }` cho 5 kịch bản (không có `OTHER`). `SCENARIO_IDS` gồm cả `OTHER` (dùng cho dropdown báo cáo); `TREND_SCENARIOS` không gồm `OTHER`. `adviceFor` trả bản sao 3 hành động; `null`/`OTHER` → `GENERAL_ADVICE`. |
| Chấm điểm | `score(n)`, `countRange(n)`, `DEFAULT_THRESHOLDS` (`suspicious: 1`, `highRisk: 3`) | FE chỉ cần khi dựng giao diện thử; mức rủi ro thật luôn lấy từ `LookupResult.level`. |
| Dữ liệu demo | `DEMO_CALLERS` (`X`, `W`) | SĐT **giả** (xem §9.4). |
| Lỗi | `BusError` (`code`, `field?`) | `message` chỉ là mã, không chứa giá trị nhập. |

Danh mục kịch bản (nội dung từ backlog §5) gồm: `IMPERSONATE_POLICE` "Giả danh công an / cơ quan nhà nước", `INVESTMENT` "Đầu tư / tiền ảo / chứng khoán", `TASK_JOB` "Việc làm online / làm nhiệm vụ", `IMPERSONATE_BANK` "Giả danh ngân hàng / khóa tài khoản", `ONLINE_SHOPPING` "Mua bán online / đặt cọc". Nguồn đúng là `packages/core/src/scenarios.ts`; không chép lại sang FE. `OTHER` chưa có tên hiển thị trong core (chờ designer/PO đặt tên, ví dụ "Khác").

Helper Device (`apps/web/src/bus`, mới trong v0.1):

```ts
createDevice(slot: string, role: 'phone' | 'control' = 'phone', storage?): Device
deviceFromUrl(role: 'phone' | 'control', search = location.search, storage?): Device  // đọc ?device=A|B
```

`slot` khớp `/^[A-Za-z0-9_-]{1,16}$/`, sai thì ném `INVALID_INPUT` với `field: 'slot'`. Trang điều khiển không có `?device=` dùng slot `control`; trang điện thoại thiếu `?device=` bị ném lỗi (FE tự chọn mặc định nếu muốn). Cách dùng: `createSignalBus(deviceFromUrl('phone'))`.

## 8. Trả lời 12 điểm FE hỏi khi xác nhận contract

**(1) API `packages/core` cho FE.** Xem §7. Validate = gọi `normalizeIndicator` trong try/catch (ném `INVALID_VALUE` field `value`, hoặc `INVALID_INPUT` field `type` nếu `type` lạ). Mask = `maskIndicator` trên giá trị đã chuẩn hóa. Redact = `redact`. Danh mục = `SCENARIOS` (tên, 3 `signs`, 3 `advice`). Validate phía FE chỉ để báo lỗi sớm; `lookup`/`report` luôn validate lại.

**(2) Điền sẵn form báo cáo sau cuộc gọi khi chỉ có `masked`.** Không khôi phục được số từ `masked` và bus **cố ý không** chuyển số thô trong `IncomingCall` (§1). Điền sẵn được: `type = 'phone'` và `scenarioId = call.scenarioId` (nếu `null` thì để người dùng chọn). `masked` hiển thị chỉ đọc. Hai cách lấy giá trị để gửi `report`:
- Người dùng nhập lại số; FE kiểm `maskIndicator('phone', normalizeIndicator('phone', input)) === call.masked` để chặn nhập nhầm số khác.
- Chỉ cho demo: vì hai số gọi là số giả công khai trong core, FE có thể tìm khóa `k` trong `DEMO_CALLERS` mà mask khớp `call.masked` rồi dùng `DEMO_CALLERS[k]` làm nút "Dùng số đang gọi". Không cần đổi contract. Sản phẩm thật dùng số từ hệ điều hành trên máy, không qua bus. Cách dùng nút này trong demo: chờ PO (§9.5).

**(3) Bù cảnh báo khi nối lại: bus làm gì, popup ra sao.** Chỉ bản **remote** có nối lại. Mỗi lần stream SSE kết nối thành công (kể cả lần đầu), bus tự gọi `alerts()` + `trending()`, và:
- với mỗi alert **chưa gặp** (khử trùng theo `Alert.id`, cũ nhất trước) và có `createdAt` >= thời điểm tạo bus: phát `{ type: 'alert', alert, popup }` với `popup = true`, trừ khi alert do chính thiết bị này kích hoạt (`popup = false`);
- alert có `createdAt` < thời điểm tạo bus coi là lịch sử, bus **không** phát; FE đọc qua `alerts()` khi mở màn hình;
- khi nối **lại** (không phải lần đầu) phát thêm một `trending` mới nhất. Server cũng phát `presence` khi có kết nối mới.
Bản **local** không có khái niệm nối lại (BroadcastChannel cùng máy) và không bù: cửa sổ vừa tải lại phải tự gọi `alerts()` + `trending()`. Sự kiện bù **không có cờ nào** phân biệt với sự kiện thường. Cách hiển thị khi bù nhiều cảnh báo cùng lúc (mỗi cái một popup, xếp chồng, hay gộp một popup "bạn bỏ lỡ N cảnh báo"): chờ PO/designer (§9.6). FE vẫn nên khử trùng theo `Alert.id` khi tự trộn danh sách `alerts()` với sự kiện, vì thứ tự giữa phản hồi HTTP của `report` và sự kiện `alert` không được đảm bảo.

**(4) Vòng đời cuộc gọi.** Bus chỉ có `call.incoming` và `call.signal`, **không có `call.end`**. Trạng thái `ringing → answered/declined → ended` do FE giữ (nhấn nghe/từ chối/cúp máy, hoặc hết kịch bản). Hệ quả:
- `call.incoming` mới trong lúc đang có cuộc gọi: bus không chặn; FE quyết định thay thế hay bỏ qua (đề xuất: thay thế, chờ PO §9.6).
- `call.signal` có `callId` khác cuộc gọi hiện tại (hoặc đến khi không có cuộc gọi): FE bỏ qua. Bus chỉ kiểm `callId` đúng định dạng (`/^[A-Za-z0-9_-]{1,64}$/`), không kiểm cuộc gọi có tồn tại.
- Tín hiệu không được lưu hay phát lại: tín hiệu gửi lúc máy chưa subscribe sẽ mất.
- `IncomingCall.level`/`scenarioId` là ảnh chụp tại lúc gọi; `NUMBER_RISK_LEVEL` (`value` 0..2 = `UNKNOWN`/`SUSPICIOUS`/`HIGH_RISK`) và `SCENARIO_MATCH` có thể do FE tự suy ra từ `call.incoming` mà không cần trang điều khiển gửi.
- **Kịch bản tín hiệu** (thứ tự, thời điểm, giá trị): **chưa có trong code**, core không chứa kịch bản cuộc gọi. Trang điều khiển (FE) tự định nghĩa; đề xuất tham khảo cho cuộc gọi từ X: `UNKNOWN_CALLER` → `NUMBER_RISK_LEVEL` (1) → `SCENARIO_MATCH` → `KW_AUTHORITY_THREAT` → `KW_SECRECY` → `KW_MONEY_TRANSFER_URGENT` → `KW_INSTALL_APP` → `LONG_CALL` → `DEEPFAKE_SCORE` (0,9). Đây là đề xuất kỹ thuật, nội dung kịch bản demo: chờ PO (§9.6).

**(5) `popup=false` so với heads-up ngoài app.** Hai khái niệm độc lập. `popup` do bus tính: `false` nghĩa là *thiết bị này chính là thiết bị vừa gửi báo cáo kích hoạt cảnh báo* (so theo `deviceId`); với mọi thiết bị khác là `true`. Khi `popup=false`: không popup, không heads-up, nhưng cảnh báo vẫn nằm trong `alerts()` (quy tắc 3) và FE có thể hiện xác nhận ngay từ `ReportResult` (ví dụ `notifiedDevices`). Khi `popup=true`: FE chọn kiểu theo `foregroundApp`: app đang mở → popup/banner trong app; app ở nền hoặc máy đang ở app khác → heads-up giả của lớp "hệ điều hành" (SM-053). Bus không biết `foregroundApp`. Lưu ý trang điều khiển (`role: 'control'`) cũng nhận sự kiện `alert` với `popup=true`; trang này nên chỉ ghi vào nhật ký, không popup, và không được tính vào `notifiedDevices`.

**(6) `alerts()` sau reset.** Trả `[]`: dữ liệu về seed gồm số X có 2 thiết bị báo cáo (`SUSPICIOUS`, `reportCount: '1-2'`, kịch bản `IMPERSONATE_POLICE`) và không có cảnh báo nào. `trending()` sau reset: `IMPERSONATE_POLICE` `count24h: 2`, `direction: 'flat'`, `spreading: false`; 4 kịch bản còn lại 0; `proposals: []`. Bản remote xóa bộ nhớ khử trùng `Alert.id` khi nhận `reset`, nên cảnh báo sinh sau reset (id mới) luôn đi qua. Bus **không** đụng `sm.deviceId.*`; FE nên xóa state UI của mình khi nhận `reset` rồi dựng lại từ `alerts()` + `trending()` (thay thế, không trộn). Cửa sổ ngoại tuyến lúc reset sẽ không nhận sự kiện `reset`; trong demo, tải lại trang đó.

**(7) Presence.**
- Có phát ngay giá trị hiện tại không: **có**, với điều kiện đã có giá trị. Bus giữ sự kiện `presence` gần nhất và phát lại đồng bộ cho người `subscribe` sau. Bản local tính xong ngay sau khi tạo bus (một microtask); bản remote có sau khi stream kết nối lần đầu. Trước đó FE chưa nhận gì: hiển thị "—" hoặc 0 tùy designer.
- Có tính máy mình không: **có nếu `role: 'phone'`**; `control` không được tính, và `control` vẫn nhận số lượng điện thoại. Đếm theo `deviceId`, nên hai tab cùng slot trong một trình duyệt chỉ là một máy.
- Local chỉ phát khi giá trị đổi; remote có thể phát lặp cùng giá trị (mỗi lần có kết nối mở/đóng). Cửa sổ đóng bình thường được trừ ngay (`bye`); cửa sổ chết đột ngột hết hạn sau 5 giây. Local và remote dùng chung một bộ phát sự kiện nên hành vi replay giống nhau.

**(8) Ai sinh/lưu `deviceId`; reset giữ gì.** Client sinh (`crypto.randomUUID()`); server chỉ kiểm định dạng `/^[A-Za-z0-9_-]{8,64}$/` ở header `X-Device-Id` và query `/api/stream`. Lưu ở `localStorage` khóa `sm.deviceId.<slot>` qua `createDevice`/`deviceFromUrl` (§7), nên tải lại trang giữ nguyên, A và B là hai thiết bị, xóa localStorage thì thành thiết bị mới. Reset (`demo.reset`) **giữ** `sm.deviceId.*`; ở chế độ local bus tự ghi đè `sm.state` về seed. FE khi xử lý `reset` chỉ xóa khóa của riêng mình, **không** xóa `sm.deviceId.*` và không tự xóa `sm.state`. Hệ quả hợp lệ: sau reset, thiết bị đã báo cáo trước đó báo cáo lại cùng giá trị được tính là `accepted` vì dữ liệu báo cáo đã về seed.

**(9) `agent.step` giao cho ai.** Giao cho **mọi** client đang kết nối (không lọc theo slot), nhưng `evidence` chỉ có ở client `role: 'control'`; điện thoại nhận `{ step, text, simulated }`. 4 bước cách nhau `agentStepMs` (mặc định `DEFAULT_AGENT_STEP_MS = 3000`: tại 3/6/9/12 giây, spec E4 D-055-3; test và e2e truyền nhịp ngắn hơn qua `agentStepMs`/`AGENT_STEP_MS`), sau bước 4 phát `trending` có đề xuất `AI_PROPOSED`. `evidence` (bước 2) là 6 dòng `[MẪU GIẢ · BC-Kxx] …` lấy từ nhóm 1 của `AGENT_CORPUS` (18 báo cáo "Khác" dựng sẵn trong `packages/core/src/agent.ts`, **không** ghi vào store, D-055-1); N/K/M trên timeline khớp corpus này, không khớp tab Thống kê. Điện thoại có thể bỏ qua `agent.step`; màn hình chạy agent là của trang điều khiển. `runAgent` khi đang chạy thì bỏ qua; reset hủy lần chạy đang dở trên cả hai bản: không còn `agent.step`/`trending` nào của lượt cũ sau sự kiện `reset`, `proposals` về `[]` trên mọi máy (kể cả đề xuất đã duyệt), và chạy lại được ngay (có test trong `apps/api/contract.test.ts`). Bản local: "đang chạy" tính theo từng cửa sổ, nên chỉ trang điều khiển được gọi `runAgent`. Ở bản local, cửa sổ gọi `runAgent` giữ bộ đếm giờ: đóng cửa sổ đó giữa chừng sẽ dừng agent. Gọi lại sau khi đã có đề xuất vẫn phát lại 4 bước nhưng không tạo đề xuất thứ hai.

**(10) Giá trị `field` của lỗi.** Thông báo lỗi không chứa giá trị nhập; `field` là tên tham số, đã kiểm từ code:

| `code` | `field` | Khi nào |
|---|---|---|
| `INVALID_VALUE` | `value` | SĐT/STK/link sai định dạng, không phải chuỗi, hoặc dài hơn 2048 ký tự |
| `INVALID_INPUT` | `type` | `type` không thuộc `phone`/`bank`/`url` |
| `INVALID_INPUT` | `scenarioId` | kịch bản không thuộc danh mục (kiểm **trước** `value`) |
| `INVALID_INPUT` | `description` | không phải chuỗi hoặc dài hơn 500 ký tự |
| `INVALID_INPUT` | `deviceId` | thiếu hoặc sai định dạng `X-Device-Id`/`deviceId` (remote); `deviceId` rỗng (local) |
| `INVALID_INPUT` | `slot` | `createDevice` nhận slot sai |
| `INVALID_INPUT` | `targetSlot` | `demo.call`/`demo.signal` sai slot; **cũng** là giá trị khi `/api/stream` nhận `slot` sai (tên hơi lệch, chấp nhận ở demo) |
| `INVALID_INPUT` | `role`, `caller`, `key`, `signal`, `id` | tham số tương ứng sai (`signal`: callId/code/value không hợp lệ; `id`: không có đề xuất khớp) |
| `INVALID_INPUT` | (không có) | body không phải object, hoặc lỗi 4xx của framework |
| `DEMO_DISABLED` | (không có) | `/api/demo/*` khi `DEMO_MODE` không bật (HTTP 403) |
| `UNAVAILABLE` | (không có) | lỗi mạng, phản hồi không đọc được, 5xx, Host/Origin không phải localhost, 404, quá 50 stream |

Mapping sang câu chữ hiển thị cho người dùng thuộc designer/FE; FE chỉ nên dựa vào `code` + `field`, không dựa vào `message`.

**(11) `BehaviorRiskModel`/`DeepfakeDetector` do ai cài.** Chạy trên client trong `apps/web` (§6), không qua bus, `packages/core` không chứa: `apps/web/src/behavior/model.ts` (`createBehaviorModel`, `DEFAULT_BEHAVIOR_CONFIG`, `SCAM_SCRIPT`, `HARMLESS_SCRIPT`) và `apps/web/src/behavior/deepfake.ts` (`DeepfakeResult`, `DeepfakeDetector`, `createSimulatedDeepfakeDetector`, `deepfakeFromSignals`, `formatDeepfake`, `SIMULATED_DEEPFAKE_SCORE = 0.9`, `DEEPFAKE_SHOW_THRESHOLD = 0.5`). Core chỉ cung cấp kiểu `CallSignal`/`SignalCode` (`SIGNAL_CODES`). Trọng số, ngưỡng (`WARN` ≥ 50, `DANGER` ≥ 80), 10 câu `reasons` và điểm deepfake 0,9: **đã chốt** (§9.7). `SCAM_SCRIPT` = `KW_AUTHORITY_THREAT` → `KW_SECRECY` → `KW_MONEY_TRANSFER_URGENT` (3 tín hiệu, D-057-2); `HARMLESS_SCRIPT` = `LONG_CALL`. Nút "Tín hiệu: giọng tổng hợp" dùng đường sẵn có `demo.signal(target, { callId, code: 'DEEPFAKE_SCORE', value: SIMULATED_DEEPFAKE_SCORE })`, không thêm sự kiện. `deepfakeFromSignals` lấy tín hiệu `DEEPFAKE_SCORE` mạnh nhất, trả `null` khi dưới 0,5 (không bao giờ hiện "giọng thật"), luôn `simulated: true`, `modelId: 'simulated-v0'`. `BehaviorRiskModel` trả `simulated: false` (luật chạy thật, đầu vào mô phỏng); UI vẫn ghi "Tín hiệu cuộc gọi: mô phỏng". Kết quả deepfake bắt buộc chip "MÔ PHỎNG".

**(12) "Nhận sau x,x giây" với cảnh báo bù.** `Alert.createdAt` là lúc báo cáo kích hoạt, nên FE tính `(Date.now() − createdAt) / 1000` tại lúc nhận (một chữ số thập phân, dấu phẩy kiểu Việt Nam, giá trị âm đưa về 0). Với cảnh báo bù sau khi nối lại, con số này là thời gian chờ thật và sẽ lớn, làm sai ý nghĩa "lan truyền trong vài giây". Bus không đánh dấu sự kiện bù, và không có sự kiện trạng thái kết nối. Đề xuất: chỉ hiện "nhận sau x,x giây" khi giá trị <= ngưỡng (ví dụ 10 giây), còn lại hiện "lúc hh:mm:ss" hoặc nhãn "nhận bù". Ngưỡng và nhãn: chờ PO (§9.6). Nếu cần phân biệt chắc chắn, phương án sạch hơn là thêm cờ `late?: boolean` vào sự kiện `alert` (đổi contract + code, chưa làm).

## 9. Lệch/giả định cần PO duyệt

Mục 2, 3, 7 đã được PO chốt ngày 11/12/2026 (spec E4 `prototype/docs/product/specs/E4-ai-in-demo.md` §7); các mục còn lại chưa chốt, giá trị trong code chỉ là mặc định để demo chạy được.

1. **`direction` và `spreading` (`ScenarioTrend`).** Backlog/ADR chỉ nêu "vượt ngưỡng N báo cáo / 1 giờ", chưa định nghĩa. Code đang dùng: `count24h` = số báo cáo `accepted` của kịch bản trong 24 giờ (mỗi thiết bị một lần cho mỗi giá trị; không tính `OTHER`); `direction = 'up'` nếu có >= 1 báo cáo trong 1 giờ gần nhất, ngược lại `'flat'` (không có `'down'`); `spreading = true` nếu >= **5** báo cáo trong 1 giờ gần nhất (hằng số `SPREADING_PER_HOUR` trong `packages/core/src/store.ts`). Dữ liệu seed đặt hai báo cáo của X cách đây 3 và 2 giờ nên trạng thái ban đầu là `flat`. Cần PO chốt: N, hay `up` nghĩa là gì (so với giờ trước? có cần `down`?). **Chờ PO.**
2. **Lời khuyên chung cho `UNKNOWN`/`OTHER`.** Backlog không có nội dung. `GENERAL_ADVICE` (3 dòng: không chuyển tiền khi chưa xác minh người nhận; không cung cấp OTP/mật khẩu; tự liên hệ tổ chức qua kênh chính thức) là bản giữ chỗ viết bởi backend, áp dụng cho `UNKNOWN`, `OTHER` và kịch bản `null`. Một giá trị `SUSPICIOUS` chỉ có báo cáo `OTHER` cũng dùng bản này. **Đã chốt (D-057-3):** PO duyệt nguyên văn cho tra cứu `UNKNOWN`/`OTHER` và cho lớp đỏ SM-054B. Tương tự: kịch bản chủ đạo của một giá trị là kịch bản được nhiều thiết bị chọn nhất, kịch bản có tên thắng `OTHER`, hòa thì chọn báo cáo đầu tiên; cần PO xác nhận cách này.
3. **Nội dung agent — ĐÃ CHỐT (spec E4 §4.4, D-055-1…D-055-4).** `packages/core/src/agent.ts` chứa đúng nội dung PO: `AGENT_CORPUS` (18 báo cáo "Khác" dựng sẵn, đã che, 3 nhóm 6/3/3 + 6 lẻ tẻ; chỉ nhóm 1 đạt ≥ 5 báo cáo từ ≥ 5 thiết bị), `AGENT_STEPS` (4 bước), `AGENT_PROPOSAL` ("Hoàn thuế giả qua ứng dụng lạ", 3 dấu hiệu, 3 hành động, `evidenceCount: 6`, `modelId: 'scripted-agent-v0'`), `DEFAULT_AGENT_STEP_MS = 3000`. Bỏ báo cáo prompt injection (D-055-2). `packages/core/src/agent.test.ts` kiểm N/K/M theo bảng 4.5, `redact(s) === s` cho mọi chuỗi, không chuỗi nào chứa `seed-k-`, đúng 1 đề xuất, bước 4 ở 12 giây (≤ 20 giây). Nhãn `device` (`seed-k-NN`) chỉ dùng để đếm, không bao giờ hiển thị.
4. **SĐT giả `0900 000 001` (X) và `0900 000 002` (W).** Đầu số 090 là đầu số di động đang dùng ở Việt Nam. Hệ thống chỉ kiểm độ dài/định dạng, **không** chứng minh số có thực hay không, và tôi chưa kiểm được số này có đang được cấp cho thuê bao nào không. Rủi ro: bấm gọi nhầm hoặc nhắc số của người thật trước khán giả. **Cần có người kiểm với nhà mạng hoặc đổi sang số chắc chắn chưa cấp trước 12/12; chờ PO.** Cho tới khi kiểm xong, không gọi thật hai số này và UI chỉ nên hiện bản đã mask (`09x xxx x001`). Hai số này nằm công khai trong `packages/core/src/seed.ts` và tài liệu; đổi số chỉ cần sửa file đó và hằng trong test. Bản web không chứa số thô: `apps/web/src/bus/fixtures.ts` lưu sẵn hash + mask; khi đổi số hoặc pepper local, chạy lại `demoFixtures()` và cập nhật file đó (`fixtures.test.ts` sẽ đỏ nếu lệch).
5. **Dùng `DEMO_CALLERS` làm nút "Dùng số đang gọi"** (§8, điểm 2): chấp nhận được hay phải bắt người dùng nhập tay? **Chờ PO.**
6. **Quyết định hiển thị cần PO/designer:** popup khi bù nhiều cảnh báo; xử lý cuộc gọi mới khi đang có cuộc gọi; kịch bản tín hiệu cuộc gọi demo; ngưỡng ẩn "nhận sau x,x giây" khi bù; tên hiển thị của `OTHER`.
7. **Mô hình hành vi và deepfake mô phỏng — ĐÃ CHỐT (spec E4 §3.3, D-057-1, D-057-2, D-057-4, D-056-1…D-056-5).** Giữ nguyên `DEFAULT_BEHAVIOR_CONFIG` (WARN 50, DANGER 80, trọng số bảng 3.3) và 10 câu `REASON`; `SCAM_SCRIPT` bỏ `KW_INSTALL_APP`; kịch bản vô hại phải ở `OK` (< 50); điểm deepfake mô phỏng 0,9 (27 điểm), chỉ hiện khi ≥ 0,5. Bảng điểm từng bước (15 → 40 → 65 WARN → 100 DANGER; giọng tổng hợp sau tín hiệu 3 vẫn 100 DANGER; vô hại 15 → 25 OK) có test trong `apps/web/src/behavior/model.test.ts`.

Quan sát thêm để PO biết, chưa cần quyết ngay: (a) URL được chuẩn hóa bỏ query và fragment, nên `a.com/x?id=1` và `a.com/x?id=2` là cùng một giá trị; (b) STK chỉ chuẩn hóa chữ số, chưa gắn mã ngân hàng, nên cùng dãy số ở hai ngân hàng bị coi là một; (c) hash ở chế độ local dùng pepper nằm trong bundle: chỉ minh họa ẩn danh, không phải bảo vệ thật.

## 10. Thay đổi so với v0

- Thêm §7-§9 và mục này; không đổi kiểu, sự kiện hay endpoint.
- Thêm `createDevice`, `deviceFromUrl`, `DEVICE_ID_KEY_PREFIX` trong `apps/web/src/bus` (có test) để FE không tự viết logic `deviceId` theo slot.
- Làm rõ: chữ ký thực của factory là `createSignalBus(device, mode = modeFromUrl())`; `createLocalSignalBus`/`createRemoteSignalBus` có tùy chọn `LocalBusOptions`/`RemoteBusOptions` dành cho test.
- **v0.4 (bổ sung tương thích ngược):** `ReportInput.evidence?` (kênh, thời điểm thô, mức thiệt hại, dấu hiệu, trích đoạn ≤ 280 ký tự được `redact` lại ở server, số ảnh 0–3; sai enum → `INVALID_INPUT` field `evidence`); `LookupResult.evidence?` (tổng hợp, chỉ có khi ≥ 1 báo cáo kèm bằng chứng, mỗi thiết bị tính một lần, tối đa 3 trích đoạn); `Trending.stats?` (tổng, theo loại, tối đa 20 mục đã che sắp theo số báo cáo rồi độ mới). **Hành vi đổi:** báo cáo được nhận (`accepted`) luôn trả/phát `trending` (trước đây chỉ khi kịch bản ≠ `OTHER`) để thống kê cập nhật; số đếm kịch bản vẫn chỉ tăng với kịch bản ≠ `OTHER`. Seed thêm 9 mục minh họa (`DEMO_SEED_INDICATORS`, đều giả) ghi thẳng vào `state.indicators`: không sinh cảnh báo, không đổi `scenarios` trend. `DemoFixtures` có thêm `seeded`; sau khi sửa seed phải sinh lại `apps/web/src/bus/fixtures.ts` (test `fixtures.test.ts` bắt lệch). Ảnh bằng chứng không đi qua bus.
- **Quy tắc định dạng (siết ngày 10/12):** SĐT: di động VN phải khớp danh sách đầu số tường minh `03[2-9]|05[25689]|07[06-9]|08[1-9]|09x` + 7 số (10 số cả số 0; hoặc +84 + 9 số) — tự viết vì dữ liệu `libphonenumber-js` thiếu vài đầu số đã cấp (052, 055, 089); số bàn (02x), 1800/1900 và số nước ngoài (cần +mã quốc gia) qua `isValid()` của `libphonenumber-js/max`; đầu số chưa cấp (vd. 01x, 04x, 030, 051) bị `INVALID_VALUE`. STK: 8–19 chữ số (bỏ khoảng trắng, dấu chấm, gạch); đây chỉ là kiểm tra hợp lý, không có chuẩn chung (ngân hàng thường dùng 8–16 số, NAPAS tối đa 19), STK có chữ cái chưa hỗ trợ. Dữ liệu đầu số phụ thuộc phiên bản thư viện, cần rà lại khi Bộ KH&CN cấp đầu số mới.
- Ghi nhận: bản local không bù cảnh báo khi tải lại (§8, điểm 3); `field` của lỗi stream sai slot là `targetSlot` (§8, điểm 10).
- **E4 (11/12/2026, không đổi kiểu/sự kiện/endpoint):** nội dung agent chốt + `AGENT_CORPUS`, nhịp mặc định 3 giây/bước (§8 điểm 9, §9.3); `SCAM_SCRIPT` 3 tín hiệu; thêm `apps/web/src/behavior/deepfake.ts` (§8 điểm 11, §9.7). Bản local: lượt agent cũ kết thúc sau reset không còn xóa được handle của lượt mới (sửa race trong `apps/web/src/bus/local.ts`).
