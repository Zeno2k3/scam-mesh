# apps/web — Scam Mesh web (prototype demo 12/12)

SPA mobile web: Vite + React 18 + TypeScript + Tailwind CSS v4 (xem [ADR-0002](../../prototype/docs/architecture/adr/0002-demo-3-day-stack.md)).

## Chạy

Cần Node >= 22.12 và pnpm. Chạy ở thư mục gốc repo:

```bash
pnpm install
pnpm --filter @scam-mesh/web dev        # http://localhost:5173
pnpm --filter @scam-mesh/web typecheck
pnpm --filter @scam-mesh/web build      # xuất ra apps/web/dist
pnpm lint                               # ESLint cho cả monorepo
pnpm test                               # Vitest cho cả monorepo
```

Dev server proxy `/api` tới `http://127.0.0.1:3001` (apps/api), chỉ cần cho chế độ `?mode=remote`.

## Cấu trúc

```
apps/web/
  index.html          # lang="vi"
  vite.config.ts      # plugin React + Tailwind, proxy /api, Vitest (jsdom)
  tsconfig.json
  src/
    main.tsx          # entry
    App.tsx           # root component (hiện mới là khung trống)
    index.css         # Tailwind; design token khai báo tại đây bằng @theme
    bus/              # SignalBus (local/remote), theo demo contract; đang được backend viết
```

Thư mục thêm khi story tương ứng cần (chưa tạo):

| Thư mục | Nội dung |
|---|---|
| `src/screens/` | Mỗi màn hình/tab một thư mục con |
| `src/phone/` | Khung điện thoại và lớp "hệ điều hành" giả (SM-053) |
| `src/components/` | Component dùng chung |
| `src/i18n/` | Chuỗi giao diện tiếng Việt |

Không đặt source trong thư mục tên `lib/`, `build/` hoặc `dist/`: `.gitignore` gốc đang bỏ qua các tên này.

## Quy ước

- UI chỉ gọi interface `SignalBus` ([demo contract](../../prototype/docs/architecture/api/demo-contract.md)), không gọi `fetch` trực tiếp.
- Logic chuẩn hóa, mask, redact, chấm điểm lấy từ `@scam-mesh/core`, không viết lại ở đây.
- Không lưu giá trị thô (SĐT/STK/link) hay mô tả vào localStorage; không log ra console.
- Test đặt cạnh file nguồn (`*.test.ts(x)`).
