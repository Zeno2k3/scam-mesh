# SM-056 — Ghi chú kỹ thuật `DeepfakeDetector` (AC4)

> Trạng thái: **v0.1 — 11/12/2026 — Owner: Backend (AI owner)** · Jira: SM-21 (SM-056), Epic SM-4 · Phạm vi: tài liệu, **không** đổi code, không chặn freeze 14:00.
> Nguồn: [spec E4 §5](../product/specs/E4-ai-in-demo.md), [demo-contract §6](./api/demo-contract.md), [demo-screens §8.1](../design/demo-screens.md), [backlog SM-056](../product/backlog.md), [vision Q-AI3](../../../docs/product/vision.md), [báo cáo QA E4](../qa/e4-test-report.md).
> Code: `apps/web/src/behavior/deepfake.ts`, `apps/web/src/behavior/model.ts`, `apps/web/src/phone/CallScreen.tsx`, `apps/web/src/ControlPage.tsx`.

## 1. Tóm tắt

- Demo **không** có mô hình deepfake, không ghi âm, không truy cập micro, không đọc audio. Điểm "giọng tổng hợp" là **hằng số 0,9** do người hỗ trợ bấm trên trang điều khiển; mọi kết quả mang `simulated: true` và UI luôn hiện chip "MÔ PHỎNG".
- Phần "thật" của SM-056 chỉ là **chỗ cắm**: interface `DeepfakeDetector` và đường đưa điểm vào đánh giá hành vi (SM-057) qua tín hiệu `DEEPFAKE_SCORE`.
- Mô hình thật là POST-DEMO (SM-030). Không được nêu độ chính xác, tên mô hình hay "phát hiện deepfake" khi đối ngoại cho tới khi xong mục 5 và 6.

## 2. Interface (contract §6)

```ts
// apps/web/src/behavior/deepfake.ts
export interface DeepfakeResult {
  score: number;      // 0..1, đã chặn về [0, 1]; NaN/Infinity → 0
  label: string;      // "Giọng nói: có dấu hiệu tổng hợp"
  modelId: string;    // "simulated-v0"
  simulated: boolean; // true → UI bắt buộc hiện "MÔ PHỎNG" (không có prop tắt)
}
export interface DeepfakeDetector {
  analyze(chunk: unknown): Promise<DeepfakeResult>;
}
```

Hằng số: `SIMULATED_DEEPFAKE_SCORE = 0.9`, `DEEPFAKE_SHOW_THRESHOLD = 0.5` (dưới ngưỡng thì không hiện chỉ báo), `SIMULATED_DEEPFAKE_MODEL_ID = 'simulated-v0'`.

Quy ước bắt buộc giữ khi thay mô hình:
- Chỉ có nhãn "có dấu hiệu"; **không bao giờ** có kết quả "giọng thật"/"an toàn" (điểm thấp = không hiện gì, không phải "đã xác minh").
- `simulated: true` ⇔ UI hiện "MÔ PHỎNG". Mô hình thật trả `simulated: false` và `modelId` có phiên bản (ví dụ `<họ-mô-hình>-<phiên bản>-<ngày train>`) để truy vết.
- Kết quả chỉ sống trong bộ nhớ của cuộc gọi hiện tại; không lưu, không gửi server, không log.

## 3. `SimulatedDeepfakeDetector` hiện tại

- `createSimulatedDeepfakeDetector().analyze({ value })` trả lại `value` (mặc định 0,9) đã chặn 0..1; không đọc audio. Đây là bản cài `DeepfakeDetector` duy nhất.
- Luồng demo (không thêm sự kiện bus, không đổi contract): `ControlPage` gửi `bus.demo.signal(target, { callId, code: 'DEEPFAKE_SCORE', value: 0.9 })` → máy nhận có tín hiệu trong `call.signals` → (a) `CallScreen` hiện chỉ báo, (b) `BehaviorRiskModel` cộng điểm (mục 4). Ở chế độ remote mã tín hiệu đi qua server localhost, không lưu, không log.
- **Lệch so với design §8.1 (ghi nhận trung thực)**: `CallScreen` hiện **không** gọi `detector.analyze()`; nó gọi hàm đồng bộ `deepfakeFromSignals(call.signals)` (lấy điểm cao nhất ≥ 0,5, dựng kết quả giống hệt simulated detector). `createSimulatedDeepfakeDetector` hiện chỉ được dùng trong `deepfake.test.ts`. Hệ quả: để cắm mô hình thật **phải sửa `CallScreen`** (xem mục 5.2), không chỉ thay một factory. Không sửa trước demo vì hành vi trên màn hình giống nhau và QA đã đạt AC1–AC3, AC5.

## 4. Điểm vào SM-057 qua `DEEPFAKE_SCORE`

Trong `model.ts` (`DEFAULT_BEHAVIOR_CONFIG`): `DEEPFAKE_SCORE` có trọng số **30**, nhân với `value` 0..1 (giống `NUMBER_RISK_LEVEL` nhân theo giá trị; các mã khác nhân 1). Mỗi mã chỉ tính một lần, lấy giá trị lớn nhất; tổng chặn ở 100; WARN ≥ 50, DANGER ≥ 80; lý do lấy 3 phần đóng góp lớn nhất. Câu lý do: "Giọng nói có dấu hiệu tổng hợp (mô phỏng)".

| Tình huống (số `UNKNOWN`, đã Nghe) | Tính | Điểm | Mức |
|---|---|---|---|
| Chỉ giọng tổng hợp 0,9 | 15 (số lạ) + 30 × 0,9 | 42 | OK — chỉ báo hiện, không banner (QA xác nhận) |
| 2 tín hiệu kịch bản + giọng 0,9 | 65 + 27 | 92 | DANGER (vì vậy demo-screens §8.4 cấm bấm giọng giữa tín hiệu 2 và 3) |
| 3 tín hiệu kịch bản + giọng 0,9 | 100 + 27 → chặn | 100 | DANGER, lý do thứ 2 là giọng nói |

Thiết kế có chủ đích: giọng tổng hợp **một mình không đủ** đẩy lên WARN — nó là một tín hiệu cộng thêm, không phải phán quyết.

Việc cần làm khi có mô hình thật (POST-DEMO, đã thấy khi viết ghi chú này):
1. **Ngưỡng không khớp**: model cộng điểm cho mọi `value` > 0, còn UI chỉ hiện khi ≥ 0,5. Ví dụ 0,4 → +12 điểm và có thể lọt vào 3 lý do ("Giọng nói có dấu hiệu tổng hợp") trong khi không có chỉ báo. Đề xuất: chỉ phát `DEEPFAKE_SCORE` khi điểm đã hiệu chỉnh ≥ ngưỡng, hoặc áp cùng ngưỡng trong model.
2. Câu lý do đang gắn cứng "(mô phỏng)": phải đổi theo `simulated` của kết quả detector.
3. Trọng số 30 là giá trị PO duyệt cho demo, **chưa hiệu chỉnh** trên dữ liệu; cần đặt lại khi có điểm đã hiệu chỉnh (calibrated) và tỷ lệ báo nhầm đo được.

## 5. Hướng thay bằng mô hình thật (sau demo, SM-030)

### 5.1 Nguyên tắc (Q-AI3, Nghị định 13/2023/NĐ-CP)
- **Phân tích trên thiết bị**: audio không rời máy; chỉ `score` (một số 0..1) đi vào `BehaviorRiskModel` trên chính máy đó. Không gửi audio, embedding hay transcript lên server Scam Mesh hoặc bên thứ ba.
- **Không lưu audio**: xử lý theo cửa sổ ngắn trong bộ nhớ, ghi đè liên tục; không ghi file, không cache, không đưa vào crash report/analytics. Kết quả hủy khi cuộc gọi kết thúc.
- **Đồng ý rõ ràng**: opt-in riêng cho tính năng phân tích giọng nói (không gộp vào điều khoản chung), tắt được bất cứ lúc nào, mặc định tắt. Giọng nói là dữ liệu có thể nhận dạng cá nhân và có thể thuộc dữ liệu nhạy cảm (sinh trắc học) — **cần tư vấn pháp lý** để xác định loại dữ liệu và nghĩa vụ (đánh giá tác động xử lý dữ liệu cá nhân, thông báo cho chủ thể). Còn vấn đề **giọng của bên kia** (người gọi) — người không đồng ý; đây là câu hỏi mở chính của Q-AI3, phải có kết luận pháp lý trước khi build.
- **Khả thi kỹ thuật — CẦN KIỂM CHỨNG**: ứng dụng bên thứ ba trên Android/iOS hiện bị hạn chế truy cập audio cuộc gọi thoại mạng di động (phụ thuộc phiên bản OS và chính sách store). Phương án có thể: tích hợp sẵn trong app gọi của đối tác (nhà mạng, OEM), cuộc gọi VoIP/OTT trong app, hoặc SDK cho đối tác — mỗi phương án đổi ranh giới "trên thiết bị" và phải đánh giá pháp lý lại.

### 5.2 Thay đổi kỹ thuật dự kiến
1. Mở rộng `analyze` nhận khung audio có kiểu rõ ràng (ví dụ `{ sampleRate, pcm: Float32Array }`) thay cho `unknown`; bản simulated vẫn chấp nhận `{ value }` cho demo/test. Đổi chữ ký export phải báo FE (e4-plan: `apps/web/src/behavior/**` do BE sở hữu).
2. Wiring: một hook/service gọi `detector.analyze()` theo cửa sổ (ví dụ vài giây, có chồng lấn), làm mượt điểm theo thời gian, và khi vượt ngưỡng thì **tự tạo** `CallSignal { code: 'DEEPFAKE_SCORE', value }` cục bộ (không qua bus). `CallScreen` hiển thị `DeepfakeResult` từ detector thay cho `deepfakeFromSignals` (sửa lệch mục 3). Model giữ nguyên interface.
3. Chọn detector qua factory/cấu hình: `simulated` (demo, test) | `on-device-<model>`; nếu mô hình lỗi hoặc thiết bị yếu → không hiện gì (không fallback sang simulated ở bản thật).
4. Runtime trên thiết bị: lượng tử hóa, đo CPU/pin/độ trễ trên máy tầm thấp phổ biến ở Việt Nam; ưu tiên mô hình nhỏ.
5. Đầu ra hiệu chỉnh (calibration) để `score` có nghĩa xác suất; ngưỡng chọn theo tỷ lệ báo nhầm chấp nhận được, không theo EER.

### 5.3 Chống lạm dụng và rủi ro báo nhầm
- Điểm deepfake **không bao giờ** tự báo cáo số, không đổi mức rủi ro cộng đồng, không gửi lên mạng lưới tín hiệu — chỉ là gợi ý cảnh báo cho người đang nghe.
- Nguồn báo nhầm đã biết trước: **tổng đài tự động/IVR hợp pháp dùng TTS** (ngân hàng, nhà mạng, giao hàng) — đúng là giọng tổng hợp nhưng không lừa đảo. Vì vậy deepfake phải đi cùng tín hiệu hành vi (mục 4), và cần danh sách số tổng đài đã xác minh.
- Kẻ gian có thể tối ưu giọng giả để né detector (adversarial); mô hình cần cập nhật định kỳ và có kênh khiếu nại/phản hồi báo nhầm.

## 6. Nhóm mô hình ứng viên (anti-spoofing giọng nói, đánh giá trên ASVspoof)

> **CẦN KIỂM CHỨNG trước khi dùng hoặc nêu đối ngoại**: (1) **license** của mã nguồn **và** của trọng số đã train (nhiều bản chỉ cho nghiên cứu/phi thương mại; dữ liệu train có điều khoản riêng); (2) **độ chính xác với tiếng Việt** và kênh điện thoại. Tài liệu này **không** nêu con số độ chính xác nào vì chưa đo.

| Nhóm | Ý tưởng | Ghi chú cho Scam Mesh |
|---|---|---|
| Baseline đặc trưng phổ (LFCC/CQCC + GMM hoặc LCNN) | Đặc trưng thủ công + bộ phân loại nhỏ; là baseline chính thức của các đợt ASVspoof | Nhẹ, dễ chạy trên thiết bị; dùng làm mốc so sánh, khả năng tổng quát hóa sang giọng giả mới cần đo |
| End-to-end trên waveform (RawNet2, AASIST và bản nhẹ AASIST-L) | Học trực tiếp từ tín hiệu thô, graph attention giữa phổ và thời gian | Ứng viên chính cho trên thiết bị nhờ kích thước nhỏ; cần kiểm license trọng số công bố |
| Front-end tự giám sát (wav2vec 2.0 / XLS-R, WavLM) + back-end (AASIST hoặc lớp phân loại) | Biểu diễn học trước trên dữ liệu đa ngôn ngữ, tinh chỉnh cho anti-spoofing | Thường tổng quát hóa tốt hơn theo các công bố, nhưng nặng cho điện thoại; cân nhắc distillation; kiểm license mô hình nền |

Dữ liệu/benchmark tham chiếu: ASVspoof 2019 LA, ASVspoof 2021 (LA, DF), ASVspoof 5; bộ "in-the-wild" để thử tổng quát hóa. Chỉ số: EER, t-DCF/a-DCF. Lưu ý: các bộ này chủ yếu là tiếng Anh, giọng giả thế hệ cũ hơn công cụ hiện nay, và phần lớn không qua kênh thoại di động.

Kế hoạch đánh giá đề xuất (SM-030, trước mọi phát ngôn đối ngoại):
1. Rà license mã + trọng số + dữ liệu train của từng ứng viên (pháp chế xác nhận dùng thương mại).
2. Dựng bộ thử tiếng Việt: giọng thật có đồng ý (nhiều vùng miền, tuổi, giới) + giọng tổng hợp từ các công cụ TTS/voice-clone tiếng Việt phổ biến; mô phỏng kênh thoại (băng hẹp 8 kHz, codec, nhiễu, nén). Dữ liệu giọng nói thu thập phải theo đúng Nghị định 13/2023 (đồng ý, mục đích, thời hạn lưu, xóa).
3. Đo trên bộ tiếng Việt và trên tổng đài TTS hợp pháp (tỷ lệ báo nhầm), không chỉ trên ASVspoof.
4. Đo hiệu năng trên thiết bị tầm thấp.
5. Chỉ sau đó mới cập nhật trọng số `DEEPFAKE_SCORE`, ngưỡng hiển thị và câu chữ UI.

## 7. Việc mở

| Việc | Owner | Khi nào |
|---|---|---|
| Kết luận pháp lý Q-AI3 (phân tích audio cuộc gọi, giọng của người không đồng ý, dữ liệu sinh trắc) | PO + pháp chế | Trước khi bắt đầu SM-030 |
| Kiểm chứng khả thi truy cập audio cuộc gọi trên Android/iOS và phương án tích hợp đối tác | Backend + FE mobile | SM-030 |
| Wiring `detector.analyze()` vào `CallScreen`, đồng bộ ngưỡng model/UI, câu lý do theo `simulated` (mục 3, 4) | Backend (+ FE) | Sau demo |
| Đánh giá ứng viên theo mục 6 | Backend (AI owner) | SM-030 |
