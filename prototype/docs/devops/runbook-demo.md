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
| Control | `http://127.0.0.1:3001/?view=control` | `...&mode=remote` |

Lưu ý: trang điều khiển chỉ mở bằng `?view=control` (`apps/web/src/App.tsx`). Tham số cũ `?role=control` (bản trước của runbook/script) **không** mở trang điều khiển mà mở thành điện thoại A, làm lệch "Điện thoại đang mở" (BUG-E4-02, đã sửa 11/12). Nếu cửa sổ Control hiện màn hình điện thoại: kiểm lại URL.

Mở các cửa sổ cùng một trình duyệt, cùng profile, không dùng cửa sổ ẩn danh (chế độ local dùng BroadcastChannel/localStorage).

## Thao tác cảnh 7–8 (E4) trên trang Control

Chuẩn bị: Máy A, Máy B, Control mở cùng chế độ (`mode`), ô "Máy nhận cuộc gọi (slot)" để `B`. Bấm **Reset** trước mỗi lượt chạy.

**Cảnh 7 — cuộc gọi từ số mới SỐ-W (máy B)**

1. Control: **Gọi tới máy B từ SỐ-W**.
2. Máy B: bấm **Nghe** (SỐ-W là số chưa ai báo cáo nên không có lớp đỏ lúc đổ chuông; nút "Vẫn nghe" chỉ xuất hiện với số đã bị báo cáo như SỐ-X). Các nút tín hiệu chỉ có tác dụng khi máy B đã ở trạng thái đang nghe.
3. Control: **Kịch bản lừa đảo: tín hiệu tiếp theo** 3 lần, theo lời kể:
   - tín hiệu 1 (xưng cán bộ) → chưa có banner;
   - tín hiệu 2 (dặn giữ bí mật) → banner vàng;
   - tín hiệu 3 (giục chuyển tiền) → lớp đỏ "Có thể bạn đang bị lừa đảo" (≤ 2 s).
4. (Tùy chọn) Control: **Tín hiệu: giọng tổng hợp** — chỉ bấm **SAU tín hiệu 3** (lớp đỏ đã mở). Bấm trước tín hiệu 3 làm lớp đỏ đến sớm, sai nhịp vàng-ở-2/đỏ-ở-3. (BUG-E4-01 đã sửa 11/12: nhãn "luật v0" vẫn thấy được trong lớp đỏ sau bước này.)
5. Máy B: **Kết thúc cuộc gọi**.

**Cảnh 8 — agent đề xuất kịch bản mới (mô phỏng)**

1. **Trước khi bấm Chạy**: trên **cả Máy A và Máy B**, mở Scam Mesh → tab **Hướng dẫn** (thẻ đề xuất chỉ hiện ở tab này).
2. Control: **Chạy agent (mô phỏng)** — bấm **một lần**, không bấm đúp.
3. Chờ **~12 s** (4 bước × 3 s) tới khi timeline xong bước 4/4 và thẻ "Kịch bản mới · AI đề xuất · chờ kiểm duyệt" hiện trên cả 2 máy (≤ 5 s sau bước 4). Quá 20 s: bấm Reset rồi chạy lại.
4. Sau câu thoại "AI chỉ đề xuất…": Control bấm **Duyệt** → thẻ trên 2 máy đổi thành "✓ … đã kiểm duyệt".
5. Control: **Reset** (đưa demo về đầu; nút Chạy chỉ dùng lại được sau Reset).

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
