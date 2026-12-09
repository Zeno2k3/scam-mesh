# ADR-0002: Stack tối giản cho demo nhà đầu tư 12/12/2026 (3 ngày làm)

- Trạng thái: **Accepted** (09/12/2026 — người dùng chốt phương án C; chỉ chạy localhost, có thể dùng Docker nhưng không deploy/tunnel; demo bằng khung điện thoại giả lập trên laptop). Các mục về tunnel/điện thoại thật/link công khai trong ADR này không còn áp dụng.
- Ngày: 2026-12-09
- Người đề xuất: Backend (kiến trúc)
- Thay thế tạm thời: [ADR-0001](../../../../docs/architecture/adr/0001-prototype-stack.md) (chuyển sang **Deferred — áp dụng sau demo**)
- Liên quan: [tech-stack.md](../../../../docs/architecture/tech-stack.md), [overview.md](../../../../docs/architecture/overview.md)

## 1. Bối cảnh (quyết định người dùng 09/12)

- D1: 3 ngày làm (09–11/12), demo 12/12. D2: người xem là nhà đầu tư → ưu tiên "wow" + câu chuyện, không cần API đối tác/console moderator thật.
- D3: mobile web (giao diện điện thoại, có thể PWA). D4: mọi người dùng app đều nhận cảnh báo (broadcast, không cần đăng ký chủ đề). D5: stack chưa chốt, phải đơn giản nhất.
- Phạm vi demo: (1) tra cứu SĐT/STK/link → mức rủi ro + hành động; (2) báo cáo + thể hiện ẩn danh hóa trên UI; (3) máy A báo cáo → máy B nhận cảnh báo trong vài giây; (4) feed kịch bản đang lan; (5) màn mô phỏng cuộc gọi đến từ số bị gắn cờ. Dữ liệu giả.
- Tiêu chí số 1 là **độ tin cậy khi demo trực tiếp**, sau đó là tốc độ dựng. Không cần scale, không cần persistence lâu dài.

## 2. Các phương án

| | **(A) Chỉ frontend + BroadcastChannel** | **(B) Next.js 1 app + API routes + SSE, deploy 1 link** | **(C) Vite SPA + server Node 1 file (in-memory + SSE), có chế độ offline dự phòng** |
|---|---|---|---|
| Mô tả | React SPA, dữ liệu seed JSON trong bundle, state ở `localStorage`; tab A gửi báo cáo → tab B nhận qua `BroadcastChannel`. Demo bằng 2 khung điện thoại trên 1 laptop (hoặc 1 trang chứa 2 iframe). | Next.js (App Router), route handlers `/api/*`, store in-memory hoặc SQLite, SSE cho cảnh báo; deploy Vercel/Render để 2 điện thoại thật mở cùng URL. | SPA (Vite + React) gọi qua 1 interface `SignalBus` có 2 bản cài: **remote** (fetch + SSE tới server Node ~150 dòng, store in-memory, seed JSON) và **local** (= phương án A). Server phục vụ luôn file SPA (cùng origin). Chạy trên laptop; điện thoại vào qua hotspot/LAN hoặc tunnel HTTPS. |
| Thời gian dựng phần "hạ tầng" | ~1–2 giờ | ~0,5–1 ngày (gồm deploy + gỡ lỗi SSE trên hosting) | ~0,5 ngày (A trước, server thêm ~3–4 giờ ngày 2) |
| Độ tin cậy demo trực tiếp | **Rất cao**: không mạng, không server | **Trung bình**: phụ thuộc Wi-Fi hội trường + hosting. Trên Vercel serverless, bộ nhớ không chia sẻ giữa các instance → báo cáo ở A có thể không tới B; SSE dài bị giới hạn thời lượng function. Render free tier ngủ sau ~15 phút → cold start 30–50 s. | **Cao**: đường chính là 2 thiết bị thật; nếu mạng hỏng, bật `?mode=local` và chuyển sang 2 khung trên laptop trong < 10 s, kịch bản không đổi |
| Chi phí | 0 | 0 (free tier) nhưng cần tài khoản; muốn ổn định cần Upstash Redis/instance trả phí nhỏ | 0 (laptop); tunnel `cloudflared` quick tunnel miễn phí, không cần tài khoản |
| Tái sử dụng sau demo | UI component, seed data, copy cảnh báo, logic chấm điểm thuần | UI + route handlers (nhưng lệch hướng ADR-0001: Fastify tách riêng) | UI, `packages/core` thuần (normalize, HMAC, mask, score), contract `/api/*` gần với `/v1` của ADR-0001; server 1 file có thể thay bằng Fastify + Postgres mà frontend không đổi (chỉ đổi bản cài `SignalBus`) |
| Rủi ro chính | Nhà đầu tư hỏi "có chạy thật giữa 2 máy không?" → không chứng minh được bằng 2 điện thoại thật; ẩn danh hóa chỉ là minh họa phía client | Hạ tầng hosting là điểm hỏng đơn lẻ đúng lúc demo; tốn thời gian gỡ lỗi deploy trong 3 ngày | Cần 1 buổi tổng duyệt trên đúng mạng/thiết bị; phải giữ laptop mở (không sleep) suốt demo; 2 bản cài `SignalBus` phải cùng hành vi |

Phương án đã loại sớm: Firebase/Supabase Realtime (thêm tài khoản + SDK + rule bảo mật, không tái sử dụng được với ADR-0001); WebSocket (không cần 2 chiều); Web Push hệ điều hành (cần service worker + VAPID + HTTPS, iOS chỉ chạy khi PWA đã "Add to Home Screen" — quá rủi ro cho 3 ngày, dùng **cảnh báo trong app**: banner toàn màn hình + rung + âm thanh).

## 3. Quyết định đề xuất: **(C)**, xây theo thứ tự A → C

1. **Ngày 1 (09/12):** dựng SPA với `SignalBus` bản **local** (BroadcastChannel) — tức phương án A hoàn chỉnh. Cuối ngày 1 đã có một bản demo được trên 1 laptop.
2. **Ngày 2 (10/12):** thêm server Node 1 file + bản **remote** của `SignalBus`. Thử 2 điện thoại thật qua hotspot và qua tunnel.
3. **Ngày 3 (11/12):** chỉ polish + tổng duyệt ≥ 3 lần trên đúng thiết bị/mạng; quay video dự phòng. **Không thêm hạ tầng mới ngày 3.**
4. Nếu đến trưa ngày 2 server chưa ổn → dừng, demo bằng A (không ảnh hưởng câu chuyện).

Lý do: A cho "sàn an toàn" ngay ngày 1; C thêm "wow" (2 điện thoại thật, độ trễ vài giây) mà không đặt cược buổi demo vào hosting. B bị loại vì Vercel serverless phá giả định in-memory/SSE, và host long-running free tier có cold start.

## 4. Stack cụ thể

| Lớp | Lựa chọn |
|---|---|
| Ngôn ngữ | TypeScript, Node.js 22 LTS, pnpm |
| Frontend | React 18 + Vite + Tailwind; manifest PWA tối thiểu (icon, `display: standalone`), không service worker phức tạp |
| Server (chỉ phương án C) | `apps/api/server.ts`: Fastify (đồng bộ ADR-0001) hoặc `node:http`; store = `Map` in-memory nạp từ `seed.json`; SSE `text/event-stream` + heartbeat 15 s; phục vụ `apps/web/dist` |
| Logic dùng chung | `packages/core`: `normalizePhone` (E.164 qua `libphonenumber-js`), `normalizeUrl`, `hmacIndicator`, `mask`, `score`, danh mục kịch bản |
| Dữ liệu | `seed.json` (dữ liệu giả, xem §6) + `POST /api/demo/reset` khôi phục trạng thái đầu |
| Không dùng cho demo | Postgres, Redis, queue, Docker, auth, multi-tenant, OpenAPI đầy đủ |

**Contract tối thiểu** (frontend làm song song; đặt cùng shape cho cả bản local và remote):

| Endpoint | Mục đích |
|---|---|
| `GET /api/lookup?type=phone\|bank\|url&value=` | Trả `{ level: SAFE\|SUSPICIOUS\|HIGH_RISK, reportCount, scenario, advice[], masked }` |
| `POST /api/reports` body `{ type, value, bankCode?, scenarioId, description? }` | Chuẩn hóa → HMAC → cập nhật điểm → phát sự kiện. Trả `{ hashPrefix, masked, level }` để UI minh họa ẩn danh |
| `GET /api/stream` (SSE) | Sự kiện `alert` `{ id, masked, type, scenarioId, level, createdAt }` và `trending` |
| `GET /api/trending` | Feed kịch bản đang lan (đếm 24h, seed + báo cáo mới) |
| `POST /api/demo/reset` | Reset về seed (chỉ bật khi `DEMO_MODE=1`) |

**Ẩn danh hóa trong demo (để nói với nhà đầu tư, và làm đúng ngay cả với dữ liệu giả):**
- Server HMAC-SHA256 giá trị đã chuẩn hóa bằng `INDICATOR_PEPPER` (env), chỉ lưu `hash + masked + scenarioId + đếm`. Giá trị thô chỉ sống trong biến cục bộ của request; không log body.
- `description` (mô tả tự do) **không lưu, không phát** sang máy khác — chỉ dùng tại chỗ; sự kiện cảnh báo chỉ mang masked + kịch bản.
- Bản local (chế độ A): HMAC bằng Web Crypto với pepper demo — **chỉ để minh họa**, ghi rõ trong code và tài liệu.

## 5. Hệ quả

- (+) Luôn có bản demo chạy được từ cuối ngày 1; đường nâng cấp lên 2 điện thoại thật không đụng UI.
- (+) `packages/core` + contract `/api/*` tái sử dụng khi quay lại ADR-0001 (đổi sang `/v1`, thêm Postgres/Redis/queue).
- (−) Không persistence, không auth, không chống đầu độc: chấp nhận vì là demo; nói rõ trong slide "Lộ trình sau demo".
- (−) In-memory + 1 process: không scale, mất dữ liệu khi restart — đúng ý đồ (reset trước mỗi lần demo).
- (−) Hai bản cài `SignalBus` có thể lệch hành vi → tester chạy cùng 1 checklist trên cả hai chế độ.

## 6. Điều người dùng cần verify

- [ ] Chốt phương án **C** (hay chọn A thuần / B).
- [ ] Hình thức demo: chiếu laptop với 2 khung điện thoại là đủ, hay **bắt buộc** 2 điện thoại thật trên tay?
- [ ] Mạng tại địa điểm 12/12: có Wi-Fi/4G ổn định không; được dùng hotspot điện thoại hoặc tunnel (`cloudflared`) không?
- [ ] Điện thoại demo là iOS hay Android (ảnh hưởng rung, âm thanh, PWA)?
- [ ] Đồng ý dùng **cảnh báo trong app** (không có thông báo hệ điều hành khi app đóng)?
- [ ] Có cần link công khai để nhà đầu tư tự thử sau buổi demo không? (Nếu có → thêm 1 host long-running, ngoài phạm vi 3 ngày.)
- [ ] Team chấp nhận React + TypeScript + Node 22?
- [ ] Dữ liệu giả: không dùng SĐT/STK/domain có thật (domain dùng `.example`/`.test`, SĐT/STK sinh ngẫu nhiên kèm nhãn "dữ liệu minh họa") để tránh vu khống người thật trên màn chiếu.
