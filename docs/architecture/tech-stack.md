# Scam Mesh — Tech Stack

> Trạng thái: Draft v0.2 — 2026-12-09 — Owner: Backend.
> Cập nhật 09/12: demo nhà đầu tư 12/12/2026, chỉ 3 ngày làm → stack demo theo [ADR-0002](../../prototype/docs/architecture/adr/0002-demo-3-day-stack.md). Stack prototype dài hạn ([ADR-0001](./adr/0001-prototype-stack.md)) chuyển xuống mục "Sau demo".

## 0. Stack cho demo 12/12 (đề xuất, chờ verify)

Chi tiết, so sánh phương án và checklist verify: [ADR-0002](../../prototype/docs/architecture/adr/0002-demo-3-day-stack.md).

| Lớp | Lựa chọn |
|---|---|
| Frontend | React 18 + Vite + Tailwind, mobile web (khung điện thoại), PWA manifest tối thiểu |
| Đồng bộ cảnh báo | Interface `SignalBus`: bản **local** (BroadcastChannel, 2 khung trên 1 laptop — dựng ngày 1) và bản **remote** (fetch + SSE — ngày 2) |
| Server | 1 file Node 22 (Fastify hoặc `node:http`), store in-memory nạp `seed.json`, SSE, phục vụ luôn SPA; chạy trên laptop, điện thoại vào qua hotspot/LAN hoặc `cloudflared` tunnel |
| Logic dùng chung | `packages/core`: chuẩn hóa, HMAC + pepper, mask, chấm điểm đơn giản, danh mục kịch bản |
| Không dùng cho demo | Postgres, Redis, queue, Docker, auth, multi-tenant, Web Push |

Lệnh mục tiêu: `pnpm i && pnpm dev` (local mode) / `pnpm build && pnpm start` (server + SPA, 1 cổng). Env: `INDICATOR_PEPPER`, `DEMO_MODE`, `PORT`.

---

# Sau demo — Stack prototype dài hạn (ADR-0001, Deferred)

> Nội dung dưới đây giữ nguyên từ v0.1, áp dụng khi quay lại kế hoạch prototype đầy đủ sau 12/12.
> v0.1: Lý do lựa chọn: [ADR-0001](./adr/0001-prototype-stack.md). Kiến trúc: [overview.md](./overview.md).
> Tiêu chí: **tốc độ làm prototype 4–6 tuần**, một ngôn ngữ cho cả team, chạy local bằng 1 lệnh, không khóa đường lên production.

## 1. Tóm tắt

| Lớp | Lựa chọn | Ghi chú |
|---|---|---|
| Ngôn ngữ / runtime | **TypeScript 5 / Node.js 22 LTS** | Dùng chung frontend–backend, chia sẻ `packages/core` |
| Monorepo | **pnpm workspaces** (+ Turborepo tùy chọn cho cache build) | Không cần Nx |
| API | **Fastify 5** + `zod` (fastify-type-provider-zod) | `@fastify/cookie`, `@fastify/jwt`, `@fastify/rate-limit` (Redis store), `@fastify/multipart` (in-memory, 2 MB) |
| Worker / queue | **graphile-worker** (job queue trên Postgres) | Enqueue trong transaction, retry/backoff, crontab cho retention |
| Database | **PostgreSQL 16** + extension `pg_trgm` | |
| ORM / migration | **Drizzle ORM** + `drizzle-kit` (migration SQL commit vào repo) | Query luôn parameterized |
| Cache / rate limit / pub-sub | **Redis 7** (`ioredis`) | Rate limit, draft TTL, pub/sub SSE |
| Real-time tới client | **Server-Sent Events** | Fallback polling |
| Chuẩn hóa | `libphonenumber-js` (E.164, region VN), `tldts` (domain), WHATWG `URL` | |
| QR | `sharp` (decode ảnh → RGBA trong RAM) + `jsqr`; parser **VietQR/EMVCo TLV** tự viết trong `packages/core` | Bảng BIN → mã ngân hàng là dữ liệu tĩnh |
| Crypto | `node:crypto` (HMAC-SHA256, AES-256-GCM, `timingSafeEqual`), `argon2` cho mật khẩu demo | Không tự chế thuật toán |
| Logging | `pino` + `redact` + `scrubPII()` | JSON log ra stdout |
| Web (đề xuất, frontend quyết định) | React 18 + Vite + TanStack Query + Tailwind | SPA, gọi API cùng origin qua reverse proxy của Vite/compose |
| Contract | OpenAPI 3.1 viết tay tại `docs/architecture/api/openapi.yaml` → `openapi-typescript` sinh type vào `packages/contracts` | Contract-first |
| Test | **Vitest** (unit + integration với `fastify.inject` và Postgres/Redis thật trong compose), Playwright (E2E, tester), `autocannon` (latency lookup) | |
| Lint/format | ESLint + Prettier, `tsc --noEmit` trong CI | |
| Container | Docker + **docker compose** | Devops sở hữu `infra/` |

## 2. Cấu trúc monorepo

```
scam-mesh/
├─ apps/
│  ├─ api/            # Fastify: routes /v1, plugins (auth, rbac, rate-limit, problem+json), SSE
│  ├─ worker/         # graphile-worker tasks: score-indicator, detect-trending, fanout-alerts, deliver-webhook, retention
│  ├─ web/            # React SPA (frontend)
│  └─ partner-mock/   # Fastify nhỏ + 1 trang HTML: nhận webhook, verify chữ ký, gọi partner lookup
├─ packages/
│  ├─ core/           # hàm thuần: normalize, hmac, mask, redact, vietqr, scenario-matcher, scoring
│  ├─ db/             # Drizzle schema, migrations/, seed/ (dữ liệu giả deterministic)
│  ├─ contracts/      # type sinh từ OpenAPI
│  └─ config/         # tsconfig/eslint dùng chung; scoring.json, scenarios.json
├─ infra/docker-compose.yml   # (devops)
├─ tests/                     # E2E + kịch bản demo tự động (tester)
└─ docs/
```

## 3. Chạy local (docker compose)

| Service | Image / build | Cổng | Ghi chú |
|---|---|---|---|
| `postgres` | `postgres:16-alpine` | 5432 | volume riêng; init `pg_trgm` |
| `redis` | `redis:7-alpine` | 6379 | không persist (dữ liệu tạm) |
| `migrate` | build `packages/db` | — | chạy migration + seed rồi thoát |
| `api` | build `apps/api` | 3000 | phụ thuộc migrate |
| `worker` | build `apps/worker` | — | cùng image với api, khác entrypoint được |
| `web` | build `apps/web` (dev: Vite) | 5173 | proxy `/v1` → api (cùng origin, cookie SameSite=Strict) |
| `partner-mock` | build `apps/partner-mock` | 4000 | nhận webhook tại `/webhooks/scam-mesh` |

Lệnh mục tiêu: `pnpm i && docker compose -f infra/docker-compose.yml up`; `pnpm db:seed`, `pnpm demo:reset`, `pnpm test`.

**Biến môi trường** (file `.env.example` commit, `.env` không commit): `DATABASE_URL`, `REDIS_URL`, `INDICATOR_KEY`, `REPORTER_KEY`, `JWT_SECRET`, `APPEAL_ENC_KEY`, `PARTNER_WEBHOOK_SECRET`, `DEMO_MODE`, `LOG_LEVEL`. Mọi key ≥ 32 byte random; app từ chối khởi động nếu thiếu.

## 4. Quy ước code backend

- Mỗi route: schema `zod` cho params/query/body/response; lỗi trả `application/problem+json`; không trả stack trace.
- Lớp: `routes` (HTTP) → `services` (nghiệp vụ, transaction) → `repositories` (Drizzle). Logic thuần đặt ở `packages/core`.
- Không bao giờ log body; giá trị indicator thô chỉ tồn tại trong biến cục bộ của request.
- Endpoint mới = ít nhất 1 integration test (happy path + 1 lỗi + kiểm quyền). `packages/core` có unit test với bảng ví dụ từ AC của PO.
- Migration chỉ thêm mới, không sửa migration đã merge.

## 5. Ngoài phạm vi prototype (đường lên production)

Kafka/NATS cho event bus đa consumer, multi-tenant + billing, KMS/HSM cho key + rotation, OpenTelemetry tracing đầy đủ, Kubernetes. Thiết kế giữ ranh giới (`EventPublisher` interface, `packages/core` thuần) để thay thế mà không viết lại nghiệp vụ.
