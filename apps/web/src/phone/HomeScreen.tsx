const OTHER_APPS = [
  { id: 'Điện thoại', icon: '📞', bg: 'bg-green-500' },
  { id: 'Tin nhắn', icon: '💬', bg: 'bg-sky-500' },
  { id: 'Ngân hàng', icon: '🏦', bg: 'bg-amber-500' },
  { id: 'Ảnh', icon: '🖼️', bg: 'bg-pink-500' },
];

export function HomeScreen(props: { onOpenScamMesh(): void; onOpenOther(name: string): void; unread: number }) {
  return (
    <div className="flex h-full flex-col bg-gradient-to-b from-indigo-900 via-slate-800 to-slate-900 px-6 pt-20 text-white">
      <div className="grid grid-cols-4 gap-x-3 gap-y-6">
        <button type="button" onClick={props.onOpenScamMesh} className="relative flex flex-col items-center gap-1.5 text-xs">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-2xl text-risk-high shadow">🛡️</span>
          Scam Mesh
          {props.unread > 0 && (
            <span className="absolute -right-0.5 -top-1 min-w-5 rounded-full bg-red-600 px-1.5 text-center text-[11px] font-bold">{props.unread}</span>
          )}
        </button>
        {OTHER_APPS.map((a) => (
          <button key={a.id} type="button" onClick={() => props.onOpenOther(a.id)} className="flex flex-col items-center gap-1.5 text-xs">
            <span className={`flex h-14 w-14 items-center justify-center rounded-2xl text-2xl shadow ${a.bg}`}>{a.icon}</span>
            {a.id}
          </button>
        ))}
      </div>
    </div>
  );
}

export function OtherApp({ name }: { name: string }) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-2 bg-slate-100 px-8 text-center text-slate-700">
      <div className="text-xl font-semibold">{name}</div>
      <div className="text-sm text-slate-500">Ứng dụng giả, không có chức năng. Bấm thanh ngang ở đáy để về màn hình chính.</div>
    </div>
  );
}
