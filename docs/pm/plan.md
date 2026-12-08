# Scam Mesh — Kế hoạch Prototype

> Trạng thái: Draft v0.1 — 2026-12-09 — Owner: PM
> Đầu vào: [vision.md](../product/vision.md), [backlog.md](../product/backlog.md), [demo-script.md](../product/demo-script.md), [overview.md](../architecture/overview.md), [tech-stack.md](../architecture/tech-stack.md), [ADR-0001](../architecture/adr/0001-prototype-stack.md). Rủi ro: [risks.md](./risks.md).
> Hiện trạng repo (2026-12-09): chỉ có tài liệu PO + kiến trúc draft; **chưa có code, chưa có design, chưa có OpenAPI, chưa có CI**.

## 1. Giả định lập kế hoạch (có thể sai — cần người dùng xác nhận)

| # | Giả định |
|---|---|
| G1 | Prototype để demo cho đối tác/nhà đầu tư; làm trong 4–6 tuần (A1). Luồng cốt lõi chạy thật đầu-cuối; ngân hàng/nhà mạng, giọng nói là mock/OUT (A2, A3). Dữ liệu demo là dữ liệu giả (A4). |
| G2 | Sprint 1 tuần, thứ Hai → thứ Sáu. Sprint 0 ngắn (10–11/12) để chốt quyết định + khởi động. Sprint 1 bắt đầu **thứ Hai 14/12/2026**. |
| G3 | Ngày nghỉ: **01/01/2027** (Tết Dương lịch) → Sprint 3 chỉ có 4 ngày. Mọi phương án kết thúc trước kỳ nghỉ Tết Nguyên đán 2027. |
| G4 | Team = các agent trong `.claude/agents/` (po, designer, frontend, backend, devops, tester) do main session điều phối; người dùng là người duyệt/chốt quyết định. **Velocity chưa biết** — giả định ~20 story point/sprint, hiệu chỉnh sau Sprint 1. |
| G5 | Stack theo ADR-0001 (TypeScript, Fastify, Postgres + graphile-worker, Redis, SSE, React). "Staging" = `docker compose` trên máy demo (local); VM cloud chỉ khi người dùng duyệt (D7). |
| G6 | Story point (Fibonacci) tính cho **cả story** (backend + frontend + test), không tính việc nền (design, contract, infra) — việc nền ghi riêng theo vai trò. |

## 2. Ước lượng backlog

| Story | SP | Lý do ngắn | Story | SP | Lý do ngắn |
|---|---|---|---|---|---|
| SM-001 Auth demo + rate limit | 3 | JWT cookie, RBAC, rate limit Redis | SM-013 Tra cứu | 3 | 1 endpoint + màn kết quả, rate limit |
| SM-002 Báo cáo SĐT | 2 | Form + endpoint dùng core | SM-014 Watchlist + chủ đề | 3 | CRUD đơn giản, giới hạn 50 |
| SM-003 Báo cáo STK | 2 | Như SM-002 + danh sách ngân hàng | **SM-015 Cảnh báo real-time** | **8** | SSE + Redis pub/sub + fan-out + offline + thu hồi + đo time-to-alert |
| SM-004 Báo cáo link | 2 | Chuẩn hóa URL ở core | SM-016 Khiếu nại/gỡ | 5 | Luồng 2 phía (user + moderator), tác động lên cảnh báo |
| SM-005 Báo cáo QR | 5 | Decode in-memory + parser VietQR tự viết | SM-017 Partner Lookup API | 3 | Tái dùng lookup, API key, quota |
| SM-006 Báo cáo chat | 5 | Extract + redact + draft + preview | SM-018 Partner webhook | 5 | Ký HMAC, retry, partner-mock app |
| SM-007 Chuẩn hóa | 3 | Hàm thuần, nhiều case | SM-019 Dashboard | 5 | Aggregation + p50/p95 + UI |
| SM-008 HMAC/mask/no-log PII | 3 | Core + pino redact + scan test | SM-020 Seed + reset + simulate | 5 | Dữ liệu gán nhãn, reset < 1', nút demo |
| SM-009 Chấm điểm | 3 | Hàm thuần + history | SM-021 Audit log | 2 | Bảng append-only + màn xem |
| SM-010 Trust + burst | 5 | Nhiều edge case, là cảnh chống đầu độc | SM-022 Retention | 2 | Cron job |
| SM-011 Kịch bản chat | 5 | Matcher tiếng Việt bỏ dấu + trending | SM-023 Chia sẻ | 2 | Ảnh/text masked |
| SM-012 Hàng đợi moderator | 5 | Console + quyết định + tác động cảnh báo | SM-024 Clustering | 5 | pg_trgm, độ chắc chắn thấp |

Tổng: **Must (SM-001…016 + SM-020) = 67 SP**, Should (017, 018, 019, 021) = 15 SP, Could (022, 023, 024) = 9 SP → toàn bộ IN = 91 SP.

## 3. Hai phương án

| | **Phương án A — 4 tuần tối thiểu** | **Phương án B — 6 tuần đầy đủ** |
|---|---|---|
| Phạm vi | SM-001…016 + SM-020 (67 SP) | A + SM-017, 018, 019, 021 (+ 022, 023 nếu kịp; SM-024 mặc định cắt) |
| Demo | **Thứ Sáu 08/01/2027** | **Thứ Sáu 22/01/2027** |
| Tải | ~22 SP/sprint ở S1–S3, S4 gần như không có buffer | ~15–17 SP/sprint, có 1 sprint hardening riêng |
| Demo script | **Thiếu** cảnh dashboard (0:00, 4:45), cảnh đối tác ngân hàng (2:45–3:30), audit log → PO phải làm bản cắt (Q-PO1) | Chạy đủ 8 cảnh như demo-script.md |
| Rủi ro | Cao: velocity chưa biết, mất điểm bán B2B (API/webhook) | Trung bình |

**Khuyến nghị PM: Phương án B** nếu khán giả demo có đối tác ngân hàng/ví/nhà mạng (cảnh API + webhook là bằng chứng "B2B-ready"). Chọn A chỉ khi ngày demo cố định trước 10/01. Quyết định cuối: người dùng (D1, D2). Sprint 1–3 **giống nhau** ở hai phương án → có thể bắt đầu trước khi chốt A/B, chậm nhất chốt cuối Sprint 1.

## 4. Milestone

| Mốc | Ngày | Tiêu chí |
|---|---|---|
| M0 — Kickoff | 11/12 | D1–D5 đã chốt (mục 8); ADR-0001 Accepted |
| M1 — Contract freeze | 15/12 (thứ Ba S1) | `openapi.yaml` v1 merged; design flow cốt lõi v1; skeleton chạy `docker compose up` |
| M2 — Báo cáo → điểm | 24/12 | Báo cáo chat/SĐT/STK/link → mức rủi ro đổi, tra cứu thấy được, chạy trên staging |
| M3 — Cảnh báo ≤ 60 s | 31/12 | Watcher nhận cảnh báo SSE ≤ 60 s; moderator xác minh/bác bỏ; khiếu nại hoạt động |
| M4A — Demo (A) | 08/01/2027 | Demo script bản cắt chạy 3 lần liên tiếp sau reset |
| M4B — Partner flow (B) | 08/01/2027 | Lookup API + webhook + audit log trên staging |
| M5B — Feature freeze (B) | 15/01/2027 | Dashboard + reset/simulate + privacy view; sau mốc này chỉ sửa bug |
| M6B — Demo (B) | 22/01/2027 | Demo script đầy đủ chạy 3 lần liên tiếp, video dự phòng đã quay |

## 5. Critical path và việc song song

**Critical path** (trễ bất kỳ bước nào là trễ demo):

```
Chốt D1–D5 (+ D6, D8) → OpenAPI v1 freeze → packages/core (normalize, HMAC, redact, matcher) + DB schema
→ POST /v1/report-drafts + /v1/reports (SM-006) → worker score + burst (SM-009/010)
→ fan-out + SSE + alert UI (SM-015) → moderator + khiếu nại (SM-012/016)
→ seed/reset/simulate (SM-020) → tổng duyệt 3 lần liên tiếp
```

SM-015 (8 SP) là mắt xích rủi ro nhất: cần backend (fan-out, SSE) và frontend (nhận stream, offline, thu hồi) xong cùng tuần S3.

**Chạy song song:**
- Từ ngày đầu S1: backend viết `packages/core` (hàm thuần, test theo bảng AC, **không cần chờ contract**) ‖ designer làm flow ‖ devops dựng monorepo + compose + CI ‖ tester viết test plan + bộ dữ liệu gán nhãn.
- Sau M1 (contract freeze): frontend làm UI trên mock sinh từ OpenAPI ‖ backend implement endpoint ‖ tester viết integration/E2E theo contract.
- Phương án B, S4: partner-mock + webhook (backend) ‖ audit view + chuẩn bị dashboard (frontend) ‖ QR (backend + frontend).

## 6. Kế hoạch sprint

Quy ước task: `[vai trò] việc (story)`. Mỗi sprint kết thúc bằng demo nội bộ + status report `docs/pm/status/YYYY-MM-DD.md` (thứ Sáu).

### Sprint 0 — Chốt nền (10–11/12, 2 ngày)
- **Mục tiêu**: có quyết định và đầu vào để S1 chạy không bị chặn.
- [user] chốt D1–D5 (mục 8). [backend] chuyển ADR-0001 sang Accepted sau khi user duyệt.
- [po] trả lời câu hỏi PO cho PM (mục 9: Q-PO1…Q-PO3); cập nhật vision/backlog theo quyết định.
- [designer] bắt đầu user flow: báo cáo (chat/SĐT/STK/link), tra cứu, cảnh báo, console moderator → `docs/design/`.
- [backend] bắt đầu `docs/architecture/api/openapi.yaml`.
- [devops] khởi tạo monorepo pnpm (`apps/`, `packages/`), `.env.example`, `.gitignore` cho `.env`.
- **Deliverable**: danh sách quyết định đã chốt (ghi vào plan này), OpenAPI draft.

### Sprint 1 — Nền móng (14–18/12) — chung cho A và B
- **Mục tiêu**: contract freeze; core privacy/chuẩn hóa chạy được có test; đăng nhập demo; môi trường chạy 1 lệnh.
- **Stories**: SM-001, SM-007, SM-008, SM-011 (phần matcher), SM-020 (phần seed dữ liệu) — ~16 SP.

| Vai trò | Task |
|---|---|
| designer | Spec màn hình (wireframe + trạng thái lỗi/rỗng) cho báo cáo, tra cứu, cảnh báo, watchlist (SM-002…006, 013–015) — **xong thứ Ba 15/12**; console moderator + khiếu nại (SM-012, 016) — xong thứ Sáu. Ngôn ngữ nhãn cảnh báo theo SM-013 AC4. |
| backend | OpenAPI v1 freeze 15/12 (M1). `packages/core`: normalize (SM-007), HMAC/mask (SM-008), redact + extract (nền cho SM-006), scenario matcher + 5 kịch bản (SM-011), công thức điểm (nền SM-009). DB schema + migration. Auth demo + RBAC + rate limit (SM-001). pino redact + `scrubPII()`. |
| frontend | Khởi tạo `apps/web` (React + Vite), sinh type từ OpenAPI, mock API; app shell, đăng nhập (SM-001), layout theo design. |
| devops | `infra/docker-compose.yml` (postgres, redis, migrate, api, worker, web); CI: lint, `tsc`, unit + integration test, **secret scan**; lệnh `pnpm db:seed`. |
| tester | `docs/qa/test-plan.md` từ AC SM-001…016 + tiêu chí demo; bộ dữ liệu gán nhãn (≥ 200 indicator, ≥ 50 chat scam + ≥ 50 vô hại) cùng backend (SM-020 AC1); script quét PII DB + log (SM-008 AC3). |
| po | Review design + OpenAPI so với AC; trả lời câu hỏi phát sinh trong ≤ 1 ngày. |

- **Phụ thuộc**: S0 quyết định → design + OpenAPI → frontend mock. Core không phụ thuộc contract.
- **DoD riêng**: unit test core đạt 100% ví dụ trong AC SM-007/008/011; `docker compose up` chạy được api + web + db; đăng nhập bằng tài khoản seed; PII scan chạy trong CI.

### Sprint 2 — Báo cáo → chấm điểm → tra cứu (21–25/12) — chung cho A và B
- **Mục tiêu**: M2 — báo cáo thật làm đổi mức rủi ro, tra cứu thấy kết quả; chống đầu độc ở tầng điểm.
- **Stories**: SM-002, 003, 004, 006, 009, 010, 013 — ~22 SP.

| Vai trò | Task |
|---|---|
| backend | `POST /v1/report-drafts` (chat), `POST /v1/reports` (SĐT/STK/link/draft) + idempotency + dedupe reporter; worker `score-indicator` + level history (SM-009); trust + burst (SM-010); `POST /v1/lookup` + rate limit (SM-013). |
| frontend | Form báo cáo SĐT/STK/link (SM-002…004); luồng chat: dán → preview redacted → bỏ chọn indicator → gửi (SM-006); màn tra cứu + kết quả theo mức (SM-013). |
| designer | Spec cảnh báo real-time + trạng thái "đã thu hồi" (SM-015), màn khiếu nại (SM-016), màn demo/privacy view; review UI đã build. |
| devops | Staging = compose trên máy demo (hoặc VM nếu D7 duyệt); deploy từ `main` bằng 1 lệnh; healthcheck; log JSON. |
| tester | Integration test cho endpoint mới; E2E Playwright báo cáo → tra cứu; test kịch bản poisoning (SM-010 AC1); đo FP matcher trên bộ vô hại. |

- **Phụ thuộc**: OpenAPI + core (S1). SM-009 cần SM-010 cho trọng số → làm cùng sprint.
- **DoD riêng**: báo cáo chat demo-script → trích 3 indicator, gán "Giả danh công an"; 3 reporter tin cậy → `HIGH_RISK`; 10 tài khoản mới → `BURST`, không đổi mức; tra cứu số chưa có dữ liệu không hiện "an toàn"; PII scan = 0.

### Sprint 3 — Cảnh báo real-time + moderation (28/12–31/12, 4 ngày) — chung cho A và B
- **Mục tiêu**: M3 — người theo dõi nhận cảnh báo ≤ 60 s; moderator xác minh/bác bỏ; khiếu nại gỡ được nhãn.
- **Stories**: SM-014, SM-015, SM-011 (phần trending), SM-012, SM-016 — ~21 SP (sprint ngắn → **sprint rủi ro nhất**).

| Vai trò | Task |
|---|---|
| backend | Watchlist + subscription (SM-014); `shouldNotify()`, fan-out, Redis pub/sub, SSE + `Last-Event-ID`, ack (SM-015); trending kịch bản; queue + decisions moderator (SM-012); appeals (SM-016); thu hồi cảnh báo. |
| frontend | Nút Theo dõi, cài đặt chủ đề (SM-014); nhận SSE, toast + danh sách cảnh báo, chưa đọc khi offline, trạng thái thu hồi, fallback polling (SM-015); console moderator (SM-012); khiếu nại (SM-016). |
| tester | Đo time-to-alert p95 (SM-015 AC1/AC4); E2E: reject → thu hồi; appeal → `UNDER_APPEAL` → không push; 403 cho non-moderator. |
| devops | Kiểm tra SSE qua reverse proxy (không buffer), heartbeat; script reset nhanh. |
| po | Nghiệm thu M3 theo AC; chốt bản demo-script theo phương án đã chọn. |

- **Phụ thuộc**: SM-015 cần SM-009/010 (S2) và SM-014. SM-016 cần SM-012.
- **DoD riêng**: cảnh 2:00–2:45 và 3:30–4:15 của demo-script chạy được trên staging; time-to-alert p95 ≤ 60 s.

### Phương án A — Sprint 4: Hoàn thiện + Demo (04–08/01/2027)
- **Stories**: SM-005 (QR), SM-020 (reset < 1', simulate `community_reports`/`spam_attack`, privacy view) — ~8 SP + sửa bug.
- [backend] QR draft + VietQR; endpoint demo. [frontend] upload QR, nút demo, privacy view. [tester] chạy demo script bản cắt 3 lần liên tiếp, PII scan toàn bộ log buổi chạy. [devops] máy demo + máy dự phòng, quay video dự phòng. [po] tập thuyết minh, slide thay cho cảnh dashboard/đối tác.
- Feature freeze **thứ Tư 06/01**; tổng duyệt 07/01; **demo 08/01**.

### Phương án B — Sprint 4: Đối tác + QR (04–08/01/2027)
- **Stories**: SM-005, SM-017, SM-018, SM-021 + phần Must còn dở từ S1–S3 (ưu tiên trước) — ~15 SP.
- [backend] partner API key + quota, `POST /v1/partner/lookup`, webhook ký HMAC + retry + revoked, `apps/partner-mock`; audit append-only; QR. [frontend] audit log view, upload QR, trang partner-mock (nếu backend không làm). [tester] latency lookup p95 ≤ 500 ms (autocannon), verify chữ ký, webhook ≤ 60 s. [devops] thêm `partner-mock` vào compose.
- **DoD riêng**: M4B — cảnh 2:45–3:30 chạy được.

### Phương án B — Sprint 5: Dashboard + công cụ demo (11–15/01/2027)
- **Stories**: SM-019, SM-020 (reset/simulate/privacy view), SM-022, SM-023 — ~12 SP. SM-024 chỉ làm nếu S1–S4 không nợ việc (mặc định cắt).
- [backend] `/v1/stats/overview`, retention cron, endpoint demo. [frontend] dashboard, nút demo, privacy view, chia sẻ. [tester] chạy demo script đầy đủ lần 1, đo precision/FP trên seed. [designer] polish UI demo.
- **Feature freeze 15/01 (M5B).**

### Phương án B — Sprint 6: Hardening + Demo (18–22/01/2027)
- Chỉ sửa bug, hiệu năng, ổn định. [tester] 3 lần liên tiếp sau reset, PII scan, báo cáo kết quả metrics vision §6. [devops] máy dự phòng, video dự phòng. [po] tập thuyết minh, slide. Tổng duyệt 21/01; **demo 22/01**.

## 7. Definition of Done

**Story DoD** (áp dụng mọi story):
1. Code qua PR, được review bởi agent/người khác tác giả; không commit secret (secret scan xanh).
2. CI xanh: lint, `tsc`, unit + integration; mỗi AC có ít nhất 1 test (tester xác nhận ánh xạ AC → test).
3. Privacy: PII scan DB + log = 0 kết quả; không log body; nhãn cảnh báo đúng SM-013 AC4.
4. Contract: endpoint khớp `openapi.yaml`; thay đổi contract sau freeze phải có PR cập nhật OpenAPI + báo frontend/tester.
5. Tài liệu cập nhật (design/architecture/qa liên quan); PO nghiệm thu AC.
6. Deploy lên staging (compose) từ `main` và smoke test pass.

**Sprint DoD**: mọi story cam kết đạt Story DoD hoặc được ghi rõ là chuyển sprint (không "gần xong"); demo nội bộ cuối sprint trên staging; status report đã viết; risks.md đã rà.

## 8. Quyết định người dùng cần chốt

| ID | Quyết định | Nguồn | Mặc định nếu không chốt | Hạn chốt |
|---|---|---|---|---|
| D1 | 4 tuần (A) hay 6 tuần (B)? Ngày demo cụ thể? | PO Q4 | B, demo 22/01/2027 | **11/12** (muộn nhất 18/12) |
| D2 | Khán giả chính: nhà đầu tư hay đối tác cụ thể (ngân hàng/nhà mạng)? | PO Q1 | Cả hai → giữ SM-017/018 ở mức Should | **11/12** |
| D3 | Web responsive là đủ, không cần app mobile? | PO Q2 | Web responsive | **11/12** (designer bắt đầu) |
| D4 | "Người có nguy cơ tương tự" = watchlist + đăng ký chủ đề kịch bản? | PO Q6 | Đồng ý A6 | **11/12** |
| D5 | Chấp nhận stack ADR-0001 (TS/Fastify/Postgres/Redis/SSE)? | Backend ADR-0001 | Chấp nhận | **11/12** |
| D6 | Được dùng LLM/AI bên ngoài cho kịch bản chat (chỉ dữ liệu giả)? | PO Q3, backend T3 | Không — keyword matcher | **15/12** (trước contract freeze) |
| D7 | Môi trường demo: laptop local hay VM cloud? (VM cần duyệt hạ tầng/chi phí) | Backend T2 | Laptop + máy dự phòng | **18/12** |
| D8 | Giải mã QR phía server (in-memory) hay phía client (ảnh không rời máy)? | Backend T5 | Server, in-memory | **15/12** |
| D9 | Có rà soát pháp lý nhãn cảnh báo + thông điệp NĐ 13 trước demo bên ngoài? | PO Q7 | Có, rà soát nhẹ | Chốt có/không **18/12**; nếu có, xong trước **31/12** (A) / **15/01** (B) |
| D10 | Nguồn số liệu "1.500 vụ / 1.600 tỷ đồng năm 2025" trong README | PO Q5 | Không dùng số này trong pitch | **31/12** (A) / **15/01** (B) |

## 9. Câu hỏi PM gửi PO

- **Q-PO1**: Với phương án A, demo-script bản cắt thay cảnh dashboard/đối tác/audit bằng gì (slide? bỏ)? Hạn 18/12.
- **Q-PO2**: SM-005 (QR) không xuất hiện trong demo-script — có giữ Must không? PM đã xếp nó vào sprint cuối để giảm tải critical path. Hạn 18/12.
- **Q-PO3**: SM-020 bị tách: seed dữ liệu (S1) và reset/simulate/privacy view (sprint cuối) — PO xác nhận cách nghiệm thu từng phần. Hạn 15/12.

## 10. Theo dõi tiến độ

- Nguồn sự thật: git log, PR, kết quả CI, cột Trạng thái trong backlog.md (PO cập nhật). PM không ghi Done nếu chưa có code + test trong repo.
- Status report mỗi thứ Sáu: `docs/pm/status/YYYY-MM-DD.md` (Done / In progress / Blocked / Next / Risks).
- Cuối S1: hiệu chỉnh velocity; nếu đạt < 70% SP cam kết → kích hoạt thứ tự cắt của backlog (SM-024 → 023 → 022 → 021 → 019 → 018 → 017) hoặc đề xuất chuyển A → B.

## 11. Bước tiếp theo ngay

| # | Việc | Giao cho | Hạn |
|---|---|---|---|
| 1 | Hỏi người dùng chốt D1–D5 (và D6, D8 nếu được) — main session trình bảng mục 8 | main session → người dùng | 11/12 |
| 2 | User flow + spec màn hình cốt lõi (báo cáo, tra cứu, cảnh báo, moderator) → `docs/design/` | `designer` | flow 11/12, spec 15/12 |
| 3 | `docs/architecture/api/openapi.yaml` v1 theo overview §7; bắt đầu `packages/core` với test từ AC | `backend` | freeze 15/12 |
| 4 | Skeleton monorepo + `docker-compose.yml` + CI (lint, tsc, test, secret scan) + `.env.example` | `devops` | 15/12 |
| 5 | `docs/qa/test-plan.md` + bộ dữ liệu gán nhãn + script quét PII | `tester` | 18/12 |
