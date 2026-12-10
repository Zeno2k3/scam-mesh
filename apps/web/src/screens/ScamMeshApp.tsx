import type { Alert, SignalBus, Trending } from '@scam-mesh/core';
import type { AlertEntry } from '../util/alerts.ts';
import { scenarioName } from '../util/format.ts';
import { Alerts } from './Alerts.tsx';
import { AlertPopup } from './AlertPopup.tsx';
import { Lookup } from './Lookup.tsx';
import { Report, type ReportPrefill } from './Report.tsx';
import { Stats } from './Stats.tsx';

export type Tab = 'lookup' | 'report' | 'stats' | 'alerts';
/** Stroke icons (SVG, not emoji) so the tab bar renders the same on every device. */
const ICON: Record<Tab, string> = {
  lookup: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zm9 16-4.2-4.2',
  report: 'M5 4h10l4 4v12H5zM14 4v5h5M8 13h8M8 17h5',
  stats: 'M5 20V10m7 10V4m7 16v-7',
  alerts: 'M6 17V11a6 6 0 1 1 12 0v6l2 2H4zM10 21h4',
};
const TABS: { id: Tab; label: string }[] = [
  { id: 'lookup', label: 'Tra cứu' },
  { id: 'report', label: 'Báo cáo' },
  { id: 'stats', label: 'Thống kê' },
  { id: 'alerts', label: 'Cảnh báo' },
];

export interface Avoided { masked: string; scenarioId: Alert['scenarioId'] | null }

export function ScamMeshApp(props: {
  bus: SignalBus;
  tab: Tab;
  onTab(t: Tab): void;
  alerts: AlertEntry[];
  trending: Trending | null;
  unread: number;
  selectedAlertId: string | null;
  reportPrefill: ReportPrefill & { nonce: number };
  onReportFrom(p: ReportPrefill): void;
  popups: AlertEntry[];
  onClosePopup(): void;
  onViewPopup(id: string): void;
  avoided: Avoided | null;
  onDismissAvoided(): void;
  onReportAvoided(): void;
  loadError: boolean;
}) {
  const popup = props.popups[0];
  return (
    <div className="flex h-full flex-col bg-surface pt-11 text-ink">
      {props.loadError && <div role="alert" className="bg-risk-warn-bg px-3 py-1 text-center text-sm">Chưa kết nối được máy chủ demo.</div>}
      {props.avoided && (
        <div className="m-3 mb-0 rounded-2xl border border-green-400 bg-green-50 p-3">
          <p className="font-bold text-green-900">Bạn vừa tránh được một cuộc gọi lừa đảo</p>
          <p className="text-sm text-green-900">Số {props.avoided.masked} — {scenarioName(props.avoided.scenarioId)}</p>
          <div className="mt-2 grid grid-cols-2 gap-2">
            <button type="button" onClick={props.onReportAvoided} className="rounded-lg bg-green-700 py-2 text-sm font-bold text-white">Báo cáo thêm</button>
            <button type="button" onClick={props.onDismissAvoided} className="rounded-lg border border-green-700 py-2 text-sm font-bold text-green-900">Đóng</button>
          </div>
        </div>
      )}
      <main className="min-h-0 flex-1 overflow-y-auto bg-white">
        {props.tab === 'lookup' && <Lookup bus={props.bus} onReport={(p) => props.onReportFrom(p)} />}
        {props.tab === 'report' && <Report key={props.reportPrefill.nonce} bus={props.bus} prefill={props.reportPrefill} />}
        {props.tab === 'stats' && <Stats trending={props.trending} />}
        {props.tab === 'alerts' && <Alerts alerts={props.alerts} selectedId={props.selectedAlertId} />}
      </main>
      <nav className="grid grid-cols-4 border-t border-line bg-white" aria-label="Điều hướng">
        {TABS.map((t) => (
          <button key={t.id} type="button" onClick={() => props.onTab(t.id)} aria-current={props.tab === t.id ? 'page' : undefined} className={`relative flex min-h-14 flex-col items-center justify-center gap-0.5 py-1.5 text-[13px] font-semibold ${props.tab === t.id ? 'text-brand' : 'text-slate-600'}`}>
            <span className={`flex h-7 w-12 items-center justify-center rounded-full ${props.tab === t.id ? 'bg-sky-100' : ''}`} aria-hidden>
              <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={ICON[t.id]} /></svg>
            </span>
            {t.label}
            {t.id === 'alerts' && props.unread > 0 && <span className="absolute right-4 top-0.5 min-w-4 rounded-full bg-risk-high px-1 text-[13px] text-white">{props.unread}</span>}
          </button>
        ))}
      </nav>
      {popup && <AlertPopup alert={popup.alert} receivedAt={popup.receivedAt} queued={props.popups.length - 1} onClose={props.onClosePopup} onView={() => props.onViewPopup(popup.alert.id)} />}
    </div>
  );
}
