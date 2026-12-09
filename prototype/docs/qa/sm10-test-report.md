# SM-10 (SM-045) — Báo cáo kiểm thử độc lập

> Ngày: 2026-12-09. Người thực hiện: tester. Phạm vi: chấm điểm theo số thiết bị báo cáo độc lập (backlog SM-045, demo-contract §4 quy tắc 1-2). Không sửa code sản phẩm.

## Kết luận: PASS (không phát hiện bug)

## Lệnh đã chạy
| Lệnh | Kết quả |
|---|---|
| `pnpm test` | 7 file, 63/63 test pass (gồm 5 test mới ở `apps/api/sm10.test.ts`) |
| `pnpm typecheck` | pass |
| `pnpm lint` | pass |

## AC → test
| AC | Tầng core (`packages/core/src/score.test.ts`) | Tầng API/SSE (`apps/api/sm10.test.ts`, HTTP + SSE thật) |
|---|---|---|
| Ngưỡng 0 / 1-2 / >=3 | `score thresholds` | qua chuỗi level 5 thiết bị: SUSPICIOUS, SUSPICIOUS, HIGH_RISK, HIGH_RISK, HIGH_RISK |
| AC1: thiết bị thứ 3 -> HIGH_RISK, đúng 1 alert | pass | `POST /api/reports` x3: level HIGH_RISK; SSE nhận đúng 1 `event: alert`; `GET /api/alerts` có 1 phần tử |
| AC2: thiết bị thứ 4 không phát lại | pass | thiết bị 4 và 5: không thêm alert trên SSE hay `/api/alerts` (đợi 150 ms) |
| AC3: báo cáo đầu -> SUSPICIOUS, không alert | pass | level SUSPICIOUS, 0 alert SSE, `/api/alerts` rỗng |
| Trùng deviceId không tính | pass (5 lần trùng, cùng thiết bị khác giá trị vẫn tính riêng) | trùng qua biến thể `0900 777 003`, `+84900777003`, `84900777003`, `0900.777.003` và khác kịch bản: `duplicate`, level giữ SUSPICIOUS; lookup báo `1-2` |

## Test bổ sung (mới, ngoài core)
- 10 request đồng thời cùng deviceId: đúng 1 `accepted`; thêm 2 thiết bị khác đồng thời: đúng 1 alert (store xử lý đồng bộ, không đua).
- `X-Device-Id` rỗng, quá ngắn, có ký tự lạ, `__proto__`: 400 và không được đếm (lookup vẫn UNKNOWN/'0').

## Quan sát (không phải bug)
- deviceId phân biệt hoa/thường (`Device-A` khác `device-a`) và client tự sinh nên giả mạo được; contract đã ghi nhận chấp nhận cho demo (SM-041, rate limit/trust score là POST-DEMO). Khuyến nghị PO/PM giữ dòng này trong phần rủi ro đã biết khi demo: 3 deviceId giả là đủ kích hoạt HIGH_RISK.
- Chưa kiểm: UI thật hiển thị kết quả (`App.tsx`), E2E Playwright cho riêng SM-045 (luồng bus đã được bao phủ ở SM-7).
- Giá trị seed X: demo-contract mô tả X ở mức SUSPICIOUS ban đầu, `simulate-report` đẩy lên HIGH_RISK và phát alert (đã có kiểm ở `apps/api/contract.test.ts`, không kiểm lại ở đây).
