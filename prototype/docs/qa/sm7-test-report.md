# SM-7 — Báo cáo nghiệm thu (QA)

> Ngày: 2026-12-09. Người thực hiện: tester. Phạm vi: code SM-7 do backend làm (`packages/core`, `apps/web/src/bus/`, `apps/api`) đối chiếu AC của Jira SM-7 và [demo-contract.md](../architecture/api/demo-contract.md) §4-§5.
> Không sửa code sản phẩm. Số liệu bên dưới là số đo thật từ lần chạy hôm nay; **không** có quyết định cổng G2 (SM-71) trong tài liệu này.

## 1. Kết luận ngắn

- Cả hai bản bus chạy đúng contract trong **Chromium thật** (2 cửa sổ cùng origin, BroadcastChannel + Web Locks thật; SSE thật). 48/48 test e2e "passed" theo Playwright, trong đó 4 test "đã biết lỗi" là expected-fail `test.fail` (BUG-001: 1 test, BUG-002: 2 test, BUG-003: 1 test) nên bộ test xanh nhưng sẽ đỏ khi lỗi được sửa.
- **3 lỗi tìm thấy**: BUG-001 (Medium) mất cập nhật ở LocalSignalBus khi 2+ cửa sổ báo cáo gần như cùng lúc; BUG-002 (Medium) device id `__proto__` làm hỏng đếm/dedupe và thổi phồng trending ở server (và bus local); BUG-003 (Low) state localStorage sai schema làm bus local ném TypeError.
- Chưa kiểm: UI thật (`App.tsx` vẫn là placeholder), trình duyệt khác Chromium, `scripts/demo.mjs` (lệnh 1 bước), máy B là thiết bị thật khác máy A (mạng thật). Chi tiết ở §7.

## 2. Lệnh đã chạy và kết quả thật

| Lệnh | Kết quả |
|---|---|
| `pnpm test` (vitest) | 3 file, **36 test pass** (36/36, theo vitest) |
| `pnpm typecheck` | pass (core, api, web) |
| `pnpm build` | pass (`apps/web` → `dist`, 15 module) |
| `pnpm lint` | **fail 1 lỗi ngoài phạm vi SM-7 code**: `scripts/demo.mjs:62:79 no-empty` (file mới xuất hiện sau lần chạy lint đầu tiên, lần đó sạch). Test của tôi không gây lỗi lint. Cần chủ file sửa. |
| `cd tests/e2e && npx playwright test` | **48 test: 48 expected, 0 unexpected, 0 flaky** (trong đó 4 test expected-fail của BUG-001/002/003); chạy 2 lần liên tiếp cho kết quả như nhau (~65 s/lần) |

Môi trường: Node 24.19, pnpm 12.17, Chromium headless (bản đã cache `chromium-1243`, nạp qua `executablePath`; Playwright npm là bản mới hơn nhưng chạy được), Linux. `tests/e2e` có `package.json` + `package-lock.json` riêng (npm), **không** đụng `pnpm-lock.yaml`/workspace. Đầu ra build harness nằm ở `tests/e2e/dist` (đã ignore).

Cách chạy lại: `cd tests/e2e && npm install && npx playwright test` (cần `pnpm build` trước nếu muốn spec `pii` quét `apps/web/dist`). Đổi trình duyệt: `E2E_CHROMIUM=/path/to/chrome`.

## 3. Phương pháp (browser thật)

- `tests/e2e/harness/entry.ts` bundle (esbuild) **nguyên văn** `apps/web/src/bus/index.ts` + `device.ts` thành một trang tối thiểu, gắn `window.__sm` (bus, device, danh sách event kèm timestamp). Lý do: `App.tsx` chưa có UI.
- Remote: `tests/e2e/server.ts` gọi `buildApp()` thật của `apps/api/app.ts` (thêm một route `/__test/drop` để cắt SSE), phục vụ harness cùng origin. Riêng spec `pii` chạy `apps/api/server.ts` thật + `apps/web/dist` thật.
- Local: trang harness được phục vụ bởi một static server **không có /api** (mô phỏng "server lỗi/không có").
- Hai cửa sổ A, B (+ trang control) trong cùng một browser context = cùng profile, cùng origin, `localStorage` và BroadcastChannel dùng chung như yêu cầu contract §4.

## 4. Bảng AC → test → kết quả

| AC (SM-7) | Test (file › tên) | Kết quả |
|---|---|---|
| **AC1** Contract không đổi shape sau G1 | Đối chiếu tự động 19 khai báo kiểu §2-§3 của `demo-contract.md` với `packages/core/src/types.ts` (script một lần, chuẩn hóa khoảng trắng/comment): 18/19 giống từng ký tự; `SignalCode` khác cách viết (suy ra từ mảng `SIGNAL_CODES`) nhưng cùng 10 giá trị. Contract v0.1 ghi "§2-§6 không đổi so với v0". Thêm: `bus.spec` chạy cùng một bộ kiểm hành vi trên cả local và remote, kết quả giống nhau (kể cả shape `alert`: đúng 7 khóa `id,type,masked,scenarioId,level,advice,createdAt` ở `abuse.spec › SSE wire format`) | **Đạt** (không phát hiện lệch shape) |
| **AC2** Máy A báo cáo → máy B nhận qua SSE ≤ 5 s | `bus.spec › remote › A reports X -> B gets alert within 5s…`; `time-to-alert x10 (remote)`; `abuse.spec › SSE wire format` | **Đạt**: 10/10 lần, trung vị ~2 ms, tối đa 2,8 ms (§5). A không có popup (`popup=false`), B `popup=true`; alert phát đúng 1 lần, báo trùng cùng thiết bị → `duplicate`, không alert thứ hai |
| **AC3** Server lỗi → `?mode=local` chạy y hệt | `chaos.spec › local › ?mode=local runs the whole flow with a server that does not exist` (đếm request: **0** request `/api`); toàn bộ `bus.spec › local` (11 test) chạy trên static server không có API; `?mode` vắng hoặc rác → local; `chaos › remote against a dead server` | **Đạt** cho luồng chính. Ngoại lệ: BUG-001 (đua ghi) và BUG-003 (state hỏng) chỉ xảy ra ở local |
| **AC4** Không deploy/tunnel/cloud | `grep` code sản phẩm: không có URL ngoài; server bind `127.0.0.1`, chặn Host/Origin không phải localhost (`abuse.spec › only localhost Host and Origin…`: 6 host giả, 5 origin giả đều 403, không có header CORS) | **Đạt** |
| Contract §4 #1-2 (ngưỡng 0/1-2/≥3, alert 1 lần) | `bus.spec › A reports X…`, `concurrent reports…` (remote 30/30 vòng đúng 1 alert/cửa sổ) | Đạt (remote); local: xem BUG-001 |
| §4 #3 (thiết bị kích hoạt không popup) | `bus.spec › A reports X…` | Đạt cả hai bản |
| §4 #4 (trending sau báo cáo khác OTHER) | `bus.spec › A reports X…` (nhận `trending`) | Đạt |
| §4 #5 (nối lại: bù alert, khử trùng, không popup lại) | `chaos › remote › missed alert is recovered after reconnect` (chặn `/api/stream`, cắt SSE, A báo cáo, mở chặn → B nhận đúng 1 alert, popup=true vì không phải của B); `bus.spec › reload of B…` (không popup lại); `chaos › server killed and restarted` (windows tự nối lại, alert chảy lại, không có `pageerror`) | Đạt |
| §4 #6 (reset ≤ 10 s, huỷ agent đang chạy) | `bus.spec › reset…` (reset giữa lúc agent chạy: đề xuất AI không xuất hiện sau reset; sau reset báo cáo lại vẫn alert lại) | Đạt cả hai bản (reset < 10 s; thực tế vài chục ms) |
| §4 #7 (call.* theo slot) | `bus.spec › demo.call is routed only to the slot` | Đạt |
| §4 #8 (agent 4 bước ≤ 20 s, bằng chứng chỉ cho control, không alert/không đổi mức) | `bus.spec › agent…` (gọi `runAgent` 2 lần: bỏ qua lần 2) | Đạt cả hai bản |
| §3 lỗi: `code` + không chứa giá trị nhập | `bus.spec › invalid input…`, `abuse.spec › malformed bodies…`, `body over 8 KiB`, `type / value / scenario type confusion` | Đạt: không 5xx, không echo, không stack trace |
| §5 `/api/demo/*` chỉ khi `DEMO_MODE=1` | `abuse.spec › demo routes are 403 DEMO_DISABLED` | Đạt |
| §5 SSE: presence đếm theo `deviceId`, `role=phone` | `bus.spec › A and B are two devices…`, `abuse.spec › one device id on many streams…` | Đạt (local: đóng cửa sổ B → presence 2→1 nhờ `bye`) |
| §5 giá trị thô không lên URL/log | `pii.spec`, `bus.spec › PII` (§6) | Đạt |

## 5. Time-to-alert (đầu vào cho G2 / SM-71 — tôi không quyết định cổng)

Cách đo: trang A gọi `bus.report(X)` (X có 2 báo cáo seed nên báo cáo này đẩy lên HIGH_RISK); `t0` = ngay trước khi gọi, `t1` = lúc trang B nhận event `alert` (`performance.timeOrigin + now()`, cùng một máy nên cùng đồng hồ). Mỗi vòng `reset` về seed. 10 vòng/chế độ, 2 phiên chạy độc lập.

| Chế độ | Phiên | Mẫu (ms) | min / trung vị / p90 / max (ms) |
|---|---|---|---|
| local (BroadcastChannel) | 1 | 3,1 0,5 2,0 0,4 0,4 0,3 0,4 0,4 0,4 0,5 | 0,3 / 0,4 / 2,0 / 3,1 |
| local | 2 | 3,2 0,4 0,5 0,4 0,5 0,5 0,4 0,5 0,4 0,4 | 0,4 / 0,4 / 0,5 / 3,2 |
| remote (fetch + SSE, loopback) | 1 | 2,3 2,3 2,1 2,0 2,1 2,0 2,0 2,0 2,1 2,8 | 2,0 / 2,1 / 2,3 / 2,8 |
| remote | 2 | 2,2 2,1 1,8 1,8 1,8 1,8 1,8 2,6 2,0 2,0 | 1,8 / 1,8 / 2,2 / 2,6 |

Mục tiêu 5 s trong AC: dư rất nhiều. **Giới hạn của số đo**: loopback trên một máy, 2-3 cửa sổ, không có mạng Wi-Fi thật, không có tải. Nó chứng minh độ trễ do code (< 5 ms) chứ không phải độ trễ mạng giữa 2 thiết bị thật. Chưa đo: hai thiết bị thật qua Wi-Fi; thời gian khôi phục sau mất kết nối chỉ kiểm là xảy ra trong 8 s (ngưỡng test), chưa đo chính xác (retry 1 s + catch-up).

## 6. Quét PII / giá trị thô

Chuỗi thô dùng để quét (đều là dữ liệu giả): `0900 000 001/002` (mọi định dạng), `1234 5674 321`, `secret-note`, `victim@`, `pay?x=1`, `u:p@`.

| Bề mặt | Cách quét | Kết quả |
|---|---|---|
| Log/stdout/stderr của server (`server.ts` thật và wrapper) | Gửi báo cáo/lookup hợp lệ lẫn hỏng chứa giá trị thô, giá trị thô trong query string và trong `deviceId` của stream | **Sạch**. Toàn bộ output server chỉ là dòng khởi động (`logger:false`; `console.error('internal error')` chỉ khi 500, không bắt được 500 nào) |
| Body phản hồi lỗi (400/403/404) | 10 kiểu body hỏng, body > 8 KiB, kiểu dữ liệu sai | **Sạch**: chỉ `{code, field?}`, không echo, không stack/đường dẫn |
| Phản hồi HTTP + sự kiện SSE + event trong trang (remote) | Ghi mọi response body mà trang A nhận và mọi event của A, B | **Sạch**: chỉ `masked` (`09x xxx x001`, `xxxx4321`, `evil-shop.example`), `hashPrefix` 8 hex |
| `localStorage` + BroadcastChannel (local) | Dump toàn bộ `localStorage` + event | **Sạch**: chỉ hash HMAC, masked, deviceId. `description` không xuất hiện ở bất kỳ đâu |
| HTML phục vụ bởi server thật | Quét `/` | **Sạch** |
| `apps/web/dist` | Quét html/js/css | Sạch (nhưng app mới là placeholder, xem §7) |

Quan sát (không phải lỗi): `masked` của URL là **domain đầy đủ** (đúng contract: "chỉ hostname"); bundle local chứa pepper minh họa và `DEMO_CALLERS` (số giả) — contract/ADR đã khai báo. Khi UI thật vào bundle, cần quét lại `dist`.

## 7. Thử phá (kết quả)

| Tình huống | Kết quả |
|---|---|
| JSON cắt dở, mảng, `null`, chuỗi, body rỗng với content-type json, `text/plain`, lồng sâu 2000 cấp | 400 `INVALID_INPUT`, không 5xx |
| `type`/`scenarioId` = `__proto__`, `constructor`, `toString`, số, object | 400 |
| `value` là số/object/mảng/null, 5000 ký tự, `\x00`, chữ số Ả Rập/full-width | 400 |
| `X-Device-Id` thiếu/ngắn/dài/có khoảng trắng/`../`/SQL | 400 |
| Host/Origin giả (DNS rebinding, `localhost.evil.com`, `null`, `file://`, `user@`) | 403 |
| 50 stream mở cùng lúc, stream thứ 51 | 500 `UNAVAILABLE` (đúng thiết kế); đóng đột ngột 50 stream rồi broadcast: server **không sập**, nhận stream mới bình thường |
| SSE bị cắt (`dropStreams`) + chặn kết nối lại | Alert bị lỡ được bù đúng 1 lần sau khi mở chặn |
| Server bị kill rồi bật lại cùng cổng | Cả hai cửa sổ tự nối lại, alert chảy lại; trong lúc chết: mọi lệnh gọi reject `UNAVAILABLE`, không có `pageerror` |
| Remote nhưng không có server | 5 lệnh (`lookup/report/alerts/trending/reset`) đều reject `UNAVAILABLE`, không lỗi chưa bắt |
| `report` đua với `reset` (15 vòng, cả hai bản) | Không reject, không `pageerror`, reset cuối đưa về đúng seed |
| `reset` giữa lúc agent chạy | Đề xuất AI không xuất hiện sau reset |
| 5 biến thể SĐT cùng một thiết bị | 1 `accepted` + 4 `duplicate`, không tự đẩy lên HIGH_RISK |
| localStorage hỏng | `{not json`, rỗng, đủ khóa nhưng rỗng: bus tự reseed (OK). `{}`, `[]`, `null`, `"str"`, `{"generation":1}`: **lỗi** (BUG-003) |
| Đua 3 cửa sổ báo cáo cùng lúc (local) | **Mất cập nhật** (BUG-001). Remote: đúng (30/30 vòng) |

## 8. Bug

### BUG-001 — LocalSignalBus mất cập nhật khi ≥ 2 cửa sổ ghi gần như cùng lúc (Medium)
- Liên quan: SM-7 AC3 (bậc lùi G2), §4 #1-2. Env: Chromium headless 1243 / Linux, 1 profile, 4 cửa sổ cùng origin.
- Tái hiện: `cd tests/e2e && npx playwright test specs/bus.spec.ts -g "local .*concurrent"` (test đang `test.fail`; bỏ dòng `test.fail(mode === 'local', 'BUG-001')` để thấy đỏ). Tay: mở `?mode=local&device=A`, `B`, `C`; reset; gọi `__sm.bus.report({type:'phone', value:'0900000002', scenarioId:'IMPERSONATE_POLICE'})` ở cả 3 cửa sổ trong cùng một tick của runner.
- Mong đợi: 3 báo cáo `accepted`, báo cáo thứ 3 lên `HIGH_RISK`, 1 alert, `lookup` = `3-10`.
- Thực tế: cả 3 trả `accepted` / `SUSPICIOUS`, **không có alert nào**, `lookup` = `1-2` (ghi đè nhau). Tần suất 8-14 trên 40 vòng (20-35 %) trong 3 phiên; tuần tự giữa các cửa sổ (A xong rồi B rồi C) 0/40 lỗi; remote 30/30 đúng.
- Nguyên nhân khả dĩ (từ log `getItem/setItem` chèn vào từng trang): Web Locks vẫn tuần tự hóa đúng thứ tự, nhưng cửa sổ giữ khóa sau đọc `localStorage` **cũ** — không thấy ghi của cửa sổ trước đó 0,2 ms trước (ví dụ B đọc "1 báo cáo" dù C vừa ghi xong "2 báo cáo"). Tức khóa được nhả trước khi ghi hiển thị giữa các tiến trình renderer. Chưa chứng minh ở mức engine, mới là suy luận từ log.
- Rủi ro demo: thấp nếu thao tác tay cách nhau giây; cao hơn khi kịch bản bấm hai nút gần như đồng thời (ví dụ `simulateReport` từ control + báo cáo từ A). Đề xuất cho backend: một cửa sổ "chủ" giữ state (leader qua Web Lock) hoặc IndexedDB transaction, hoặc ghi kèm số phiên bản + đọc lại xác nhận rồi thử lại.

### BUG-002 — deviceId `__proto__` qua được regex, làm hỏng dedupe/đếm và thổi phồng trending (Medium, chống lạm dụng)
- Liên quan: §4 #1 (mỗi `deviceId` tính 1 lần), SM-045. Env: server thật (remote); bản local cùng regex nhưng deviceId do chính người dùng sở hữu.
- Tái hiện:
```
curl -s -XPOST localhost:3001/api/reports -H 'content-type: application/json' -H 'x-device-id: __proto__' -d '{"type":"phone","value":"0922222222","scenarioId":"IMPERSONATE_BANK"}'   # lặp 20 lần
curl -s -XPOST localhost:3001/api/lookup -H 'content-type: application/json' -d '{"type":"phone","value":"0922222222"}'
curl -s localhost:3001/api/trending
```
- Mong đợi: lần 1 `accepted`, các lần sau `duplicate`; `lookup` = `1-2`/`SUSPICIOUS`; `count24h` của IMPERSONATE_BANK = 1.
- Thực tế: cả 20 lần `accepted`; `lookup` = `UNKNOWN`, `reportCount: "0"` (báo cáo không được ghi); `count24h` = **20**. Nguyên nhân: `indicator.reporters` là object thường, `reporters['__proto__'] = scenarioId` không tạo khóa; `Object.hasOwn` luôn false; mỗi lần vẫn `state.reports.push`.
- Tác động: một request lặp lại làm trending/"đang lan" tăng tùy ý từ MỘT thiết bị (vượt `SPREADING_PER_HOUR`), mà không cần nhiều deviceId; báo cáo hợp lệ bị nuốt im lặng. Đề xuất: dùng `Map`/`Object.create(null)` hoặc cấm khóa đặc biệt; test tự động: `abuse.spec › device id "__proto__"` (2 test, đang `test.fail`).

### BUG-003 — State localStorage hợp lệ JSON nhưng sai schema làm mọi lệnh bus local ném TypeError (Low)
- Liên quan: SM-7 AC3 (độ tin cậy bậc lùi). Env: Chromium.
- Tái hiện: mở `?mode=local&device=A`, trong console `localStorage.setItem('sm.state','{}')` rồi `__sm.bus.lookup('phone','0900000001')`. Tương tự với `[]`, `null`, `"str"`, `{"generation":1}`.
- Mong đợi: bus tự reseed như khi chuỗi không phải JSON (đã đúng với `{not json` và chuỗi rỗng).
- Thực tế: `lookup/report/alerts/trending` đều reject `TypeError: Cannot read properties of undefined (reading '<hash>')` (không phải `BusError`, và thông điệp lộ một khóa hash). Kịch bản thực tế: đổi schema giữa hai lần chạy thử nhưng localStorage của laptop demo còn state cũ. Chưa kiểm `demo.reset()` có phục hồi được không. Đề xuất: validate hình dạng trong `load()` rồi reseed; hoặc gắn `schemaVersion`. Test: `chaos.spec › corrupt or foreign-schema…` (đang `test.fail`).

## 9. Quan sát khác (không tính là bug)

1. `X-Device-Id` do client tự chọn, không có xác thực/rate limit: 3 id giả đủ ép `HIGH_RISK` cho bất kỳ số nào (`abuse.spec › known limitation`). Chấp nhận được cho demo localhost; ghi nhận là rủi ro đầu độc dữ liệu nếu đưa ra ngoài demo.
2. `pnpm lint` đang đỏ vì `scripts/demo.mjs:62` (xem §2).
3. Trần 50 stream trả 500 chứ không 429/503 — đúng contract §5 (`500 UNAVAILABLE`), nhưng client `RemoteSignalBus` sẽ retry mỗi 1 s vô hạn nếu bị từ chối.

## 10. Chưa kiểm / giả định

- **UI thật**: `apps/web/src/App.tsx` chỉ là `<h1>`; popup, trang điều khiển, cảnh báo ngoài app chưa test được. Mọi test dùng harness gọi bus trực tiếp.
- **Trình duyệt**: chỉ Chromium headless. Chưa thử Chrome có giao diện, Safari, Firefox (đã cài `/usr/bin/firefox` nhưng không dùng). BUG-001 có thể phụ thuộc engine/cơ chế tiến trình; chưa so sánh.
- **Thiết bị thật**: hai cửa sổ cùng một máy, không phải hai điện thoại qua Wi-Fi/hotspot; không đo độ trễ mạng, không thử giới hạn của hệ điều hành (ngủ tab, throttle nền).
- **Timeout cứng**: `IDLE_TIMEOUT_MS = 35 s` của remote, heartbeat 15 s, hạn hiệu lực presence local 5 s khi cửa sổ bị kill (không gửi `bye`) — chưa tự kiểm (heartbeat 15 s đã có trong `contract.test.ts`).
- **Lệnh 1 bước** `scripts/demo.mjs` / `pnpm demo`: chưa chạy.
- Hiệu năng tải: không kiểm với nhiều hơn vài cửa sổ.
- Phiên bản Playwright và Chromium không khớp revision (dùng bản cache): chạy ổn định 2/2 lần nhưng chưa thử bản chính thức.

## 11. File tạo

- `tests/e2e/`: `package.json`, `package-lock.json`, `playwright.config.ts`, `global-setup.ts`, `server.ts`, `lib.ts`, `harness/{index.html,entry.ts}`, `specs/{bus,abuse,chaos,pii}.spec.ts`, `.gitignore`.
- `prototype/docs/qa/sm7-test-report.md` (file này).
