# Scam Mesh — Kiến trúc Prototype

> Trạng thái: Draft v0.1 — 2026-12-09 — Owner: Backend
> **Cập nhật 09/12: kiến trúc trong tài liệu này áp dụng SAU demo (ADR-0001, Deferred). Demo nhà đầu tư 12/12 dùng kiến trúc tối giản trong [ADR-0002](../../prototype/docs/architecture/adr/0002-demo-3-day-stack.md).**
> Đầu vào: [vision.md](../product/vision.md), [backlog.md](../../prototype/docs/product/backlog.md), [demo-script.md](../../prototype/docs/product/demo-script.md). Stack: [tech-stack.md](./tech-stack.md), [ADR-0001](./adr/0001-prototype-stack.md).
> Chưa có OpenAPI chi tiết — sẽ viết ở `docs/architecture/api/openapi.yaml` (bước tiếp theo của backend, trước khi code).

## 1. Giả định kiến trúc (có thể sai)

| # | Giả định | Hệ quả nếu sai |
|---|---|---|
| T1 | Kế thừa A1–A7 của PO: demo 4–6 tuần, web responsive, dữ liệu giả, đối tác là mock. | — |
| T2 | Demo chạy trên **1 máy** (laptop hoặc 1 VM) bằng `docker compose`; tải demo < 50 req/s. | Cần thêm cấu hình deploy cloud (devops). |
| T3 | **Không dùng LLM/AI bên ngoài** (Q3 chưa trả lời) → nhận diện kịch bản bằng keyword/phrase có trọng số. | Nếu được phép: thêm adapter `ScenarioClassifier` gọi LLM với văn bản đã redact. |
| T4 | Không multi-tenant thật (SM-036 OUT): 1 bảng `partners` + API key, đủ cho demo đối tác. | — |
| T5 | Giải mã QR **phía server, trong bộ nhớ**, không ghi file (SM-005 AC4). | Có thể chuyển sang decode phía client nếu muốn ảnh không rời thiết bị. |

## 2. Sơ đồ thành phần

```mermaid
flowchart LR
  subgraph Clients["apps/web (React SPA)"]
    U["App người dùng<br/>báo cáo / tra cứu / cảnh báo"]
    M["Console moderator"]
    D["Dashboard + nút demo"]
  end
  PM["apps/partner-mock<br/>console ngân hàng mock"]

  subgraph API["apps/api (Fastify)"]
    ING["Ingest + Draft<br/>(normalize, redact, QR decode)"]
    LK["Lookup"]
    MOD["Moderation + Appeals"]
    SSE["SSE /v1/alerts/stream"]
    PAPI["Partner API (API key)"]
  end

  subgraph W["apps/worker (graphile-worker)"]
    SC["score-indicator"]
    SCN["detect-trending-scenario"]
    FAN["fanout-alerts"]
    WH["deliver-webhook"]
    RET["retention (cron)"]
  end

  PG[("PostgreSQL 16<br/>dữ liệu + job queue")]
  RD[("Redis 7<br/>rate limit, draft TTL,<br/>pub/sub SSE")]
  CORE[["packages/core<br/>normalize · HMAC · mask · redact<br/>scenario matcher · scoring rules"]]

  U & M & D -->|HTTPS JSON, cookie| API
  PM -->|POST /v1/partner/lookup| PAPI
  ING & LK & MOD --> PG
  ING -->|enqueue job cùng transaction| PG
  PG -->|LISTEN/NOTIFY jobs| W
  W --> PG
  FAN -->|"PUBLISH user:{id}"| RD
  RD -->|SUBSCRIBE| SSE
  SSE -->|text/event-stream| U
  WH -->|POST ký HMAC| PM
  API -.-> RD
  API -.dùng.-> CORE
  W -.dùng.-> CORE
```

| Thành phần | Trách nhiệm | Story |
|---|---|---|
| `apps/api` | REST `/v1`, auth demo + RBAC, rate limit, ingest, lookup, moderation, appeals, SSE, partner API, endpoint demo | SM-001…SM-021 |
| `apps/worker` | Job bất đồng bộ: chấm điểm, phát hiện burst/trending, fan-out cảnh báo, gửi webhook (retry), retention | SM-009/010/011/015/018/022/024 |
| `apps/web` | App người dùng, console moderator, dashboard (frontend quyết định chi tiết) | — |
| `apps/partner-mock` | Nhận webhook, verify chữ ký, hiển thị sự kiện; nút gọi Lookup API | SM-017, SM-018 |
| `packages/core` | Hàm thuần, không I/O, test unit kỹ: chuẩn hóa, HMAC, mask, redact, khớp kịch bản, công thức điểm | SM-006–SM-011 |
| PostgreSQL | Nguồn sự thật duy nhất + hàng đợi job (graphile-worker) | — |
| Redis | Rate limit/quota, draft báo cáo TTL 15 phút, hash IP TTL 24h, pub/sub cho SSE | SM-001, SM-013, SM-017 |

## 3. Luồng chính: báo cáo → cảnh báo

```mermaid
sequenceDiagram
  autonumber
  actor B as Bình (reporter)
  participant API as api
  participant R as Redis
  participant DB as Postgres
  participant W as worker
  actor L as Cô Lan (watcher)
  participant P as partner-mock

  B->>API: POST /v1/report-drafts {kind: chat, text}
  API->>API: redact + extract indicators + normalize + HMAC + mask + match scenario
  API->>R: SET draft:{id} (chỉ token/masked/redacted, TTL 15')
  API-->>B: draft (indicators, redacted preview, scenario + advice)
  B->>API: POST /v1/reports {draft_id, selected[]} + Idempotency-Key
  API->>DB: TX: insert report, report_indicators, indicator_reporters (dedupe), upsert indicators, add_job(score-indicator)
  API-->>B: 201 {report_id, levels hiện tại}
  DB-->>W: NOTIFY job
  W->>DB: tính lại điểm từ dữ liệu gốc (+ burst check)
  alt level đổi lên HIGH_RISK/VERIFIED_SCAM và không BURST/UNDER_APPEAL
    W->>DB: update level + history; add_job(fanout-alerts), add_job(deliver-webhook)
    W->>DB: insert alerts cho watcher/subscriber
    W->>R: PUBLISH user:{id}
    R-->>API: message
    API-->>L: SSE event "alert"
    L->>API: POST /v1/alerts/{id}/ack (đo time-to-alert)
    W->>P: POST webhook (X-ScamMesh-Signature)
  end
```

Ghi chú:
- **Enqueue job trong cùng transaction** với insert báo cáo (graphile-worker `add_job`) → không mất sự kiện, không cần outbox riêng.
- **Worker luôn tính lại điểm từ dữ liệu gốc** (không cộng dồn) → job idempotent, chạy lại an toàn (at-least-once).
- Ngân sách latency (mục tiêu ≤ 60 s, kỳ vọng < 2 s): job pickup ~ms (LISTEN/NOTIFY) + scoring < 50 ms + Redis pub/sub + SSE.
- Client offline: alert đã lưu DB, lấy lại bằng `GET /v1/alerts?status=unread` khi mở app (SM-015 AC2). SSE gửi lại theo `Last-Event-ID`.

## 4. Ẩn danh hóa & quyền riêng tư (SM-008)

| Dữ liệu | Lưu như thế nào | Không bao giờ lưu |
|---|---|---|
| SĐT | `token = HMAC-SHA256(INDICATOR_KEY, "phone|" + E164)`, `masked = "09xx xxx 678"` | E.164 thô |
| STK | `token = HMAC(INDICATOR_KEY, "bank|" + bankCode + "|" + digits)`, `bank_code`, `masked = "****4321"` | STK thô, tên chủ TK |
| URL | `token = HMAC(INDICATOR_KEY, "url|" + canonicalUrl)` + `domain` dạng rõ (SM-004) | URL đầy đủ, query string |
| Đoạn chat | Chỉ bản **redacted** (`[PHONE]`, `[BANK_ACCOUNT]`, `[EMAIL]`, `[URL]`), xóa sau 90 ngày (SM-022) | Bản gốc |
| Ảnh QR | Decode trong buffer RAM (multipart in-memory, ≤ 2 MB), bỏ ngay | File ảnh |
| Người báo cáo | Bảng signal chỉ chứa `reporter_ref = HMAC(REPORTER_KEY, account_id)` + trust; tài khoản nằm ở schema `identity` riêng | Liên kết trực tiếp account ↔ report |
| IP (rate limit) | Hash trong Redis, TTL 24h | IP thô trong DB/log |
| Giá trị tra cứu | Chỉ tính HMAC trong request rồi bỏ; tra cứu dùng **POST** để giá trị không lọt vào URL/access log | Lịch sử tra cứu thô |

- Secret (`INDICATOR_KEY`, `REPORTER_KEY`, `JWT_SECRET`, webhook secret) chỉ từ env; mỗi token có `key_version` để chuẩn bị rotation (rotation thật: ngoài phạm vi).
- Hash trơn không dùng vì không gian SĐT/STK nhỏ (brute-force được) — đúng quyết định của PO.
- **Draft** (chat/QR) chỉ giữ token + masked + văn bản redacted trong Redis; người báo cáo xác nhận bằng `draft_id`, không gửi lại văn bản gốc.
- **Logging**: pino với `redact` cho body/header nhạy cảm, không log request body; mọi error message đi qua `scrubPII()` (regex SĐT/STK/URL) trước khi ghi. Test tự động quét DB + log sau seed bằng regex giá trị seed (SM-008 AC3).
- Moderator thấy masked + redacted + `reporter_ref` rút gọn + trust; không thấy username.
- Bảng `moderation_audit` append-only (trigger chặn UPDATE/DELETE) (SM-021).

## 5. Chấm điểm & chống đầu độc (SM-009, SM-010, SM-011)

Toàn bộ là hàm thuần trong `packages/core/scoring`, tham số trong `config/scoring.json` (ngưỡng PO là giá trị khởi tạo).

**Trust người báo cáo** (`reporter_profiles`): tài khoản < 24h → 0.5; thường → 1.0; ≥ 2 báo cáo bị `REJECTED` → 0; được `VERIFIED_SCAM` → +0.1 mỗi lần, trần 1.5.

**Điểm indicator** (tính lại toàn bộ mỗi job):
```
score = Σ trust(reporter) trên reporter độc lập (unique reporter_ref, trust > 0)
      + 3 nếu token ∈ blacklist (seed giả)
      + 1 nếu có báo cáo khớp kịch bản risk_level = high
level = score < 1 → UNKNOWN | < 4 → SUSPICIOUS | ≥ 4 → HIGH_RISK
```
- `VERIFIED_SCAM`/`REJECTED` do moderator đặt là **sticky**: báo cáo mới không đổi mức, chỉ đưa lại vào hàng đợi (SM-009 AC2).
- Mỗi lần đổi mức ghi `indicator_level_history` với `components` (jsonb) làm "lý do" (SM-009 AC3).

**Burst** (SM-010): khi có báo cáo mới, đếm báo cáo của token trong 10 phút; nếu ≥ 5 và > 50% từ tài khoản < 24h → `burst_frozen = true`: mức không được tăng, không phát push/webhook, vào hàng đợi với cờ `BURST` cho tới khi moderator xử lý.

**Cổng phát cảnh báo** (một hàm `shouldNotify()` dùng chung cho push + webhook): chỉ khi chuyển **lên** `HIGH_RISK`/`VERIFIED_SCAM` (hoặc kịch bản trending) **và** không `burst_frozen` **và** không `under_appeal`. Thu hồi (`revoked`) phát khi chuyển sang `REJECTED`.

**Kịch bản** (SM-011): 5 kịch bản seed, mỗi kịch bản có danh sách phrase/keyword có trọng số + lời khuyên. Văn bản redacted → lowercase, bỏ dấu tiếng Việt, chuẩn hóa khoảng trắng → cộng trọng số phrase khớp → `confidence = min(1, sum / threshold)`; gán nếu ≥ 0.6. Đo FP trên bộ chat vô hại của seed (mục tiêu ≤ 5%). Trending: ≥ 3 báo cáo khớp kịch bản trong 1h → `trending`, cooldown 6h để không spam người đăng ký.
SM-024 (Could): gom báo cáo không khớp kịch bản bằng `pg_trgm` similarity trên văn bản redacted, đề xuất "cụm mới" cho moderator.

## 6. Mô hình dữ liệu (tóm tắt — chi tiết trong migration)

| Schema.bảng | Cột chính |
|---|---|
| `identity.accounts` | id, username, password_hash (argon2), role (`user`/`moderator`/`admin`), created_at, is_demo |
| `signal.reporter_profiles` | reporter_ref (PK), account_created_at, trust, rejected_count, verified_count |
| `signal.indicators` | token (PK), type, masked, domain?, bank_code?, level, score, components, burst_frozen, under_appeal, needs_review, reporter_count, report_count, last_reported_at, level_changed_at, key_version, is_demo |
| `signal.reports` | id, reporter_ref, source (`phone`/`bank`/`url`/`qr`/`chat`), scenario_id?, scenario_confidence, redacted_text?, idempotency_key, created_at |
| `signal.report_indicators` / `signal.indicator_reporters` | (report_id, token) / (token, reporter_ref) UNIQUE → đếm reporter độc lập |
| `signal.scenarios` | id, name, phrases jsonb, advice, risk_level, trending_until |
| `signal.blacklist`, `signal.indicator_level_history` | token / token, from, to, components, actor, at |
| `engage.watchlist`, `engage.scenario_subscriptions` | account_id, token, masked (≤ 50) / account_id, scenario_id |
| `engage.alerts` | id, account_id, kind, token?/scenario_id?, payload, status (unread/read/revoked), event_at, delivered_at, acked_at |
| `moderation.appeals` | id, token, account_id, reason, contact_enc (AES-GCM, tùy chọn), status, decision_reason |
| `moderation.audit` | id, moderator_id, action, token, reason, at (append-only) |
| `partner.partners`, `partner.webhook_deliveries` | api_key_hash, webhook_url, webhook_secret, quota / event_id, status, attempts |

Ghi chú: watchlist/alerts liên kết account ↔ token của **người được bảo vệ** (cần để gửi cảnh báo, người dùng tự xóa được) — khác với dữ liệu người báo cáo vốn được tách.

## 7. Endpoint chính (chi tiết ở OpenAPI sắp viết)

Quy ước chung: prefix `/v1`; lỗi dạng RFC 9457 `application/problem+json` (`type`, `title`, `status`, `code`, `detail`); pagination cursor (`?cursor=&limit=`); `Idempotency-Key` cho POST tạo dữ liệu; auth người dùng bằng JWT trong cookie httpOnly SameSite=Strict; đối tác dùng header `X-API-Key`.

| Method & path | Mô tả | Quyền | Story |
|---|---|---|---|
| POST `/v1/auth/login`, POST `/v1/auth/logout`, GET `/v1/me` | Đăng nhập tài khoản demo (không OTP) | public / user | SM-001 |
| POST `/v1/report-drafts` | Tạo draft từ chat (JSON) hoặc ảnh QR (multipart): trích + redact + khớp kịch bản, không ghi DB | user | SM-005, SM-006, SM-011 |
| POST `/v1/reports` | Gửi báo cáo: `{indicator}` (SĐT/STK/URL) hoặc `{draft_id, selected}`; rate limit 10/24h | user | SM-001–SM-007 |
| POST `/v1/lookup` | Tra cứu SĐT/STK/URL (JSON) hoặc QR (multipart); 60/h | user | SM-013 |
| GET/POST `/v1/watchlist`, DELETE `/v1/watchlist/{token}` | Theo dõi indicator | user | SM-014 |
| GET `/v1/scenarios`, PUT `/v1/me/scenario-subscriptions` | Thư viện kịch bản + trending; đăng ký chủ đề | user | SM-011, SM-014 |
| GET `/v1/alerts`, GET `/v1/alerts/stream` (SSE), POST `/v1/alerts/{id}/ack` | Danh sách, stream real-time, xác nhận đã nhận | user | SM-015 |
| POST `/v1/appeals`, GET `/v1/appeals/mine` | Khiếu nại/gỡ; tối đa 1 khiếu nại mở/indicator | user | SM-016 |
| GET `/v1/mod/queue` | Hàng đợi: BURST, HIGH_RISK chưa xác minh, needs_review, appeal | moderator | SM-012 |
| GET `/v1/mod/indicators/{token}` | Chi tiết: lý do điểm, báo cáo redacted, reporter_ref + trust | moderator | SM-009, SM-012 |
| POST `/v1/mod/indicators/{token}/decisions` | `verify` / `reject` / `unfreeze` + lý do | moderator | SM-010, SM-012, SM-021 |
| POST `/v1/mod/appeals/{id}/decisions` | `accept` / `deny` + lý do | moderator | SM-016, SM-021 |
| GET `/v1/mod/audit-log` | Xem audit (chỉ đọc) | moderator | SM-021 |
| GET `/v1/mod/cluster-suggestions` | Đề xuất cụm kịch bản mới | moderator | SM-024 |
| GET `/v1/stats/overview` | Số báo cáo 24h, top kịch bản, indicator theo mức, time-to-alert p50/p95, burst bị chặn | moderator, admin | SM-019 |
| POST `/v1/partner/lookup` | Tra cứu cho đối tác, quota 100 req/phút | API key | SM-017 |
| *(outbound)* webhook `indicator.high_risk` / `indicator.verified` / `indicator.revoked` | Payload: event_id, type, masked, indicator_token, level, scenario; header `X-ScamMesh-Signature: t=..,v1=HMAC`; retry 3 lần backoff | — | SM-018 |
| POST `/v1/demo/reset`, POST `/v1/demo/simulate` (`community_reports` / `spam_attack`), GET `/v1/demo/privacy-view` | Chỉ bật khi `DEMO_MODE=true` | admin | SM-020, demo-script |
| GET `/healthz`, GET `/readyz` | Health check | public | — |

## 8. Retention (SM-022) và vận hành demo

- Cron trong worker (graphile-worker crontab, hằng ngày): xóa `redacted_text` của báo cáo > 90 ngày; xóa `webhook_deliveries` > 30 ngày; đóng appeal → xóa `contact_enc`.
- Redis: draft TTL 15 phút, hash IP TTL 24h.
- Reset demo: `TRUNCATE` các schema dữ liệu + chạy lại seed deterministic (seed cố định) → mục tiêu < 30 s (SM-020 AC2).

## 9. Rủi ro kỹ thuật

| Rủi ro | Giảm thiểu |
|---|---|
| SSE bị proxy buffer khi demo qua mạng lạ | Heartbeat 15 s, header `X-Accel-Buffering: no`; fallback polling `GET /v1/alerts` mỗi 5 s; video dự phòng (demo-script) |
| Redact bỏ sót PII trong chat (đặc biệt họ tên) | Regex SĐT/STK/URL/email bắt buộc; tên chỉ best-effort; người báo cáo xem trước bản redacted |
| Keyword matcher FP cao | Bộ test vô hại trong seed, đo trong CI; ngưỡng cấu hình được |
| Decode VietQR sai định dạng | Parser EMVCo TLV có unit test với mẫu VietQR giả; lỗi → cho nhập tay (SM-005 AC3) |
