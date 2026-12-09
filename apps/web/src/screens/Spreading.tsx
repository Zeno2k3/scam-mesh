import { useState } from 'react';
import { SCENARIOS, type AiProposal, type Trending } from '@scam-mesh/core';

export function Spreading({ trending }: { trending: Trending | null }) {
  if (!trending) return <div className="p-4 text-slate-500">Đang tải…</div>;
  return (
    <div className="space-y-3 p-4">
      <h1 className="text-2xl font-bold">Đang lan rộng</h1>
      {trending.proposals.map((p) => <ProposalCard key={p.id} p={p} />)}
      {trending.scenarios.map((s) => {
        if (s.scenarioId === 'OTHER') return null; // trending never contains OTHER (contract §2)
        const info = SCENARIOS[s.scenarioId];
        return (
          <article key={s.scenarioId} className="space-y-2 rounded-2xl border border-slate-200 p-3">
            <div className="flex items-start justify-between gap-2">
              <h2 className="text-lg font-bold leading-snug">{info.name}</h2>
              <Count value={s.count24h} direction={s.direction} />
            </div>
            {s.spreading && <span className="inline-block rounded-full bg-risk-high px-2.5 py-0.5 text-sm font-bold text-white">Đang lan rộng</span>}
            <div>
              <h3 className="text-sm font-bold uppercase tracking-wide text-slate-500">Dấu hiệu nhận biết</h3>
              <ul className="list-inside list-disc text-sm">{info.signs.map((x) => <li key={x}>{x}</li>)}</ul>
            </div>
            <div>
              <h3 className="text-sm font-bold uppercase tracking-wide text-slate-500">Nên làm</h3>
              <ul className="list-inside list-disc text-sm">{info.advice.map((x) => <li key={x}>{x}</li>)}</ul>
            </div>
          </article>
        );
      })}
    </div>
  );
}

/** Highlights briefly whenever the count differs from what it was when the card first appeared (SM-047 AC2). */
function Count({ value, direction }: { value: number; direction: 'up' | 'flat' }) {
  const [initial] = useState(value);
  return (
    <div key={value} className={`shrink-0 rounded-lg px-2 py-1 text-right ${value !== initial ? 'sm-bump' : ''}`}>
      <div className="text-2xl font-bold leading-none">{value}</div>
      <div className="text-[13px] text-slate-500">báo cáo / 24h {direction === 'up' ? '↑' : '→'}</div>
    </div>
  );
}

/** SM-055 proposal card: always labelled as simulated, never shown as a moderated scenario until approved. */
function ProposalCard({ p }: { p: AiProposal }) {
  return (
    <article className="space-y-2 rounded-2xl border-2 border-dashed border-indigo-400 bg-indigo-50 p-3">
      <div className="flex flex-wrap gap-1.5 text-[13px] font-bold">
        <span className="rounded-full bg-indigo-600 px-2 py-0.5 text-white">{p.status === 'APPROVED' ? 'AI đề xuất · đã kiểm duyệt' : 'AI đề xuất · chờ kiểm duyệt'}</span>
        <span className="rounded-full bg-slate-800 px-2 py-0.5 text-white">MÔ PHỎNG — kết quả dựng sẵn theo kịch bản</span>
      </div>
      <h2 className="text-lg font-bold">{p.name}</h2>
      <p className="text-sm text-slate-600">Dựa trên {p.evidenceCount} báo cáo ẩn danh.</p>
      <ul className="list-inside list-disc text-sm">{p.signs.map((x) => <li key={x}>{x}</li>)}</ul>
      <ul className="list-inside list-disc text-sm">{p.advice.map((x) => <li key={x}>{x}</li>)}</ul>
    </article>
  );
}
