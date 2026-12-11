# E4 (SM-4) — Báo cáo kiểm thử SM-057, SM-055, SM-056 ở chế độ remote và local

> Ngày: 2026-12-11 (~09:15–09:35, trước code freeze 14:00). Nhánh `feat(ai)`, **code chưa commit** (working tree trên `5cb2ea4` + thay đổi E4 của BE/FE). Người thực hiện: **QA (Claude, agent tester) — kiểm độc lập**, không phải tác giả code E4; không dựa vào báo cáo của dev, mọi kết quả dưới đây là từ lệnh đã chạy thật.
> Nguồn AC: [spec E4 v1.0](../product/specs/E4-ai-in-demo.md) (§3.3 bảng điểm, §3.4, §4.5 N/K/M, §4.7, §5.4, §6, §11), [demo-screens.md](../design/demo-screens.md) §8.5, [e4-plan.md](../pm/e4-plan.md) §6 DoD, backlog SM-055 AC5 (không request ngoài localhost, chạy offline).
> Quy tắc lần kiểm: không sửa code sản phẩm (`apps/`, `packages/`); chỉ sửa `tests/` và `scripts/pii-scan.mjs`. Không commit, không sửa Jira, không deploy.

## Kết luận

> **Cập nhật 11/12 ~09:55**: mọi bug E4 đã đóng, SM-057 AC6 và SM-056 AC1/AC4 nay **đạt** — xem mục [Kiểm lại 11/12 ~09:50](#kiểm-lại-1112-0950-sau-khi-fe-devops-sửa-bug). Phần dưới đây giữ nguyên kết quả lần kiểm 09:15–09:35 để truy vết.

**E4 đạt về chức năng ở cả hai chế độ (remote + local)**: SM-057 AC1–AC5, AC7–AC9; SM-055 AC1–AC4, AC6; SM-056 AC1–AC3, AC5. **Không có bug chặn demo trong code E4.**
Còn **1 bug Medium của E4** (BUG-E4-01: nhãn "luật v0 · mô phỏng" trên lớp đỏ bị đẩy ra khỏi khung nhìn sau khi bấm "giọng tổng hợp" → SM-057 AC6 **không đạt** ở đúng bước đó) và **1 bug Medium có từ trước** (BUG-E4-02: URL "Control" do `pnpm demo`/runbook in ra mở thành điện thoại). Đề xuất: sửa BUG-E4-01 trước 12:45 (đổi vị trí/cỡ chỉ báo, ≈ 15 phút FE) hoặc chấp nhận và người hỗ trợ **không bấm "giọng tổng hợp"** khi chiếu; BUG-E4-02 sửa bằng tài liệu/URL (devops, 5 phút) hoặc dùng `?view=control`.

## Kiểm lại 11/12 ~09:50 (sau khi FE/DevOps sửa bug)

> Người thực hiện: QA (agent tester), kiểm độc lập trên working tree hiện tại (vẫn **chưa commit**, trên `5cb2ea4`). Đọc diff `apps/web/src/phone/CallScreen.tsx`, `apps/web/src/ControlPage.tsx`, `scripts/demo.mjs`, `prototype/docs/devops/runbook-demo.md`; tự build lại web và tự chạy lại `e4.spec.ts` (09:53–09:55); xem ảnh FE (09:41) và ảnh của lần chạy này.

**Kết luận mới: E4 đạt toàn bộ AC ở cả remote và local; không còn bug mở của E4 (BUG-E4-01…06 đóng).** Giới hạn còn lại: chưa ngắt Wi-Fi thật, chưa chạy trên laptop demo + máy chiếu (làm ở tổng duyệt 14:30).

### Lệnh đã chạy

| Lệnh | Ai chạy | Kết quả |
|---|---|---|
| `pnpm test`, `pnpm typecheck`, `pnpm lint`, web build, `pnpm pii-scan`, e2e toàn bộ | Main session 09:47–09:52 | 155/155 · OK · OK · OK · `OK: 0 raw values` · **59/59**, không còn ca `test.fail` |
| `pnpm --filter @scam-mesh/web build` rồi `npx playwright test specs/e4.spec.ts` | QA tự chạy 09:53–09:55 | ✅ **11/11 pass, 0 unexpected, 0 flaky** (115 s). Server tự khởi động của spec (cổng 3151) đã tự dừng sau khi chạy |
| `npx vitest run src/ControlPage.test.tsx src/phone/PhoneApp.test.tsx` (apps/web) | QA tự chạy 09:55 | ✅ 15/15 |

Số đo lần này (annotation của e4): lớp đỏ sau tín hiệu 3: remote 37 ms, local 44 ms; chỉ báo giọng nói: 16 ms cả 2 chế độ; 4 bước agent: remote 12,30 s, local 12,23 s; thẻ sau bước 4: 47 / 43 ms; Duyệt → điện thoại: 66 / 77 ms. Đều trong ngưỡng.

### Đóng bug

| Bug | Sửa (đọc diff) | Bằng chứng kiểm lại | Trạng thái |
|---|---|---|---|
| BUG-E4-01 (Medium) | `CallScreen.tsx`: lớp đỏ `pt-24` → `pt-14`, emoji vào cùng dòng tiêu đề; phần giữa là vùng `overflow-y-auto` riêng, 2 nút ghim đáy (`shrink-0`); nhãn luật v0 chuyển lên **ngay dưới lý do + chỉ báo**, trước 3 hành động | e4 "BUG-E4-01…" (đã bỏ `test.fail`, nay là ca hồi quy) pass remote + local: nhãn nằm trong khung **trước và sau** "giọng tổng hợp", và vùng giữa **không tràn** (`scrollHeight − clientHeight ≤ 1`) ở 960 × 1000 → đủ 3 lý do, chỉ báo, nhãn, 3 hành động mà không cần cuộn. Ảnh `remote-3-call-danger-voice.png` (FE 09:41) xác nhận bằng mắt | **Đóng** |
| BUG-E4-02 (Medium) | `scripts/demo.mjs` in `?view=control` (cả local/remote); runbook đổi bảng URL + ghi chú | e4 "BUG-E4-02…" (bỏ `test.fail`) pass: đọc URL Control (remote) từ `demo.mjs`, runbook chứa `/?view=control`, mở URL → heading "Điều khiển demo", "Điện thoại đang mở: 0" (không đăng ký thành điện thoại A). Ảnh `bug-e4-02-control-url.png` | **Đóng** |
| BUG-E4-03 (Low) | `DeepfakeIndicator`: `flex-nowrap items-center`, emoji + chip `shrink-0`, chỉ phần chữ được xuống dòng | Annotation e4 `voice-chip-row = same row` ở cả 2 chế độ (lần trước: lệch 36 px); chip 14 px CSS. Ảnh `*-3-…`, `*-7-call-voice-only.png`: 1 khối, 🎙️ · chữ (2 dòng) · chip MÔ PHỎNG cùng hàng, căn giữa | **Đóng** |
| BUG-E4-04 (Low) | `ControlPage.tsx`: nhật ký dùng `{id, text}` với `key={l.id}` (bộ đếm `logSeq`); `start()` chặn bằng ref `starting` | Unit `ControlPage.test.tsx` "two clicks in the same tick call runAgent once", "keeps identical log lines as separate entries in order" (không cảnh báo trùng key) pass; e4 vẫn bấm 2 lần đồng bộ → đúng 4 `agent.step`; ảnh `local-14-control-approved.png` (lần này): nhật ký đúng thứ tự mới nhất trước, **1** dòng "Chạy agent (mô phỏng): xong" | **Đóng** |
| BUG-E4-05 (Low, câu chữ) | Không sửa code; PO chốt theo design §8.2 — spec E4 **v1.1** §4.6, §6, L8 | Đối chiếu spec v1.1 với chữ trên ảnh trang điều khiển: "Cảnh 8 · Luồng agent phát hiện kịch bản mới", "Đang phát lại bước 2/4…", "Bằng chứng: 6 báo cáo giả, đã che" khớp | **Đóng** (theo quyết định PO) |
| BUG-E4-06 (Low) | `AgentPanel`: dải "MÔ PHỎNG — kết quả dựng sẵn theo kịch bản" + dòng "Không có AI nào đang chạy…" là `sticky top-0` | Ảnh `*-14-control-approved.png` (FE 09:41 và lần này): đã cuộn tới "✓ Đã duyệt" mà dải MÔ PHỎNG vẫn ghim đầu màn. Không có ca e2e riêng cho sticky (chỉ kiểm bằng ảnh). Còn lại (không phải lỗi AC): ở 960 × 1000 timeline 4 bước vẫn nằm dưới nút Chạy, cần cuộn nếu chiếu trang điều khiển ở cảnh 8 | **Đóng** (phần AC4); bố cục timeline ghi vào giới hạn |

### AC đổi kết luận

| AC | Trước (09:35) | Nay (09:55) | Lý do |
|---|---|---|---|
| SM-057 AC6 — nhãn luật v0 đọc được ở banner và lớp đỏ | 🟡/❌ (❌ sau "giọng tổng hợp") | ✅ remote + local | BUG-E4-01 đóng |
| SM-056 AC1 — chỉ báo 90% + chip MÔ PHỎNG ≤ 2 s, trong lớp đỏ, cùng hàng | 🟡 (bố cục) | ✅ remote + local (16 ms) | BUG-E4-01, BUG-E4-03 đóng |
| SM-056 AC4 — ghi chú kỹ thuật | ⬜ chưa có | ✅ | [deepfake-detector.md](../architecture/deepfake-detector.md): interface (§2), mô phỏng hiện tại (§3), điểm vào SM-057 (§4), hướng thay mô hình thật (§5), ứng viên anti-spoofing/ASVspoof kèm cảnh báo **cần kiểm chứng license và độ chính xác tiếng Việt**, không nêu số độ chính xác (§6) — đúng yêu cầu backlog SM-056 AC4. QA đọc đối chiếu, không kiểm nội dung kỹ thuật chuyên sâu |
| SM-055 AC4 — MÔ PHỎNG luôn thấy (trang điều khiển) | ✅ (🟡 trang điều khiển) | ✅ | BUG-E4-06 đóng |
| SM-055 AC1 — ghi chú nhật ký | ✅ (BUG-E4-04) | ✅ | BUG-E4-04 đóng |

### Giới hạn còn lại

- **SM-055 AC5 vẫn 🟡**: chưa thử **ngắt Wi-Fi thật** trên laptop demo — làm ở **tổng duyệt 14:30** (chạy cả cảnh 7–8 ở `?mode=local` với Wi-Fi tắt). Bằng chứng hiện có: theo dõi mọi request trong Playwright (100% tới `127.0.0.1`, local 0 `/api`).
- Chưa chạy trên laptop demo + máy chiếu thật, chưa nhìn từ cuối phòng; mọi ảnh là Chromium headless 960 × 1000.
- Kiểm lại trên working tree chưa commit: cần chạy lại `e4.spec.ts` + `pnpm pii-scan` trên **commit freeze**.
- BUG-E4-06 phần còn lại: nếu chiếu trang điều khiển ở cảnh 8 (Q3), người hỗ trợ cuộn xuống để timeline nằm trong khung **trước** khi bấm Chạy.
- `prototype/docs/devops/runbook-demo.md` mục "Thao tác cảnh 7–8" bước 4 vẫn ghi "Lưu ý BUG-E4-01 … nếu bug chưa sửa, bỏ bước 4" — đã lỗi thời (bug đã đóng); **devops** nên bỏ câu này (QA không sửa tài liệu của vai trò khác).
- Ảnh kiểm lại (33 ảnh) ở thư mục tạm, **không commit**: `/tmp/claude-1000/s/978325566900/scratchpad/qa-recheck-shots/` (ảnh FE: `/tmp/claude-1000/s/978325566900/scratchpad/fe-shots/`).

## Môi trường

- Linux (CachyOS), Node ≥ 22.12, pnpm 12.17.0, Chromium headless của Playwright (`chromium-1243`), cửa sổ **960 × 1000** (nửa màn chiếu 1920 × 1080 → khung điện thoại scale ≈ 1,14).
- App thật: `pnpm --filter @scam-mesh/web build` rồi **server thật** `apps/api/server.ts` với `DEMO_MODE=1` phục vụ `apps/web/dist` cùng origin `127.0.0.1` — đúng thứ `pnpm demo` chạy (nhịp agent mặc định **3000 ms/bước**, không rút ngắn).
- Remote: `?mode=remote` (SSE). Local: `?mode=local` (BroadcastChannel, không gọi `/api`). Máy A `?device=A`, Máy B `?device=B`, điều khiển `?view=control`. Mỗi ca bắt đầu bằng Reset.

## Kết quả các lệnh

| Lệnh | Kết quả |
|---|---|
| `pnpm test` | ✅ 21 file, **153/153** test xanh |
| `pnpm typecheck` | ✅ core, api, web: 0 lỗi |
| `pnpm lint` | ✅ 0 lỗi (gồm cả `tests/e2e/specs/e4.spec.ts` mới) |
| e2e Playwright (`cd tests/e2e && npx playwright test`, cần build web trước) | ✅ **59/59** (48 cũ + 11 mới trong `e4.spec.ts`; trong đó 3 ca `test.fail` ghi nhận BUG-E4-01 ×2 chế độ và BUG-E4-02 — đang fail đúng như mong đợi, sẽ báo "unexpected pass" khi bug được sửa) |
| `pnpm pii-scan` | ❌ trước khi sửa: 1 hit `"x=1"` → ✅ sau khi sửa `scripts/pii-scan.mjs`: `OK: 0 raw values found` (xem mục pii-scan) |

## Số đo (Playwright, 1 laptop, localhost, 3 lần chạy e4.spec)

| Đo | Remote | Local | Ngưỡng |
|---|---|---|---|
| Bấm tín hiệu 3 → lớp đỏ hiện | 38–47 ms | 27 ms | ≤ 2 s |
| Bấm "Tín hiệu: giọng tổng hợp" → chỉ báo hiện | 32–34 ms | 13–32 ms | ≤ 2 s |
| Bấm "Chạy agent" → bước 4 xong | 12,36–12,45 s | 12,42 s | ≤ 20 s (mục tiêu 12 s) |
| Bước 4 → thẻ đề xuất trên **cả** Máy A và B | 58–75 ms | 43–83 ms | ≤ 5 s |
| Bấm Duyệt → chip "đã kiểm duyệt" trên cả A và B | 88–117 ms | 97–132 ms | ≤ 5 s |
| Chạy lại sau Reset → bước 4 xong | ≤ 20 s (đạt) | ≤ 20 s (đạt) | ≤ 20 s |

Giới hạn: số đo từ lúc bấm tới lúc phần tử có trong DOM/hiển thị; headless, chưa đo trên laptop demo + máy chiếu thật.

## Bảng AC → kết quả

Ký hiệu: ✅ Đạt · 🟡 Đạt một phần / đạt với giới hạn · ❌ Không đạt · ⬜ Chưa kiểm. "e4:" = ca trong `tests/e2e/specs/e4.spec.ts`; ảnh = file trong thư mục ảnh tạm (không commit, xem cuối báo cáo).

### SM-057 — Đánh giá hành vi luật v0 (Jira SM-19)

| AC | Kiểm | Remote | Local | Bằng chứng |
|---|---|---|---|---|
| AC1 | SỐ-W → Nghe → 3 tín hiệu: tín hiệu 1 không banner; 2 → banner vàng; 3 → lớp đỏ ≤ 2 s | ✅ | ✅ | e4 "scam script WARN at 2, DANGER at 3"; unit "matches the step table §3.3" (15/40/65/100); ảnh `*-1-call-warn`, `*-2-call-danger` |
| AC2 | Lý do đúng câu bảng 3.3, mạnh nhất trước; banner 2 lý do, lớp đỏ 3 | ✅ | ✅ | e4 so khớp nguyên văn: banner [đe dọa, bí mật]; lớp đỏ [chuyển tiền, đe dọa, bí mật]; sau giọng tổng hợp [chuyển tiền, giọng nói (mô phỏng), đe dọa] |
| AC3 | Vô hại (`LONG_CALL`) < 50: không banner, không lớp phủ; kết thúc không hỏi "Báo cáo số này?" | ✅ | ✅ | e4 "harmless script stays OK"; unit "harmless 1" đã siết về `OK` (25 điểm); ảnh `*-6-call-harmless` |
| AC4 | ≥ 6 ca unit test bằng `pnpm test` | ✅ | — | `behavior/model.test.ts` (3 lừa đảo + 3 vô hại + bảng điểm + giọng tổng hợp) |
| AC5 | UI chỉ gọi `BehaviorRiskModel` | ✅ | — | Đọc code: `CallScreen` dùng `createBehaviorModel()` |
| AC6 | Nhãn "Đánh giá hành vi (luật v0) · Tín hiệu cuộc gọi: mô phỏng" đọc được ở banner và lớp đỏ | 🟡/❌ | 🟡/❌ | ✅ banner vàng, ✅ lớp đỏ sau tín hiệu 3. **❌ sau "giọng tổng hợp"**: nhãn nằm dưới mép vùng cuộn của lớp đỏ, không thấy nếu không cuộn → **BUG-E4-01**; ảnh `*-3-call-danger-voice` |
| AC7 | Số `SUSPICIOUS`/`HIGH_RISK` không chấm điểm hành vi | ✅ | — | Đọc code (`call.level === 'UNKNOWN'`); không kiểm e2e lần này |
| AC8 | Kết thúc/Reset xóa tín hiệu, không lưu, không gửi server | ✅ | ✅ | e4: cuộc gọi mới bắt đầu (0/3), không chỉ báo; Reset bỏ cuộc gọi; e2e `bus.spec` PII không có giá trị thô trong storage |
| AC9 | Nút "(i/3)" và "(i/1)", vô hiệu khi chưa có cuộc gọi | ✅ | ✅ | e4 kiểm chữ "(0/3)" → "(1/3)", disabled trước khi gọi. D-057-2 đã làm (3 tín hiệu) |

### SM-055 — Agent mô phỏng (Jira SM-20)

| AC | Kiểm | Remote | Local | Bằng chứng |
|---|---|---|---|---|
| AC1 | 4 bước ≤ 20 s, text đúng §4.6; bấm lại không tạo lượt 2 | ✅ | ✅ | e4 "run agent": 12,4 s; 2 cú bấm đồng bộ → máy điện thoại nhận **đúng 4** sự kiện `agent.step` (đếm qua SSE thật / BroadcastChannel thật), chờ thêm 3,5 s không có bước mới; nút "Đang phát lại bước n/4…" disabled. Ghi chú: cú bấm thứ hai vẫn gọi `runAgent` lần nữa (bus bỏ qua) → BUG-E4-04 |
| AC2 | 1 đề xuất, 6 bằng chứng `[MẪU GIẢ · BC-K0x]`, không số ≥ 6 chữ số, không URL/email/`seed-k-`; N/K/M khớp §4.5 | ✅ | ✅ | e4: bước 1 "Đọc 18 báo cáo chưa phân loại", bước 2 "Gom 3 nhóm; nhóm 1: 6 báo cáo từ 6 thiết bị", bước 3 "Hoàn thuế giả qua ứng dụng lạ"; 6 dòng BC-K01…06; unit `core/agent.test.ts` (18 / 3 nhóm 6-3-3 / 6 thiết bị). Điện thoại **không** có chữ "MẪU GIẢ" |
| AC3 | ≤ 5 s cả A và B thấy thẻ "Kịch bản mới · AI đề xuất · chờ kiểm duyệt", tên, 3 dấu hiệu, 3 hành động, "Dựa trên 6 báo cáo ẩn danh"; không popup/heads-up; Duyệt → "✓ … đã kiểm duyệt" ≤ 5 s | ✅ | ✅ | e4 (đo ở bảng trên); 0 `alertdialog` trên điện thoại; ảnh `*-13-phoneA/B-card-pending`, `*-15-phoneA/B-card-approved` |
| AC4 | Chip "MÔ PHỎNG — kết quả dựng sẵn theo kịch bản" luôn thấy; Reset → mất trên mọi máy, chạy lại được | ✅ (🟡 trang điều khiển) | ✅ (🟡) | e4: chip trên thẻ ở cả 2 trạng thái; dải trên trang điều khiển ở idle/sau Reset; Reset → 4 bước "Chờ", nút Chạy bật, thẻ mất trên A và B (mở lại tab vẫn không có), chạy lại → thẻ trở lại "chờ kiểm duyệt". E6 (Reset giữa chừng): chờ 11 s, không đề xuất nào. 🟡: trên trang điều khiển 960 × 1000, khi cuộn tới nút Duyệt thì dải MÔ PHỎNG ra khỏi màn → BUG-E4-06 |
| AC5 | Không request ra ngoài localhost, không API key/LLM | ✅ | ✅ | e4: theo dõi **mọi** request + websocket của context Playwright trong 8 ca: 100% tới `127.0.0.1`; chế độ local **0 request `/api`**; grep code không có openai/anthropic/API key. ⬜ Chưa thử **ngắt Wi-Fi thật** trên laptop demo (làm ở tổng duyệt) |
| AC6 | Mọi chuỗi đề xuất `redact(s) === s`, không `seed-k-` | ✅ | — | Unit `core/agent.test.ts` "AC6: every shown string is already redacted…" |

### SM-056 — Giọng tổng hợp mô phỏng (Jira SM-21)

| AC | Kiểm | Remote | Local | Bằng chứng |
|---|---|---|---|---|
| AC1 | Sau "Tín hiệu: giọng tổng hợp" ≤ 2 s: "Giọng nói: có dấu hiệu tổng hợp (90%)" + chip "MÔ PHỎNG"; khi lớp đỏ mở thì nằm trong lớp đỏ | ✅ (🟡 bố cục) | ✅ (🟡) | e4: chỉ báo trong lớp đỏ, chip 14 px CSS (≈ 16 px trên màn), sau "Tôi hiểu, tiếp tục" chỉ báo nằm trên màn cuộc gọi, nút Kết thúc không bị che. 🟡: chip xuống dòng riêng (không "cùng hàng" như design §8.5) → BUG-E4-03; chỉ báo đẩy nhãn luật v0 khỏi khung → BUG-E4-01; ảnh `*-3-…`, `*-4-call-voice-after-dismiss`, `*-7-call-voice-only` |
| AC2 | Chip luôn hiện, không prop tắt; score < 0,5 không hiện | ✅ | ✅ | Đọc code `DeepfakeIndicator` (không prop ẩn); unit `deepfake.test.ts` (ngưỡng 0,5); e4: không có dòng giọng nói trước khi có tín hiệu |
| AC3 | Điểm vào model 30 × 0,9; lý do "Giọng nói có dấu hiệu tổng hợp (mô phỏng)" | ✅ | ✅ | e4: lý do thứ 2 trong lớp đỏ đúng nguyên văn; unit "D-056-4" (100, DANGER) |
| AC4 | Ghi chú kỹ thuật trong `prototype/docs/architecture/` | ⬜ | — | Chưa có file (không chặn freeze theo spec) |
| AC5 | Nút vô hiệu khi chưa có cuộc gọi; bấm nhiều lần không cộng; Reset xóa | ✅ | ✅ | e4: disabled trước khi gọi và sau Reset; bấm lần 2 → lý do không đổi, vẫn 1 chỉ báo; "đã gửi" mất ở cuộc gọi mới; giọng nói một mình → có chỉ báo, **không** banner (42 < 50) |

### Bảng kiểm design §8.5

| Mục | Kết quả |
|---|---|
| SM-056 AC1 "cùng hàng", ≈ 16 px trên ảnh | 🟡 ≈ 16 px đạt; **không cùng hàng** (BUG-E4-03) |
| SM-056 AC2, trạng thái | ✅ |
| SM-055 AC1–AC4 | ✅ (AC4 trang điều khiển 🟡, BUG-E4-06) |
| Câu cấm §8.0 ("AI đang phân tích", "agent vừa phát hiện", "kết quả thật", "phát hiện deepfake", "đây là giọng giả", "giọng thật"; chữ "deepfake" trên điện thoại) | ✅ e4 kiểm `innerText` mọi cửa sổ sau mỗi ca: 0 lần |

## Bug

> Trạng thái 11/12 ~09:55: **cả 6 bug đã đóng** — xem mục "Kiểm lại 11/12 ~09:50".

| ID | Mức độ | Tóm tắt | Story | File nghi vấn |
|---|---|---|---|---|
| BUG-E4-01 | **Medium** | Lớp đỏ sau "giọng tổng hợp": nhãn luật v0 + hành động 2–3 bị đẩy khỏi khung nhìn | SM-057 AC6, SM-056 AC1 | `apps/web/src/phone/CallScreen.tsx` (khối lớp đỏ, `DeepfakeIndicator variant="overlay"`) |
| BUG-E4-02 | **Medium** (có từ trước, ngoài code E4) | URL Control do `pnpm demo` và runbook in ra (`?role=control`) mở thành **điện thoại A** | Vận hành demo, DoD "chạy bằng `pnpm demo`" | `scripts/demo.mjs`, `prototype/docs/devops/runbook-demo.md` (App.tsx chỉ nhận `?view=control`) |
| BUG-E4-03 | Low | Chỉ báo giọng nói vỡ 3 dòng (🎙️ / chữ / chip), chip không cùng hàng | SM-056 AC1, design §8.5 | `CallScreen.tsx` `DeepfakeIndicator` |
| BUG-E4-04 | Low | Nhật ký trang điều khiển dùng `key={l}`: 2 dòng giống nhau trong cùng giây → trùng key React, nhật ký hiện sai thứ tự/lặp; nút Chạy không chặn được 2 cú bấm sát nhau (bus chặn thay) | SM-055 | `apps/web/src/ControlPage.tsx` dòng 101 (`log.map((l) => <li key={l}>`), hàm `start` |
| BUG-E4-05 | Low (câu chữ) | Câu chữ trang điều khiển lệch spec PO §4.6/§6 "nguyên văn" (theo design §8.2) | SM-055 | `ControlPage.tsx`, hoặc sửa spec/design |
| BUG-E4-06 | Low | Trang điều khiển 960 × 1000: timeline/Duyệt nằm dưới mép màn; cuộn tới Duyệt thì dải MÔ PHỎNG ra khỏi màn | SM-055 AC4 (nếu chiếu trang điều khiển, Q3) | `ControlPage.tsx` (bố cục `AgentPanel`) |

### BUG-E4-01 — Nhãn "luật v0 · mô phỏng" bị đẩy khỏi khung nhìn trên lớp đỏ sau "giọng tổng hợp"
- **Môi trường**: Chromium, cửa sổ 960 × 1000, remote và local, build hiện tại.
- **Bước**: Reset → Gọi tới máy B từ SỐ-W → Máy B bấm Nghe → "Kịch bản lừa đảo: tín hiệu tiếp theo" ×3 (lớp đỏ hiện) → "Tín hiệu: giọng tổng hợp".
- **Mong đợi**: lớp đỏ vẫn thấy đủ 3 lý do, 3 hành động và dòng "Đánh giá hành vi (luật v0) · Tín hiệu cuộc gọi: mô phỏng" (SM-057 AC6, SM-054 AC5); spec PO SM-056 AC1: chỉ báo "ngay trên dòng 'Đánh giá hành vi (luật v0)…'".
- **Thực tế**: chỉ báo (vỡ 3 dòng, ≈ 115 px) chèn giữa lý do và hành động; phần giữa lớp đỏ thành vùng cuộn, **hành động 2–3 và nhãn luật v0 nằm dưới mép**, không thấy nếu không cuộn. Trước khi bấm giọng tổng hợp thì nhãn vẫn thấy. Ảnh `remote-3-call-danger-voice.png` vs `remote-2-call-danger.png`.
- **Tự động**: `e4.spec.ts` "BUG-E4-01…" (`test.fail`, kiểm nhãn nằm trong vùng thấy được của vùng cuộn).
- **Gợi ý sửa (FE, ≈ 15 phút)**: chuyển nhãn luật v0 lên ngay dưới danh sách lý do (trước chỉ báo + hành động), và/hoặc làm chỉ báo 1 dòng (bỏ hàng emoji riêng, `text-[15px]`, `flex-nowrap` + chip ngắn). Phương án không sửa code: người hỗ trợ **bỏ bước giọng tổng hợp** trong cảnh 7 (spec §0 cho phép cắt SM-056).

### BUG-E4-02 — "Control" URL do `pnpm demo` in ra mở thành điện thoại
- **Bước**: `pnpm demo` → mở URL "Control (remote)" được in: `http://127.0.0.1:3001/?role=control&mode=remote` (runbook-demo.md cũng ghi `?role=control`).
- **Mong đợi**: trang "Điều khiển demo".
- **Thực tế**: màn hình chính điện thoại; trang đăng ký như **điện thoại slot A** (làm tăng "Điện thoại đang mở" và nhận sự kiện của Máy A). Ảnh `bug-e4-02-role-control.png`. `App.tsx` chỉ kiểm `?view=control` (đúng với `demo-checklist.md`).
- **Tự động**: `e4.spec.ts` "BUG-E4-02…" (`test.fail`).
- **Sửa**: devops đổi `?role=control` → `?view=control` trong `scripts/demo.mjs` và runbook (hoặc FE nhận thêm `role=control`). Tạm thời: mở tay `?view=control&mode=…`.

### BUG-E4-03 — Chỉ báo giọng nói không cùng hàng
- **Bước**: như BUG-E4-01, hoặc gọi SỐ-W → Nghe → chỉ bấm "giọng tổng hợp".
- **Mong đợi** (design §8.5): "Giọng nói: có dấu hiệu tổng hợp (90%)" và "MÔ PHỎNG" cùng hàng. **Thực tế**: chip xuống dòng (lệch tâm dọc 36 px), emoji 1 dòng riêng; khối thành hình bầu dục 3 dòng. Chip vẫn sát chữ, 14 px CSS (≈ 16 px trên màn), đọc được. Ảnh `*-4-…`, `*-7-…`.

### BUG-E4-04 — Nhật ký trang điều khiển trùng key, bấm đúp gọi `runAgent` 2 lần
- **Bước**: bấm "Chạy agent (mô phỏng)" 2 lần thật nhanh (e4 dùng 2 lệnh `click()` đồng bộ) → chờ xong → Duyệt.
- **Thực tế**: nhật ký có 2–3 dòng "hh:mm:ss Chạy agent (mô phỏng): xong" cùng giây, dòng "Duyệt đề xuất: xong" (mới hơn) lại nằm **giữa** chúng (ảnh `local-14-control-approved.png`). Nguyên nhân nghi vấn: `key={l}` trùng khi 2 dòng giống hệt; `start()` đọc `phase` cũ nên cú bấm thứ 2 cũng gọi `bus.demo.runAgent()` (bus bỏ qua → **AC1 vẫn đạt**, chỉ 4 bước).
- **Ảnh hưởng**: chỉ trang điều khiển; nhật ký có thể gây hiểu nhầm khi xử lý sự cố. Sửa: key theo chỉ số/bộ đếm; chặn bằng ref trong `start`.

### BUG-E4-05 — Câu chữ trang điều khiển lệch spec PO
| Spec PO v1.0 (§4.6/§6, "nguyên văn") | Code (theo design §8.2 v0.1) |
|---|---|
| Agent phát hiện kịch bản mới | Cảnh 8 · Luồng agent phát hiện kịch bản mới |
| Đang phát lại bước i/4 (mô phỏng) | Đang phát lại bước i/4… |
| Đã chạy xong — bấm Reset để chạy lại | Đã chạy · bấm Reset để chạy lại |
| Báo cáo bằng chứng (mẫu giả, đã che) | Bằng chứng: 6 báo cáo giả, đã che |

Mọi biến thể đều có dải "MÔ PHỎNG" cố định nên không ảnh hưởng trung thực; PO + Design chốt một bản (sửa spec hoặc code). Ngoài ra design §8.2 còn ghi "khoảng 8 giây" (code tính đúng 12 giây theo 3000 ms) — design cần cập nhật.

### BUG-E4-06 — Trang điều khiển: timeline dưới mép màn, dải MÔ PHỎNG mất khi cuộn tới Duyệt
- **Bước**: mở `?view=control` ở 960 × 1000, chạy agent, cuộn xuống bấm Duyệt.
- **Thực tế**: timeline 4 bước bắt đầu ở mép dưới màn (ảnh `*-11-control-running.png`); khi thấy nút Duyệt thì dải "MÔ PHỎNG — kết quả dựng sẵn theo kịch bản" đã ra khỏi màn (ảnh `*-14-control-approved.png`). Chỉ quan trọng nếu chiếu trang điều khiển ở cảnh 8 (câu hỏi Q3 của spec). Gợi ý: dải MÔ PHỎNG `sticky`, hoặc đưa khu agent lên đầu khi vào cảnh 8.

## pii-scan: hit "x=1" là báo nhầm — bằng chứng và cách sửa

- **Hit**: `apps/web/dist/assets/index-BTPW1Qat.js contains "x=1"` — đúng **1** lần trong bundle, chuỗi xung quanh: `…for(var b=0,x=1/0,S=0,d=0;…x=Math.min(x,C),S=Math.max(S,C)…`.
- **Nguồn gốc**: thư viện `jsqr@1.4.0` (dependency của `apps/web`, dùng cho quét QR), `node_modules/jsqr/dist/jsQR.js` dòng 430 `var min = Infinity;` trong bộ nhị phân hóa ảnh (cạnh dòng 421 `0.2126 * r + 0.7152 * g + 0.0722 * b`, cùng hằng xuất hiện ngay trước chuỗi trong bundle). Minifier đổi `min` → `x` và `Infinity` → `1/0`. Đây là **mã**, không phải dữ liệu — xác nhận là báo nhầm.
- **Sửa (hẹp)** trong `scripts/pii-scan.mjs`: needle `'x=1'` (truy vấn của URL giả `https://u:p@evil-shop.example/pay?x=1#f`) chuyển từ khớp chuỗi con sang khớp **tham số truy vấn**: `x=1` (hoặc `x%3D1`) phải ở đầu văn bản hoặc sau `? & # " ' khoảng trắng %3F %26 &amp;`, và không được nối tiếp bằng ký tự giá trị (`[\w./%-]`). Các needle khác (URL đầy đủ, `evil-shop.example/pay`, SĐT, STK, ghi chú) **giữ nguyên chuỗi con**.
- **Không làm yếu khả năng bắt**: thêm tự kiểm (script thoát mã 3 nếu sai): needle mới **phải** bắt `/pay?x=1`, `?x=1#f`, `a=2&x=1`, `"x=1"`, `query x=1 end`, `x=1`, `{"q":"x=1&y=2"}`, `x%3D1`, `?X=1`, `pay%3Fx=1`, `pay%3Fx%3D1`, `a=2&amp;x=1` và **không** bắt `b=0,x=1/0,S=0`, `for(x=1;`, `var x=1.5`, `max=10`, `fox=12`, `x=10`. Thêm phép thử cấy thật vào `apps/web/dist` (đã xóa sau khi thử): `{"u":"https://evil-shop.example.test/q?x=1"}` và `see /pay?x=1` → scan **đỏ** (exit 1) với needle mới; bỏ file cấy → xanh. Một số dạng như `pay%3Fx=1`, `&amp;x=1` nay bắt được nhờ tiền tố mã hóa (chuỗi con cũ cũng bắt, nên không mất). Giới hạn đã biết: một mã minify dạng `var x=1;` trong tương lai sẽ bị báo (thiên về báo thừa, chấp nhận).
- **Kết quả**: `pnpm pii-scan` → `OK: 0 raw values found` (14 response, 6 file dist, SSE 30 018 ký tự, log server).

## Thay đổi test trong lần kiểm này

- **Mới** `tests/e2e/specs/e4.spec.ts` (11 ca): app thật + server thật, remote và local; (a) kịch bản lừa đảo/vô hại, (b) giọng tổng hợp, (c) agent: thời gian, 1 lượt, thẻ trên A và B, Duyệt, Reset, chạy lại, Reset giữa chừng, (d) theo dõi mọi request/websocket (chỉ `127.0.0.1`; local 0 `/api`), câu cấm, lỗi JS không bắt; 2 ca `test.fail` cho BUG-E4-01, BUG-E4-02. Ảnh chụp chỉ khi đặt `E4_SHOTS=<thư mục tạm>`. Cần chạy `pnpm --filter @scam-mesh/web build` trước (spec báo lỗi rõ nếu thiếu `dist`).
- **Sửa** `tests/e2e/specs/bus.spec.ts` (ca "reset … stale agent run is cancelled", dòng 159 cũ): chờ cố định 2,5 s không chứng minh gì ở local từ khi nhịp agent là 3000 ms (lượt bị hủy lẽ ra tới bước 4 sau 9 s). Nay chờ `3 × stepMs + 1,5 s` (`DEFAULT_AGENT_STEP_MS` import từ core cho local; `AGENT_STEP_MS`/300 ms cho remote) và khẳng định thêm **không có** `agent.step` hay `trending` có đề xuất nào sau Reset. Ca local nay chạy 14 s, xanh.
- **Sửa** `scripts/pii-scan.mjs` (mục trên).
- Không sửa code trong `apps/` hay `packages/`.

## Chưa kiểm / giới hạn

- **Chưa chạy trên laptop demo + máy chiếu thật**, chưa nhìn từ cuối phòng; ảnh chụp headless (đã tự xem: nhãn MÔ PHỎNG trên thẻ, chip giọng nói, dải trang điều khiển đọc rõ; nút Kết thúc không bị che ở mọi trạng thái đã chụp).
- **Chưa ngắt Wi-Fi thật** (SM-055 AC5): bằng chứng hiện tại là theo dõi request trong trình duyệt + chế độ local không gọi `/api`.
- `e4.spec.ts` đã chạy 4 lần (2 lần đầu lỗi do chính test: chọn nút "Reset" trùng tên, mở tab ngay khi Reset chưa tới; lần 3 riêng spec và lần 4 toàn bộ suite đều xanh). Chưa lặp 5 lượt đo như E4-QA-1 yêu cầu; các lượt đo agent có ghi nhận (12,36–12,45 s) rất ổn định.
- SM-057 AC7 (số `SUSPICIOUS`/`HIGH_RISK` không chấm điểm) và AC5 chỉ đối chiếu code + unit test, không có ca e2e riêng.
- SM-056 AC4 (ghi chú kỹ thuật) chưa có — không chặn freeze.
- Ảnh chụp (32 + 1 ảnh) ở thư mục tạm của phiên QA, **không commit**: `/tmp/claude-1000/s/978325566900/scratchpad/e4-shots/` (tái tạo bằng `E4_SHOTS=<dir> npx playwright test specs/e4.spec.ts`). DoD e4-plan §6 muốn ảnh trong `prototype/docs/qa/`: chờ người dùng quyết có commit ảnh hay không.

## Việc tiếp theo

- **FE**: BUG-E4-01 (trước 12:45), BUG-E4-03/04 nếu còn thời gian; sau khi sửa, 3 ca `test.fail` sẽ báo "unexpected pass" → bỏ `test.fail`.
- **devops**: BUG-E4-02 (`scripts/demo.mjs`, runbook).
- **PO + Design**: BUG-E4-05 (chốt câu chữ), BUG-E4-06/Q3 (có chiếu trang điều khiển không).
- **QA**: chạy lại `e4.spec.ts` + `pnpm pii-scan` trên commit freeze; tổng duyệt 14:30 trên laptop demo với Wi-Fi tắt; điền cột "QA độc lập" còn lại trong `demo-checklist.md`.
