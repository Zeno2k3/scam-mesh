import { useEffect, useState } from 'react';
import type { SignalBus } from '@scam-mesh/core';
import { HARMLESS_SCRIPT, SCAM_SCRIPT } from './behavior/model.ts';

/** Minimal hidden demo control page (?view=control). Full version (SM-049 AC5/AC6, AI buttons) is E5. */
export function ControlPage({ bus }: { bus: SignalBus }) {
  const [target, setTarget] = useState('B');
  const [phones, setPhones] = useState<number | null>(null);
  const [log, setLog] = useState<string[]>([]);
  // Call whose signals the "next signal" buttons feed, and how far each script has played.
  const [call, setCall] = useState<{ callId: string; target: string } | null>(null);
  const [script, setScript] = useState<{ kind: 'scam' | 'harmless'; next: number }>({ kind: 'scam', next: 0 });

  useEffect(() => bus.subscribe((e) => e.type === 'presence' && setPhones(e.phones)), [bus]);

  const run = async (name: string, fn: () => Promise<unknown>) => {
    try {
      await fn();
      setLog((l) => [`${new Date().toLocaleTimeString('vi-VN')} ${name}: xong`, ...l].slice(0, 8));
    } catch (e) {
      setLog((l) => [`${new Date().toLocaleTimeString('vi-VN')} ${name}: lỗi ${(e as { code?: string }).code ?? ''}`, ...l].slice(0, 8));
    }
  };
  const callFrom = (caller: 'X' | 'W') =>
    run(`Gọi từ SỐ-${caller}`, async () => {
      const r = await bus.demo.call(target, caller);
      setCall({ callId: r.callId, target });
      setScript((p) => ({ ...p, next: 0 }));
    });
  const nextSignal = (kind: 'scam' | 'harmless') =>
    run('Tín hiệu tiếp theo', async () => {
      if (!call) throw new Error('no call');
      const codes = kind === 'scam' ? SCAM_SCRIPT : HARMLESS_SCRIPT;
      const i = script.kind === kind ? script.next : 0;
      const code = codes[i];
      if (!code) return;
      await bus.demo.signal(call.target, { callId: call.callId, code });
      setScript({ kind, next: i + 1 });
    });
  const btn = 'rounded-lg bg-slate-700 px-4 py-3 text-left text-base font-semibold text-white hover:bg-slate-600';

  return (
    <div className="mx-auto h-full max-w-md space-y-3 overflow-y-auto p-5 text-slate-100">
      <h1 className="text-xl font-bold">Điều khiển demo</h1>
      <p className="text-sm text-slate-400">Điện thoại đang mở: {phones ?? '—'}</p>
      <label className="block text-sm">
        Máy nhận cuộc gọi (slot)
        <input value={target} onChange={(e) => setTarget(e.target.value)} className="mt-1 block w-full rounded bg-slate-800 px-3 py-2" />
      </label>
      <div className="grid gap-2">
        <button type="button" className={btn} onClick={() => void run('Reset', () => bus.demo.reset())}>Reset</button>
        <button type="button" className={btn} onClick={() => void run('Mô phỏng báo cáo SỐ-X', () => bus.demo.simulateReport('X'))}>Mô phỏng 1 báo cáo cộng đồng cho SỐ-X</button>
        <button type="button" className={btn} onClick={() => void callFrom('X')}>Gọi tới máy {target} từ SỐ-X</button>
        <button type="button" className={btn} onClick={() => void callFrom('W')}>Gọi tới máy {target} từ SỐ-W</button>
        <p className="pt-2 text-sm text-slate-400">Tín hiệu cuộc gọi (mô phỏng) — máy nhận phải đã bấm Nghe{call ? '' : ' (chưa có cuộc gọi: bấm gọi từ SỐ-W trước)'}</p>
        <button type="button" disabled={!call} className={`${btn} disabled:opacity-40`} onClick={() => void nextSignal('scam')}>Kịch bản lừa đảo: tín hiệu tiếp theo ({script.kind === 'scam' ? script.next : 0}/{SCAM_SCRIPT.length})</button>
        <button type="button" disabled={!call} className={`${btn} disabled:opacity-40`} onClick={() => void nextSignal('harmless')}>Kịch bản vô hại: tín hiệu tiếp theo ({script.kind === 'harmless' ? script.next : 0}/{HARMLESS_SCRIPT.length})</button>
      </div>
      <ul className="space-y-1 text-sm text-slate-300">{log.map((l) => <li key={l}>{l}</li>)}</ul>
    </div>
  );
}
