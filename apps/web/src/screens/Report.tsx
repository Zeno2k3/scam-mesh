import { useEffect, useRef, useState } from 'react';
import { EVIDENCE_CHANNELS, EVIDENCE_LOSS, EVIDENCE_SIGNS, EVIDENCE_WHEN, SCENARIO_IDS, maskIndicator, normalizeIndicator, redact, type EvidenceChannel, type EvidenceLoss, type EvidenceSign, type EvidenceWhen, type ReportEvidence, type IndicatorType, type ReportResult, type ScenarioId, type SignalBus } from '@scam-mesh/core';
import { TYPE_LABEL, scenarioName } from '../util/format.ts';
import { CHANNEL_LABEL, LOSS_LABEL, SIGN_LABEL, WHEN_LABEL } from '../util/evidence.ts';
import { useBackHandler } from '../phone/back.ts';
import { TypePicker, FIELD_ERROR, validateValue } from './Lookup.tsx';
import { RiskBadge } from './RiskBadge.tsx';

export interface ReportPrefill {
  type?: IndicatorType;
  value?: string;
  scenarioId?: ScenarioId | null;
  /** Masked number of the call being reported: the typed number must match it (the bus never carries the raw number). */
  expectedMask?: string;
}

type Step = 'form' | 'preview' | 'thanks';

const MAX_SHOTS = 3;
const MAX_EXCERPT = 280;

interface Shot { name: string; url: string }

const chip = (on: boolean) => `rounded-full border px-3 py-1.5 text-sm font-semibold ${on ? 'border-brand bg-brand text-white' : 'border-slate-300 bg-white text-slate-700'}`;

export function Report({ bus, prefill }: { bus: SignalBus; prefill: ReportPrefill }) {
  const [type, setType] = useState<IndicatorType>(prefill.type ?? 'phone');
  const [value, setValue] = useState(prefill.value ?? '');
  const [scenarioId, setScenarioId] = useState<ScenarioId | ''>(prefill.scenarioId ?? '');
  const [description, setDescription] = useState('');
  const [step, setStep] = useState<Step>('form');
  const [errors, setErrors] = useState<{ value?: string; scenario?: string; send?: string }>({});
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<ReportResult | null>(null);
  const [channel, setChannel] = useState<EvidenceChannel | ''>('');
  const [when, setWhen] = useState<EvidenceWhen | ''>('');
  const [loss, setLoss] = useState<EvidenceLoss | ''>('');
  const [signs, setSigns] = useState<EvidenceSign[]>([]);
  const [excerpt, setExcerpt] = useState('');
  const [shots, setShots] = useState<Shot[]>([]);
  const [evOpen, setEvOpen] = useState(false);

  // Thumbnails are local object URLs only; the demo never uploads the pictures. Revoke only on unmount, not on every change.
  const shotsRef = useRef<Shot[]>([]);
  useEffect(() => {
    shotsRef.current = shots;
  });
  useEffect(() => () => shotsRef.current.forEach((s) => URL.revokeObjectURL(s.url)), []);

  const resetForm = () => {
    setStep('form'); setValue(''); setDescription(''); setScenarioId(''); setResult(null);
    setChannel(''); setWhen(''); setLoss(''); setSigns([]); setExcerpt(''); setShots([]);
  };

  useBackHandler(() => {
    if (step === 'preview') {
      setStep('form');
      return true;
    }
    if (step === 'thanks') {
      resetForm();
      return true;
    }
    return false;
  });

  const evidence = (): ReportEvidence | undefined => {
    const e: ReportEvidence = {};
    if (channel) e.channel = channel;
    if (when) e.when = when;
    if (loss) e.loss = loss;
    if (signs.length) e.signs = signs;
    if (excerpt.trim()) e.excerpt = excerpt.trim();
    if (shots.length) e.attachments = shots.length;
    return Object.keys(e).length ? e : undefined;
  };
  const toggleSign = (s: EvidenceSign) => setSigns((x) => (x.includes(s) ? x.filter((y) => y !== s) : [...x, s]));
  const addShots = (files: FileList | null) => {
    if (!files) return;
    const room = MAX_SHOTS - shots.length;
    const added = Array.from(files).filter((f) => f.type.startsWith('image/')).slice(0, room).map((f) => ({ name: f.name, url: URL.createObjectURL(f) }));
    setShots((x) => [...x, ...added]);
  };

  const ready = value.trim() !== '' && scenarioId !== '';

  const preview = () => {
    const next: typeof errors = {};
    if (scenarioId === '') next.scenario = 'Chọn một kịch bản.';
    const bad = validateValue(type, value);
    if (bad) next.value = bad;
    else if (prefill.expectedMask && maskIndicator(type, normalizeIndicator(type, value)) !== prefill.expectedMask) {
      next.value = 'Số vừa nhập không khớp số của cuộc gọi vừa rồi.';
    }
    setErrors(next);
    if (Object.keys(next).length === 0) setStep('preview');
  };

  const send = async () => {
    if (scenarioId === '') return;
    setBusy(true);
    try {
      setResult(await bus.report({ type, value, scenarioId, description: description.trim() === '' ? undefined : description, evidence: evidence() }));
      setStep('thanks');
    } catch (e) {
      const code = (e as { code?: string }).code;
      if (code === 'INVALID_VALUE') { setErrors({ value: FIELD_ERROR }); setStep('form'); }
      else if (code === 'INVALID_INPUT') { setErrors({ send: 'Thông tin chưa hợp lệ, kiểm tra lại.' }); setStep('form'); }
      else setErrors({ send: 'Không gửi được. Vui lòng thử lại.' });
    } finally {
      setBusy(false);
    }
  };

  if (step === 'thanks' && result) {
    return (
      <div className="space-y-3 p-4">
        <h1 className="text-2xl font-bold">Cảm ơn bạn</h1>
        {result.status === 'duplicate' ? (
          <p className="rounded-xl bg-risk-warn-bg p-3 text-[15px]">Bạn đã báo cáo giá trị này. Số báo cáo độc lập không tăng.</p>
        ) : (
          <p className="text-[15px]">Báo cáo của bạn đã được ghi nhận ẩn danh.</p>
        )}
        <div className="flex items-center justify-between rounded-2xl border border-slate-200 p-3">
          <span className="font-mono">{result.masked}</span>
          <RiskBadge level={result.level} />
        </div>
        {result.status === 'accepted' && <p className="text-[15px]">Đã cảnh báo <b>{result.notifiedDevices}</b> thiết bị đang trực tuyến.</p>}
        <button type="button" onClick={resetForm} className="w-full rounded-xl border-2 border-slate-900 py-2.5 font-bold">
          Báo cáo giá trị khác
        </button>
      </div>
    );
  }

  if (step === 'preview') {
    const masked = maskIndicator(type, normalizeIndicator(type, value));
    return (
      <div className="space-y-3 p-4">
        <h1 className="text-2xl font-bold">Xem trước</h1>
        <section className="rounded-2xl border border-green-300 bg-green-50 p-3">
          <h2 className="text-sm font-bold uppercase tracking-wide text-green-800">Được chia sẻ với cộng đồng</h2>
          <ul className="mt-1 space-y-0.5 text-[15px]">
            <li>Loại: {TYPE_LABEL[type]}</li>
            <li>Giá trị đã che: <span className="font-mono">{masked}</span></li>
            <li>Kịch bản: {scenarioName(scenarioId === '' ? null : scenarioId)}</li>
            {channel && <li>Kênh tiếp cận: {CHANNEL_LABEL[channel]}</li>}
            {when && <li>Thời điểm: {WHEN_LABEL[when]}</li>}
            {loss && <li>Thiệt hại: {LOSS_LABEL[loss]} (không hiển thị số tiền)</li>}
            {signs.length > 0 && <li>Dấu hiệu: {signs.map((s) => SIGN_LABEL[s]).join(', ')}</li>}
            {excerpt.trim() !== '' && <li>Trích đoạn (đã ẩn thông tin nhạy cảm): “{redact(excerpt.trim()).slice(0, MAX_EXCERPT)}”</li>}
            {shots.length > 0 && <li>{shots.length} ảnh chụp: chỉ ghi số lượng, demo không tải ảnh lên</li>}
          </ul>
        </section>
        <section className="rounded-2xl border border-slate-300 bg-slate-50 p-3">
          <h2 className="text-sm font-bold uppercase tracking-wide text-slate-700">Không bao giờ chia sẻ</h2>
          <ul className="mt-1 list-inside list-disc text-[15px]">
            <li>Danh tính của bạn</li><li>Thiết bị của bạn</li><li>Vị trí của bạn</li><li>Nội dung mô tả của bạn</li>{shots.length > 0 && <li>Nội dung ảnh chụp</li>}
          </ul>
          {description.trim() !== '' && (
            <p className="mt-2 rounded-lg bg-white p-2 text-sm text-slate-600">Mô tả (đã ẩn thông tin, không hiển thị cho người khác): {redact(description)}</p>
          )}
        </section>
        {errors.send && <p role="alert" className="text-sm text-risk-high">{errors.send}</p>}
        <div className="grid grid-cols-2 gap-2">
          <button type="button" onClick={() => setStep('form')} className="rounded-xl border-2 border-slate-300 py-3 font-bold">Sửa</button>
          <button type="button" disabled={busy} onClick={() => void send()} className="rounded-xl bg-risk-high py-3 font-bold text-white disabled:opacity-50">
            {busy ? 'Đang gửi…' : 'Gửi báo cáo'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3 p-4">
      <h1 className="text-2xl font-bold">Báo cáo</h1>
      {prefill.expectedMask && <p className="rounded-xl bg-risk-warn-bg p-2 text-sm">Số vừa gọi: <span className="font-mono font-bold">{prefill.expectedMask}</span>. Nhập lại số để xác nhận.</p>}
      <section aria-label="Thông tin cần báo cáo" className="sm-card space-y-3 p-4">
      <TypePicker value={type} onChange={(t) => { setType(t); setErrors({}); }} />
      <div>
        <input value={value} onChange={(e) => { setValue(e.target.value); setErrors((x) => ({ ...x, value: undefined })); }} aria-label="Giá trị cần báo cáo" aria-invalid={!!errors.value} placeholder="SĐT, STK hoặc link" className={`w-full rounded-xl border px-3 py-3 text-lg ${errors.value ? 'border-risk-high' : 'border-slate-300'}`} />
        {errors.value && <p role="alert" className="mt-1 text-sm text-risk-high">{errors.value}</p>}
      </div>
      <div>
        <select value={scenarioId} onChange={(e) => { setScenarioId(e.target.value as ScenarioId | ''); setErrors((x) => ({ ...x, scenario: undefined })); }} aria-label="Kịch bản" className={`w-full rounded-xl border bg-white px-3 py-3 text-base ${errors.scenario ? 'border-risk-high' : 'border-slate-300'}`}>
          <option value="">Chọn kịch bản…</option>
          {SCENARIO_IDS.map((id) => <option key={id} value={id}>{scenarioName(id)}</option>)}
        </select>
        {errors.scenario && <p role="alert" className="mt-1 text-sm text-risk-high">{errors.scenario}</p>}
      </div>
      <div>
        <textarea value={description} maxLength={500} onChange={(e) => setDescription(e.target.value)} aria-label="Mô tả (tùy chọn)" placeholder="Mô tả ngắn (tùy chọn)" rows={3} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-base" />
        <div className="text-right text-sm text-slate-500">{description.length}/500</div>
      </div>
      </section>
      <section aria-label="Bằng chứng (tùy chọn)" className="sm-card p-4">
        <button type="button" aria-expanded={evOpen} onClick={() => setEvOpen((o) => !o)} className="flex min-h-11 w-full items-center justify-between gap-2 text-left">
          <span>
            <span className="block text-base font-bold">Bằng chứng (tùy chọn)</span>
            <span className="block text-sm text-slate-600">Càng cụ thể, báo cáo càng đáng tin. Chỉ tóm tắt được chia sẻ, không kèm danh tính.</span>
          </span>
          <span aria-hidden className="text-xl text-brand">{evOpen ? '−' : '+'}</span>
        </button>
        {evOpen && <div className="space-y-3 pt-3">
        <fieldset>
          <legend className="mb-1 text-sm font-semibold">Bị tiếp cận qua</legend>
          <div className="flex flex-wrap gap-1.5">
            {EVIDENCE_CHANNELS.map((c) => <button key={c} type="button" aria-pressed={channel === c} onClick={() => setChannel(channel === c ? '' : c)} className={chip(channel === c)}>{CHANNEL_LABEL[c]}</button>)}
          </div>
        </fieldset>
        <fieldset>
          <legend className="mb-1 text-sm font-semibold">Khi nào</legend>
          <div className="flex flex-wrap gap-1.5">
            {EVIDENCE_WHEN.map((w) => <button key={w} type="button" aria-pressed={when === w} onClick={() => setWhen(when === w ? '' : w)} className={chip(when === w)}>{WHEN_LABEL[w]}</button>)}
          </div>
        </fieldset>
        <fieldset>
          <legend className="mb-1 text-sm font-semibold">Thiệt hại</legend>
          <div className="flex flex-wrap gap-1.5">
            {EVIDENCE_LOSS.map((l) => <button key={l} type="button" aria-pressed={loss === l} onClick={() => setLoss(loss === l ? '' : l)} className={chip(loss === l)}>{LOSS_LABEL[l]}</button>)}
          </div>
        </fieldset>
        <fieldset>
          <legend className="mb-1 text-sm font-semibold">Dấu hiệu bạn gặp</legend>
          <div className="flex flex-wrap gap-1.5">
            {EVIDENCE_SIGNS.map((s) => <button key={s} type="button" aria-pressed={signs.includes(s)} onClick={() => toggleSign(s)} className={chip(signs.includes(s))}>{SIGN_LABEL[s]}</button>)}
          </div>
        </fieldset>
        <div>
          <textarea value={excerpt} maxLength={MAX_EXCERPT} onChange={(e) => setExcerpt(e.target.value)} aria-label="Trích đoạn tin nhắn hoặc lời thoại" placeholder="Dán đoạn tin nhắn hoặc lời thoại lừa đảo (tùy chọn)" rows={3} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-base" />
          <div className="flex justify-between text-sm text-slate-500"><span>SĐT, STK, email, link được tự động che. Tên và địa chỉ thì không, hãy tự xóa.</span><span>{excerpt.length}/{MAX_EXCERPT}</span></div>
        </div>
        <div>
          <label className={`relative block cursor-pointer rounded-xl border-2 border-dashed border-slate-300 py-2.5 text-center text-sm font-semibold ${shots.length >= MAX_SHOTS ? 'opacity-50' : ''}`}>
            🖼️ Thêm ảnh chụp màn hình ({shots.length}/{MAX_SHOTS})
            <input type="file" accept="image/*" multiple disabled={shots.length >= MAX_SHOTS} className="sr-only" aria-label="Thêm ảnh chụp màn hình" onChange={(e) => { addShots(e.target.files); e.target.value = ''; }} />
          </label>
          <p className="mt-1 text-sm text-slate-500">Bản demo chỉ đếm số ảnh, không tải ảnh lên. Hãy tự giữ ảnh gốc để trình báo công an khi cần.</p>
          {shots.length > 0 && (
            <ul className="mt-2 flex gap-2">
              {shots.map((s, i) => (
                <li key={s.url} className="relative">
                  <img src={s.url} alt={`Ảnh chụp ${i + 1}`} className="h-16 w-16 rounded-lg border border-slate-300 object-cover" />
                  <button type="button" aria-label={`Bỏ ảnh ${i + 1}`} onClick={() => { URL.revokeObjectURL(s.url); setShots((x) => x.filter((y) => y !== s)); }} className="absolute -right-1.5 -top-1.5 h-6 w-6 rounded-full bg-slate-800 text-sm text-white">✕</button>
                </li>
              ))}
            </ul>
          )}
        </div>
        </div>}
      </section>
      <p className="text-sm text-slate-600">Báo cáo sai sự thật có thể gây hại cho người khác.</p>
      {errors.send && <p role="alert" className="text-sm text-risk-high">{errors.send}</p>}
      <button type="button" disabled={!ready} onClick={preview} className="w-full rounded-xl bg-brand py-3 text-lg font-bold text-white disabled:opacity-50">Xem trước</button>
    </div>
  );
}
