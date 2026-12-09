# Runbook demo 12/12 (chạy local một lệnh)

Phạm vi: chạy trên một laptop, cùng origin, bind `127.0.0.1`. Không deploy, không tunnel, không cloud. Docker compose: **không làm** (không cần cho demo một máy).

## Khởi động

```bash
pnpm install        # lần đầu
pnpm demo           # build apps/web + chạy apps/api (DEMO_MODE=1) tại cổng 3001
```

`pnpm demo` tự tạo `.env` từ `.env.example` nếu chưa có và sinh `INDICATOR_PEPPER` ngẫu nhiên (`.env` bị gitignore, không commit). Dùng `pnpm demo --no-build` để bỏ qua bước build khi `apps/web/dist` đã mới.

Script in các URL (cổng mặc định 3001):

| Cửa sổ | Local (mặc định) | Remote |
|---|---|---|
| Phone A | `http://127.0.0.1:3001/?device=A` | `...&mode=remote` |
| Phone B | `http://127.0.0.1:3001/?device=B` | `...&mode=remote` |
| Control | `http://127.0.0.1:3001/?role=control` | `...&mode=remote` |

Lưu ý: tham số `?role=control` là giả định của devops; UI chưa có routing tại thời điểm viết (App.tsx còn là placeholder). Frontend cần khớp, hoặc sửa `scripts/demo.mjs`.

Mở các cửa sổ cùng một trình duyệt, cùng profile, không dùng cửa sổ ẩn danh (chế độ local dùng BroadcastChannel/localStorage).

## Reset giữa các lần demo

```bash
curl -X POST http://127.0.0.1:3001/api/demo/reset   # 204, đưa state server về seed
```

Nút Reset trên trang Control làm tương tự. Với `?mode=local`, state nằm ở trình duyệt: reset từ Control phát sự kiện `reset` để các cửa sổ tải lại; nếu còn lệch, xóa localStorage của origin `127.0.0.1:3001`.

## Chuyển sang ?mode=local (phương án dự phòng)

Thêm `?mode=local` (hoặc bỏ `mode`, vì local là mặc định) vào cả ba URL. Chế độ này không cần server API sống ngoài việc phục vụ file tĩnh; nếu mạng/API trục trặc giữa buổi demo, mở lại 3 cửa sổ bằng URL local rồi reset.

## Cổng bận

`pnpm demo` kiểm tra cổng trước khi chạy và thoát với thông báo. Xử lý:

```bash
ss -ltnp | grep 3001        # tìm tiến trình đang giữ cổng
kill <pid>                  # hoặc dùng cổng khác:
PORT=3002 pnpm demo
```

## Checklist laptop trước demo

- [ ] Cắm sạc, pin > 80%; tắt sleep/suspend và khóa màn hình tự động (kiểm tra cả khi gập/đóng nắp).
- [ ] Tắt thông báo hệ thống (Do Not Disturb), chat, email.
- [ ] Chạy `pnpm demo` trước 30 phút, mở đủ 3 cửa sổ, chạy thử một vòng kịch bản, rồi reset.
- [ ] Thử cả `?mode=remote` và `?mode=local`; chốt chế độ dùng khi demo.
- [ ] Không phụ thuộc Internet (AI flow là mô phỏng); vẫn nên có sẵn video/ảnh dự phòng.
- [ ] Chỉ dùng dữ liệu giả; không nhập số điện thoại/STK thật.
- [ ] Giữ terminal `pnpm demo` mở; không đóng. Dừng bằng Ctrl+C sau demo.
