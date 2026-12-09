# Scam Mesh — Kế hoạch demo nhà đầu tư 12/12/2026

> Trạng thái: **v3 — 2026-12-09 (sáng) — Owner: PM**. Kế hoạch v3 áp dụng quyết định của người dùng 09/12 sáng (team người thật + Jira, U1–U6, hướng AI). **Kế hoạch v0.2 (team agent) bị thay thế**, giữ nguyên ở [Phụ lục B — SUPERSEDED](#phụ-lục-b--kế-hoạch-3-ngày-v02-superseded-0912-bởi-kế-hoạch-v3); kế hoạch 4–6 tuần v0.1 ở [Phụ lục A](#phụ-lục-a--kế-hoạch-46-tuần-v01-superseded).
> Đầu vào: [backlog.md v0.3](../product/backlog.md) (SM-041…057), [demo-script.md v0.3](../product/demo-script.md), [vision.md §0.1](../../../docs/product/vision.md), [ADR-0002 — Accepted](../architecture/adr/0002-demo-3-day-stack.md). Rủi ro: [risks.md](./risks.md). Task giao được: [jira-issues.md](./jira-issues.md) / [jira-issues.json](./jira-issues.json).
> Hiện trạng repo (09/12 ~09:30): chỉ có tài liệu; **chưa có code, chưa có `prototype/docs/design/`, `prototype/docs/qa/`, chưa có CI**. Jira project **SM** đã có, sprint "SM Sprint 1" chưa bắt đầu, **chưa có issue nào được đẩy** (main session đẩy từ jira-issues.json).

## Kế hoạch v3 — team người

### v3.1 Thay đổi so với v0.2

| Thay đổi | Lý do (quyết định) |
|---|---|
| Đơn vị lập kế hoạch: **subtask ≤ 4 giờ người**, có role tag, ước lượng, phụ thuộc, AC; không gán người. Người dùng (PM/PO chính) giao task trên Jira. | Team là người thật |
| Stack chốt **phương án C**: local `BroadcastChannel` ngày 1, server Node + SSE ngày 2. | U1, ADR-0002 Accepted |
| **Bỏ**: spike mạng/hotspot/tunnel, buổi thử 2 điện thoại thật, kiểm trên điện thoại, PWA, link công khai. Chỉ localhost; được dùng docker compose, không deploy/cloud. | U2, U3, U6 |
| **Thêm** khung điện thoại giả lập + lớp "hệ điều hành" (SM-053), cảnh báo ngoài app (SM-054), cuộc gọi đến lên Must (SM-048). | U4, U5 |
| **Thêm luồng AI**: SM-057 (luật hành vi v0), SM-055 (agentic AI kịch bản mới), SM-056 (deepfake mô phỏng có nhãn). | Hướng AI của người dùng |
| **Giữ**: code freeze **11/12 14:00**, tổng duyệt ×3, video dự phòng, quy tắc "lỗi 2 lần → video", không cắt Must. | — |
| "Deploy staging" trong DoD → **chạy bằng 1 lệnh trên laptop demo**. | U3 |

### v3.2 Khung thời gian và cổng go/no-go

| Mốc | Thời điểm | Tiêu chí | Ai quyết |
|---|---|---|---|
| Contract v0 | 09/12 12:00 | `demo-contract.md` có (T-INFRA-1); FE/BE/AI tách việc được | PM-PO |
| **G1** | 09/12 20:00 | Chạy **local** trong khung: tra cứu → báo cáo → máy B nhận popup trong app (SM-042, 043, 046 local, 053 khung cơ bản) | PM-PO, theo T-QA-4 |
| Q-AI1 | **10/12 10:00** | Có API key LLM trong `.env` máy demo, hoặc chọn nhánh dự phòng T-055-8 | Người dùng |
| **G2** | 10/12 12:00 | Server + SSE đạt 10/10 lần ≤ 5 s trên localhost → giữ remote; không đạt → demo bằng local (SM-055 khi đó chỉ chạy bản ghi) | PM-PO (T-INFRA-8) |
| **G3** | 10/12 20:00 | Must nghiệm thu: cảnh 3–6 chạy 3/3 lần sau Reset (T-QA-2); Should nào làm ngày 3 | PM-PO (T-QA-5) |
| **G4** | 11/12 10:00 | Cắt Should theo thứ tự cắt (v3.6) | PM-PO (T-QA-6) |
| **Code freeze** | **11/12 14:00** | Tag `demo-freeze`; sau đó chỉ sửa lỗi chặn demo có QA xác nhận + PM đồng ý | PM-PO |
| Tổng duyệt | 11/12 14:30 / 16:00 / 17:00 | 3 lần theo demo-script v0.3 (T-PITCH-6, 7, 8) | Người thuyết trình + QA |
| Video dự phòng | 11/12 17:30–19:00 | Quay + kiểm (T-PITCH-9, 10); nếu G3 trượt → quay sớm tối 10/12 | DevOps + QA |
| **G5** | 11/12 20:00 | Chốt: chế độ remote/local; SM-055 chạy trực tiếp hay bản ghi; cảnh nào bỏ | PM-PO |
| D-day | 12/12, T-60 | Checklist runbook (T-PITCH-5): Reset, chạy agent lấy bản ghi mới nếu có mạng, mở 2 cửa sổ + trang điều khiển, video mở sẵn | Người hỗ trợ |

### v3.3 Thứ tự công việc và critical path

Thứ tự: product spec (đã có, backlog v0.3) → design (spec text trong `prototype/docs/design/demo-screens.md`) → contract `SignalBus` → FE ‖ BE ‖ AI → QA theo checklist → chạy trên laptop demo → tổng duyệt.

**Critical path (Must)**: T-INFRA-2 → T-044-1 + T-INFRA-1 → T-INFRA-4 (LocalSignalBus) → T-042-3, T-046-2 (**G1**) → T-053-3 → T-048-2/3 + T-054A-2/3 → T-049-6 → T-QA-2 (**G3**) → T-QA-6 (freeze) → T-PITCH-6/7 → T-PITCH-9 (video).
**Đường AI (Should, dài nhất)**: T-049-3 (PO viết báo cáo giả, 09/12) → T-055-1 → T-055-2 → (T-INFRA-6 server) → T-055-3 → T-055-5 → T-055-6 → T-055-7 (bản ghi trước tổng duyệt). Trễ bất kỳ bước nào sau G3 → cảnh 8 chạy bản ghi hoặc bỏ.
**Nút thắt**: FE (61 h, mọi màn hình) và ngày 10/12 (86 h tổng). Giảm tải: designer chỉ viết spec text + copy (không Figma đầy đủ); BE/AI fullstack nhận task FE ít UI (trang điều khiển T-049-6/7, T-057-3); QA không kiểm story do chính mình code.

### v3.4 Năng lực và số người đề xuất

Tổng nhu cầu (chi tiết [jira-issues.md](./jira-issues.md)): **202 giờ người** = Must 144 h + Should 58 h (gồm 4 h T-055-8 chỉ làm khi không có key). Không tính PM-PO (18 h, người dùng làm): Must 128 h, Should 56 h.

| Role | 09/12 | 10/12 | 11/12 | Tổng |
|---|---|---|---|---|
| FE | 21 | 26 | 14 | **61** |
| BE | 16 | 23 | 4 | **43** |
| AI | 4 | 13 | 3 | **20** |
| Design | 8 | 6 | 7 | **21** |
| QA | 4 | 11 | 14 | **29** |
| DevOps | 2 | 5 | 3 | **10** |
| PM-PO | 9 | 2 | 7 | **18** |
| **Tổng** | **64** | **86** | **52** | **202** |

Giả định năng lực: ~9 h hữu ích 09/12 (bắt đầu ~10:00), ~10 h 10/12, ~11 h 11/12 (5 h trước freeze + 6 h tổng duyệt/video) ≈ **30 h/người**. Chưa tính ~15% chi phí tích hợp, review, sửa lỗi.

| Số cộng sự (ngoài người dùng) | Năng lực | Phạm vi khả thi | Đánh giá |
|---|---|---|---|
| 4 | ~120 h | Không đủ cả Must + pitch/QA (128 h) | **Không khuyến nghị** — phải giảm QA/tổng duyệt, rủi ro cao |
| 5 | ~150 h | Must + Should #1 (SM-057, SM-054B ≈ 16 h); cắt SM-047, 055, 056 | **Tối thiểu** — không có cảnh AI kịch bản mới |
| **6** | ~180 h | Must + Should #1 + SM-047 + SM-055; SM-056 nhiều khả năng bị cắt ở G4 | **Đề xuất** — 2 FE, 2 BE (1 kiêm DevOps), 1 AI, 1 Design→QA |
| 7 | ~210 h | Toàn bộ Must + Should, đệm ~5% | Thoải mái nhất (thêm 1 FE/fullstack) |

Ngày 10/12 quá tải ở mọi phương án dưới 7 người (86 h): việc Should nhãn `day2` được phép trượt sang sáng 11/12; **Must nhãn `day2` không được trượt** qua G3.

Gợi ý làn việc (để người dùng giao, không gán người): **Làn FE-1** khung/OS/cuộc gọi/ngoài app (SM-053, 048, 054A/B, 056 UI) · **Làn FE-2** tra cứu/báo cáo/cảnh báo/feed (SM-041, 042, 043, 046, 047, 055 UI) · **Làn BE-1** contract, core, LocalSignalBus, seed, reset · **Làn BE-2/DevOps** server, SSE, remote bus, `pnpm demo`/docker compose, runbook, endpoint agent · **Làn AI** SM-055 pipeline, SM-057 score, SM-056 interface; ngày 1 hỗ trợ `packages/core` (T-045-1) · **Làn Design→QA** spec màn hình ngày 1–2, slide, rồi checklist + nghiệm thu · **Người dùng (PM-PO)** dữ liệu giả, kịch bản tín hiệu, Q-AI1, cổng, status, lời thoại, thuyết trình.

### v3.5 Luồng AI (mức thực hiện trung thực)

| Story | Mức | Nhãn UI | Task chính | Điều kiện / cổng |
|---|---|---|---|---|
| SM-057 hành vi | Thật-tối-giản: luật có trọng số chạy thật; tín hiệu mô phỏng | "Đánh giá hành vi (luật v0)", "Tín hiệu cuộc gọi: mô phỏng" | T-057-1…5 | Cần SM-048 (G3); không gọi là deep learning |
| SM-055 agentic AI | Thật-tối-giản: LLM thật trên 15–25 báo cáo giả đã redact + bản ghi dự phòng | "AI đề xuất · chờ kiểm duyệt"; khi phát lại "Bản ghi lần chạy lúc HH:MM" | T-055-0…8 | Q-AI1 trước 10/12 10:00; server (G2); bản ghi mới nhất trước tổng duyệt (T-055-7) |
| SM-056 deepfake | Mô phỏng có nhãn + interface `DeepfakeDetector` | "MÔ PHỎNG" luôn hiện | T-056-1…4 | Cắt đầu tiên nếu trễ |

**Nhánh dự phòng SM-055 khi không có API key (T-055-8, quyết định 10/12 10:00)** — AI engineer chọn 1, PO duyệt nhãn và lời thoại:
- (a) **LLM open-weight chạy cục bộ** trên laptop demo (vẫn localhost, dữ liệu không rời máy). Cần laptop đủ RAM; chất lượng tiếng Việt phải thử trên seed trước G3. Nhãn: "AI đề xuất (mô hình chạy cục bộ) · chờ kiểm duyệt".
- (b) **Gom cụm không dùng LLM** (độ tương tự văn bản trên mô tả đã redact) + **tên kịch bản do người kiểm duyệt đặt** trên trang điều khiển. Nhãn: "AI gom nhóm · tên do người kiểm duyệt đặt". Không đạt SM-055 AC1 phần "đặt tên" → cần PO chấp nhận (câu hỏi Q-PM1).
- **Không được**: soạn sẵn kết quả rồi trình bày như một lần chạy AI. Nếu không có lần chạy thật nào → bỏ cảnh 8, nói trong slide lộ trình.

Quy tắc dữ liệu cho mọi nhánh: chỉ dữ liệu giả đã redact; lọc regex trước khi gửi; không log prompt/response; key chỉ trong `.env` máy demo, không commit; kết quả AI ở `AI_PROPOSED`, không tự đổi mức rủi ro hay phát cảnh báo.

### v3.6 Thứ tự cắt khi trễ (theo backlog v0.3)

SM-056 → SM-055 chạy trực tiếp (giữ bản ghi có nhãn, nếu đã có lần chạy thật) → SM-054B + SM-057 → SM-047. **Không cắt Must.** Cắt một story = bỏ cảnh tương ứng trong demo-script, không chiếu mockup thay thế.

### v3.7 Definition of Done (team người)

**Subtask Done**: đạt mục "Xong khi" trong description; PR được **1 người khác tác giả** review (admin bypass chỉ khi người review vắng > 1 giờ, ghi lý do trong PR); không commit secret/`.env`; trạng thái Jira cập nhật ngay khi xong.
**Story Done**: mọi AC pass trong `prototype/docs/qa/demo-checklist.md` do người khác tác giả kiểm (chế độ local và remote nếu story dùng `SignalBus`); PII scan = 0; ngôn ngữ trung lập; thành phần AI/mô phỏng có nhãn đúng mức (`simulated` → nhãn bắt buộc); tài liệu liên quan cập nhật (`demo-contract.md`, `demo-screens.md`, runbook); chạy được bằng `pnpm demo` (hoặc docker compose) trên **laptop demo**.
**Cổng Done**: kết quả + quyết định ghi vào `prototype/docs/pm/status/2026-12-DD.md`, dựa trên trạng thái thật trong Jira và repo.
**Demo Done**: Must đạt AC; luồng A → B ≤ 5 s 3 lần liên tiếp sau Reset trên laptop demo; PII = 0; 3 lần tổng duyệt; video dự phòng đã kiểm trước 11/12 19:00; bản ghi SM-055 (nếu có cảnh 8) < 24 h.

### v3.8 Jira

- Nguồn sự thật: repo (`backlog.md`, file này, `jira-issues.json`). Main session đẩy lên project **SM** từ `jira-issues.json`: Epic → Story (parent Epic) → Subtask (parent Story); link "is blocked by" theo `dependsOn`; story/subtask vào "SM Sprint 1".
- Summary không bắt đầu bằng mã nội bộ; description có "Mã nội bộ: SM-0xx". Sau khi đẩy: ghi Jira key vào cột Jira của `backlog.md` §3 và thêm cột key vào `jira-issues.md`.
- Status report hằng ngày đọc trạng thái thật từ Jira + git log; không báo tiến độ theo lời kể.

### v3.9 Câu hỏi mở (PM gửi người dùng / PO)

- **Q-PM0 (người dùng, gấp)**: số cộng sự và khung giờ mỗi người 09–11/12 → PM chốt phạm vi Should theo bảng v3.4. Mặc định: 6 người.
- **Q-AI1 (người dùng, hạn 10/12 10:00)**: nhà cung cấp LLM + API key. Không có → T-055-8.
- **Q-PM1 (PO)**: nếu đi nhánh (b), chấp nhận SM-055 AC1 thiếu phần AI tự đặt tên không? Hạn 10/12 12:00.
- **Q-PM2 (người dùng)**: ai thuyết trình, ai là người hỗ trợ bấm trang điều khiển; cả hai có mặt 11/12 14:30–19:00 cho tổng duyệt + video?
- **Q-PM3 (DevOps/người dùng)**: cấu hình laptop demo (RAM, OS, trình duyệt, độ phân giải máy chiếu) — cần cho SM-053 AC1 và nhánh (a).
- **Q-PM4 (PO)**: SM-055 chạy trực tiếp trên sân khấu cần Internet tại địa điểm — có không? Không → mặc định chạy bản ghi.

### v3.10 Bắt đầu ngay (09/12 sáng, không phụ thuộc task khác)

T-INFRA-2 (DevOps) · T-INFRA-1 (BE) · T-042-1, T-043-1, T-046-1, T-053-1 (Design) · T-QA-1 (QA) · T-049-1, T-049-3, T-057-2, T-055-0, T-PITCH-1 (PM-PO) · sau T-INFRA-2: T-INFRA-3, T-044-1 · sau T-049-3: T-055-1 (AI).

### v3.11 Tiến độ (cập nhật 09/12 tối)

- **SM-044 / SM-9 — Done 09/12**: T-044-1 (SM-100), T-044-2 (SM-106), T-044-3 (SM-111). AC1, AC3 đạt; AC2 đạt ở chế độ server (HMAC-SHA256, pepper `INDICATOR_PEPPER`), chế độ local chỉ minh họa; AC4 đạt (`pnpm pii-scan` → 0 giá trị thô). Tester độc lập: Đạt. Unblock T-INFRA-4/5, T-045-1, T-042-2, T-043-3, T-049-2, T-049-8. Báo cáo: [status/2026-12-09-sm9.md](./status/2026-12-09-sm9.md).
- Tồn đọng mức Thấp (không chặn): xem risks.md mục D-R20..D-R22.

---

# Phụ lục B — Kế hoạch 3 ngày v0.2 (SUPERSEDED 09/12 bởi Kế hoạch v3)

> **Superseded 2026-12-09 (sáng)** bởi Kế hoạch v3 ở trên: team là người thật (không phải agent), U1 chốt phương án C, U2–U3 bỏ tunnel/điện thoại thật/spike mạng, U4–U5 thêm khung giả lập + cảnh báo ngoài app, thêm luồng AI. Giữ nguyên để đối chiếu.

## Kế hoạch 3 ngày tới Demo nhà đầu tư (12/12/2026) — v0.2

> Trạng thái: **v0.2 — 2026-12-09 — Owner: PM**. Thay thế kế hoạch 4–6 tuần v0.1 (giữ nguyên ở [Phụ lục A — SUPERSEDED](#phụ-lục-a--kế-hoạch-46-tuần-v01-superseded)).
> Đầu vào: [vision.md §0](../../../docs/product/vision.md) (D1–D5), [backlog.md v0.2](../product/backlog.md) (SM-041…052, SM-023), [demo-script.md v0.2](../product/demo-script.md), [ADR-0002](../architecture/adr/0002-demo-3-day-stack.md) (Proposed). Rủi ro: [risks.md](./risks.md).
> Hiện trạng repo (09/12, đầu ngày): chỉ có tài liệu (product, architecture, pm, devops/branch-ruleset). **Chưa có code, chưa có `docs/design/`, chưa có `docs/qa/`, chưa có CI.** Các thay đổi tài liệu ngày 09/12 chưa commit; HEAD đang detached.
> Jira/Confluence: **chưa đồng bộ** (chưa chốt project/space — xem U14).

## 1. Khung thời gian và nguyên tắc

| Khối | Giờ | Chủ đề | Cổng kiểm tra (go/no-go) |
|---|---|---|---|
| **N1-S** | 09/12 bây giờ → 12:00 | Chốt quyết định, contract, khung | **G0 12:00** — quyết định U1, U5, U7, U8, U15 |
| **N1-C** | 09/12 13:00 → 20:00 | Luồng Must ở chế độ **local** (1 laptop) | **G1 20:00** — "sàn an toàn": cảnh 3–5 chạy local |
| **N2-S** | 10/12 08:30 → 12:00 | Server Node + `SignalBus` remote | **G2 12:00** — giữ remote hay rơi về local |
| **N2-C** | 10/12 13:00 → 20:00 | Hoàn tất Must, bắt đầu Should (SM-048, SM-047) | **G3 20:00** — Must nghiệm thu, real-time ổn định |
| **N3-S** | 11/12 08:30 → 12:00 | Should xong, Could nếu dư, polish, slide | **G4 12:00** — cắt phạm vi |
| **N3-C** | 11/12 13:00 → 21:00 | **Code freeze 14:00**, tổng duyệt ×3, quay video | **G5 20:00** — chốt chế độ demo |
| **D-day** | 12/12 | Demo | T-60 phút: checklist (mục 6) |

Nguyên tắc:
- Thứ tự công việc: spec (đã có) → design tối thiểu → contract `SignalBus`/`/api/*` → frontend ‖ backend → test → chạy trên máy demo. Không ai bắt đầu code luồng trước khi contract v0 có (N1-S 11:00).
- **Không cắt Must** (SM-041…046, SM-049). Thứ tự cắt khi trễ (theo PO): SM-023 → SM-052 → SM-051 → SM-050 → SM-047 → SM-048.
- **Không thêm hạ tầng mới sau G2.** Sau code freeze chỉ sửa lỗi chặn demo, có tester xác nhận.
- Cuối mỗi ngày (20:00) PM viết status `prototype/docs/pm/status/2026-12-DD.md` từ trạng thái thật trong repo (git log, kết quả checklist của tester).
- Người dùng là nút thắt duy nhất không chạy song song được: cần **3 khung giờ** của người dùng (U13): chốt quyết định 09/12 trước 12:00; thử điện thoại thật 10/12 11:00–12:00; tổng duyệt + quay video 11/12 14:30–18:30.

## 2. Ước lượng và critical path

| Story | Ưu tiên | Size (PO) | Owner chính | Khối dự kiến xong |
|---|---|---|---|---|
| SM-041 Khung mobile web + deviceId | Must | S | frontend | N1-S/N1-C |
| SM-044 Chuẩn hóa + HMAC + mask + redact | Must | S | backend (`packages/core`) | N1-C |
| SM-049 Seed + reset + trang điều khiển | Must | S | backend (seed, reset) + frontend (trang ẩn) | seed N1-C; trang điều khiển N2-S |
| SM-042 Tra cứu | Must | M | frontend + backend (core) | N1-C |
| SM-043 Báo cáo + xem trước ẩn danh | Must | M | frontend | N1-C |
| SM-045 Chấm điểm (1 thiết bị = 1 phiếu, ≥ 3 → HIGH_RISK) | Must | S | backend (core) | N1-C |
| SM-046 Cảnh báo real-time | Must | M | backend (bus) + frontend (popup, tab) | local N1-C; remote N2-S |
| Server Node 1 file + `RemoteSignalBus` (ADR-0002 C) | Hạ tầng | ~0,5 ngày | backend + devops | N2-S |
| SM-048 Cuộc gọi đến + lớp cảnh báo | Should #1 | M | frontend + designer | N2-C |
| SM-047 Feed đang lan rộng | Should #2 | S | frontend | N2-C/N3-S |
| SM-050, 051, 052, 023 | Could | S mỗi cái | frontend | N3-S, chỉ khi G3 đạt |

Must ≈ 2,5 ngày-agent + server ≈ 0,5 → vừa 1,5 ngày lịch khi FE/BE song song. Should ≈ 0,75. Could ≈ 1,0 (dự kiến chỉ kịp 1–2 mục).

**Critical path**: U1/U7 (stack) → contract v0 `SignalBus` (09/12 11:00) → `packages/core` + `LocalSignalBus` + seed (09/12 chiều) → UI SM-042/043/046 (G1 09/12 20:00) → server + `RemoteSignalBus` (G2 10/12 12:00) → SM-048 (10/12 chiều) → E2E Must (G3) → code freeze 11/12 14:00 → tổng duyệt ×3 → video (11/12 18:30).
**Agent nút thắt: frontend** (gần như mọi story có UI). Giảm tải: backend viết toàn bộ logic thuần + 2 bản `SignalBus`; designer viết sẵn copy/microcopy; tester tự kiểm bằng checklist thay vì hỏi lại frontend.

## 3. Kế hoạch theo nửa ngày

Quy ước: `[agent] việc (story) → deliverable`.

### N1-S — 09/12, bây giờ → 12:00: Chốt + contract + khung
**Mục tiêu**: người dùng chốt quyết định nhóm 1; có contract v0 để FE/BE tách nhau; có khung app chạy.
- [user] Trả lời U1, U5, U7, U8, U15 (mục 5) trước **12:00**; U2, U6, U13 trước 18:00.
- [backend] `prototype/docs/architecture/api/demo-contract.md` v0 (**hạn 11:00**): interface `SignalBus` (lookup, report, subscribe, trending, alerts history, presence, demo reset/simulate/call) + shape `/api/*` + event SSE. Bổ sung các khoảng trống ở mục 4. Sau đó bắt đầu `packages/core` (SM-044, SM-045) với unit test từ AC.
- [frontend] Scaffold `apps/web` (Vite + React + TS + Tailwind theo ADR-0002), khung điện thoại 360–430 px, khung giữa màn hình trên desktop, bottom nav 4 tab, `deviceId` localStorage, nhãn thiết bị qua URL (SM-041 AC1–AC4).
- [designer] `prototype/docs/design/demo-screens.md` **phần 1 (hạn 12:00)**: màu/huy hiệu 3 mức (`UNKNOWN`/`SUSPICIOUS`/`HIGH_RISK`), màn Tra cứu + kết quả 3 trạng thái, form Báo cáo + màn xem trước ẩn danh + màn cảm ơn (SM-042, SM-043). Viết dưới dạng spec text + wireframe ASCII/ảnh đơn giản, không làm Figma đầy đủ.
- [devops] Root pnpm workspace (`pnpm-workspace.yaml`, `tsconfig.base.json`, `.env.example` có `INDICATOR_PEPPER`, `DEMO_MODE`), script `pnpm dev`; quy trình nhánh/PR theo U15. Không đụng `apps/web` khi frontend đang scaffold.
- [tester] `prototype/docs/qa/demo-checklist.md` v0: mỗi AC Must → 1 dòng kiểm tra (chế độ local + remote), cách đo time-to-alert (dùng dòng "nhận sau x,x giây" của SM-046 AC2 + đồng hồ ngoài), script quét PII (grep giá trị thô của seed trong log/bộ nhớ dump/HTML).
- [po] Chốt giá trị giả SỐ-X, STK-Y, LINK-Z + 10–20 giá trị khác cùng backend (SM-049 AC1, U8); dàn ý slide.
- **Deliverable**: contract v0, khung app chạy `pnpm dev`, design phần 1, checklist v0.
- **G0 (12:00)**: U1/U7 có trả lời hoặc áp mặc định. Nếu người dùng chọn **B (Next.js)** → backend + frontend họp 15 phút chuyển scaffold; logic `packages/core` và component React giữ nguyên; mọi mốc dời 2 giờ.

### N1-C — 09/12, 13:00 → 20:00: Luồng Must chế độ local
**Mục tiêu**: một bản demo chạy được trên 1 laptop (phương án A của ADR-0002) — đây là sàn an toàn.
- [backend] `packages/core` xong + test: `normalizePhone/Bank/Url`, `hmacIndicator`, `mask`, `redactDescription`, `score`, danh mục 5 kịch bản (backlog §5) (SM-044 AC1–AC3, SM-045 AC1–AC3). `LocalSignalBus` (BroadcastChannel + localStorage) đúng contract. `seed.json` (SM-049 AC1). Tối (nếu G1 đạt sớm): skeleton server.
- [frontend] SM-042 (tra cứu + 3 trạng thái, không bao giờ hiện chữ "An toàn"), SM-043 (form → xem trước → gửi → màn cảm ơn), SM-046 bản local (popup, tab Cảnh báo) trên `LocalSignalBus`.
- [designer] `demo-screens.md` **phần 2 (hạn 17:00)**: popup cảnh báo, tab Cảnh báo, feed Đang lan rộng, **màn cuộc gọi đến + lớp đỏ** (SM-048 — màn "wow", ưu tiên chất lượng), trang điều khiển demo. Sau 17:00 review UI đã dựng.
- [devops] **Spike mạng** (giảm rủi ro G2 sớm): server SSE giả 20 dòng trên laptop, đo qua (a) hotspot điện thoại, (b) `cloudflared` quick tunnel, với 2 điện thoại; ghi kết quả vào `docs/devops/demo-network.md`. Cấu hình laptop không sleep.
- [tester] Chạy checklist trên chế độ local khi frontend báo xong từng story; ghi bug vào `docs/qa/bugs.md` (ngắn, có bước tái hiện).
- [po] Nghiệm thu nhanh SM-042/043 theo AC; slide v0 (vấn đề, giải pháp, mô hình, lộ trình, Q&A).
- **Deliverable**: cảnh 3–5 của demo-script chạy local.
- **G1 (20:00)**: Đạt = cảnh 3 (tra cứu STK-Y), 4 (báo cáo SỐ-X với xem trước redact), 5 (máy B nhận popup) chạy trên 2 cửa sổ 1 laptop. **Không đạt** → sáng 10/12 frontend + backend tiếp tục Must local, server dời sang 10/12 chiều, và G2 tự động chọn "local".

### N2-S — 10/12, 08:30 → 12:00: Server + remote
**Mục tiêu**: cùng câu chuyện chạy qua server thật; quyết định G2.
- [backend] `apps/api/server.ts` (in-memory `Map` từ seed, HMAC bằng `INDICATOR_PEPPER`, không log body, SSE + heartbeat 15 s, `Last-Event-ID`/alerts history, presence count, `/api/demo/*` chỉ khi `DEMO_MODE=1`, phục vụ `apps/web/dist`) + `RemoteSignalBus`; chọn chế độ bằng `?mode=local|remote`.
- [frontend] Trang điều khiển demo ẩn (SM-049 AC2–AC3: Reset, Mô phỏng báo cáo SỐ-X, Gọi tới máy B); bắt đầu SM-048 trên `LocalSignalBus`.
- [devops] `pnpm demo` = build + chạy server 1 lệnh; script tunnel/hotspot theo kết quả spike; `docs/devops/demo-runbook.md` v0.
- [tester] Kiểm parity 2 chế độ bằng cùng checklist; chuẩn bị đo 10 lần time-to-alert.
- [designer] Icon/manifest PWA (SM-050 nếu làm), polish popup + màn cuộc gọi.
- [user + devops + tester] **11:00–12:00 thử trên điện thoại thật** (U4 quyết định iOS/Android).
- **G2 (12:00) — giữ remote hay rơi về local.** Đạt cả 4 → **remote là chế độ chính**, local là dự phòng:
  1. Báo cáo ở A → popup ở B ≤ 5 s, **10/10** lần trên đúng hình thức demo (U2) và đúng mạng sẽ dùng (U3).
  2. Reset đưa mọi thiết bị về seed ≤ 10 s.
  3. Tắt mạng B 10 s rồi bật lại → B nhận cảnh báo bị lỡ (SM-046 AC4).
  4. Quét PII log server = 0.
  - Đạt trên localhost nhưng **không** đạt qua hotspot/tunnel → chế độ chính = **remote trên localhost** (2 khung trên laptop, server thật); bỏ 2 điện thoại thật.
  - Không đạt cả localhost → **rơi về local**: backend dừng việc server, chuyển sang hỗ trợ frontend (SM-048, SM-047, sửa lỗi); không quay lại remote ở ngày 3.

### N2-C — 10/12, 13:00 → 20:00: Must hoàn tất + Should
**Mục tiêu**: toàn bộ Must đạt AC trên chế độ chính; SM-048 chạy.
- [frontend] SM-048 (màn cuộc gọi, lớp đỏ, trước/sau, "Từ chối" → thẻ "Bạn vừa tránh được…", nhãn "Mô phỏng"); SM-046 AC3/AC5; rồi SM-047.
- [backend] Sửa lỗi theo `bugs.md`; ổn định SSE (reconnect, heartbeat); kiểm `seed`/reset; hỗ trợ event `incoming_call` + `trending`.
- [tester] E2E đầy đủ Must trên chế độ chính + chế độ dự phòng; đo 10 lần time-to-alert; quét PII (SM-044 AC4); kiểm ngôn ngữ trung lập (SM-042 AC4/AC5).
- [devops] Dựng cấu hình đúng như ngày demo (laptop, trình duyệt, cửa sổ, nhãn Máy A/Máy B); cài công cụ quay màn hình; runbook v1.
- [designer] Review UI theo spec; ảnh mockup màn cuộc gọi cho slide (dùng khi SM-048 bị cắt).
- [po] Nghiệm thu Must; slide v1; câu trả lời Q&A.
- **G3 (20:00)**: Đạt = mọi AC Must pass trên chế độ chính và demo-script cảnh 3–6 chạy liền 1 lần. **SM-046 chưa ổn định** → kích hoạt "video-first": tối 10/12 quay ngay video phần đang chạy được (dù chưa polish), sáng 11/12 dồn toàn lực sửa SM-046, không làm Could.

### N3-S — 11/12, 08:30 → 12:00: Hoàn thiện + slide
**Mục tiêu**: Should xong, polish, slide hoàn chỉnh.
- [frontend] Xong SM-047; nếu G3 đạt sạch: Could theo thứ tự ngược thứ tự cắt (SM-048 polish → SM-050 → SM-051 → SM-052 → SM-023).
- [backend] Sửa lỗi; SM-051 privacy view (nếu làm); rà log một lần nữa.
- [tester] Chạy demo-script đầy đủ lần 1 (đo giờ), regression Must.
- [designer] UI QA pass cuối; hình cho slide (sơ đồ Báo cáo → Ẩn danh hóa → Cảnh báo).
- [po] Slide final (số liệu theo U9, Ask theo U10); tập lời thoại.
- [devops] Build ứng viên + tag `demo-rc1`; chuẩn bị máy/trình duyệt dự phòng.
- **G4 (12:00)**: mục nào chưa Done (theo DoD mục 7) bị **cắt**, cảnh tương ứng chuyển sang slide như demo-script quy định.

### N3-C — 11/12, 13:00 → 21:00: Code freeze, tổng duyệt, video
**Mục tiêu**: demo lặp lại được 3 lần liên tiếp; có video dự phòng.
- **14:00 code freeze** — devops tag `demo-2026-12-12`. Sau mốc này chỉ sửa lỗi chặn demo, cần tester xác nhận + PM đồng ý, sửa xong chạy lại toàn bộ checklist.
- [user + po + tester + devops] Tổng duyệt **14:30, 15:30, 16:30** trên đúng laptop/điện thoại/mạng/trình duyệt, mỗi lần bắt đầu bằng Reset, bấm giờ toàn bài pitch. Tester ghi kết quả từng lần.
- [user + devops] **17:00–18:30 quay video dự phòng** toàn bộ demo-script (chế độ chính); lưu file offline trên laptop chiếu + 1 bản dự phòng (USB/điện thoại).
- [tester] Xem lại video: không có giá trị thô SĐT/STK/link nào hiện ra (R07 trong risks), thời lượng đúng.
- [po] Chốt slide + Q&A; [designer] chỉnh nhỏ slide.
- **G5 (20:00)**: chốt (a) chế độ demo: remote nhiều thiết bị / remote localhost / local; (b) 3/3 lần tổng duyệt đạt — nếu chỉ 2/3 thì quy tắc 2 lỗi → video giữ nguyên, người dùng quyết định có mở demo sống hay chỉ dùng video; (c) video phát được offline. PM viết status 11/12.

## 4. Ghi chú contract cho backend (PM đối chiếu ADR-0002 với backlog v0.2)

Cần xử lý trong `demo-contract.md` v0 (hạn 09/12 11:00), nếu không frontend/tester sẽ làm lệch:
1. `level`: ADR ghi `SAFE`; backlog dùng `UNKNOWN` và cấm hiển thị "An toàn" (SM-042 AC4) → dùng `UNKNOWN`.
2. `reportCount`: trả **khoảng** ("1–2", "3–10", "> 10") theo SM-042 AC2, kèm `lastReportedAt`.
3. Thiếu trong contract: lịch sử cảnh báo 24h + bù cảnh báo khi kết nối lại (SM-046 AC3/AC4); số thiết bị trực tuyến N (SM-043 AC3); event `reset` để client tự làm mới (SM-049 AC2); `/api/demo/simulate-report` và `/api/demo/call` nhắm đúng máy B (SM-049 AC3, SM-048 AC1); `deviceId` trong body báo cáo để chặn báo cáo trùng (SM-043 AC4).
4. Không popup lại cho máy đã báo cáo (SM-046): event mang `reportId` ngẫu nhiên, máy báo cáo tự so; **không** phát `deviceId` sang máy khác.
5. Mô tả tự do: ADR không lưu/không phát (chặt hơn SM-044 AC3 — giữ); hàm redact vẫn cần ở client cho màn xem trước (SM-043 AC2) → đặt trong `packages/core`.
6. `bankCode` bỏ cho demo (backlog SM-042).

## 5. Quyết định người dùng cần chốt NGAY

Gộp ADR-0002 §6 và câu hỏi mở của PO (vision §8, demo-script), đã loại trùng. Quá hạn không trả lời → PM áp **mặc định** và ghi vào status. Q1, Q2, Q4, Q6 đã trả lời bằng D1–D4; Q3 (LLM phân tích chat) **đóng** vì phân tích chat là POST-DEMO.

| ID | Quyết định | Nguồn | Hạn | Mặc định nếu không trả lời |
|---|---|---|---|---|
| U1 | Chốt stack phương án **C** (A trước, server ngày 2) — hay A thuần / B | ADR §6 | **09/12 12:00** | C |
| U7 | Chấp nhận React + TypeScript + Node 22 + pnpm | ADR §6 | **09/12 12:00** | Chấp nhận |
| U5 | Chỉ cảnh báo **trong app** (không có thông báo hệ điều hành khi app đóng) | ADR §6 | **09/12 12:00** | Đồng ý |
| U8 | Quy tắc dữ liệu giả: domain `.example`/`.test`, SĐT/STK sinh ngẫu nhiên, luôn hiện masked, nhãn "dữ liệu minh họa" | ADR §6, SM-049 | **09/12 12:00** | Đồng ý |
| U15 | Quy trình git 3 ngày: nhánh theo story → PR → agent khác review → admin bypass merge (ruleset `main` yêu cầu PR + 1 approval). Commit các tài liệu ngày 09/12 đang chưa commit | PM | **09/12 12:00** | Như mô tả; chưa commit gì cho tới khi người dùng yêu cầu |
| U2 | Hình thức demo: **2 khung điện thoại trên laptop chiếu** hay **2 điện thoại thật** | ADR §6, PO Q8 | **09/12 18:00** | Laptop 2 khung là chính; 2 điện thoại thật chỉ khi G2 đạt qua mạng thật **và** tổng duyệt 3/3 |
| U6 | Có cần link công khai cho nhà đầu tư tự thử sau buổi demo | ADR §6 | **09/12 18:00** | Không (ngoài phạm vi 3 ngày); gửi video thay thế |
| U13 | Người dùng dành 3 khung giờ: chốt quyết định (09/12 sáng), thử điện thoại thật (10/12 11:00–12:00), tổng duyệt + quay video (11/12 14:30–18:30) | PM | **09/12 18:00** | Giữ các khung giờ này |
| U3 | Mạng tại địa điểm 12/12: Wi-Fi/4G ổn định? Được dùng hotspot/tunnel `cloudflared`? | ADR §6 | **10/12 10:00** (trước G2) | Coi như mạng không tin cậy → chỉ demo trên localhost |
| U4 | Điện thoại demo iOS hay Android (rung, âm thanh, PWA) | ADR §6 | **10/12 10:00** | Android + Chrome (iOS Safari không hỗ trợ rung) |
| U12 | Thời lượng slot (5 hay 7 phút); ai thuyết trình, ai bấm trang điều khiển | demo-script | **10/12 18:00** | 7 phút; người dùng thuyết trình và tự bấm trang điều khiển trên tab/điện thoại riêng |
| U11 | Rà soát pháp lý nhãn cảnh báo trước demo | PO Q7 | **10/12 18:00** | Không rà soát trước 12/12 (không kịp); dùng ngôn ngữ trung lập + nhãn "dữ liệu minh họa"/"Mô phỏng" |
| U9 | Số liệu thiệt hại trên slide: người dùng mở bài gốc, chọn 1 con số có nguồn | PO Q5 | **11/12 12:00** (slide final) | Không đưa con số; kể chuyện định tính, không dùng số trong README |
| U10 | Nội dung "Ask" (số vốn, mục đích, đội ngũ, đối tác đang trao đổi) | PO Q9 | **11/12 12:00** | **Không có mặc định** — slide để trống, người dùng nói miệng |
| U14 | Đồng bộ Jira/Confluence trước demo? (cần project key + space) | PM | **10/12 12:00** | Không đồng bộ trước demo; đồng bộ sau 12/12 |

## 6. Ngày demo 12/12 — checklist T-60 phút (chi tiết trong runbook của devops)
Laptop cắm sạc, tắt sleep/thông báo; `pnpm demo` chạy; Reset; mở Máy A (tab Tra cứu), Máy B (tab Đang lan rộng), trang điều khiển; thử 1 vòng báo cáo → cảnh báo rồi **Reset lại**; video mở sẵn ở tab/ứng dụng riêng; slide sẵn. Quy tắc trên sân khấu (demo-script): lỗi lần 1 → Reset thử lại 1 lần; lỗi lần 2 → chuyển video.

## 7. Definition of Done (bản 3 ngày)

**Story Done** khi:
1. Mọi AC của story pass trên **chế độ chính** (và chế độ dự phòng nếu story dùng `SignalBus`) — tester đánh dấu trong `prototype/docs/qa/demo-checklist.md`.
2. Code qua PR, có 1 agent khác tác giả review (cho phép admin bypass merge theo U15); không commit secret/`.env`.
3. Privacy: không log body/giá trị thô; quét PII = 0 (SM-044 AC4); ngôn ngữ cảnh báo trung lập.
4. Tài liệu cập nhật nếu đổi: `demo-contract.md`, `demo-screens.md`, runbook.
5. Chạy được bằng `pnpm demo` trên **laptop demo** (thay cho "deploy staging" — không có staging cloud trong 3 ngày).

**Khối (nửa ngày) Done** khi: deliverable của khối có trong repo, cổng go/no-go đã được ghi kết quả (đạt/không đạt + quyết định) vào status report của ngày.

**Demo Done** (backlog §6): Must đạt AC; luồng A → B ≤ 5 s chạy 3 lần liên tiếp sau Reset trên đúng thiết bị; PII = 0; video dự phòng xong trước tối 11/12.

## 8. Câu hỏi PM gửi PO / Backend
- **PO**: SM-046 AC1 yêu cầu 10/10 lần ≤ 5 s "trên môi trường demo" — nếu chế độ chính là remote qua tunnel mà đạt 9/10, chấp nhận hay rơi về localhost? (PM mặc định: rơi về localhost.) Hạn 10/12 12:00.
- **PO**: SM-047 AC3 ngưỡng N "Đang lan rộng" — giá trị seed cụ thể? Hạn 10/12 12:00 (backend cần cho seed).
- **Backend**: xác nhận xử lý 6 điểm ở mục 4 trong contract v0. Hạn 09/12 11:00.

## 9. Bắt đầu ngay (chạy song song từ bây giờ, không phụ thuộc stack chưa chốt)

Các việc dưới đây giữ nguyên giá trị dù người dùng chọn A, B hay C:

| # | Việc | Agent | Story | Hạn |
|---|---|---|---|---|
| 1 | Trình bảng mục 5 cho người dùng (ưu tiên U1, U7, U5, U8, U15, U2) | main session → người dùng | — | 09/12 12:00 |
| 2 | `demo-contract.md` v0: interface `SignalBus` + shape dữ liệu + 6 điểm mục 4 (độc lập framework) | backend | SM-042, 043, 046, 049 | 09/12 11:00 |
| 3 | `packages/core` TypeScript thuần + unit test: normalize, HMAC, mask, redact, score, danh mục kịch bản | backend | SM-044, SM-045 | 09/12 17:00 |
| 4 | `prototype/docs/design/demo-screens.md` phần 1 (tra cứu, báo cáo, xem trước ẩn danh) rồi phần 2 (cảnh báo, cuộc gọi đến, feed, trang điều khiển) | designer | SM-041…043, 046…049 | 12:00 / 17:00 |
| 5 | Bộ dữ liệu giả: SỐ-X, STK-Y, LINK-Z + 10–20 giá trị, số đếm kịch bản 24h | po + backend | SM-049 | 09/12 14:00 |
| 6 | `prototype/docs/qa/demo-checklist.md` từ AC Must + tiêu chí demo; script quét PII | tester | SM-041…046, 049 | 09/12 13:00 |
| 7 | Spike mạng: SSE giả qua hotspot và `cloudflared` với 2 điện thoại, đo độ trễ | devops | SM-046 (rủi ro G2) | 09/12 18:00 |
| 8 | Component React thuần cho khung điện thoại + bottom nav (dùng được cho cả Vite và Next) | frontend | SM-041 | 09/12 12:00 |
| 9 | Dàn ý slide + lời thoại cảnh 1–2, 8–10; Q&A | po | — | 09/12 20:00 |

---

# Phụ lục A — Kế hoạch 4–6 tuần v0.1 (SUPERSEDED)

> **Superseded 2026-12-09** bởi D1–D5 (vision §0). Giữ nguyên làm cơ sở cho **Lộ trình sau demo**: sau 12/12, PM lập lại kế hoạch từ backlog phụ lục (SM-001…SM-037) và ADR-0001, bắt đầu từ `packages/core` + contract `/api/*` của bản demo. Các quyết định D1–D10 dưới đây là của v0.1, **không** phải D1–D5 ngày 09/12.


> Trạng thái: Draft v0.1 — 2026-12-09 — Owner: PM
> Đầu vào: [vision.md](../../../docs/product/vision.md), [backlog.md](../product/backlog.md), [demo-script.md](../product/demo-script.md), [overview.md](../../../docs/architecture/overview.md), [tech-stack.md](../../../docs/architecture/tech-stack.md), [ADR-0001](../../../docs/architecture/adr/0001-prototype-stack.md). Rủi ro: [risks.md](./risks.md) (bảng rủi ro cũ nằm ở phụ lục của risks.md).
> Hiện trạng repo (2026-12-09): chỉ có tài liệu PO + kiến trúc draft; **chưa có code, chưa có design, chưa có OpenAPI, chưa có CI**.

### 1. Giả định lập kế hoạch (có thể sai — cần người dùng xác nhận)

| # | Giả định |
|---|---|
| G1 | Prototype để demo cho đối tác/nhà đầu tư; làm trong 4–6 tuần (A1). Luồng cốt lõi chạy thật đầu-cuối; ngân hàng/nhà mạng, giọng nói là mock/OUT (A2, A3). Dữ liệu demo là dữ liệu giả (A4). |
| G2 | Sprint 1 tuần, thứ Hai → thứ Sáu. Sprint 0 ngắn (10–11/12) để chốt quyết định + khởi động. Sprint 1 bắt đầu **thứ Hai 14/12/2026**. |
| G3 | Ngày nghỉ: **01/01/2027** (Tết Dương lịch) → Sprint 3 chỉ có 4 ngày. Mọi phương án kết thúc trước kỳ nghỉ Tết Nguyên đán 2027. |
| G4 | Team = các agent trong `.claude/agents/` (po, designer, frontend, backend, devops, tester) do main session điều phối; người dùng là người duyệt/chốt quyết định. **Velocity chưa biết** — giả định ~20 story point/sprint, hiệu chỉnh sau Sprint 1. |
| G5 | Stack theo ADR-0001 (TypeScript, Fastify, Postgres + graphile-worker, Redis, SSE, React). "Staging" = `docker compose` trên máy demo (local); VM cloud chỉ khi người dùng duyệt (D7). |
| G6 | Story point (Fibonacci) tính cho **cả story** (backend + frontend + test), không tính việc nền (design, contract, infra) — việc nền ghi riêng theo vai trò. |

### 2. Ước lượng backlog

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

### 3. Hai phương án

| | **Phương án A — 4 tuần tối thiểu** | **Phương án B — 6 tuần đầy đủ** |
|---|---|---|
| Phạm vi | SM-001…016 + SM-020 (67 SP) | A + SM-017, 018, 019, 021 (+ 022, 023 nếu kịp; SM-024 mặc định cắt) |
| Demo | **Thứ Sáu 08/01/2027** | **Thứ Sáu 22/01/2027** |
| Tải | ~22 SP/sprint ở S1–S3, S4 gần như không có buffer | ~15–17 SP/sprint, có 1 sprint hardening riêng |
| Demo script | **Thiếu** cảnh dashboard (0:00, 4:45), cảnh đối tác ngân hàng (2:45–3:30), audit log → PO phải làm bản cắt (Q-PO1) | Chạy đủ 8 cảnh như demo-script.md |
| Rủi ro | Cao: velocity chưa biết, mất điểm bán B2B (API/webhook) | Trung bình |

**Khuyến nghị PM: Phương án B** nếu khán giả demo có đối tác ngân hàng/ví/nhà mạng (cảnh API + webhook là bằng chứng "B2B-ready"). Chọn A chỉ khi ngày demo cố định trước 10/01. Quyết định cuối: người dùng (D1, D2). Sprint 1–3 **giống nhau** ở hai phương án → có thể bắt đầu trước khi chốt A/B, chậm nhất chốt cuối Sprint 1.

### 4. Milestone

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

### 5. Critical path và việc song song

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

### 6. Kế hoạch sprint

Quy ước task: `[vai trò] việc (story)`. Mỗi sprint kết thúc bằng demo nội bộ + status report `prototype/docs/pm/status/YYYY-MM-DD.md` (thứ Sáu).

#### Sprint 0 — Chốt nền (10–11/12, 2 ngày)
- **Mục tiêu**: có quyết định và đầu vào để S1 chạy không bị chặn.
- [user] chốt D1–D5 (mục 8). [backend] chuyển ADR-0001 sang Accepted sau khi user duyệt.
- [po] trả lời câu hỏi PO cho PM (mục 9: Q-PO1…Q-PO3); cập nhật vision/backlog theo quyết định.
- [designer] bắt đầu user flow: báo cáo (chat/SĐT/STK/link), tra cứu, cảnh báo, console moderator → `docs/design/`.
- [backend] bắt đầu `docs/architecture/api/openapi.yaml`.
- [devops] khởi tạo monorepo pnpm (`apps/`, `packages/`), `.env.example`, `.gitignore` cho `.env`.
- **Deliverable**: danh sách quyết định đã chốt (ghi vào plan này), OpenAPI draft.

#### Sprint 1 — Nền móng (14–18/12) — chung cho A và B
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

#### Sprint 2 — Báo cáo → chấm điểm → tra cứu (21–25/12) — chung cho A và B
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

#### Sprint 3 — Cảnh báo real-time + moderation (28/12–31/12, 4 ngày) — chung cho A và B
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

#### Phương án A — Sprint 4: Hoàn thiện + Demo (04–08/01/2027)
- **Stories**: SM-005 (QR), SM-020 (reset < 1', simulate `community_reports`/`spam_attack`, privacy view) — ~8 SP + sửa bug.
- [backend] QR draft + VietQR; endpoint demo. [frontend] upload QR, nút demo, privacy view. [tester] chạy demo script bản cắt 3 lần liên tiếp, PII scan toàn bộ log buổi chạy. [devops] máy demo + máy dự phòng, quay video dự phòng. [po] tập thuyết minh, slide thay cho cảnh dashboard/đối tác.
- Feature freeze **thứ Tư 06/01**; tổng duyệt 07/01; **demo 08/01**.

#### Phương án B — Sprint 4: Đối tác + QR (04–08/01/2027)
- **Stories**: SM-005, SM-017, SM-018, SM-021 + phần Must còn dở từ S1–S3 (ưu tiên trước) — ~15 SP.
- [backend] partner API key + quota, `POST /v1/partner/lookup`, webhook ký HMAC + retry + revoked, `apps/partner-mock`; audit append-only; QR. [frontend] audit log view, upload QR, trang partner-mock (nếu backend không làm). [tester] latency lookup p95 ≤ 500 ms (autocannon), verify chữ ký, webhook ≤ 60 s. [devops] thêm `partner-mock` vào compose.
- **DoD riêng**: M4B — cảnh 2:45–3:30 chạy được.

#### Phương án B — Sprint 5: Dashboard + công cụ demo (11–15/01/2027)
- **Stories**: SM-019, SM-020 (reset/simulate/privacy view), SM-022, SM-023 — ~12 SP. SM-024 chỉ làm nếu S1–S4 không nợ việc (mặc định cắt).
- [backend] `/v1/stats/overview`, retention cron, endpoint demo. [frontend] dashboard, nút demo, privacy view, chia sẻ. [tester] chạy demo script đầy đủ lần 1, đo precision/FP trên seed. [designer] polish UI demo.
- **Feature freeze 15/01 (M5B).**

#### Phương án B — Sprint 6: Hardening + Demo (18–22/01/2027)
- Chỉ sửa bug, hiệu năng, ổn định. [tester] 3 lần liên tiếp sau reset, PII scan, báo cáo kết quả metrics vision §6. [devops] máy dự phòng, video dự phòng. [po] tập thuyết minh, slide. Tổng duyệt 21/01; **demo 22/01**.

### 7. Definition of Done

**Story DoD** (áp dụng mọi story):
1. Code qua PR, được review bởi agent/người khác tác giả; không commit secret (secret scan xanh).
2. CI xanh: lint, `tsc`, unit + integration; mỗi AC có ít nhất 1 test (tester xác nhận ánh xạ AC → test).
3. Privacy: PII scan DB + log = 0 kết quả; không log body; nhãn cảnh báo đúng SM-013 AC4.
4. Contract: endpoint khớp `openapi.yaml`; thay đổi contract sau freeze phải có PR cập nhật OpenAPI + báo frontend/tester.
5. Tài liệu cập nhật (design/architecture/qa liên quan); PO nghiệm thu AC.
6. Deploy lên staging (compose) từ `main` và smoke test pass.

**Sprint DoD**: mọi story cam kết đạt Story DoD hoặc được ghi rõ là chuyển sprint (không "gần xong"); demo nội bộ cuối sprint trên staging; status report đã viết; risks.md đã rà.

### 8. Quyết định người dùng cần chốt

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

### 9. Câu hỏi PM gửi PO

- **Q-PO1**: Với phương án A, demo-script bản cắt thay cảnh dashboard/đối tác/audit bằng gì (slide? bỏ)? Hạn 18/12.
- **Q-PO2**: SM-005 (QR) không xuất hiện trong demo-script — có giữ Must không? PM đã xếp nó vào sprint cuối để giảm tải critical path. Hạn 18/12.
- **Q-PO3**: SM-020 bị tách: seed dữ liệu (S1) và reset/simulate/privacy view (sprint cuối) — PO xác nhận cách nghiệm thu từng phần. Hạn 15/12.

### 10. Theo dõi tiến độ

- Nguồn sự thật: git log, PR, kết quả CI, cột Trạng thái trong backlog.md (PO cập nhật). PM không ghi Done nếu chưa có code + test trong repo.
- Status report mỗi thứ Sáu: `prototype/docs/pm/status/YYYY-MM-DD.md` (Done / In progress / Blocked / Next / Risks).
- Cuối S1: hiệu chỉnh velocity; nếu đạt < 70% SP cam kết → kích hoạt thứ tự cắt của backlog (SM-024 → 023 → 022 → 021 → 019 → 018 → 017) hoặc đề xuất chuyển A → B.

### 11. Bước tiếp theo ngay

| # | Việc | Giao cho | Hạn |
|---|---|---|---|
| 1 | Hỏi người dùng chốt D1–D5 (và D6, D8 nếu được) — main session trình bảng mục 8 | main session → người dùng | 11/12 |
| 2 | User flow + spec màn hình cốt lõi (báo cáo, tra cứu, cảnh báo, moderator) → `docs/design/` | `designer` | flow 11/12, spec 15/12 |
| 3 | `docs/architecture/api/openapi.yaml` v1 theo overview §7; bắt đầu `packages/core` với test từ AC | `backend` | freeze 15/12 |
| 4 | Skeleton monorepo + `docker-compose.yml` + CI (lint, tsc, test, secret scan) + `.env.example` | `devops` | 15/12 |
| 5 | `docs/qa/test-plan.md` + bộ dữ liệu gán nhãn + script quét PII | `tester` | 18/12 |

## Nhật ký quyết định

- **09/12/2026**: Team thực tế **3 người** (người dùng là PM/PO). Người dùng quyết định **giữ nguyên phạm vi** (114 issue trên Jira SM-1…SM-114, 202 giờ ước lượng), không cắt giảm. Rủi ro quá tải (ước lượng > năng lực ~75–80 giờ người) được ghi nhận; thứ tự cắt khẩn cấp nếu trễ vẫn theo backlog §"thứ tự cắt".
- **09/12/2026**: Agentic AI (SM-20) **không gọi LLM trực tiếp** — dữ liệu và kết quả agent mock theo kịch bản, có nhãn MÔ PHỎNG. Q-AI1 đóng; bỏ SM-49, SM-68, SM-73; rủi ro API key / mạng tại địa điểm cho phần AI không còn áp dụng.
- **09/12/2026 (tối)**: SM-044 (SM-9) Done. Chốt: tài liệu demo phải nêu rõ AC2 chỉ đầy đủ ở chế độ server (`INDICATOR_PEPPER`); chế độ `?mode=local` dùng pepper trong bundle, chỉ minh họa, không nói là bảo mật thật. Các tồn đọng redact/pii-scan mức Thấp ghi ở risks.md.
- **09/12/2026**: Người dùng xác nhận A-v031-1: mock agentic AI = kết quả cố định, không có logic gom cụm thật.
