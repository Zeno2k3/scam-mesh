# Scam Mesh — Vision (phạm vi Prototype)

> Trạng thái: **v0.3.1 — 2026-12-09 — Owner: PO**. v0.3.1 (09/12 chiều): đóng Q-AI1 — agent SM-055 trong demo là **mô phỏng theo kịch bản, không gọi LLM** (§0.1). §0.1 bổ sung quyết định U1–U6 và hướng AI (09/12 sáng). v0.2: §0 (Quyết định) thay thế các giả định A1, A5, A6 và trả lời Q1, Q2, Q4, Q6. Các mục cũ được giữ, phần không còn áp dụng đánh dấu **Superseded**.
> Tài liệu liên quan: [backlog.md](../../prototype/docs/product/backlog.md), [demo-script.md](../../prototype/docs/product/demo-script.md)

## 0. Quyết định (09/12/2026)

Quyết định của người dùng ngày 09/12/2026. Có hiệu lực cao hơn mọi giả định bên dưới.

| # | Quyết định | Hệ quả sản phẩm |
|---|---|---|
| D1 | Chỉ có **3 ngày làm (09, 10, 11/12/2026)**, **demo ngày 12/12/2026**. | Thay A1 (4–6 tuần). Backlog cắt còn 7 story Must (SM-041…SM-046, SM-049); phần còn lại là POST-DEMO. |
| D2 | Người xem là **nhà đầu tư**. | Ưu tiên "wow" và câu chuyện sản phẩm. Không làm dashboard, API/webhook đối tác, console moderator đầy đủ — chỉ nhắc trong slide (trả lời Q1). |
| D3 | Prototype là **mobile web** chạy trên trình duyệt, giao diện điện thoại, có thể PWA; chưa làm app native. | Thay A5 (trả lời Q2). Cuộc gọi đến chỉ là **mô phỏng** (SM-048); caller-ID thật là POST-DEMO. |
| D4 | "Người có nguy cơ tương tự" = **bất kỳ ai đã cài app**: mọi người dùng app đều nhận cảnh báo và tra cứu được. | Thay A6 (trả lời Q6). Bỏ watchlist/đăng ký chủ đề (SM-014 Superseded). Cảnh báo broadcast tới mọi thiết bị đang mở app (SM-046). |
| D5 | Stack **chưa chốt**, người dùng sẽ verify; phải đơn giản nhất có thể cho 3 ngày. | PO chỉ nêu ràng buộc sản phẩm (backlog §2); backend đề xuất, người dùng chốt. **→ Đã đóng bởi U1 (§0.1): phương án C.** |

**Giá trị phải chứng minh trong demo** (thay §4 cho mục đích demo): (1) **Nhanh** — một báo cáo thành cảnh báo trên máy người lạ trong vài giây; (2) **Đúng lúc** — cảnh báo xuất hiện ngay trên màn hình cuộc gọi lừa đảo; (3) **Hơn danh sách đen** — theo dõi kịch bản đang lan, không chỉ từng số; (4) **Privacy-by-design** — người báo cáo thấy rõ cái gì được giữ kín, hệ thống chỉ lưu hash. Chống đầu độc, khiếu nại, B2B: trình bày như lộ trình, không demo.

**Metrics cho demo 12/12** (thay §6 cho mục đích demo):

| Metric | Mục tiêu |
|---|---|
| Time-to-alert (A gửi báo cáo → B hiện popup) | ≤ 5 giây, 10/10 lần thử trên môi trường demo |
| Tra cứu | ≤ 1 giây |
| Độ ổn định | Demo script chạy 3 lần liên tiếp sau reset không lỗi |
| Rò rỉ PII | 0 giá trị thô trong DB/log (SM-044 AC4) |
| Thời lượng pitch | 5–7 phút, phần demo sống ≤ 3,5 phút |

Metric kinh doanh sau demo (số nhà đầu tư quan tâm, số buổi gặp tiếp theo) do người dùng/PM đặt.

### 0.1 Quyết định bổ sung (09/12/2026, sáng) — U1–U6 + hướng AI

| # | Quyết định | Hệ quả sản phẩm |
|---|---|---|
| Team | Người dùng là PM/PO chính, làm cùng **cộng sự là người thật**; chia việc trên **Jira**. | Mọi kế hoạch ở dạng task giao được cho người: ≤ 4 giờ, có role tag (FE / BE / AI / Design / QA / DevOps / PM-PO), ước lượng giờ, phụ thuộc, AC; không gán người. Repo vẫn là nguồn sự thật, Jira là bản đồng bộ. |
| U1 | **Chốt phương án C** cho prototype: local `BroadcastChannel` trước, server Node + SSE ngày 2. ADR-0002 → Accepted. | Đóng D5. |
| U2 | Demo = **khung điện thoại trên laptop chiếu**. | Không dùng điện thoại thật. |
| U3 | **Chỉ chạy localhost**; có thể dùng Docker (docker compose) nhưng **không deploy, không tunnel, không cloud**. | Không có môi trường staging cho demo. **v0.3.1: không có ngoại lệ** — SM-055 không gọi LLM, demo chạy hoàn toàn offline. *(v0.3, Superseded: "Ngoại lệ duy nhất ra Internet: gọi API LLM cho SM-055 (nếu người dùng duyệt), có bản ghi dự phòng.")* |
| U4 | Mỗi "điện thoại" là một trang web hiển thị **một** màn hình điện thoại đứng giữa khung giả lập; 2 máy = 2 cửa sổ cạnh nhau. | SM-053. Thay phần "có thể PWA" của D3 (PWA → Won't). |
| U5 | Cảnh báo trong app; **khi phát hiện người dùng đang bị lừa thì cảnh báo ngoài app** — trong prototype mô phỏng bằng thông báo/lớp phủ cấp "hệ điều hành" trên khung giả lập. | SM-054; SM-048 lên Must. Khả năng làm thật trên Android/iOS chưa kiểm chứng (Q-AI4). |
| U6 | Không cần link công khai. | — |
| Q-AI1 (09/12 chiều) | Agentic AI (SM-055) **không gọi LLM trực tiếp**: dữ liệu và kết quả agent **mock theo kịch bản** (dựng sẵn), UI phát lại các bước. | Q-AI1 đóng. SM-055 thành `SIMULATED`, có nhãn "MÔ PHỎNG — kết quả dựng sẵn theo kịch bản"; lời thuyết trình nói rõ đây là mô phỏng luồng sản phẩm, không phải AI đang chạy. Không cần API key, Internet hay server cho cảnh AI. Chi tiết: backlog §0.3. |

**Hướng AI (mới).** Người dùng muốn ba năng lực AI. Nguyên tắc: **không trình bày phần mô phỏng như thật** trước nhà đầu tư; dữ liệu gửi LLM bên ngoài chỉ là dữ liệu giả hoặc đã ẩn danh; thiết kế interface để thay bằng mô hình thật sau demo.

| Năng lực | Giá trị sản phẩm | Mức trong demo 12/12 | Sau demo |
|---|---|---|---|
| (a) **Agentic AI phát hiện phương thức lừa đảo mới** (SM-055) | Rút ngắn thời gian từ lúc một cách lừa mới xuất hiện tới lúc cộng đồng được cảnh báo; là lợi thế "hơn danh sách đen". | **v0.3.1: Mô phỏng theo kịch bản** — không gọi LLM; dữ liệu và kết quả dựng sẵn, UI phát lại 4 bước (thu thập → gom cụm → đặt tên → đề xuất); kết quả vẫn là **đề xuất chờ con người duyệt**; nhãn MÔ PHỎNG luôn hiển thị. Chứng minh **luồng sản phẩm**, không chứng minh năng lực mô hình. *(v0.3, Superseded: "Thật-tối-giản: workflow nhiều bước gọi LLM thật trên báo cáo giả đã redact; có bản ghi dự phòng có nhãn".)* | Agent thật (LLM bên ngoài hoặc mô hình tự host — Q-AI2) chạy định kỳ trên báo cáo thật đã ẩn danh, moderator duyệt, đo độ chính xác/độ hữu ích; giữ interface và giao diện của bản mô phỏng để thay không sửa UI; thay thế SM-024. Thiết kế chi tiết: backlog SM-055 phần v0.3. |
| (b) **Deep learning đánh giá deepfake** giọng nói/video (SM-056) | Chống lừa đảo giả giọng người thân/cán bộ — xu hướng đáng lo ngại. | **Mô phỏng có nhãn** + interface `DeepfakeDetector`. Lý do: cuộc gọi demo là giả, không có audio thật, không có bộ đánh giá. | Khảo sát mô hình anti-spoofing có sẵn, đánh giá trên dữ liệu tiếng Việt, ưu tiên chạy trên thiết bị; thuộc SM-030. |
| (c) **Mô hình đánh giá hành vi** (SM-057) | Nhận ra cuộc gọi lừa đảo cả khi số còn mới (giục chuyển tiền, yêu cầu cài app/OTP, đe dọa, giữ bí mật, cuộc gọi dài từ số lạ). | **Thật-tối-giản**: luật có trọng số + giải thích, chạy thật trên client; **tín hiệu cuộc gọi là mô phỏng**. Không gọi là deep learning. | Mô hình học máy khi có dữ liệu gán nhãn và cơ chế đồng ý; thuộc SM-034. |

Rủi ro sản phẩm của hướng AI cần quản lý: (1) false positive gây hoảng sợ hoặc vu oan → AI không tự gắn cờ số, không tự phát cảnh báo cộng đồng, ngôn ngữ trung lập; (2) đầu độc dữ liệu đầu vào của agent bằng báo cáo giả hàng loạt → chỉ đếm thiết bị khác nhau, con người duyệt; (3) prompt injection qua nội dung báo cáo → dữ liệu có phân cách, output qua schema; (4) pháp lý về phân tích nội dung cuộc gọi và chuyển dữ liệu cho nhà cung cấp AI nước ngoài (Nghị định 13/2023) → chỉ dữ liệu giả trong demo, cần tư vấn trước sản phẩm thật. **v0.3.1**: trong demo, rủi ro (3) và (4) không phát sinh với SM-055 vì không gọi LLM; thay vào đó là (5) **rủi ro trung thực** — nhà đầu tư hiểu nhầm kết quả dựng sẵn là AI đang chạy → nhãn MÔ PHỎNG luôn hiển thị, câu thoại bắt buộc ở cảnh 8, agent đặt ở cột "Lộ trình" trên slide AI. Rủi ro (2)–(4) vẫn là yêu cầu thiết kế cho agent thật sau demo.

**Giá trị phải chứng minh — bổ sung v0.3**: (5) **Cảnh báo đến cả khi không mở app** (ngoài app, mô phỏng); (6) **Số mới vẫn bị nhận ra** nhờ hành vi và kịch bản; (7) **AI có trách nhiệm** — đề xuất, con người duyệt, ghi rõ phần mô phỏng.

**Metrics bổ sung cho demo 12/12**:

| Metric | Mục tiêu |
|---|---|
| Heads-up ngoài app (A gửi → B đang ở màn hình chính thấy thông báo) | ≤ 5 giây |
| Cảnh báo trong cuộc gọi (tín hiệu kích hoạt → lớp phủ) | ≤ 2 giây; 0 cảnh báo trên kịch bản cuộc gọi vô hại |
| Luồng agent mô phỏng (SM-055) — đo trải nghiệm demo, **không** đo chất lượng AI | Timeline 4 bước ≤ 20 giây; thẻ đề xuất trên mọi máy ≤ 5 giây; nhãn MÔ PHỎNG hiển thị 100% thời gian *(v0.3, Superseded: "≤ 60 giây; tìm đúng cụm giả, gộp nhầm ≤ 1 báo cáo")* |
| Trung thực | 100% thành phần mô phỏng có nhãn trên màn hình; mọi câu trung thực trong demo-script được nói |
| Rò rỉ dữ liệu ra ngoài | 0 request ra ngoài localhost trong suốt demo (không gọi LLM) *(v0.3, Superseded: "Rò rỉ dữ liệu sang LLM — 0 giá trị thô trong payload gửi đi"; giữ làm metric cho agent thật sau demo)* |

**Câu hỏi mở mới** (người dùng trả lời):
- ~~**Q-AI1**~~ — **ĐÓNG 09/12/2026 (chiều)**: người dùng quyết định SM-055 không gọi LLM; dữ liệu và kết quả agent mock theo kịch bản → không cần nhà cung cấp/API key cho demo. Lựa chọn nhà cung cấp cho agent thật chuyển sang Q-AI2. Nội dung câu hỏi cũ: Dùng nhà cung cấp LLM nào (ví dụ Claude API) và ai cấp API key cho demo? Bản ghi dự phòng cũng cần ít nhất một lần chạy thật; nếu không có API key nào trước 11/12 thì SM-055 hạ xuống "mô phỏng có nhãn" (nhãn MÔ PHỎNG, nói rõ trong pitch).
- **Q-AI2**: Sau demo, có chấp nhận gửi dữ liệu đã ẩn danh của người dùng thật tới nhà cung cấp AI nước ngoài không, hay yêu cầu mô hình tự host?
- **Q-AI3**: Sản phẩm thật có được phân tích nội dung cuộc gọi (âm thanh/transcript) không — cần tư vấn pháp lý và cơ chế đồng ý.
- **Q-AI4**: Kênh làm thật cảnh báo trong cuộc gọi: app Android, đối tác nhà mạng, hay OEM? (ảnh hưởng lộ trình SM-032).
- **Q-Team**: Số cộng sự và vai trò của từng người, Jira project key và Confluence space để đồng bộ.

## 1. Giả định ban đầu (v0.1 — một phần đã Superseded bởi §0)

| # | Giả định |
|---|---|
| A1 | **Superseded bởi D1, D2.** ~~Prototype dùng để~~ **demo cho đối tác B2B / nhà đầu tư**, thời gian làm **4–6 tuần**. |
| A2 | Luồng cốt lõi chạy **thật đầu-cuối**: báo cáo → chuẩn hóa + ẩn danh → chấm điểm/xác minh đơn giản → tra cứu & cảnh báo gần real-time. |
| A3 | Tích hợp thật với ngân hàng/nhà mạng/ví, phân tích giọng nói/cuộc gọi: **mock hoặc ngoài phạm vi**. |
| A4 | Toàn bộ dữ liệu demo là **dữ liệu giả**; không dùng số điện thoại/STK của người thật. |
| A5 | **Superseded bởi D3** (console moderator/đối tác → POST-DEMO). ~~Nền tảng:~~ **web app responsive** (mô phỏng app người dùng) + console moderator + console đối tác mock. Không làm app native. |
| A6 | **Superseded bởi D4.** ~~"Người dùng có nguy cơ tương tự"~~ trong prototype = người dùng đã **theo dõi (watchlist)** indicator đó, hoặc **đăng ký chủ đề kịch bản** (ví dụ "giả danh công an"). Không dùng profiling hành vi. |
| A7 | Đăng nhập dùng **tài khoản demo** (không OTP thật, không eKYC). **Demo 12/12: không đăng nhập**, mỗi thiết bị có `deviceId` ngẫu nhiên (SM-041). |

## 2. Vấn đề

- Lừa đảo qua điện thoại, chuyển khoản, link, QR và chat lan rất nhanh; nạn nhân thường không có cách kiểm tra nhanh một số/STK/link trước khi hành động.
- Danh sách đen hiện có thường tập trung, cập nhật chậm và không nhận diện được **kịch bản** đang lan (cùng một mẫu giả danh công an/đầu tư dùng nhiều số khác nhau).
- Báo cáo cộng đồng có giá trị nhưng dễ bị **đầu độc** (báo cáo sai, vu khống, spam) và dễ lộ dữ liệu cá nhân.
- Quy mô thiệt hại: README nêu "hơn 1.500 vụ, thiệt hại ước tính hơn 1.600 tỷ đồng năm 2025" — **chưa có nguồn trích dẫn; cần xác minh nguồn trước khi dùng trong pitch** (xem câu hỏi mở Q5).

## 3. Persona

| ID | Persona | Nhu cầu chính | Trong prototype |
|---|---|---|---|
| P1 | **Người dùng có nguy cơ** (ví dụ: người lớn tuổi, người hay mua bán online) | Kiểm tra nhanh số/STK/link; được cảnh báo trước khi chuyển tiền | IN |
| P2 | **Người báo cáo** (nạn nhân hoặc người nhận tin nhắn lừa đảo) | Báo cáo nhanh, không bị lộ danh tính | IN |
| P3 | **Moderator nội bộ** | Xác minh/bác bỏ tín hiệu, xử lý khiếu nại, chống spam | Demo 12/12: OUT (POST-DEMO) |
| P4 | **Đối tác B2B** (ngân hàng, ví, nhà mạng, sàn TMĐT) | Tra cứu rủi ro qua API, nhận feed tín hiệu rủi ro cao | Demo 12/12: chỉ trong slide |
| P5 | **Chủ indicator bị báo cáo nhầm** (người có số/STK bị gắn nhãn sai) | Khiếu nại, được gỡ nhanh | Demo 12/12: chỉ lối vào mô tả quy trình (SM-052, Could) |
| P6 | **Cơ quan chức năng** | Thống kê xu hướng, bằng chứng phục vụ điều tra | OUT (chỉ nhắc trong pitch) |
| P7 | **Nhà đầu tư** (người xem demo 12/12) | Thấy vấn đề lớn, sản phẩm chạy thật, mô hình kinh doanh rõ | Khán giả demo (D2) |

## 4. Giá trị cốt lõi prototype phải chứng minh (v0.1 — cho demo 12/12 xem §0)

1. **Nhanh**: một tín hiệu đủ tin cậy tới được người có nguy cơ trong vòng dưới 1 phút (môi trường demo).
2. **Hơn danh sách đen**: nhận diện được **kịch bản** (mẫu chat) chứ không chỉ từng số/STK.
3. **Chống đầu độc**: spam/vu khống từ tài khoản kém tin cậy không tự sinh cảnh báo; có quy trình khiếu nại và gỡ.
4. **Privacy-by-design**: hệ thống không lưu giá trị thô của số điện thoại/STK; nội dung chat được redact trước khi lưu.
5. **B2B-ready**: đối tác tra cứu/nhận tín hiệu qua API + webhook (mock).

## 5. Nguyên tắc quyền riêng tư & chống lạm dụng (áp dụng cho mọi story)

- **Tối thiểu hóa** (Nghị định 13/2023/NĐ-CP): indicator (SĐT, STK) chỉ lưu dạng **HMAC-SHA256 với secret key phía server** + chuỗi **masked** để hiển thị (ví dụ `09xx xxx 123`). Không dùng hash trơn vì không gian SĐT nhỏ, dễ brute-force.
- **Nội dung chat**: redact SĐT, STK, email, họ tên (nếu nhận diện được) trước khi lưu; chỉ lưu bản đã redact + indicator đã hash.
- **Ảnh QR**: chỉ decode lấy nội dung, **không lưu ảnh**.
- **Danh tính người báo cáo** không bao giờ hiển thị cho người tra cứu, đối tác hay chủ indicator; moderator chỉ thấy pseudonymous ID + trust score.
- **Không log PII thô** ở application log, error log, analytics.
- **Ngôn ngữ cảnh báo** trung lập, tránh vu khống: "được cộng đồng báo cáo có dấu hiệu lừa đảo" — chỉ dùng "đã xác minh lừa đảo" khi moderator xác minh.
- **Chống lạm dụng**: phải đăng nhập mới báo cáo; rate limit; đếm **người báo cáo độc lập** có trọng số trust; phát hiện burst; mọi cảnh báo push đều qua ngưỡng hoặc moderator; có khiếu nại/gỡ.

## 6. Success metrics cho prototype đầy đủ (POST-DEMO — cho demo 12/12 xem §0)

| Metric | Định nghĩa | Mục tiêu prototype |
|---|---|---|
| **Time-to-alert** | Từ lúc báo cáo làm indicator vượt ngưỡng "Rủi ro cao" (hoặc moderator xác minh) tới lúc cảnh báo hiển thị trên client người theo dõi | p95 ≤ 60 giây (môi trường demo) |
| **Lookup latency** | Thời gian phản hồi tra cứu (app và partner API) | p95 ≤ 500 ms với dữ liệu seed |
| **Precision cảnh báo** | Tỉ lệ indicator ở mức "Rủi ro cao"/"Đã xác minh" là lừa đảo thật, đo trên **bộ dữ liệu giả có gán nhãn** | ≥ 90% |
| **False positive rate** | Tỉ lệ indicator vô hại (trong bộ test) bị đẩy lên "Rủi ro cao" | ≤ 5% |
| **Kháng đầu độc** | Kịch bản: 10 báo cáo trong 10 phút từ tài khoản mới (< 24h) nhắm một indicator vô hại | 0 cảnh báo push được phát ra; indicator vào hàng đợi moderator |
| **Rò rỉ PII** | Quét DB + log tìm SĐT/STK thô từ bộ seed | 0 kết quả |
| **Độ ổn định demo** | Chạy demo script đầy đủ | 3 lần liên tiếp không lỗi, có nút reset dữ liệu |

Lưu ý: precision/FP trên dữ liệu giả chỉ là kiểm tra hợp lý (sanity check), **không** phải bằng chứng hiệu quả thực tế. Metric kinh doanh (số buổi demo, số LOI/MOU với đối tác) do người dùng/PM đặt.

## 7. Mô hình kinh doanh SaaS (định hướng, chưa build trong prototype)

| Gói | Đối tượng trả tiền | Nội dung |
|---|---|---|
| Consumer (miễn phí) | — (B2B2C: phân phối qua app đối tác) | Tra cứu, báo cáo, cảnh báo |
| Risk Lookup API | Ngân hàng, ví, sàn TMĐT | Tra cứu theo lượt/hạn mức tháng |
| Real-time Signal Feed | Ngân hàng, ví, nhà mạng | Webhook/stream tín hiệu rủi ro cao, theo subscription |
| Partner SDK / white-label | Ngân hàng, ví, nhà mạng | Nhúng cảnh báo vào app/luồng chuyển tiền của đối tác |
| Authority Dashboard | Cơ quan chức năng | Hợp tác, có thể miễn phí; thống kê xu hướng kịch bản |

Giá và đơn vị tính: **chưa xác định** — cần khảo sát với đối tác; không đưa số giá vào pitch khi chưa có cơ sở.

## 8. Câu hỏi mở

- **Q1** — *Đã trả lời (D2: nhà đầu tư)*. Đối tượng demo chính là nhà đầu tư hay một đối tác cụ thể (ngân hàng/nhà mạng)? → quyết định độ ưu tiên của SM-017/SM-018 (API/webhook) so với SM-019 (dashboard).
- **Q2** — *Đã trả lời (D3: mobile web, có thể PWA)*. Web responsive có đủ, hay bắt buộc có app mobile?
- **Q3**: Có được dùng LLM/dịch vụ AI bên ngoài để phân tích kịch bản chat không (chỉ với dữ liệu giả)? Sản phẩm thật sẽ cần redact trước hoặc model tự host.
- **Q4** — *Đã trả lời (D1: làm 09–11/12, demo 12/12/2026)*. Ngày demo cụ thể và độ dài (4 hay 6 tuần)?
- **Q5**: Nguồn của số liệu "1.500 vụ / 1.600 tỷ đồng năm 2025" trong README. **Cập nhật 09/12**: tìm kiếm web cho thấy báo chí dẫn số liệu Bộ Công an **khác** với README: "11 tháng 2025 thiệt hại ước tính hơn 6.000 tỷ đồng" (CafeF, Dân trí, antoanthongtin.vn), "cả năm 2025 hơn 8.000 tỷ đồng" (VOV, Tiền Phong), "2020–2025: 24.295 vụ, gần 40.000 tỷ đồng" (Người Lao Động); NCA: mạo danh công an là hình thức phổ biến nhất 2025. PO mới đọc tiêu đề/tóm tắt kết quả tìm kiếm, **chưa đọc bài gốc** → người dùng cần xác minh và chọn 1 con số có nguồn trước khi đưa lên slide. Không dùng số của README khi chưa có nguồn.
- **Q8** (mới): Demo 12/12 dùng 2 cửa sổ trên laptop chiếu (khuyến nghị, chạy localhost) hay 2 điện thoại thật (cần URL truy cập được qua mạng)? Ảnh hưởng tới devops.
- **Q9** (mới): Phần "Ask" trong pitch (số vốn gọi, mục đích sử dụng vốn, đội ngũ) — người dùng cung cấp; PO không tự đặt.
- **Q6** — *Đã trả lời (D4: mọi người dùng app)*. Đồng ý định nghĩa "người có nguy cơ tương tự" = watchlist + đăng ký chủ đề kịch bản (A6)?
- **Q7**: Có cần tư vấn pháp lý về nhãn cảnh báo (rủi ro vu khống) trước khi demo công khai không?
