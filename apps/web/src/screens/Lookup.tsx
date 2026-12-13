import { useState } from 'react';
import { useBackHandler } from '../phone/back.ts';
import { linkSigns, phoneSigns, hostOf, type Sign } from '../lookup/signals.ts';
import { parseQrPayload, type QrContent } from '../lookup/qrParse.ts';
import { CHANNEL_LABEL, SIGN_LABEL } from '../util/evidence.ts';
import { QrScan } from './QrScan.tsx';
import { BankPicker } from './BankPicker.tsx';
import { BANK_LIST } from '../lookup/banks.ts';
import { BusError, normalizeIndicator, type IndicatorType, type LookupResult, type SignalBus } from '@scam-mesh/core';
import { RANGE_LABEL, TYPE_LABEL, clockTime, scenarioName } from '../util/format.ts';
import { AdviceList, RiskBadge } from './RiskBadge.tsx';

export const FIELD_ERROR = 'Giá trị không đúng định dạng. Kiểm tra lại số hoặc đường dẫn.';

const TYPE_ERROR: Record<IndicatorType, string> = {
  phone: 'Số điện thoại không hợp lệ. Số di động Việt Nam gồm 10 số, bắt đầu 03, 05, 07, 08 hoặc 09 (hoặc +84 và 9 số). Số bàn có mã vùng 02x. Số nước ngoài cần có +mã quốc gia.',
  bank: 'Số tài khoản không hợp lệ. Số tài khoản ngân hàng gồm 8–19 chữ số, không có chữ cái hay ký tự khác.',
  url: FIELD_ERROR,
};

export function validateValue(type: IndicatorType, value: string): string | null {
  try {
    normalizeIndicator(type, value);
    return null;
  } catch (e) {
    if (e instanceof BusError) return TYPE_ERROR[type];
    throw e;
  }
}

const PLACEHOLDER: Record<IndicatorType, string> = { phone: 'Nhập số điện thoại, ví dụ 09x xxx xxxx', bank: 'Số tài khoản', url: 'Ví dụ: ten-mien.example/duong-dan' };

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

type Mode = IndicatorType | 'qr';
const MODES: { id: Mode; label: string }[] = [
  { id: 'phone', label: 'SĐT' },
  { id: 'bank', label: 'STK' },
  { id: 'url', label: 'Link' },
  { id: 'qr', label: 'QR' },
];

interface Shown { r: LookupResult; value: string; qr: QrContent | null; signs: Sign[] }

export function Lookup(props: { bus: SignalBus; onReport(prefill: { type: IndicatorType; value: string; scenarioId: LookupResult['scenarioId'] }): void }) {
  const [mode, setMode] = useState<Mode>('phone');
  const [value, setValue] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<Shown | null>(null);
  const [qrText, setQrText] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const [bankBin, setBankBin] = useState('');
  const [holder, setHolder] = useState('');
  const [holderError, setHolderError] = useState<string | null>(null);

  const type: IndicatorType = mode === 'qr' ? 'url' : mode;

  // Back steps from a result / scanned code to the input before leaving the app.
  useBackHandler(() => {
    if (result || qrText) {
      setResult(null);
      setQrText(null);
      return true;
    }
    return false;
  });

  const run = async (t: IndicatorType, v: string, qr: QrContent | null) => {
    setFailed(false);
    const bad = validateValue(t, v);
    setError(bad);
    if (bad) return;
    setBusy(true);
    try {
      const r = await props.bus.lookup(t, v);
      const signs = t === 'url' ? linkSigns(v) : t === 'phone' ? phoneSigns(v) : [];
      setResult({ r, value: v, qr, signs });
    } catch (e) {
      const code = e && typeof e === 'object' && 'code' in e ? (e as { code: string }).code : '';
      if (code === 'INVALID_VALUE') setError(FIELD_ERROR);
      else setFailed(true);
    } finally {
      setBusy(false);
    }
  };

  const clearAll = () => {
    setValue('');
    setError(null);
    setResult(null);
    setQrText(null);
    setBankBin('');
    setHolder('');
    setHolderError(null);
    setFailed(false);
  };

  const submit = () => {
    setResult(null);
    if (mode === 'bank') {
      if (!bankBin) return setError('Chọn ngân hàng của tài khoản.');
      if (holder.trim() !== '' && !/^[\p{L}\s.'-]{2,60}$/u.test(holder.trim())) return setHolderError('Tên chủ tài khoản chỉ gồm chữ cái và dấu cách, tối đa 60 ký tự.');
      setHolderError(null);
    }
    void run(type, value, null);
  };

  const onQrText = (text: string) => {
    setQrText(text);
    setResult(null);
    setError(null);
    const q = parseQrPayload(text);
    if (q.kind === 'url') void run('url', q.url, q);
    else if (q.kind === 'vietqr') void run('bank', q.account, q);
    else if (q.kind === 'phone') void run('phone', q.phone, q);
  };

  const qr = qrText ? parseQrPayload(qrText) : null;
  const r = result?.r;
  const ev = r?.evidence;
  return (
    <div className="space-y-3 p-4">
      <h1 className="text-2xl font-bold">Tra cứu</h1>
      <section aria-label="Nhập để tra cứu" className="sm-card space-y-3 p-4">
      <div role="radiogroup" aria-label="Loại" className="grid grid-cols-4 gap-1 rounded-xl bg-slate-100 p-1">
        {MODES.map((m) => (
          <button key={m.id} type="button" role="radio" aria-checked={mode === m.id} onClick={() => { setMode(m.id); clearAll(); }} className={`rounded-lg py-2 text-base font-semibold ${mode === m.id ? 'bg-white shadow text-brand' : 'text-slate-600'}`}>
            {m.label}
          </button>
        ))}
      </div>

      {mode === 'qr' ? (
        <>
          {!qrText && <QrScan onText={onQrText} />}
          {qr && <QrCard q={qr} />}
        </>
      ) : (
        <>
          <p className="text-[15px] text-slate-600">Kiểm tra số điện thoại, số tài khoản hoặc link trước khi nghe máy, bấm link hay chuyển tiền.</p>
          {mode === 'bank' && (
            <div className="space-y-2">
              <h2 className="text-sm font-bold uppercase tracking-wide text-slate-600">Ngân hàng</h2>
              <BankPicker value={bankBin} onChange={(v) => { setBankBin(v); setError(null); setResult(null); }} />
            </div>
          )}
          <div>
            {mode === 'bank' && <label htmlFor="acct" className="mb-1 block text-sm font-bold uppercase tracking-wide text-slate-600">Số tài khoản</label>}
            <input
              id="acct"
              value={value}
              onChange={(e) => { setValue(e.target.value); setError(null); }}
              onKeyDown={(e) => e.key === 'Enter' && submit()}
              inputMode={type === 'url' ? 'url' : 'numeric'}
              placeholder={PLACEHOLDER[type]}
              aria-label={mode === 'bank' ? undefined : 'Giá trị cần kiểm tra'}
              aria-invalid={error !== null}
              className={`w-full rounded-xl border px-3 py-3 text-lg ${error ? 'border-risk-high' : 'border-slate-300'}`}
            />
            {error && <p role="alert" className="mt-1 text-sm text-risk-high">{error}</p>}
          </div>
          {mode === 'bank' && (
            <div>
              <label htmlFor="holder" className="mb-1 block text-sm font-bold uppercase tracking-wide text-slate-600">Tên chủ tài khoản (nếu có)</label>
              <input id="holder" value={holder} onChange={(e) => { setHolder(e.target.value); setHolderError(null); }} aria-invalid={holderError !== null} placeholder="Ví dụ: NGUYEN VAN A" className={`w-full rounded-xl border px-3 py-3 text-lg ${holderError ? 'border-risk-high' : 'border-slate-300'}`} />
              {holderError && <p role="alert" className="mt-1 text-sm text-risk-high">{holderError}</p>}
              <p className="mt-1 text-sm text-slate-500">Tên người nhận được cung cấp cho bạn. Không gửi đi đâu, chỉ để bạn đối chiếu bên dưới.</p>
            </div>
          )}
          <button type="button" disabled={busy || value.trim() === '' || (mode === 'bank' && !bankBin)} onClick={submit} className="w-full rounded-xl bg-brand py-3 text-lg font-bold text-white disabled:opacity-50">
            {busy ? 'Đang kiểm tra…' : 'Kiểm tra'}
          </button>
        </>
      )}
      </section>
      {mode === 'qr' && error && <p role="alert" className="text-sm text-risk-high">{error}</p>}
      {mode === 'qr' && busy && <p className="text-sm text-slate-600">Đang kiểm tra…</p>}
      {failed && <p role="alert" className="text-sm text-risk-high">Không kết nối được. Vui lòng thử lại.</p>}
      {mode === 'qr' && qrText && (
        <button type="button" onClick={() => { setQrText(null); setResult(null); setError(null); }} className="w-full rounded-xl border-2 border-slate-300 py-2.5 font-bold">Quét mã khác</button>
      )}

      {r && result && (
        <section aria-label="Kết quả tra cứu" className={`space-y-3 rounded-2xl border border-l-8 p-4 shadow-sm ${r.level === 'HIGH_RISK' ? 'border-risk-high bg-risk-high-bg' : r.level === 'SUSPICIOUS' ? 'border-amber-400 bg-risk-warn-bg' : 'border-slate-300 bg-white'}`}>
          <div className="flex items-center justify-between">
            <RiskBadge level={r.level} />
            <span className="font-mono text-lg font-bold">{r.masked}</span>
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
          {ev && (
            <div aria-label="Bằng chứng từ báo cáo" className="rounded-xl bg-white/70 p-3 text-sm">
              <h2 className="mb-1 font-bold uppercase tracking-wide text-slate-600">Bằng chứng người báo cáo chia sẻ</h2>
              <p>{ev.reportsWithEvidence} báo cáo có kèm bằng chứng{ev.lossReports > 0 ? `, ${ev.lossReports} người cho biết đã mất tiền` : ''}{ev.attachments > 0 ? `, ${ev.attachments} ảnh chụp (demo không lưu ảnh)` : ''}.</p>
              {ev.channels.length > 0 && <p className="mt-1">Kênh tiếp cận: {ev.channels.map((c) => `${CHANNEL_LABEL[c.channel]} (${c.count})`).join(', ')}</p>}
              {ev.signs.length > 0 && (
                <ul className="mt-1.5 flex flex-wrap gap-1.5" aria-label="Dấu hiệu được nêu">
                  {ev.signs.map((s) => <li key={s.sign} className="rounded-full bg-slate-200 px-2.5 py-0.5">{SIGN_LABEL[s.sign]} · {s.count}</li>)}
                </ul>
              )}
              {ev.excerpts.length > 0 && (
                <ul className="mt-2 space-y-1">
                  {ev.excerpts.map((x, i) => <li key={i} className="rounded-lg border border-slate-200 bg-white p-2 italic">“{x}”</li>)}
                </ul>
              )}
            </div>
          )}
          <TechSigns r={r} signs={result.signs} qr={result.qr} bank={mode === 'bank' ? { name: BANK_LIST.find((x) => x.bin === bankBin)?.name ?? '', holder: holder.trim().toUpperCase() } : null} />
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

function QrCard({ q }: { q: QrContent }) {
  return (
    <section aria-label="Nội dung mã QR" className="space-y-1 rounded-2xl border border-slate-300 bg-slate-50 p-3 text-[15px]">
      <h2 className="text-sm font-bold uppercase tracking-wide text-slate-600">Mã QR chứa</h2>
      {q.kind === 'url' && (
        <>
          <p>Một <b>đường dẫn</b>. Đích đến: <span className="break-all font-mono">{hostOf(q.url) ?? q.url}</span></p>
          <p className="text-sm text-slate-600">Ứng dụng không tự mở link này.</p>
        </>
      )}
      {q.kind === 'vietqr' && (
        <>
          <p>Một mã <b>chuyển khoản VietQR</b>.</p>
          <dl className="grid grid-cols-2 gap-x-2 gap-y-1 text-sm">
            <dt className="text-slate-500">Ngân hàng</dt><dd className="font-semibold">{q.bank ?? `Mã ${q.bin}`}</dd>
            <dt className="text-slate-500">Số tài khoản</dt><dd className="font-mono font-semibold">{q.account}</dd>
            {q.holder && (<><dt className="text-slate-500">Tên ghi trong mã</dt><dd className="font-semibold">{q.holder}</dd></>)}
            {q.amount && (<><dt className="text-slate-500">Số tiền</dt><dd className="font-semibold">{Number(q.amount).toLocaleString('vi-VN')} đ</dd></>)}
            {q.purpose && (<><dt className="text-slate-500">Nội dung</dt><dd className="font-semibold">{q.purpose}</dd></>)}
          </dl>
          {!q.crcOk && <p role="alert" className="rounded-lg bg-risk-warn-bg p-2 text-sm">Mã kiểm tra (CRC) của QR không khớp: mã có thể đã bị sửa hoặc dán đè. Đừng chuyển tiền.</p>}
          <p className="text-sm text-slate-600">Tên ghi trong mã do người tạo mã tự đặt, có thể sai. Hãy đối chiếu tên chủ tài khoản hiện trên app ngân hàng trước khi xác nhận.</p>
        </>
      )}
      {q.kind === 'phone' && <p>Một <b>số điện thoại</b>: <span className="font-mono">{q.phone}</span></p>}
      {q.kind === 'text' && <p>Chỉ là văn bản, không phải đường dẫn, số điện thoại hay tài khoản nên không có gì để tra cứu. <span className="break-all text-sm text-slate-600">({q.text.length > 80 ? q.text.slice(0, 80) + '…' : q.text})</span></p>}
    </section>
  );
}

function TechSigns({ r, signs, qr, bank }: { r: LookupResult; signs: Sign[]; qr: QrContent | null; bank: { name: string; holder: string } | null }) {
  if (r.type === 'bank') {
    return (
      <div className="rounded-xl bg-white/70 p-3 text-sm">
        <h2 className="mb-1 font-bold uppercase tracking-wide text-slate-600">Lưu ý với số tài khoản</h2>
        <ul className="list-inside list-disc space-y-0.5">
          {bank && <li>Bạn tra: <b>{bank.name}</b>{bank.holder ? <> · chủ tài khoản <b>{bank.holder}</b></> : null}. Khi chuyển, tên hiện trên app ngân hàng phải <b>khớp</b> với tên này; nếu khác, dừng lại.</li>}
          <li>Tra cứu theo số tài khoản, <b>chưa phân biệt ngân hàng</b>{qr?.kind === 'vietqr' && qr.bank ? ` (mã này thuộc ${qr.bank})` : ''}.</li>
          <li>Trước khi chuyển, đối chiếu tên chủ tài khoản trên app ngân hàng với người bạn định trả.</li>
          <li>Chưa có báo cáo không có nghĩa là an toàn.</li>
        </ul>
      </div>
    );
  }
  return (
    <div className="rounded-xl bg-white/70 p-3 text-sm">
      <h2 className="mb-1 font-bold uppercase tracking-wide text-slate-600">Dấu hiệu kỹ thuật (máy tự kiểm tra)</h2>
      {signs.length === 0 ? (
        <p>Chưa thấy dấu hiệu kỹ thuật bất thường. Điều này <b>không</b> có nghĩa là an toàn.</p>
      ) : (
        <ul className="list-inside list-disc space-y-0.5">{signs.map((s) => <li key={s.id}>{s.text}</li>)}</ul>
      )}
      <p className="mt-1 text-slate-500">Chỉ là gợi ý từ cách viết {r.type === 'url' ? 'đường dẫn' : 'số'}, không thay thế báo cáo của cộng đồng.</p>
    </div>
  );
}
