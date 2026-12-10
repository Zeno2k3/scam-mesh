import { useState } from 'react';
import { SCENARIOS, type AiProposal, type IndicatorStat, type IndicatorType, type Trending } from '@scam-mesh/core';
import { LEVEL_LABEL, RANGE_LABEL, TYPE_LABEL, scenarioName, timeAgo } from '../util/format.ts';

type Filter = IndicatorType | 'all';
const FILTERS: { id: Filter; label: string }[] = [
  { id: 'all', label: 'Tất cả' },
  { id: 'phone', label: 'SĐT' },
  { id: 'bank', label: 'STK' },
  { id: 'url', label: 'Link' },
];
const LEVEL_CLASS = { HIGH_RISK: 'bg-risk-high text-white', SUSPICIOUS: 'bg-risk-warn-bg text-slate-900 border border-amber-300', UNKNOWN: 'bg-slate-200 text-slate-800' } as const;

/** "Thống kê" tab: what is being reported (masked indicators, counts by type, scenarios). Never raw values. */
export function Stats({ trending }: { trending: Trending | null }) {
  const [filter, setFilter] = useState<Filter>('all');
  const [now] = useState(() => Date.now());
  if (!trending) return <div className="p-4 text-slate-500">Đang tải…</div>;
  const stats = trending.stats;
  const rows = (stats?.indicators ?? []).filter((i) => filter === 'all' || i.type === filter);
  return (
    <div className="space-y-3 p-4">
      <h1 className="text-2xl font-bold">Thống kê</h1>
      <p className="text-sm text-slate-600">Số điện thoại, số tài khoản và link được cộng đồng báo cáo. Giá trị luôn được che; số báo cáo hiển thị theo khoảng.</p>
      {stats && (
        <section aria-label="Tổng quan" className="grid grid-cols-3 gap-2">
          <Tile label="Mục bị báo cáo" value={stats.totals.indicators} />
          <Tile label="Lượt báo cáo" value={stats.totals.reports} />
          <Tile label="Rủi ro cao" value={stats.totals.highRisk} danger />
          <Tile label="SĐT" value={stats.totals.byType.phone} />
          <Tile label="STK" value={stats.totals.byType.bank} />
          <Tile label="Link" value={stats.totals.byType.url} />
        </section>
      )}
      {stats && <p className="text-sm text-slate-600">{stats.totals.withEvidence} mục có kèm bằng chứng từ người báo cáo.</p>}

      <div role="radiogroup" aria-label="Lọc theo loại" className="grid grid-cols-4 gap-1 rounded-xl bg-slate-100 p-1">
        {FILTERS.map((f) => (
          <button key={f.id} type="button" role="radio" aria-checked={filter === f.id} onClick={() => setFilter(f.id)} className={`rounded-lg py-2 text-base font-semibold ${filter === f.id ? 'bg-white shadow text-brand' : 'text-slate-600'}`}>{f.label}</button>
        ))}
      </div>

      <section aria-label="Danh sách bị báo cáo">
        {rows.length === 0 ? (
          <p className="rounded-xl bg-slate-50 p-3 text-[15px] text-slate-600">Chưa có mục nào thuộc loại này.</p>
        ) : (
          <ol className="space-y-2">{rows.map((i) => <Row key={`${i.type}:${i.masked}`} i={i} now={now} />)}</ol>
        )}
      </section>

      <h2 className="pt-1 text-lg font-bold">Theo kịch bản (24 giờ)</h2>
      {trending.proposals.map((p) => <ProposalCard key={p.id} p={p} />)}
      {trending.scenarios.map((s) => {
        if (s.scenarioId === 'OTHER') return null; // trending never contains OTHER (contract §2)
        const info = SCENARIOS[s.scenarioId];
        return (
          <article key={s.scenarioId} className="space-y-2 rounded-2xl border border-slate-200 p-3">
            <div className="flex items-start justify-between gap-2">
              <h3 className="text-lg font-bold leading-snug">{info.name}</h3>
              <Count value={s.count24h} direction={s.direction} />
            </div>
            {s.spreading && <span className="inline-block rounded-full bg-risk-high px-2.5 py-0.5 text-sm font-bold text-white">Đang lan rộng</span>}
            <details>
              <summary className="cursor-pointer text-sm font-semibold text-brand">Dấu hiệu và cách xử lý</summary>
              <ul className="mt-1 list-inside list-disc text-sm">{info.signs.map((x) => <li key={x}>{x}</li>)}</ul>
              <ul className="mt-1 list-inside list-disc text-sm">{info.advice.map((x) => <li key={x}>{x}</li>)}</ul>
            </details>
          </article>
        );
      })}
    </div>
  );
}

function Tile({ label, value, danger }: { label: string; value: number; danger?: boolean }) {
  return (
    <div className="rounded-xl border border-slate-200 p-2 text-center">
      <div className={`text-2xl font-bold leading-tight ${danger ? 'text-risk-high' : ''}`}>{value}</div>
      <div className="text-[13px] text-slate-500">{label}</div>
    </div>
  );
}

function Row({ i, now }: { i: IndicatorStat; now: number }) {
  return (
    <li className="rounded-xl border border-slate-200 p-3">
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-base font-semibold">{i.masked}</span>
        <span className={`shrink-0 whitespace-nowrap rounded-full px-2.5 py-0.5 text-sm font-bold ${LEVEL_CLASS[i.level]}`}>{LEVEL_LABEL[i.level]}</span>
      </div>
      <p className="mt-1 text-sm text-slate-600">
        {TYPE_LABEL[i.type]} · {scenarioName(i.scenarioId)} · {RANGE_LABEL[i.reportCount]} báo cáo · {timeAgo(i.lastReportedAt, now)}
        {i.withEvidence && <span className="ml-1 rounded-full bg-slate-200 px-2 py-0.5 text-[13px] font-semibold text-slate-800">Có bằng chứng</span>}
      </p>
    </li>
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
