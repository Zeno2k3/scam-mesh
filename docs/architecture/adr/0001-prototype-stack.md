# ADR-0001: Stack cho prototype Scam Mesh

- Trạng thái: **Deferred — áp dụng sau demo** (2026-12-09). Demo 12/12 dùng [ADR-0002](../../../prototype/docs/architecture/adr/0002-demo-3-day-stack.md). Nội dung dưới đây giữ nguyên làm hướng cho giai đoạn sau demo.
- Trạng thái trước đó: Proposed
- Ngày: 2026-12-09
- Người quyết định: Backend (kiến trúc)
- Liên quan: [overview.md](../overview.md), [tech-stack.md](../tech-stack.md), [backlog.md](../../../prototype/docs/product/backlog.md)

## Bối cảnh

- Cần prototype demo trong 4–6 tuần, luồng thật đầu-cuối: báo cáo → chuẩn hóa + ẩn danh → chấm điểm → tra cứu + cảnh báo ≤ 60 s; partner lookup p95 ≤ 500 ms (vision.md §6).
- Team nhỏ (AI agent), ưu tiên một ngôn ngữ, ít thành phần hạ tầng, chạy được trên một máy bằng docker compose.
- Ràng buộc privacy (NĐ 13/2023): HMAC indicator, không log PII, không lưu ảnh QR, chat chỉ lưu bản redacted.
- Tải demo rất nhỏ; độ tin cậy demo (3 lần liên tiếp không lỗi) quan trọng hơn khả năng mở rộng.

## Quyết định

1. **TypeScript + Node.js 22, monorepo pnpm** cho api, worker, web, partner-mock; logic nghiệp vụ thuần ở `packages/core` dùng chung.
2. **Fastify + zod** cho API (nhẹ, nhanh, validate schema sẵn) thay vì NestJS.
3. **PostgreSQL 16** là nguồn sự thật **và** hàng đợi job qua **graphile-worker** (enqueue trong cùng transaction, LISTEN/NOTIFY nên latency ~ms, có retry/cron).
4. **Redis 7** cho rate limit/quota, draft TTL, và pub/sub đẩy cảnh báo tới các kết nối **SSE**.
5. **SSE** (không WebSocket) cho cảnh báo real-time — luồng một chiều server → client, đơn giản, tự reconnect.
6. **Drizzle ORM** + migration SQL commit vào repo.
7. Contract-first: **OpenAPI 3.1 viết tay** trong `docs/architecture/api/`, sinh type cho web và api.
8. Nhận diện kịch bản bằng **keyword/phrase có trọng số**, không gọi LLM bên ngoài (chờ Q3).

## Phương án đã cân nhắc

| Phương án | Lý do không chọn cho prototype |
|---|---|
| Go (API + worker) | Hiệu năng tốt hơn nhưng không dùng chung code với frontend; tốc độ làm prototype chậm hơn với team hiện tại |
| NestJS | Nhiều boilerplate (module/DI/decorator) không cần cho ~25 endpoint |
| Kafka / NATS JetStream | Thêm 1 hạ tầng cần vận hành; không cần replay/đa consumer ở quy mô demo |
| Redis Streams làm queue | Không enqueue cùng transaction với Postgres → cần outbox; graphile-worker giải quyết sẵn |
| WebSocket (Socket.IO) | Cần 2 chiều không cần thiết; SSE đủ và dễ debug |
| Prisma | Engine nặng hơn, migration kém linh hoạt khi cần SQL thuần (trigger append-only, pg_trgm) |
| LLM phân loại kịch bản | Chưa được phép (Q3), rủi ro gửi dữ liệu ra ngoài, latency/chi phí; giữ interface để thêm sau |

## Hệ quả

- (+) 1 ngôn ngữ, 2 thành phần hạ tầng (Postgres, Redis), `docker compose up` là chạy; job không mất khi crash giữa chừng (transactional enqueue).
- (+) `packages/core` thuần → unit test nhanh cho chuẩn hóa/HMAC/redact/scoring, bám sát AC.
- (−) Queue trên Postgres không phù hợp throughput lớn (hàng nghìn sự kiện/giây) → khi lên production cần chuyển sang Kafka/NATS; giảm rủi ro bằng interface `EventPublisher` và job idempotent.
- (−) SSE + Redis pub/sub không đảm bảo giao hàng → bù bằng lưu alert trong DB + `GET /v1/alerts` + `Last-Event-ID`.
- (−) Keyword matcher sẽ yếu với biến thể câu chữ; chấp nhận cho demo, đo FP bằng bộ seed.
- Xem lại ADR này khi: có quyết định về LLM (Q3), có yêu cầu deploy cloud cụ thể, hoặc bắt đầu giai đoạn pilot với đối tác thật.
