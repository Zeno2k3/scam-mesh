import { useEffect, useState } from 'react';
import type { SignalBus } from '@scam-mesh/core';

/** Minimal hidden demo control page (?view=control). Full version (SM-049 AC5/AC6, AI buttons) is E5. */
export function ControlPage({ bus }: { bus: SignalBus }) {
  const [target, setTarget] = useState('B');
  const [phones, setPhones] = useState<number | null>(null);
  const [log, setLog] = useState<string[]>([]);

  useEffect(() => bus.subscribe((e) => e.type === 'presence' && setPhones(e.phones)), [bus]);

  const run = async (name: string, fn: () => Promise<unknown>) => {
    try {
      await fn();
      setLog((l) => [`${new Date().toLocaleTimeString('vi-VN')} ${name}: xong`, ...l].slice(0, 8));
    } catch (e) {
      setLog((l) => [`${new Date().toLocaleTimeString('vi-VN')} ${name}: lỗi ${(e as { code?: string }).code ?? ''}`, ...l].slice(0, 8));
    }
  };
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
        <button type="button" className={btn} onClick={() => void run('Gọi từ SỐ-X', () => bus.demo.call(target, 'X'))}>Gọi tới máy {target} từ SỐ-X</button>
        <button type="button" className={btn} onClick={() => void run('Gọi từ SỐ-W', () => bus.demo.call(target, 'W'))}>Gọi tới máy {target} từ SỐ-W</button>
      </div>
      <ul className="space-y-1 text-sm text-slate-300">{log.map((l) => <li key={l}>{l}</li>)}</ul>
    </div>
  );
}
