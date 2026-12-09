# Scam Mesh — Danh sách issue Jira cho demo 12/12/2026

> Trạng thái: **v1 — 2026-12-09 — Owner: PM**. Nguồn máy đọc: [jira-issues.json](./jira-issues.json) (cùng nội dung). Kế hoạch: [plan.md — Kế hoạch v3](./plan.md). Story nguồn: [backlog.md v0.3](../product/backlog.md).
> Jira: project **SM** (team-managed), sprint "SM Sprint 1". **Chưa đẩy lên Jira** — main session đẩy; sau khi tạo, cột "Jira key" (thêm vào bảng) và backlog.md ghi key thật. Không gán người: người dùng (PM/PO) giao task cho cộng sự trên Jira.

## Tiến độ thực hiện (cập nhật 09/12/2026)

- **Done (09/12)**: S-044 ([SM-9](https://quantmforwork.atlassian.net/browse/SM-9)) cùng T-044-1 ([SM-100](https://quantmforwork.atlassian.net/browse/SM-100)), T-044-2 ([SM-106](https://quantmforwork.atlassian.net/browse/SM-106)), T-044-3 ([SM-111](https://quantmforwork.atlassian.net/browse/SM-111)) — đã chuyển Done trên Jira. Ghi chú: AC2 (HMAC) đầy đủ ở chế độ server; chế độ local dùng pepper trong bundle, chỉ minh họa. Chi tiết: [status/2026-12-09-sm9.md](./status/2026-12-09-sm9.md). Code chưa commit tại thời điểm ghi.
- **Done (09/12)**: S-045 ([SM-10](https://quantmforwork.atlassian.net/browse/SM-10)) — `score`/`crossesAlert` trong `packages/core`, unit test AC1–AC3 + trùng deviceId (`packages/core/src/score.test.ts`). Tester độc lập: PASS, 63/63 test, không bug ([qa/sm10-test-report.md](../qa/sm10-test-report.md)). Chưa kiểm: UI `App.tsx` và E2E Playwright. Code chưa commit.
- Bảng dưới không có cột trạng thái; trạng thái thật xem Jira.

## Quy ước

- **Ref** chỉ dùng trong repo để nối phụ thuộc: `E1…E6` (Epic), `S-0xx` (Story, theo mã nội bộ SM-0xx), `T-0xx-n` (Subtask). Trong Jira: summary **không** bắt đầu bằng mã nội bộ; description ghi "Mã nội bộ: SM-0xx".
- **Label**: role (`fe` `be` `ai` `design` `qa` `devops` `pm-po`) + `must`/`should` + ngày (`day1` = 09/12, `day2` = 10/12, `day3` = 11/12, ngày dự kiến **xong**). Summary subtask có tiền tố role (ví dụ `[FE]`) để đọc nhanh trên board.
- **Ước lượng**: giờ người, mỗi subtask ≤ 4 giờ, giao cho 1 người. Role tag là kỹ năng cần, không phải chức danh: người fullstack nhận được task FE/BE.
- **Priority**: Highest = Must trên critical path; High = Must khác; Medium = Should #1–#2 (và phần Should trong story Must); Low = Should #3.
- **Phụ thuộc**: cột "Phụ thuộc" = task phải xong trước. Khi đẩy Jira: tạo link "is blocked by".
- **T-055-8** (4h) **chỉ làm nếu** T-055-0 kết luận không có API key LLM (nhánh dự phòng, xem plan v3 §5). Tổng giờ dưới đây **có** tính T-055-8.

## Tổng giờ theo role và ngày (giờ người, subtask)

| Role | 09/12 | 10/12 | 11/12 | Tổng | Must | Should |
|---|---|---|---|---|---|---|
| FE | 21 | 26 | 14 | **61** | 42 | 19 |
| BE | 16 | 23 | 4 | **43** | 34 | 9 |
| AI | 4 | 13 | 3 | **20** | 0 | 20 |
| Design | 8 | 6 | 7 | **21** | 19 | 2 |
| QA | 4 | 11 | 14 | **29** | 23 | 6 |
| DevOps | 2 | 5 | 3 | **10** | 10 | 0 |
| PM-PO | 9 | 2 | 7 | **18** | 16 | 2 |
| **Tổng** | **64** | **86** | **52** | **202** | **144** | **58** |

Theo story: S-INFRA 23h · S-041 4h · S-044 8h · S-045 3h · S-042 9h · S-043 10h · S-046 11h · S-047 6h · S-053 10h · S-054A 8h · S-048 10h · S-054B 6h · S-057 10h · S-055 25h · S-056 6h · S-049 17h · S-QA 11h · S-PITCH 25h.

Số lượng: 6 Epic, 18 Story, 90 Subtask. Ghi chú năng lực (bao nhiêu người là đủ): [plan.md §v3.4](./plan.md#v34-năng-lực-và-số-người-đề-xuất).

## Bảng issue

| Ref | Loại | Summary | Role | Ngày xong | Giờ | MoSCoW · Priority | Phụ thuộc |
|---|---|---|---|---|---|---|---|
| **E1** | Epic | **Nền tảng demo: contract, core ẩn danh hóa, SignalBus, server localhost** | — | — | — | — | — |
| S-INFRA | Story | Contract SignalBus + bản local và server Node/SSE trên localhost (ADR-0002 (hạ tầng, không có story SM)) | — | 10/12 | 23 | Must · Highest | — |
| T-INFRA-1 | Subtask | Viết demo-contract.md v0: interface SignalBus, shape dữ liệu, sự kiện | BE | 09/12 | 3 | Must | — |
| T-INFRA-2 | Subtask | Dựng pnpm workspace, tsconfig, .env.example, script pnpm dev | DevOps | 09/12 | 2 | Must | — |
| T-INFRA-3 | Subtask | Scaffold apps/web: Vite + React + TS + Tailwind | FE | 09/12 | 2 | Must | T-INFRA-2 |
| T-INFRA-4 | Subtask | LocalSignalBus (BroadcastChannel) + store theo contract | BE | 09/12 | 4 | Must | T-INFRA-1, T-044-1 |
| T-INFRA-5 | Subtask | Server Node 1 file: store in-memory, lookup, reports, trending, reset | BE | 10/12 | 4 | Must | T-INFRA-1, T-044-2, T-045-1 |
| T-INFRA-6 | Subtask | SSE /api/stream + heartbeat + RemoteSignalBus, chọn mode qua URL | BE | 10/12 | 4 | Must | T-INFRA-5 |
| T-INFRA-7 | Subtask | Lệnh pnpm demo (và docker compose tùy chọn) chạy toàn bộ trên localhost | DevOps | 10/12 | 3 | Must | T-INFRA-5 |
| T-INFRA-8 | Subtask | Cổng G2 (10/12 12:00): quyết định chế độ remote hay local | PM-PO | 10/12 | 1 | Must | T-046-5 |
| S-044 | Story | Ẩn danh hóa tối thiểu: chuẩn hóa, HMAC, mask, redact (SM-044) | — | 09/12 | 8 | Must · Highest | — |
| T-044-1 | Subtask | packages/core: chuẩn hóa SĐT/STK/URL + mask + unit test | BE | 09/12 | 3 | Must | T-INFRA-2 |
| T-044-2 | Subtask | HMAC (Node + WebCrypto) và redact mô tả tự do + unit test | BE | 09/12 | 3 | Must | T-044-1 |
| T-044-3 | Subtask | Script quét PII: grep giá trị thô seed trong store, log, HTML | QA | 10/12 | 2 | Must | T-049-2, T-INFRA-5 |
| S-045 | Story | Chấm điểm theo số thiết bị báo cáo độc lập (SM-045) | — | 09/12 | 3 | Must · Highest | — |
| T-045-1 | Subtask | Hàm score: đếm thiết bị độc lập, ngưỡng cấu hình, phát cảnh báo 1 lần | BE | 09/12 | 3 | Must | T-044-1 |
| **E2** | Epic | **Khung điện thoại giả lập, cuộc gọi và cảnh báo ngoài app** | — | — | — | — | — |
| S-053 | Story | Khung điện thoại giả lập và lớp "hệ điều hành" giả (SM-053) | — | 09/12 | 10 | Must · Highest | — |
| T-053-1 | Subtask | Spec khung điện thoại, màn hình chính, heads-up, khay, cỡ chữ máy chiếu | Design | 09/12 | 3 | Must | — |
| T-053-2 | Subtask | Khung thiết bị, thanh trạng thái, bố cục 2 cửa sổ, nhãn trên khung | FE | 09/12 | 3 | Must | T-INFRA-3 |
| T-053-3 | Subtask | Màn hình chính giả, nút Home, foregroundApp, khay thông báo | FE | 10/12 | 3 | Must | T-053-2 |
| T-053-4 | Subtask | Kiểm khung trên laptop + máy chiếu/màn ngoài, 2 cửa sổ | QA | 10/12 | 1 | Must | T-053-3 |
| S-054A | Story | Cảnh báo ngoài app: heads-up và lớp hệ thống trên màn cuộc gọi (SM-054 (phần A)) | — | 10/12 | 8 | Must · Highest | — |
| T-054A-1 | Subtask | Copy và trạng thái heads-up, lớp hệ thống trên màn cuộc gọi | Design | 10/12 | 2 | Must | — |
| T-054A-2 | Subtask | Thành phần heads-up notification và khay thông báo | FE | 10/12 | 3 | Must | T-053-3, T-054A-1 |
| T-054A-3 | Subtask | Định tuyến cảnh báo theo foregroundApp, không hiện trùng | FE | 10/12 | 2 | Must | T-054A-2, T-046-2 |
| T-054A-4 | Subtask | Kiểm SM-054 AC1–AC3 ở chế độ local và server | QA | 10/12 | 1 | Must | T-054A-3, T-048-3 |
| S-048 | Story | Mô phỏng cuộc gọi đến có lớp cảnh báo đỏ (SM-048) | — | 10/12 | 10 | Must · High | — |
| T-048-1 | Subtask | Spec màn cuộc gọi đến, đang gọi, lớp đỏ, thẻ "vừa tránh" | Design | 10/12 | 2 | Must | — |
| T-048-2 | Subtask | Màn cuộc gọi đến/đang gọi của OS giả, âm/rung, Từ chối/Nghe/Kết thúc | FE | 10/12 | 3 | Must | T-053-3, T-048-1 |
| T-048-3 | Subtask | Lớp cảnh báo theo mức của số gọi + thẻ sau khi Từ chối | FE | 10/12 | 3 | Must | T-048-2, T-INFRA-4 |
| T-048-4 | Subtask | Lệnh demo "gọi tới máy B từ số X" trong cả 2 bản SignalBus | BE | 10/12 | 1 | Must | T-INFRA-4 |
| T-048-5 | Subtask | Kiểm SM-048 AC1–AC5 | QA | 10/12 | 1 | Must | T-048-3, T-048-4 |
| S-054B | Story | Cảnh báo leo thang khi đang trong cuộc gọi với số mới (SM-054 (phần B)) | — | 11/12 | 6 | Should · Medium | — |
| T-054B-1 | Subtask | Spec banner vàng và lớp phủ đỏ khi đang trong cuộc gọi | Design | 10/12 | 1 | Should | — |
| T-054B-2 | Subtask | Banner WARN / lớp phủ DANGER, giới hạn 1 lớp phủ mỗi cuộc gọi | FE | 11/12 | 3 | Should | T-048-2, T-057-1, T-054B-1 |
| T-054B-3 | Subtask | Kết thúc cuộc gọi → notification → form báo cáo điền sẵn | FE | 11/12 | 1 | Should | T-054B-2, T-043-2 |
| T-054B-4 | Subtask | Kiểm SM-054 AC4–AC7 (gồm kịch bản vô hại) | QA | 11/12 | 1 | Should | T-054B-3, T-057-4 |
| **E3** | Epic | **Tra cứu, báo cáo ẩn danh và cảnh báo cộng đồng** | — | — | — | — | — |
| S-041 | Story | Định danh thiết bị và app 4 tab trong khung điện thoại (SM-041) | — | 09/12 | 4 | Must · High | — |
| T-041-1 | Subtask | deviceId localStorage, nhãn thiết bị qua URL, thanh 4 tab | FE | 09/12 | 3 | Must | T-INFRA-3 |
| T-041-2 | Subtask | Kiểm SM-041 AC1, AC3, AC4 trên laptop demo | QA | 09/12 | 1 | Must | T-041-1, T-QA-1 |
| S-042 | Story | Tra cứu SĐT/STK/link ra mức rủi ro và hành động khuyến nghị (SM-042) | — | 09/12 | 9 | Must · High | — |
| T-042-1 | Subtask | Spec màu 3 mức rủi ro, màn tra cứu và kết quả, copy trung lập | Design | 09/12 | 2 | Must | — |
| T-042-2 | Subtask | Form tra cứu: chọn loại, nhập, validate định dạng | FE | 09/12 | 2 | Must | T-INFRA-3, T-044-1 |
| T-042-3 | Subtask | Màn kết quả 3 trạng thái + 3 hành động + nút báo cáo | FE | 09/12 | 4 | Must | T-042-1, T-042-2, T-INFRA-4 |
| T-042-4 | Subtask | Kiểm SM-042 AC1–AC7 | QA | 10/12 | 1 | Must | T-042-3, T-QA-1 |
| S-043 | Story | Báo cáo lừa đảo với màn xem trước ẩn danh (SM-043) | — | 10/12 | 10 | Must · Highest | — |
| T-043-1 | Subtask | Spec form báo cáo, màn xem trước ẩn danh, màn cảm ơn | Design | 09/12 | 2 | Must | — |
| T-043-2 | Subtask | Form báo cáo: loại, giá trị, 5 kịch bản + Khác, mô tả ≤ 500 | FE | 09/12 | 3 | Must | T-INFRA-3, T-043-1 |
| T-043-3 | Subtask | Màn xem trước redact, gửi báo cáo, màn cảm ơn có N thiết bị | FE | 10/12 | 4 | Must | T-043-2, T-044-2, T-INFRA-4 |
| T-043-4 | Subtask | Kiểm SM-043 AC1–AC5 | QA | 10/12 | 1 | Must | T-043-3, T-046-3 |
| S-046 | Story | Cảnh báo gần real-time tới mọi thiết bị đang mở app (SM-046) | — | 10/12 | 11 | Must · Highest | — |
| T-046-1 | Subtask | Spec popup cảnh báo trong app và tab Cảnh báo | Design | 09/12 | 1 | Must | — |
| T-046-2 | Subtask | Popup cảnh báo trong app, "nhận sau x,x giây", tab Cảnh báo 24h | FE | 09/12 | 4 | Must | T-INFRA-4, T-046-1 |
| T-046-3 | Subtask | Presence đếm thiết bị đang mở; máy gửi không nhận popup của mình | BE | 10/12 | 2 | Must | T-INFRA-4 |
| T-046-4 | Subtask | SSE tự nối lại và bù cảnh báo bị lỡ (AC4) | BE | 11/12 | 2 | Should | T-INFRA-6 |
| T-046-5 | Subtask | Đo 10 lần time-to-alert ≤ 5 s ở local và remote, ≥ 2 máy | QA | 10/12 | 2 | Must | T-046-2, T-INFRA-6 |
| S-047 | Story | Feed "Kịch bản đang lan rộng" cập nhật trực tiếp (SM-047) | — | 11/12 | 6 | Should · Medium | — |
| T-047-1 | Subtask | Spec thẻ kịch bản và thẻ AI (4 trạng thái nhãn) | Design | 10/12 | 1 | Should | — |
| T-047-2 | Subtask | Tab Đang lan rộng: 5 thẻ, đếm live, nhãn Đang lan rộng | FE | 10/12 | 3 | Should | T-INFRA-4, T-049-2, T-047-1 |
| T-047-3 | Subtask | Trending: đếm 24h từ seed + báo cáo mới, phát sự kiện | BE | 10/12 | 1 | Should | T-045-1 |
| T-047-4 | Subtask | Kiểm SM-047 AC1–AC3 | QA | 11/12 | 1 | Should | T-047-2, T-047-3 |
| **E4** | Epic | **AI trong demo: hành vi, kịch bản mới, deepfake (trung thực)** | — | — | — | — | — |
| S-057 | Story | Đánh giá hành vi trong cuộc gọi v0 (luật có trọng số) (SM-057) | — | 11/12 | 10 | Should · Medium | — |
| T-057-1 | Subtask | Bảng tín hiệu, trọng số, hàm score BehaviorRiskModel + 6 unit test | AI | 10/12 | 4 | Should | T-057-2 |
| T-057-2 | Subtask | Viết kịch bản tín hiệu lừa đảo/vô hại + câu lý do tiếng Việt | PM-PO | 09/12 | 1 | Should | — |
| T-057-3 | Subtask | Phát tín hiệu cuộc gọi từ trang điều khiển tới máy B qua SignalBus | FE | 10/12 | 2 | Should | T-049-6, T-INFRA-4 |
| T-057-4 | Subtask | Nối kết quả score vào SM-054B + nhãn "luật v0" / "tín hiệu mô phỏng" | FE | 11/12 | 2 | Should | T-057-1, T-057-3, T-054B-2 |
| T-057-5 | Subtask | Kiểm SM-057 AC1–AC4 | QA | 11/12 | 1 | Should | T-057-4 |
| S-055 | Story | Agentic AI phát hiện phương thức lừa đảo mới từ báo cáo ẩn danh (SM-055) | — | 11/12 | 25 | Should · Medium | — |
| T-055-0 | Subtask | Chốt Q-AI1: nhà cung cấp LLM + API key, hạn 10/12 10:00 | PM-PO | 09/12 | 1 | Should | — |
| T-055-1 | Subtask | JSON schema kết quả + prompt các bước + chạy thử trên seed giả | AI | 09/12 | 4 | Should | T-049-3 |
| T-055-2 | Subtask | Gom cụm, kiểm trùng 5 kịch bản, validate schema, lọc regex trước khi gửi | AI | 10/12 | 4 | Should | T-055-1, T-044-2 |
| T-055-3 | Subtask | Endpoint chạy agent, stream các bước qua SSE, lưu và phát lại bản ghi | BE | 10/12 | 4 | Should | T-055-2, T-INFRA-6 |
| T-055-4 | Subtask | API key qua env, không log prompt/response, chế độ dump để test | BE | 11/12 | 2 | Should | T-055-3 |
| T-055-5 | Subtask | Thẻ AI + nhãn trạng thái trong feed, bảng bước trên trang điều khiển | FE | 11/12 | 3 | Should | T-047-2, T-055-3 |
| T-055-6 | Subtask | Chạy 10 lần: thời gian, độ đúng, fallback offline, grep PII, injection | QA | 11/12 | 2 | Should | T-055-5, T-055-4 |
| T-055-7 | Subtask | Chạy agent thật trên máy demo để lưu bản ghi mới nhất trước tổng duyệt | AI | 11/12 | 1 | Should | T-055-6 |
| T-055-8 | Subtask | Nhánh dự phòng không có API key: LLM chạy local hoặc gom cụm không LLM | AI | 10/12 | 4 | Should | T-055-0, T-055-1 |
| S-056 | Story | Deepfake giọng nói: interface và mô phỏng có nhãn MÔ PHỎNG (SM-056) | — | 11/12 | 6 | Should · Low | — |
| T-056-1 | Subtask | Interface DeepfakeDetector + SimulatedDeepfakeDetector | AI | 10/12 | 1 | Should | — |
| T-056-2 | Subtask | Chỉ báo giọng nói + nhãn MÔ PHỎNG không tắt được trên màn cuộc gọi | FE | 11/12 | 2 | Should | T-048-2, T-056-1 |
| T-056-3 | Subtask | Ghi chú kỹ thuật: hướng thay bằng mô hình deepfake thật sau demo | AI | 11/12 | 2 | Should | T-056-1 |
| T-056-4 | Subtask | Kiểm SM-056 AC1–AC3 (nhãn đọc được trên máy chiếu) | QA | 11/12 | 1 | Should | T-056-2 |
| **E5** | Epic | **Dữ liệu giả, reset và trang điều khiển demo** | — | — | — | — | — |
| S-049 | Story | Seed dữ liệu giả, Reset và trang điều khiển demo (SM-049) | — | 10/12 | 17 | Must · Highest | — |
| T-049-1 | Subtask | Chọn giá trị giả SỐ-X, SỐ-W, STK-Y, LINK-Z, đếm kịch bản 24h | PM-PO | 09/12 | 1 | Must | — |
| T-049-2 | Subtask | seed.json: 5 kịch bản, SỐ-X/STK-Y/LINK-Z, 10–20 giá trị, UNKNOWN | BE | 10/12 | 3 | Must | T-044-2, T-049-1 |
| T-049-3 | Subtask | Viết 15–25 báo cáo "Khác" giả, có cụm mới và 1 câu injection | PM-PO | 09/12 | 2 | Must | — |
| T-049-4 | Subtask | Seed bổ sung SỐ-W, báo cáo "Khác", 2 kịch bản tín hiệu cuộc gọi | BE | 10/12 | 2 | Must | T-049-2, T-049-3, T-057-2 |
| T-049-5 | Subtask | Reset ≤ 10 s ở cả 2 chế độ, thiết bị đang mở tự làm mới | BE | 10/12 | 2 | Must | T-049-2, T-INFRA-4 |
| T-049-6 | Subtask | Trang điều khiển ẩn: Reset, mô phỏng báo cáo SỐ-X, gọi SỐ-X | FE | 10/12 | 3 | Must | T-049-5, T-048-4 |
| T-049-7 | Subtask | Nút điều khiển mới: gọi SỐ-W, tín hiệu tiếp theo, giọng tổng hợp, AI | FE | 11/12 | 3 | Should | T-049-6 |
| T-049-8 | Subtask | Kiểm Reset sạch trạng thái AI/cuộc gọi và không lộ giá trị thô | QA | 11/12 | 1 | Must | T-049-7, T-044-3 |
| **E6** | Epic | **Pitch, nghiệm thu QA, tổng duyệt và video dự phòng** | — | — | — | — | — |
| S-QA | Story | Nghiệm thu end-to-end và cổng go/no-go (Demo Done (backlog §6, demo-script v0.3)) | — | 11/12 | 11 | Must · Highest | — |
| T-QA-1 | Subtask | Viết demo-checklist.md v0: mỗi AC Must/Should một dòng, 2 chế độ | QA | 09/12 | 3 | Must | — |
| T-QA-2 | Subtask | Cổng G3 (10/12 20:00): E2E cảnh 3–6 ×3 lần sau Reset | QA | 10/12 | 2 | Must | T-043-4, T-046-5, T-048-5, T-054A-4, T-049-6 |
| T-QA-3 | Subtask | Sau code freeze: E2E cảnh 3–8 + quét PII toàn bộ | QA | 11/12 | 3 | Must | T-QA-2, T-QA-6 |
| T-QA-4 | Subtask | Cổng G1 (09/12 20:00) + status report ngày 09/12 | PM-PO | 09/12 | 1 | Must | — |
| T-QA-5 | Subtask | Cổng G3 + status report ngày 10/12 | PM-PO | 10/12 | 1 | Must | T-INFRA-8, T-QA-2 |
| T-QA-6 | Subtask | Cổng G4 (11/12 10:00) cắt phạm vi + code freeze 14:00 có tag | PM-PO | 11/12 | 1 | Must | — |
| S-PITCH | Story | Slide pitch, tổng duyệt ×3 và video dự phòng (demo-script v0.3) | — | 11/12 | 25 | Must · Highest | — |
| T-PITCH-1 | Subtask | Dàn ý slide + lời thoại cảnh 1–2, 9–11 + số liệu có nguồn | PM-PO | 09/12 | 3 | Must | — |
| T-PITCH-2 | Subtask | Dựng slide: vấn đề, giải pháp, kinh doanh, privacy, khiếu nại, ask | Design | 11/12 | 4 | Must | T-PITCH-1 |
| T-PITCH-3 | Subtask | Slide "AI hôm nay / AI lộ trình" + hoàn thiện toàn bộ slide | Design | 11/12 | 3 | Must | T-PITCH-2 |
| T-PITCH-4 | Subtask | Q&A + bản in thứ tự nút cho người hỗ trợ | PM-PO | 11/12 | 2 | Must | T-PITCH-1 |
| T-PITCH-5 | Subtask | Runbook + checklist T-60 + cấu hình laptop demo | DevOps | 10/12 | 2 | Must | T-INFRA-7 |
| T-PITCH-6 | Subtask | Tổng duyệt lần 1 (11/12 14:30) theo demo-script v0.3 | PM-PO | 11/12 | 2 | Must | T-QA-6, T-PITCH-5, T-055-7 |
| T-PITCH-7 | Subtask | Tổng duyệt lần 2 + lần 3 (11/12 16:00–17:30) | PM-PO | 11/12 | 2 | Must | T-PITCH-6 |
| T-PITCH-8 | Subtask | Quan sát 3 lần tổng duyệt, ghi lỗi và thời gian | QA | 11/12 | 3 | Must | T-PITCH-6 |
| T-PITCH-9 | Subtask | Quay video dự phòng toàn bộ demo, xuất 2 bản offline | DevOps | 11/12 | 3 | Must | T-PITCH-7 |
| T-PITCH-10 | Subtask | Xem lại video: không giá trị thô, đủ nhãn mô phỏng, đủ tiếng | QA | 11/12 | 1 | Must | T-PITCH-9 |

## Jira keys (đã tạo ngày 09/12/2026 trong project SM)

Mã Jira (SM-1…SM-114) khác mã story nội bộ (SM-041…SM-057). Khi trao đổi với team, dùng **mã Jira**. Tất cả Story nằm trong sprint "SM Sprint 1" (chưa bắt đầu); Subtask đi theo Story cha.

| ref | Jira | Loại |
|---|---|---|
| E1 | [SM-1](https://quantmforwork.atlassian.net/browse/SM-1) | Epic |
| E2 | [SM-2](https://quantmforwork.atlassian.net/browse/SM-2) | Epic |
| E3 | [SM-3](https://quantmforwork.atlassian.net/browse/SM-3) | Epic |
| E4 | [SM-4](https://quantmforwork.atlassian.net/browse/SM-4) | Epic |
| E5 | [SM-5](https://quantmforwork.atlassian.net/browse/SM-5) | Epic |
| E6 | [SM-6](https://quantmforwork.atlassian.net/browse/SM-6) | Epic |
| S-INFRA | [SM-7](https://quantmforwork.atlassian.net/browse/SM-7) | Story |
| S-041 | [SM-8](https://quantmforwork.atlassian.net/browse/SM-8) | Story |
| S-044 | [SM-9](https://quantmforwork.atlassian.net/browse/SM-9) | Story |
| S-045 | [SM-10](https://quantmforwork.atlassian.net/browse/SM-10) | Story |
| S-042 | [SM-11](https://quantmforwork.atlassian.net/browse/SM-11) | Story |
| S-043 | [SM-12](https://quantmforwork.atlassian.net/browse/SM-12) | Story |
| S-046 | [SM-13](https://quantmforwork.atlassian.net/browse/SM-13) | Story |
| S-047 | [SM-14](https://quantmforwork.atlassian.net/browse/SM-14) | Story |
| S-053 | [SM-15](https://quantmforwork.atlassian.net/browse/SM-15) | Story |
| S-054A | [SM-16](https://quantmforwork.atlassian.net/browse/SM-16) | Story |
| S-048 | [SM-17](https://quantmforwork.atlassian.net/browse/SM-17) | Story |
| S-054B | [SM-18](https://quantmforwork.atlassian.net/browse/SM-18) | Story |
| S-057 | [SM-19](https://quantmforwork.atlassian.net/browse/SM-19) | Story |
| S-055 | [SM-20](https://quantmforwork.atlassian.net/browse/SM-20) | Story |
| S-056 | [SM-21](https://quantmforwork.atlassian.net/browse/SM-21) | Story |
| S-049 | [SM-22](https://quantmforwork.atlassian.net/browse/SM-22) | Story |
| S-QA | [SM-23](https://quantmforwork.atlassian.net/browse/SM-23) | Story |
| S-PITCH | [SM-24](https://quantmforwork.atlassian.net/browse/SM-24) | Story |
| T-INFRA-1 | [SM-30](https://quantmforwork.atlassian.net/browse/SM-30) | Subtask |
| T-INFRA-2 | [SM-36](https://quantmforwork.atlassian.net/browse/SM-36) | Subtask |
| T-INFRA-3 | [SM-42](https://quantmforwork.atlassian.net/browse/SM-42) | Subtask |
| T-INFRA-4 | [SM-48](https://quantmforwork.atlassian.net/browse/SM-48) | Subtask |
| T-INFRA-5 | [SM-54](https://quantmforwork.atlassian.net/browse/SM-54) | Subtask |
| T-INFRA-6 | [SM-60](https://quantmforwork.atlassian.net/browse/SM-60) | Subtask |
| T-INFRA-7 | [SM-66](https://quantmforwork.atlassian.net/browse/SM-66) | Subtask |
| T-INFRA-8 | [SM-71](https://quantmforwork.atlassian.net/browse/SM-71) | Subtask |
| T-041-1 | [SM-102](https://quantmforwork.atlassian.net/browse/SM-102) | Subtask |
| T-041-2 | [SM-108](https://quantmforwork.atlassian.net/browse/SM-108) | Subtask |
| T-044-1 | [SM-100](https://quantmforwork.atlassian.net/browse/SM-100) | Subtask |
| T-044-2 | [SM-106](https://quantmforwork.atlassian.net/browse/SM-106) | Subtask |
| T-044-3 | [SM-111](https://quantmforwork.atlassian.net/browse/SM-111) | Subtask |
| T-045-1 | [SM-112](https://quantmforwork.atlassian.net/browse/SM-112) | Subtask |
| T-042-1 | [SM-79](https://quantmforwork.atlassian.net/browse/SM-79) | Subtask |
| T-042-2 | [SM-86](https://quantmforwork.atlassian.net/browse/SM-86) | Subtask |
| T-042-3 | [SM-92](https://quantmforwork.atlassian.net/browse/SM-92) | Subtask |
| T-042-4 | [SM-97](https://quantmforwork.atlassian.net/browse/SM-97) | Subtask |
| T-043-1 | [SM-75](https://quantmforwork.atlassian.net/browse/SM-75) | Subtask |
| T-043-2 | [SM-82](https://quantmforwork.atlassian.net/browse/SM-82) | Subtask |
| T-043-3 | [SM-88](https://quantmforwork.atlassian.net/browse/SM-88) | Subtask |
| T-043-4 | [SM-94](https://quantmforwork.atlassian.net/browse/SM-94) | Subtask |
| T-046-1 | [SM-28](https://quantmforwork.atlassian.net/browse/SM-28) | Subtask |
| T-046-2 | [SM-34](https://quantmforwork.atlassian.net/browse/SM-34) | Subtask |
| T-046-3 | [SM-39](https://quantmforwork.atlassian.net/browse/SM-39) | Subtask |
| T-046-4 | [SM-45](https://quantmforwork.atlassian.net/browse/SM-45) | Subtask |
| T-046-5 | [SM-51](https://quantmforwork.atlassian.net/browse/SM-51) | Subtask |
| T-047-1 | [SM-78](https://quantmforwork.atlassian.net/browse/SM-78) | Subtask |
| T-047-2 | [SM-84](https://quantmforwork.atlassian.net/browse/SM-84) | Subtask |
| T-047-3 | [SM-90](https://quantmforwork.atlassian.net/browse/SM-90) | Subtask |
| T-047-4 | [SM-96](https://quantmforwork.atlassian.net/browse/SM-96) | Subtask |
| T-053-1 | [SM-89](https://quantmforwork.atlassian.net/browse/SM-89) | Subtask |
| T-053-2 | [SM-95](https://quantmforwork.atlassian.net/browse/SM-95) | Subtask |
| T-053-3 | [SM-101](https://quantmforwork.atlassian.net/browse/SM-101) | Subtask |
| T-053-4 | [SM-107](https://quantmforwork.atlassian.net/browse/SM-107) | Subtask |
| T-054A-1 | [SM-87](https://quantmforwork.atlassian.net/browse/SM-87) | Subtask |
| T-054A-2 | [SM-93](https://quantmforwork.atlassian.net/browse/SM-93) | Subtask |
| T-054A-3 | [SM-99](https://quantmforwork.atlassian.net/browse/SM-99) | Subtask |
| T-054A-4 | [SM-105](https://quantmforwork.atlassian.net/browse/SM-105) | Subtask |
| T-048-1 | [SM-56](https://quantmforwork.atlassian.net/browse/SM-56) | Subtask |
| T-048-2 | [SM-61](https://quantmforwork.atlassian.net/browse/SM-61) | Subtask |
| T-048-3 | [SM-70](https://quantmforwork.atlassian.net/browse/SM-70) | Subtask |
| T-048-4 | [SM-76](https://quantmforwork.atlassian.net/browse/SM-76) | Subtask |
| T-048-5 | [SM-81](https://quantmforwork.atlassian.net/browse/SM-81) | Subtask |
| T-054B-1 | [SM-91](https://quantmforwork.atlassian.net/browse/SM-91) | Subtask |
| T-054B-2 | [SM-98](https://quantmforwork.atlassian.net/browse/SM-98) | Subtask |
| T-054B-3 | [SM-104](https://quantmforwork.atlassian.net/browse/SM-104) | Subtask |
| T-054B-4 | [SM-110](https://quantmforwork.atlassian.net/browse/SM-110) | Subtask |
| T-057-1 | [SM-65](https://quantmforwork.atlassian.net/browse/SM-65) | Subtask |
| T-057-2 | [SM-69](https://quantmforwork.atlassian.net/browse/SM-69) | Subtask |
| T-057-3 | [SM-74](https://quantmforwork.atlassian.net/browse/SM-74) | Subtask |
| T-057-4 | [SM-80](https://quantmforwork.atlassian.net/browse/SM-80) | Subtask |
| T-057-5 | [SM-85](https://quantmforwork.atlassian.net/browse/SM-85) | Subtask |
| T-055-0 | [SM-25](https://quantmforwork.atlassian.net/browse/SM-25) | Subtask |
| T-055-1 | [SM-31](https://quantmforwork.atlassian.net/browse/SM-31) | Subtask |
| T-055-2 | [SM-38](https://quantmforwork.atlassian.net/browse/SM-38) | Subtask |
| T-055-3 | [SM-44](https://quantmforwork.atlassian.net/browse/SM-44) | Subtask |
| T-055-4 | [SM-49](https://quantmforwork.atlassian.net/browse/SM-49) | Subtask |
| T-055-5 | [SM-55](https://quantmforwork.atlassian.net/browse/SM-55) | Subtask |
| T-055-6 | [SM-62](https://quantmforwork.atlassian.net/browse/SM-62) | Subtask |
| T-055-7 | [SM-68](https://quantmforwork.atlassian.net/browse/SM-68) | Subtask |
| T-055-8 | [SM-73](https://quantmforwork.atlassian.net/browse/SM-73) | Subtask |
| T-056-1 | [SM-103](https://quantmforwork.atlassian.net/browse/SM-103) | Subtask |
| T-056-2 | [SM-109](https://quantmforwork.atlassian.net/browse/SM-109) | Subtask |
| T-056-3 | [SM-113](https://quantmforwork.atlassian.net/browse/SM-113) | Subtask |
| T-056-4 | [SM-114](https://quantmforwork.atlassian.net/browse/SM-114) | Subtask |
| T-049-1 | [SM-26](https://quantmforwork.atlassian.net/browse/SM-26) | Subtask |
| T-049-2 | [SM-32](https://quantmforwork.atlassian.net/browse/SM-32) | Subtask |
| T-049-3 | [SM-37](https://quantmforwork.atlassian.net/browse/SM-37) | Subtask |
| T-049-4 | [SM-43](https://quantmforwork.atlassian.net/browse/SM-43) | Subtask |
| T-049-5 | [SM-50](https://quantmforwork.atlassian.net/browse/SM-50) | Subtask |
| T-049-6 | [SM-57](https://quantmforwork.atlassian.net/browse/SM-57) | Subtask |
| T-049-7 | [SM-63](https://quantmforwork.atlassian.net/browse/SM-63) | Subtask |
| T-049-8 | [SM-67](https://quantmforwork.atlassian.net/browse/SM-67) | Subtask |
| T-QA-1 | [SM-27](https://quantmforwork.atlassian.net/browse/SM-27) | Subtask |
| T-QA-2 | [SM-35](https://quantmforwork.atlassian.net/browse/SM-35) | Subtask |
| T-QA-3 | [SM-41](https://quantmforwork.atlassian.net/browse/SM-41) | Subtask |
| T-QA-4 | [SM-47](https://quantmforwork.atlassian.net/browse/SM-47) | Subtask |
| T-QA-5 | [SM-53](https://quantmforwork.atlassian.net/browse/SM-53) | Subtask |
| T-QA-6 | [SM-59](https://quantmforwork.atlassian.net/browse/SM-59) | Subtask |
| T-PITCH-1 | [SM-29](https://quantmforwork.atlassian.net/browse/SM-29) | Subtask |
| T-PITCH-2 | [SM-33](https://quantmforwork.atlassian.net/browse/SM-33) | Subtask |
| T-PITCH-3 | [SM-40](https://quantmforwork.atlassian.net/browse/SM-40) | Subtask |
| T-PITCH-4 | [SM-46](https://quantmforwork.atlassian.net/browse/SM-46) | Subtask |
| T-PITCH-5 | [SM-52](https://quantmforwork.atlassian.net/browse/SM-52) | Subtask |
| T-PITCH-6 | [SM-58](https://quantmforwork.atlassian.net/browse/SM-58) | Subtask |
| T-PITCH-7 | [SM-64](https://quantmforwork.atlassian.net/browse/SM-64) | Subtask |
| T-PITCH-8 | [SM-72](https://quantmforwork.atlassian.net/browse/SM-72) | Subtask |
| T-PITCH-9 | [SM-77](https://quantmforwork.atlassian.net/browse/SM-77) | Subtask |
| T-PITCH-10 | [SM-83](https://quantmforwork.atlassian.net/browse/SM-83) | Subtask |
