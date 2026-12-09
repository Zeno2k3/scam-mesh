import { useState } from 'react';
import { BusError, normalizeIndicator, type IndicatorType, type LookupResult, type SignalBus } from '@scam-mesh/core';
import { RANGE_LABEL, TYPE_LABEL, clockTime, scenarioName } from '../util/format.ts';
import { AdviceList, RiskBadge } from './RiskBadge.tsx';

export const FIELD_ERROR = 'Giá trị không đúng định dạng. Kiểm tra lại số hoặc đường dẫn.';

export function validateValue(type: IndicatorType, value: string): string | null {
  try {
    normalizeIndicator(type, value);
    return null;
  } catch (e) {
    if (e instanceof BusError) return FIELD_ERROR;
    throw e;
  }
}

const PLACEHOLDER: Record<IndicatorType, string> = { phone: 'Ví dụ: 0912 345 678', bank: 'Số tài khoản', url: 'Ví dụ: ten-mien.example/duong-dan' };

export function TypePicker(props: { value: IndicatorType; onChange(t: IndicatorType): void }) {
  return (
    <div role="radiogroup" aria-label="Loại" className="grid grid-cols-3 gap-1 rounded-xl bg-slate-100 p-1">
      {(['phone', 'bank', 'url'] as const).map((t) => (
        <button
          key={t}
          type="button"
          role="radio"
          aria-checked={props.value === t}
          onClick={() => props.onChange(t)}
          className={`rounded-lg py-2 text-base font-semibold ${props.value === t ? 'bg-white shadow text-brand' : 'text-slate-600'}`}
        >
          {TYPE_LABEL[t]}
        </button>
      ))}
    </div>
  );
}

export function Lookup(props: { bus: SignalBus; onReport(prefill: { type: IndicatorType; value: string; scenarioId: LookupResult['scenarioId'] }): void }) {
  const [type, setType] = useState<IndicatorType>('phone');
  const [value, setValue] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ r: LookupResult; value: string } | null>(null);
  const [failed, setFailed] = useState(false);

  const submit = async () => {
    setFailed(false);
    const bad = validateValue(type, value);
    setError(bad);
    if (bad) return;
    setBusy(true);
    try {
      setResult({ r: await props.bus.lookup(type, value), value });
    } catch (e) {
      if (e instanceof BusError || (e && typeof e === 'object' && 'code' in e)) {
        const code = (e as { code: string }).code;
        if (code === 'INVALID_VALUE') setError(FIELD_ERROR);
        else setFailed(true);
      } else setFailed(true);
    } finally {
      setBusy(false);
    }
  };

  const r = result?.r;
  return (
    <div className="space-y-3 p-4">
      <h1 className="text-2xl font-bold">Tra cứu</h1>
      <p className="text-[15px] text-slate-600">Kiểm tra số điện thoại, số tài khoản hoặc link trước khi nghe máy, bấm link hay chuyển tiền.</p>
      <TypePicker value={type} onChange={(t) => { setType(t); setError(null); }} />
      <div>
        <input
          value={value}
          onChange={(e) => { setValue(e.target.value); setError(null); }}
          onKeyDown={(e) => e.key === 'Enter' && void submit()}
          inputMode={type === 'url' ? 'url' : 'numeric'}
          placeholder={PLACEHOLDER[type]}
          aria-label="Giá trị cần kiểm tra"
          aria-invalid={error !== null}
          className={`w-full rounded-xl border px-3 py-3 text-lg ${error ? 'border-risk-high' : 'border-slate-300'}`}
        />
        {error && <p role="alert" className="mt-1 text-sm text-risk-high">{error}</p>}
      </div>
      <button type="button" disabled={busy || value.trim() === ''} onClick={() => void submit()} className="w-full rounded-xl bg-brand py-3 text-lg font-bold text-white disabled:opacity-50">
        {busy ? 'Đang kiểm tra…' : 'Kiểm tra'}
      </button>
      {failed && <p role="alert" className="text-sm text-risk-high">Không kết nối được. Vui lòng thử lại.</p>}

      {r && result && (
        <section aria-label="Kết quả tra cứu" className={`space-y-3 rounded-2xl border p-4 ${r.level === 'HIGH_RISK' ? 'border-risk-high bg-risk-high-bg' : r.level === 'SUSPICIOUS' ? 'border-amber-300 bg-risk-warn-bg' : 'border-slate-200 bg-risk-none-bg'}`}>
          <div className="flex items-center justify-between">
            <RiskBadge level={r.level} />
            <span className="font-mono text-base">{r.masked}</span>
          </div>
          {r.level === 'UNKNOWN' ? (
            <p className="text-[15px]">Chưa có báo cáo nào. Điều này <b>không</b> có nghĩa là an toàn.</p>
          ) : (
            <>
              <p className="text-[15px]">Được cộng đồng báo cáo có dấu hiệu lừa đảo — <b>{scenarioName(r.scenarioId)}</b>.</p>
              <dl className="grid grid-cols-2 gap-2 text-sm">
                <div><dt className="text-slate-500">Số báo cáo</dt><dd className="font-semibold">{RANGE_LABEL[r.reportCount]}</dd></div>
                <div><dt className="text-slate-500">Báo cáo gần nhất</dt><dd className="font-semibold">{r.lastReportedAt ? clockTime(r.lastReportedAt) : '—'}</dd></div>
              </dl>
            </>
          )}
          <div>
            <h2 className="mb-1.5 text-sm font-bold uppercase tracking-wide text-slate-600">Nên làm</h2>
            <AdviceList advice={r.advice} />
          </div>
          <button type="button" onClick={() => props.onReport({ type: r.type, value: result.value, scenarioId: r.scenarioId })} className="w-full rounded-xl border-2 border-slate-900 py-2.5 text-base font-bold">
            Báo cáo giá trị này
          </button>
        </section>
      )}
    </div>
  );
}
