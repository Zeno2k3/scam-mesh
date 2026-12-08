# Scam Mesh — Backlog Prototype

> Trạng thái: Draft v0.1 — 2026-12-09 — Owner: PO
> Xem giả định, persona (P1–P6), nguyên tắc privacy và metrics trong [vision.md](./vision.md). Kịch bản demo: [demo-script.md](./demo-script.md).

## Quy ước

- **Ưu tiên** (MoSCoW): Must = thiếu thì không demo được luồng cốt lõi; Should = tăng sức thuyết phục với đối tác; Could = nếu dư thời gian; Won't = ngoài phạm vi prototype.
- **Phạm vi**: `IN` = làm trong prototype; `OUT` = không làm.
- **Trạng thái**: tất cả đang `Todo` (chưa có code).
- **Indicator** = một giá trị nghi vấn: SĐT, STK (kèm ngân hàng), URL/domain.
- **Mức rủi ro** (dùng thống nhất): `UNKNOWN` (chưa có dữ liệu) → `SUSPICIOUS` (Nghi ngờ) → `HIGH_RISK` (Rủi ro cao) → `VERIFIED_SCAM` (Đã xác minh). Thêm `REJECTED` (moderator không xác nhận) và cờ `UNDER_APPEAL`.
- Các ngưỡng số trong AC là **giá trị khởi tạo có thể cấu hình**, không phải cam kết sản phẩm.

## Tổng quan

| ID | Story (tóm tắt) | Persona | MoSCoW | Phạm vi | Trạng thái |
|---|---|---|---|---|---|
| SM-001 | Tài khoản demo + rate limit báo cáo | P2 | Must | IN | Todo |
| SM-002 | Báo cáo số điện thoại | P2 | Must | IN | Todo |
| SM-003 | Báo cáo STK ngân hàng | P2 | Must | IN | Todo |
| SM-004 | Báo cáo link | P2 | Must | IN | Todo |
| SM-005 | Báo cáo mã QR (upload ảnh) | P2 | Must | IN | Todo |
| SM-006 | Báo cáo đoạn chat: trích xuất indicator + redact | P2 | Must | IN | Todo |
| SM-007 | Chuẩn hóa indicator | hệ thống | Must | IN | Todo |
| SM-008 | Ẩn danh hóa: HMAC + masking + không log PII | hệ thống | Must | IN | Todo |
| SM-009 | Chấm điểm rủi ro rule-based | hệ thống | Must | IN | Todo |
| SM-010 | Trust score người báo cáo + phát hiện burst | P3 | Must | IN | Todo |
| SM-011 | Nhận diện kịch bản chat theo thư viện mẫu | P1, P3 | Must | IN | Todo |
| SM-012 | Hàng đợi moderator: xác minh / bác bỏ | P3 | Must | IN | Todo |
| SM-013 | Tra cứu indicator | P1 | Must | IN | Todo |
| SM-014 | Watchlist + đăng ký chủ đề kịch bản | P1 | Must | IN | Todo |
| SM-015 | Cảnh báo gần real-time | P1 | Must | IN | Todo |
| SM-016 | Khiếu nại / yêu cầu gỡ | P5, P3 | Must | IN | Todo |
| SM-017 | Partner Lookup API (mock đối tác) | P4 | Should | IN | Todo |
| SM-018 | Partner webhook tín hiệu rủi ro cao | P4 | Should | IN | Todo |
| SM-019 | Dashboard tổng quan + time-to-alert | P3, P4 | Should | IN | Todo |
| SM-020 | Seed dữ liệu giả + reset demo | team | Must | IN | Todo |
| SM-021 | Audit log hành động moderator | P3 | Should | IN | Todo |
| SM-022 | Tự động xóa dữ liệu báo cáo hết hạn (retention) | hệ thống | Could | IN | Todo |
| SM-023 | Chia sẻ cảnh báo cho người thân | P1 | Could | IN | Todo |
| SM-024 | Phát hiện kịch bản mới bằng clustering | P3 | Could | IN | Todo |
| SM-030 | Phân tích giọng nói / cuộc gọi real-time | P1 | Won't | OUT | — |
| SM-031 | Tích hợp thật ngân hàng, nhà mạng, ví, NAPAS | P4 | Won't | OUT | — |
| SM-032 | App mobile native, caller-ID overlay, chặn SMS | P1 | Won't | OUT | — |
| SM-033 | eKYC / OTP thật cho người báo cáo | P2 | Won't | OUT | — |
| SM-034 | Mô hình ML hành vi / graph analytics | hệ thống | Won't | OUT | — |
| SM-035 | Cổng cơ quan chức năng, xuất hồ sơ pháp lý | P6 | Won't | OUT | — |
| SM-036 | Billing, multi-tenant, SLA SaaS | P4 | Won't | OUT | — |
| SM-037 | Đa ngôn ngữ | P1 | Won't | OUT | — |

**MVP demo tối thiểu (nếu bị cắt thời gian)**: SM-001 → SM-016 + SM-020. Thứ tự cắt khi trễ: SM-024 → SM-023 → SM-022 → SM-021 → SM-019 → SM-018 → SM-017.

---

## Epic A — Báo cáo

### SM-001 — Tài khoản demo + rate limit báo cáo (Must, IN)
Là người báo cáo, tôi muốn đăng nhập bằng tài khoản để báo cáo của tôi được tính là nguồn có trách nhiệm.
- **Privacy**: chỉ lưu pseudonymous user ID, thời điểm tạo tài khoản, trust score. IP (nếu dùng cho rate limit) chỉ lưu dạng hash, TTL ≤ 24h.
- **Chống lạm dụng**: không cho báo cáo ẩn danh hoàn toàn; giới hạn số báo cáo.
- AC1: Given chưa đăng nhập, When gửi báo cáo, Then bị từ chối và được yêu cầu đăng nhập.
- AC2: Given đã gửi 10 báo cáo trong 24h, When gửi báo cáo thứ 11, Then nhận lỗi "vượt giới hạn" và báo cáo không được lưu.
- AC3: Given tài khoản demo, When đăng nhập, Then không cần OTP thật (mock).

### SM-002 — Báo cáo số điện thoại (Must, IN)
Là người báo cáo, tôi muốn báo cáo một số điện thoại lừa đảo kèm loại kịch bản để người khác được cảnh báo.
- **Privacy**: số được chuẩn hóa (SM-007) và hash (SM-008) ngay khi nhận; mô tả tự do được redact như chat (SM-006).
- **Chống lạm dụng**: một tài khoản báo cáo cùng một số nhiều lần chỉ tính 1 người báo cáo.
- AC1: Given đã đăng nhập, When nhập `0912 345 678` và chọn loại "giả danh công an", Then báo cáo được lưu, trả về mã báo cáo và mức rủi ro hiện tại của số.
- AC2: Given số không hợp lệ (sai độ dài/ký tự), When gửi, Then hiển thị lỗi định dạng, không lưu.
- AC3: Given tôi đã báo cáo số X, When báo cáo lại số X, Then số người báo cáo độc lập của X không tăng.

### SM-003 — Báo cáo STK ngân hàng (Must, IN)
Là người báo cáo, tôi muốn báo cáo STK đã nhận tiền lừa đảo (kèm ngân hàng) để người khác không chuyển tiền vào đó.
- **Privacy**: STK + mã ngân hàng hash cùng nhau; tên chủ tài khoản (nếu nhập) **không lưu** trong prototype.
- **Chống lạm dụng**: như SM-002.
- AC1: Given đã đăng nhập, When nhập STK và chọn ngân hàng từ danh sách, Then báo cáo được lưu.
- AC2: Given không chọn ngân hàng, When gửi, Then bị yêu cầu chọn ngân hàng.
- AC3: Given cùng STK ở hai ngân hàng khác nhau, When tra cứu, Then được xem là hai indicator khác nhau.

### SM-004 — Báo cáo link (Must, IN)
Là người báo cáo, tôi muốn báo cáo một link lừa đảo để người khác không bấm vào.
- **Privacy**: lưu domain dạng rõ (để hiển thị/nhóm) và hash của URL đã chuẩn hóa; bỏ query param (có thể chứa token cá nhân). Hệ thống **không truy cập** link trong prototype.
- AC1: Given URL `HTTPS://Fake-Bank.example/login?utm_source=x`, When gửi, Then được lưu dưới dạng chuẩn hóa `https://fake-bank.example/login` (hash) + domain `fake-bank.example`.
- AC2: Given chuỗi không phải URL, When gửi, Then báo lỗi định dạng.

### SM-005 — Báo cáo mã QR (Must, IN)
Là người báo cáo, tôi muốn tải ảnh mã QR nhận được để hệ thống tự đọc link/STK bên trong.
- **Privacy**: ảnh chỉ dùng để decode rồi bỏ, **không lưu ảnh**; nội dung decode được xử lý như SM-003/SM-004.
- AC1: Given ảnh QR chứa URL, When upload, Then hệ thống hiển thị URL đọc được để tôi xác nhận trước khi gửi.
- AC2: Given ảnh QR chuyển khoản (định dạng VietQR) chứa STK + ngân hàng, When upload, Then hiển thị STK (masked) + ngân hàng để xác nhận.
- AC3: Given ảnh không đọc được QR, When upload, Then báo lỗi và cho nhập tay.
- AC4: Given báo cáo QR đã gửi, When kiểm tra storage, Then không tồn tại file ảnh.

### SM-006 — Báo cáo đoạn chat (Must, IN)
Là người báo cáo, tôi muốn dán nguyên đoạn chat/tin nhắn lừa đảo để hệ thống tự trích số, STK, link và nhận diện kịch bản.
- **Privacy**: redact SĐT, STK, email, link trong văn bản trước khi lưu (thay bằng `[PHONE]`, `[BANK_ACCOUNT]`, `[EMAIL]`, `[URL]`); chỉ lưu bản redacted. Người báo cáo được xem trước bản redacted. Gửi nội dung chat cho dịch vụ AI bên ngoài: **chưa được phép** cho tới khi trả lời câu hỏi mở Q3.
- AC1: Given đoạn chat chứa 1 SĐT, 1 STK và 1 link, When gửi, Then hệ thống trích ra đủ 3 indicator, cho tôi bỏ chọn indicator không liên quan (ví dụ số của chính tôi) trước khi xác nhận.
- AC2: Given báo cáo đã lưu, When moderator xem, Then chỉ thấy văn bản đã redact.
- AC3: Given đoạn chat > 5.000 ký tự, When gửi, Then bị từ chối với thông báo giới hạn độ dài.

## Epic B — Chuẩn hóa & ẩn danh hóa

### SM-007 — Chuẩn hóa indicator (Must, IN)
Là hệ thống, tôi cần chuẩn hóa mọi indicator để các báo cáo khác định dạng của cùng một đối tượng được gộp lại.
- AC1: Given `0912345678`, `+84912345678`, `84 912 345 678`, When chuẩn hóa, Then cả ba cho cùng giá trị E.164 `+84912345678`.
- AC2: Given STK có khoảng trắng/dấu gạch, When chuẩn hóa, Then chỉ còn chữ số, ghép với mã ngân hàng.
- AC3: Given URL khác nhau về chữ hoa host, dấu `/` cuối, query/fragment, When chuẩn hóa, Then cho cùng một giá trị.

### SM-008 — Ẩn danh hóa: HMAC + masking + không log PII (Must, IN)
Là đội vận hành, tôi cần hệ thống không lưu/log giá trị thô của SĐT/STK để tuân thủ Nghị định 13/2023 và giảm thiệt hại nếu lộ dữ liệu.
- AC1: Given indicator đã chuẩn hóa, When lưu, Then DB chỉ chứa `HMAC-SHA256(secret, type|value)` + chuỗi masked (SĐT: 3 số cuối; STK: 4 số cuối); secret nằm ngoài DB (env/secret store).
- AC2: Given tra cứu một giá trị, When xử lý, Then server tính HMAC rồi so khớp; không lưu giá trị tra cứu thô.
- AC3: Given chạy bộ seed rồi quét DB + toàn bộ log bằng regex SĐT/STK của bộ seed, Then 0 kết quả.
- AC4: Given request lỗi chứa indicator, When ghi error log, Then indicator đã bị mask.

## Epic C — Chấm điểm & xác minh

### SM-009 — Chấm điểm rủi ro rule-based (Must, IN)
Là người dùng, tôi muốn mỗi indicator có mức rủi ro dễ hiểu để biết nên cẩn trọng đến đâu.
- **Quy tắc khởi tạo** (cấu hình được): điểm = Σ trọng số trust của người báo cáo độc lập (SM-010) + 3 nếu khớp seed blacklist (giả) + 1 nếu báo cáo khớp kịch bản rủi ro cao (SM-011). điểm `< 1` → `UNKNOWN` (nếu đã có báo cáo thì hiển thị "có báo cáo, chưa đủ dữ liệu"); `1 ≤ điểm < 4` → `SUSPICIOUS`; `≥ 4` → `HIGH_RISK`. Moderator có quyền đặt `VERIFIED_SCAM` hoặc `REJECTED` (ghi đè điểm).
- **Chống lạm dụng**: chỉ `HIGH_RISK` và `VERIFIED_SCAM` mới kích hoạt cảnh báo push; `SUSPICIOUS` chỉ hiển thị khi tra cứu.
- AC1: Given indicator có 4 người báo cáo độc lập trust 1.0, When tính điểm, Then mức = `HIGH_RISK` và sự kiện "level changed" được phát.
- AC2: Given indicator `REJECTED` bởi moderator, When có thêm báo cáo mới, Then mức vẫn `REJECTED` và indicator vào lại hàng đợi moderator (không tự lên lại).
- AC3: Given mỗi lần đổi mức, Then lưu lý do (các thành phần điểm) để moderator xem.

### SM-010 — Trust score người báo cáo + phát hiện burst (Must, IN)
Là moderator, tôi muốn báo cáo từ tài khoản mới/đáng ngờ có trọng số thấp và các đợt báo cáo dồn dập bị chặn lại, để hệ thống không bị đầu độc.
- **Quy tắc khởi tạo**: tài khoản < 24h: 0.5; tài khoản thường: 1.0; tài khoản có ≥ 2 báo cáo bị `REJECTED`: 0 (không tính). Burst: ≥ 5 báo cáo cùng indicator trong 10 phút mà > 50% từ tài khoản < 24h → đóng băng mức rủi ro, đưa vào hàng đợi moderator với cờ `BURST`.
- AC1: Given 10 tài khoản mới báo cáo một số vô hại trong 10 phút, When xử lý, Then không có cảnh báo push nào được phát và indicator xuất hiện trong hàng đợi với cờ `BURST`.
- AC2: Given moderator `REJECTED` 2 báo cáo của tài khoản A, When A báo cáo tiếp, Then trọng số của A = 0.
- AC3: Given moderator `VERIFIED_SCAM` một indicator, Then trust của những người đã báo cáo indicator đó tăng (tối đa 1.5).

### SM-011 — Nhận diện kịch bản chat theo thư viện mẫu (Must, IN)
Là người dùng, tôi muốn biết đoạn tin nhắn tôi nhận thuộc kịch bản lừa đảo nào đang lan để hiểu rủi ro ngay cả khi số/STK còn mới.
- **Phạm vi**: thư viện cố định 5 kịch bản (giả danh công an/cơ quan nhà nước, đầu tư/tiền ảo, việc làm online/làm nhiệm vụ, giả danh ngân hàng/khóa tài khoản, mua bán online/đặt cọc), mỗi kịch bản có từ khóa/mẫu câu và lời khuyên hành động. Kỹ thuật (keyword, similarity...) do backend quyết định.
- **Privacy**: chỉ phân tích văn bản đã redact.
- AC1: Given đoạn chat chứa "cán bộ công an", "tài khoản liên quan đường dây rửa tiền", "cài ứng dụng", When phân tích, Then gán kịch bản "Giả danh công an" kèm độ tin cậy và lời khuyên "Không chuyển tiền, không cài ứng dụng theo yêu cầu".
- AC2: Given đoạn chat bình thường (bộ test vô hại), When phân tích, Then không gán kịch bản (FP ≤ 5% trên bộ test giả).
- AC3: Given kịch bản X có ≥ 3 báo cáo mới trong 1 giờ, Then X được đánh dấu "đang lan rộng" và người đăng ký chủ đề X nhận cảnh báo (SM-015).

### SM-012 — Hàng đợi moderator (Must, IN)
Là moderator, tôi muốn xem các indicator cần xử lý và xác minh/bác bỏ chúng để cảnh báo chính xác.
- **Privacy**: moderator thấy giá trị masked, văn bản redacted, pseudonymous ID + trust của người báo cáo; không thấy danh tính thật.
- AC1: Given indicator có cờ `BURST`, mức `HIGH_RISK` hoặc có khiếu nại, Then xuất hiện trong hàng đợi, sắp theo thời gian.
- AC2: Given moderator chọn "Xác minh", Then mức = `VERIFIED_SCAM`, sự kiện cảnh báo được phát (SM-015).
- AC3: Given moderator chọn "Bác bỏ" kèm lý do, Then mức = `REJECTED`, cảnh báo đang hiển thị bị thu hồi trên client.
- AC4: Given người dùng không có vai trò moderator, When truy cập console, Then bị từ chối (403).

## Epic D — Tra cứu & cảnh báo

### SM-013 — Tra cứu indicator (Must, IN)
Là người dùng có nguy cơ, tôi muốn dán số/STK/link (hoặc QR) để biết nó có bị báo cáo không trước khi nghe máy, bấm link hoặc chuyển tiền.
- **Privacy**: không lưu giá trị tra cứu thô; kết quả không lộ người báo cáo; chỉ trả số lượng báo cáo dạng khoảng (ví dụ "5–10").
- **Chống lạm dụng**: rate limit tra cứu (60 lượt/giờ/tài khoản) để chống dò dữ liệu.
- AC1: Given số ở mức `HIGH_RISK`, When tra cứu, Then hiển thị mức, kịch bản liên quan, khoảng số báo cáo, thời điểm báo cáo gần nhất, lời khuyên hành động, nút "Theo dõi" và "Báo cáo".
- AC2: Given số chưa có dữ liệu, When tra cứu, Then hiển thị "Chưa có báo cáo" — **không** hiển thị "an toàn".
- AC3: Given indicator `UNDER_APPEAL`, When tra cứu, Then hiển thị kèm nhãn "Đang có khiếu nại".
- AC4: Given mức `SUSPICIOUS`/`HIGH_RISK`, Then văn bản dùng "được cộng đồng báo cáo có dấu hiệu lừa đảo"; chỉ `VERIFIED_SCAM` mới dùng "đã xác minh".

### SM-014 — Watchlist + đăng ký chủ đề (Must, IN)
Là người dùng có nguy cơ, tôi muốn theo dõi số/STK/link đang nghi ngờ và đăng ký các kịch bản tôi quan tâm để được báo ngay khi có tín hiệu mới.
- **Privacy**: watchlist lưu theo HMAC; người dùng có thể xóa watchlist bất kỳ lúc nào.
- AC1: Given kết quả tra cứu, When bấm "Theo dõi", Then indicator vào watchlist của tôi (tối đa 50).
- AC2: Given trang cài đặt, When bật chủ đề "Giả danh công an", Then tôi nhận cảnh báo khi kịch bản này "đang lan rộng".
- AC3: Given tôi xóa một mục watchlist, Then không còn nhận cảnh báo về mục đó.

### SM-015 — Cảnh báo gần real-time (Must, IN)
Là người dùng có nguy cơ, tôi muốn nhận cảnh báo trong vòng 1 phút khi indicator tôi theo dõi hoặc kịch bản tôi đăng ký trở nên nguy hiểm.
- **Chống lạm dụng**: chỉ phát khi mức lên `HIGH_RISK`/`VERIFIED_SCAM` hoặc kịch bản "đang lan rộng"; không phát khi `BURST` hoặc `UNDER_APPEAL`.
- AC1: Given người dùng A theo dõi số X và đang mở app, When X lên `HIGH_RISK`, Then A thấy cảnh báo in-app trong ≤ 60 giây (p95 môi trường demo).
- AC2: Given A offline, When mở lại app, Then thấy cảnh báo chưa đọc.
- AC3: Given X bị moderator `REJECTED`, Then cảnh báo về X trên client A chuyển sang trạng thái "đã thu hồi".
- AC4: Mỗi cảnh báo ghi thời điểm sự kiện gốc và thời điểm client nhận để tính time-to-alert (SM-019).

### SM-016 — Khiếu nại / yêu cầu gỡ (Must, IN)
Là người có số/STK bị báo cáo nhầm, tôi muốn gửi khiếu nại để được xem xét và gỡ nhãn sai.
- **Privacy**: thu tối thiểu: indicator, lý do, kênh liên hệ (email); không yêu cầu CCCD trong prototype. Không tiết lộ người báo cáo cho người khiếu nại.
- **Chống lạm dụng**: người khiếu nại cũng cần đăng nhập; mỗi indicator tối đa 1 khiếu nại đang mở.
- AC1: Given indicator ở mức bất kỳ ≠ `UNKNOWN`, When gửi khiếu nại, Then indicator gắn cờ `UNDER_APPEAL`, vào hàng đợi moderator, dừng phát cảnh báo push mới.
- AC2: Given moderator chấp nhận khiếu nại, Then mức = `REJECTED`, cảnh báo đang hiển thị bị thu hồi, người khiếu nại thấy trạng thái "Đã gỡ".
- AC3: Given moderator bác khiếu nại, Then gỡ cờ `UNDER_APPEAL`, giữ nguyên mức, người khiếu nại thấy lý do.

## Epic E — Đối tác B2B (mock)

### SM-017 — Partner Lookup API (Should, IN)
Là ngân hàng/ví đối tác, tôi muốn gọi API tra cứu rủi ro của STK/SĐT/link trước khi thực hiện giao dịch để cảnh báo khách hàng của tôi.
- **Privacy**: response chỉ gồm loại, mức rủi ro, kịch bản, khoảng số báo cáo, thời điểm cập nhật; không có dữ liệu người báo cáo.
- AC1: Given API key hợp lệ, When `POST /partner/lookup` với một STK + mã ngân hàng, Then trả mức rủi ro trong ≤ 500 ms (p95).
- AC2: Given API key sai/thiếu, Then 401.
- AC3: Given vượt quota demo (ví dụ 100 req/phút), Then 429.

### SM-018 — Partner webhook tín hiệu rủi ro cao (Should, IN)
Là đối tác, tôi muốn nhận push khi có indicator mới lên `HIGH_RISK`/`VERIFIED_SCAM` để chủ động chặn/cảnh báo.
- **Privacy**: payload chứa loại, giá trị masked, `indicator_token` (không đảo ngược được), mức, kịch bản; đối tác khớp bằng cách gọi SM-017 với giá trị mình đang có. Không gửi giá trị thô.
- AC1: Given đối tác mock đăng ký webhook, When một STK lên `HIGH_RISK`, Then console đối tác mock hiển thị sự kiện trong ≤ 60 giây.
- AC2: Given payload được ký HMAC, When đối tác verify chữ ký, Then hợp lệ; payload sai chữ ký bị console mock từ chối.
- AC3: Given indicator bị `REJECTED` sau đó, Then gửi sự kiện "revoked".

### SM-019 — Dashboard tổng quan (Should, IN)
Là moderator/đối tác, tôi muốn xem số báo cáo, kịch bản đang lan và time-to-alert để thấy giá trị hệ thống.
- **Privacy**: chỉ số liệu tổng hợp; không hiển thị indicator thô.
- AC1: Given dữ liệu seed + demo, Then hiển thị: số báo cáo 24h, top kịch bản đang lan, số indicator theo mức, time-to-alert p50/p95, số burst bị chặn.
- AC2: Given một cảnh báo vừa phát, Then số liệu cập nhật trong ≤ 60 giây.

## Epic F — Vận hành demo

### SM-020 — Seed dữ liệu giả + reset demo (Must, IN)
Là team demo, tôi muốn một bộ dữ liệu giả có gán nhãn và nút reset để demo lặp lại ổn định và đo được precision/FP.
- AC1: Given lệnh seed, Then tạo: tài khoản demo theo vai trò (người dùng, người báo cáo ×5, tài khoản mới ×10, moderator, đối tác), ≥ 200 indicator gán nhãn scam/vô hại, ≥ 50 đoạn chat mẫu cho 5 kịch bản + ≥ 50 đoạn chat vô hại.
- AC2: Given lệnh reset, Then hệ thống về trạng thái seed trong ≤ 1 phút.
- AC3: Dữ liệu giả được sinh ngẫu nhiên, gắn nhãn DEMO; trên màn hình demo chỉ hiển thị dạng masked.

### SM-021 — Audit log moderator (Should, IN)
Là quản trị, tôi muốn mọi hành động xác minh/bác bỏ/xử lý khiếu nại được ghi lại để truy vết khi có tranh chấp.
- AC1: Given moderator thực hiện hành động, Then ghi: moderator ID, hành động, indicator token, lý do, thời gian; log không sửa/xóa được qua UI.

### SM-022 — Retention (Could, IN)
- AC1: Given báo cáo (văn bản redacted) quá 90 ngày, When job retention chạy, Then văn bản bị xóa, chỉ giữ số liệu tổng hợp và điểm của indicator.

### SM-023 — Chia sẻ cảnh báo cho người thân (Could, IN)
- AC1: Given kết quả tra cứu, When bấm "Chia sẻ", Then tạo ảnh/đoạn text cảnh báo chỉ chứa giá trị masked + lời khuyên, không chứa thông tin người báo cáo.

### SM-024 — Phát hiện kịch bản mới bằng clustering (Could, IN)
- AC1: Given ≥ 5 báo cáo chat không khớp kịch bản nào nhưng tương tự nhau, Then moderator thấy đề xuất "cụm mới" để đặt tên và đưa vào thư viện.

## OUT — ngoài phạm vi prototype (SM-030 … SM-037)

Không làm trong prototype; giữ để định hướng sau: phân tích giọng nói (SM-030), tích hợp thật đối tác (SM-031, thay bằng mock SM-017/018), app native (SM-032), eKYC/OTP thật (SM-033), ML hành vi/graph (SM-034), cổng cơ quan chức năng (SM-035), billing/multi-tenant (SM-036), đa ngôn ngữ (SM-037).
