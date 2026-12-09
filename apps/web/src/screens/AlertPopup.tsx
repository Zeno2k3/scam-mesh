import type { Alert } from '@scam-mesh/core';
import { receivedLabel, scenarioName } from '../util/format.ts';
import { AdviceList } from './RiskBadge.tsx';

const TYPE = { phone: 'SĐT', bank: 'STK', url: 'Link' } as const;

/** In-app popup (SM-046 AC2). Overlay inside the screen, so it never shifts layout or leaves the frame. */
export function AlertPopup(props: { alert: Alert; receivedAt: number | null; queued: number; onClose(): void; onView(): void }) {
  const a = props.alert;
  return (
    <div className="absolute inset-0 z-30 flex items-center bg-black/50 p-4" role="alertdialog" aria-label="Cảnh báo mới">
      <div className="sm-slide-down w-full space-y-3 rounded-3xl bg-white p-4 shadow-2xl">
        <div className="flex items-center justify-between">
          <span className="rounded-full bg-risk-high px-2.5 py-0.5 text-sm font-bold text-white">Cảnh báo mới</span>
          {props.queued > 0 && <span className="text-sm text-slate-500">+{props.queued} cảnh báo khác</span>}
        </div>
        <p className="text-[17px] font-semibold leading-snug">
          Cảnh báo mới: {TYPE[a.type]} <span className="font-mono">{a.masked}</span> vừa được cộng đồng báo cáo — {scenarioName(a.scenarioId)}
        </p>
        <AdviceList advice={a.advice} />
        <p className="text-sm text-slate-500">{receivedLabel(a.createdAt, props.receivedAt)}</p>
        <div className="grid grid-cols-2 gap-2">
          <button type="button" onClick={props.onClose} className="rounded-xl border-2 border-slate-300 py-2.5 font-bold">Đóng</button>
          <button type="button" onClick={props.onView} className="rounded-xl bg-brand py-2.5 font-bold text-white">Xem cảnh báo</button>
        </div>
      </div>
    </div>
  );
}
