# Demo contract v0 — SignalBus, dữ liệu, sự kiện

> Trạng thái: **v0 — 2026-12-09 — chờ FE xác nhận**. Jira: [SM-30](https://quantmforwork.atlassian.net/browse/SM-30) (T-INFRA-1).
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
