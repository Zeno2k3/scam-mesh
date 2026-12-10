import type { AlertEntry } from '../util/alerts.ts';
import { receivedLabel, scenarioName } from '../util/format.ts';
import { AdviceList } from './RiskBadge.tsx';

export function Alerts({ alerts, selectedId }: { alerts: AlertEntry[]; selectedId: string | null }) {
  return (
    <div className="space-y-3 p-4">
      <h1 className="text-2xl font-bold">Cảnh báo</h1>
      {alerts.length === 0 && <p className="pt-6 text-center text-slate-500">Chưa có cảnh báo nào trong 24 giờ qua.</p>}
      {alerts.map(({ alert, receivedAt }) => (
        <article key={alert.id} className={`space-y-2 rounded-2xl border p-3 ${alert.id === selectedId ? 'border-risk-high bg-risk-high-bg ring-2 ring-risk-high' : 'border-line bg-white shadow-sm'}`}>
          <div className="flex items-center justify-between">
            <span className="rounded-full bg-risk-high px-2.5 py-0.5 text-sm font-bold text-white">Rủi ro cao</span>
            <span className="font-mono text-base">{alert.masked}</span>
          </div>
          <p className="text-[15px]">Vừa được cộng đồng báo cáo — <b>{scenarioName(alert.scenarioId)}</b></p>
          <AdviceList advice={alert.advice} />
          <p className="text-sm text-slate-500">{receivedLabel(alert.createdAt, receivedAt)}</p>
        </article>
      ))}
    </div>
  );
}
