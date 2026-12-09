import type { Notice } from '../hooks/useOs.ts';
import { clockTime } from '../util/format.ts';

export function NotificationTray(props: { notices: Notice[]; onOpen(n: Notice): void; onClear(): void; onClose(): void }) {
  return (
    <div className="sm-slide-down absolute inset-0 z-[42] flex flex-col bg-neutral-900/95 pt-14 text-white" role="dialog" aria-label="Khay thông báo">
      <div className="flex items-center justify-between px-5 pb-3">
        <h2 className="text-lg font-semibold">Thông báo</h2>
        <button type="button" onClick={props.onClear} className="rounded-full bg-white/10 px-3 py-1 text-sm">
          Xóa tất cả
        </button>
      </div>
      <div className="flex-1 space-y-2 overflow-y-auto px-4">
        {props.notices.length === 0 && <p className="pt-10 text-center text-slate-400">Không có thông báo</p>}
        {props.notices.map((n) => (
          <button key={n.id} type="button" onClick={() => props.onOpen(n)} className="block w-full rounded-2xl bg-white/10 p-3 text-left">
            <div className="text-sm text-slate-300">Scam Mesh · {clockTime(n.at)}</div>
            <div className="font-semibold">{n.title}</div>
            <div className="text-sm text-slate-200">{n.body}</div>
          </button>
        ))}
      </div>
      <button type="button" onClick={props.onClose} className="m-4 mb-9 rounded-full bg-white/15 py-2 text-sm">
        Đóng
      </button>
    </div>
  );
}
