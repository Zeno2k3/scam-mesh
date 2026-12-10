import type { CallState } from '../hooks/useOs.ts';

const ICONS: Record<string, string> = { 'scam-mesh': '🛡️', 'Điện thoại': '📞', 'Tin nhắn': '💬', 'Ngân hàng': '🏦', 'Ảnh': '🖼️' };

export const recentName = (key: string) => (key === 'scam-mesh' ? 'Scam Mesh' : key.replace(/^other:/, ''));

/** Multi-window / recents overlay (Android-style): switch to, close, or clear running apps. */
export function RecentsScreen(props: {
  recents: string[];
  call: CallState | null;
  onOpen(key: string): void;
  onClose(key: string): void;
  onClearAll(): void;
  onOpenCall(): void;
}) {
  const empty = props.recents.length === 0 && !props.call;
  return (
    <div className="absolute inset-0 z-[40] flex flex-col bg-slate-900/95 pt-14 text-white" role="dialog" aria-label="Ứng dụng gần đây">
      <div className="flex-1 overflow-y-auto px-5 pb-3">
        {empty && <p className="mt-24 text-center text-base text-slate-300">Không có ứng dụng nào gần đây</p>}
        <ul className="space-y-3">
          {props.call && (
            <li className="flex items-center gap-3 rounded-2xl bg-green-700 p-3">
              <button type="button" onClick={props.onOpenCall} className="flex flex-1 items-center gap-3 text-left">
                <span className="text-2xl" aria-hidden>📞</span>
                <span>
                  <span className="block font-bold">Cuộc gọi</span>
                  <span className="block text-sm">{props.call.phase === 'ringing' ? 'Đang đổ chuông' : 'Đang gọi'} · {props.call.masked}</span>
                </span>
              </button>
            </li>
          )}
          {props.recents.map((key) => (
            <li key={key} className="flex items-center gap-3 rounded-2xl bg-slate-700 p-3">
              <button type="button" onClick={() => props.onOpen(key)} className="flex flex-1 items-center gap-3 text-left" aria-label={`Mở ${recentName(key)}`}>
                <span className="text-2xl" aria-hidden>{ICONS[recentName(key)] ?? '📱'}</span>
                <span className="font-bold">{recentName(key)}</span>
              </button>
              <button type="button" onClick={() => props.onClose(key)} aria-label={`Đóng ${recentName(key)}`} className="h-9 w-9 rounded-full bg-slate-600 text-lg">✕</button>
            </li>
          ))}
        </ul>
      </div>
      <div className="px-5 pb-4 text-center">
        <button type="button" onClick={props.onClearAll} disabled={props.recents.length === 0} className="rounded-full border border-slate-400 px-5 py-2 text-sm font-semibold disabled:opacity-40">Xóa tất cả</button>
      </div>
    </div>
  );
}
