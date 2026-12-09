import { useState } from 'react';
import { SCENARIO_IDS, maskIndicator, normalizeIndicator, redact, type IndicatorType, type ReportResult, type ScenarioId, type SignalBus } from '@scam-mesh/core';
import { TYPE_LABEL, scenarioName } from '../util/format.ts';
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

export function Report({ bus, prefill }: { bus: SignalBus; prefill: ReportPrefill }) {
  const [type, setType] = useState<IndicatorType>(prefill.type ?? 'phone');
  const [value, setValue] = useState(prefill.value ?? '');
  const [scenarioId, setScenarioId] = useState<ScenarioId | ''>(prefill.scenarioId ?? '');
  const [description, setDescription] = useState('');
  const [step, setStep] = useState<Step>('form');
  const [errors, setErrors] = useState<{ value?: string; scenario?: string; send?: string }>({});
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<ReportResult | null>(null);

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
      setResult(await bus.report({ type, value, scenarioId, description: description.trim() === '' ? undefined : description }));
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
        <button type="button" onClick={() => { setStep('form'); setValue(''); setDescription(''); setScenarioId(''); setResult(null); }} className="w-full rounded-xl border-2 border-slate-900 py-2.5 font-bold">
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
          </ul>
        </section>
        <section className="rounded-2xl border border-slate-300 bg-slate-50 p-3">
          <h2 className="text-sm font-bold uppercase tracking-wide text-slate-700">Không bao giờ chia sẻ</h2>
          <ul className="mt-1 list-inside list-disc text-[15px]">
            <li>Danh tính của bạn</li><li>Thiết bị của bạn</li><li>Vị trí của bạn</li><li>Nội dung mô tả của bạn</li>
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
      <p className="text-sm text-slate-600">Báo cáo sai sự thật có thể gây hại cho người khác.</p>
      {errors.send && <p role="alert" className="text-sm text-risk-high">{errors.send}</p>}
      <button type="button" disabled={!ready} onClick={preview} className="w-full rounded-xl bg-brand py-3 text-lg font-bold text-white disabled:opacity-50">Xem trước</button>
    </div>
  );
}
