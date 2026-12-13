import { useState } from 'react';
import { BANK_LIST } from '../lookup/banks.ts';

/** Choose a bank from monogram tiles; collapses to a chip once chosen. */
export function BankPicker(props: { value: string; onChange(bin: string): void }) {
  const [q, setQ] = useState('');
  const chosen = BANK_LIST.find((x) => x.bin === props.value);
  if (chosen) {
    return (
      <div className="flex items-center justify-between rounded-xl border border-line bg-surface p-2">
        <span className="flex items-center gap-2">
          <Tile mono={chosen.mono} color={chosen.color} />
          <span className="font-bold">{chosen.name}</span>
        </span>
        <button type="button" onClick={() => props.onChange('')} className="min-h-11 rounded-lg px-3 text-sm font-semibold text-brand">Đổi</button>
      </div>
    );
  }
  const list = BANK_LIST.filter((x) => (x.name + ' ' + x.mono).toLowerCase().includes(q.trim().toLowerCase()));
  return (
    <div role="group" aria-label="Chọn ngân hàng" className="space-y-2">
      <input value={q} onChange={(e) => setQ(e.target.value)} aria-label="Tìm ngân hàng" placeholder="Tìm ngân hàng…" className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-base" />
      <div className="grid max-h-56 grid-cols-3 gap-2 overflow-y-auto">
        {list.map((x) => (
          <button key={x.bin} type="button" onClick={() => props.onChange(x.bin)} aria-label={`Chọn ${x.name}`} className="flex flex-col items-center gap-1 rounded-xl border border-slate-200 p-2 text-[13px] font-semibold">
            <Tile mono={x.mono} color={x.color} />
            <span className="text-center leading-tight">{x.name}</span>
          </button>
        ))}
        {list.length === 0 && <p className="col-span-3 py-3 text-center text-sm text-slate-500">Không thấy ngân hàng này.</p>}
      </div>
    </div>
  );
}

function Tile({ mono, color }: { mono: string; color: string }) {
  return <span aria-hidden className={`flex h-10 w-10 items-center justify-center rounded-xl text-[13px] font-extrabold text-white ${color}`}>{mono}</span>;
}
