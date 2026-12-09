import { useEffect } from 'react';
import type { Notice } from '../hooks/useOs.ts';

export const HEADS_UP_MS = 8000;

/** Simulated OS heads-up: slides from the top, collapses into the tray after ~8 s (SM-054 AC1). */
export function HeadsUp(props: { notice: Notice; onOpen(): void; onHide(): void }) {
  const { onHide } = props;
  useEffect(() => {
    const t = setTimeout(onHide, HEADS_UP_MS);
    return () => clearTimeout(t);
  }, [props.notice.id, onHide]);
  return (
    <button
      type="button"
      onClick={props.onOpen}
      className="sm-slide-down absolute inset-x-3 top-12 z-[40] rounded-2xl bg-neutral-900/95 p-3 text-left text-white shadow-xl"
    >
      <div className="mb-1 flex items-center gap-2 whitespace-nowrap text-xs text-slate-300">
        <span className="flex h-5 w-5 items-center justify-center rounded bg-white text-[11px]">🛡️</span>
        Scam Mesh · bây giờ
        <span className="ml-auto text-[10px] uppercase tracking-wide text-slate-400">Mô phỏng thông báo HĐH</span>
      </div>
      <div className="text-base font-semibold">{props.notice.title}</div>
      <div className="text-sm text-slate-200">{props.notice.body}</div>
    </button>
  );
}
