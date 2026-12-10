const OTHER_APPS = [
  { id: 'Samsung', icon: '🔷', bg: 'bg-blue-600' },
  { id: 'Google', icon: '🔴', bg: 'bg-white' },
  { id: 'Microsoft Apps', icon: '🟦', bg: 'bg-sky-700' },
  { id: 'Điện thoại', icon: '📞', bg: 'bg-green-500' },
  { id: 'Tin nhắn', icon: '💬', bg: 'bg-sky-500' },
  { id: 'Ngân hàng', icon: '🏦', bg: 'bg-amber-500' },
  { id: 'Ảnh', icon: '🖼️', bg: 'bg-pink-500' },
  { id: 'Netflix', icon: '🎬', bg: 'bg-black' },
  { id: 'Máy ghi âm', icon: '🎙️', bg: 'bg-red-500' },
  { id: 'Lịch', icon: '📅', bg: 'bg-blue-500' },
  { id: 'Máy tính', icon: '🧮', bg: 'bg-teal-600' },
];

/** One UI-like home screen: search pill, labelled icon grid, page dots, dusk wallpaper. */
export function HomeScreen(props: { onOpenScamMesh(): void; onOpenOther(name: string): void; unread: number }) {
  return (
    <div className="flex h-full flex-col bg-gradient-to-b from-indigo-900 via-purple-800 to-orange-500 px-5 pt-12 text-white">
      <div className="mb-5 rounded-full bg-white/25 px-4 py-2 text-[15px] text-white/90" aria-hidden>Tìm kiếm</div>
      <div className="grid grid-cols-4 gap-x-3 gap-y-5">
        <button type="button" onClick={props.onOpenScamMesh} className="relative flex flex-col items-center gap-1.5 text-[13px]">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-2xl text-risk-high shadow">🛡️</span>
          Scam Mesh
          {props.unread > 0 && (
            <span className="absolute -right-0.5 -top-1 min-w-5 rounded-full bg-red-600 px-1.5 text-center text-[13px] font-bold">{props.unread}</span>
          )}
        </button>
        {OTHER_APPS.map((a) => (
          <button key={a.id} type="button" onClick={() => props.onOpenOther(a.id)} className="flex flex-col items-center gap-1.5 text-[13px]">
            <span className={`flex h-14 w-14 items-center justify-center rounded-2xl text-2xl shadow ${a.bg}`}>{a.icon}</span>
            <span className="max-w-[72px] truncate">{a.id}</span>
          </button>
        ))}
      </div>
      <div className="mt-auto flex justify-center gap-1.5 pb-3" aria-hidden>
        <span className="h-2 w-2 rounded-full bg-white" /><span className="h-2 w-2 rounded-full bg-white/40" /><span className="h-2 w-2 rounded-full bg-white/40" />
      </div>
    </div>
  );
}

export function OtherApp({ name, onBack }: { name: string; onBack(): void }) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-2 bg-slate-100 px-8 text-center text-slate-700">
      <button type="button" onClick={onBack} className="absolute left-3 top-12 rounded-full px-3 py-1.5 text-sm font-semibold text-brand">‹ Quay lại</button>
      <div className="text-xl font-semibold">{name}</div>
      <div className="text-sm text-slate-500">Ứng dụng giả, không có chức năng. Dùng phím ○ ở đáy để về màn hình chính.</div>
    </div>
  );
}
