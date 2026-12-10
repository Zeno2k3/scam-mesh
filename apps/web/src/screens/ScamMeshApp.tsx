import { useEffect, useRef } from 'react';
import type { Alert, SignalBus, Trending } from '@scam-mesh/core';
import type { AlertEntry } from '../util/alerts.ts';
import { scenarioName } from '../util/format.ts';
import { Alerts } from './Alerts.tsx';
import { AlertPopup } from './AlertPopup.tsx';
import { Lookup } from './Lookup.tsx';
import { Report, type ReportPrefill } from './Report.tsx';
import { Guide } from './Guide.tsx';
import { Settings, type DemoUser } from './Settings.tsx';

/** 'alerts' has no tab button: it opens from the bell in the header. */
export type Tab = 'lookup' | 'report' | 'guide' | 'settings' | 'alerts';
/** Stroke icons (SVG, not emoji) so the tab bar renders the same on every device. */
const ICON: Record<Tab, string> = {
  lookup: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zm9 16-4.2-4.2',
  report: 'M5 4h10l4 4v12H5zM14 4v5h5M8 13h8M8 17h5',
  guide: 'M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 21h15M9 8h6M9 12h6',
  settings: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19 12a7 7 0 0 0-.1-1.2l2-1.5-2-3.4-2.3 1a7 7 0 0 0-2-1.2L14.2 3h-4l-.4 2.7a7 7 0 0 0-2 1.2l-2.3-1-2 3.4 2 1.5A7 7 0 0 0 5 12c0 .4 0 .8.1 1.2l-2 1.5 2 3.4 2.3-1a7 7 0 0 0 2 1.2l.4 2.7h4l.4-2.7a7 7 0 0 0 2-1.2l2.3 1 2-3.4-2-1.5c.1-.4.1-.8.1-1.2z',
  alerts: 'M6 17V11a6 6 0 1 1 12 0v6l2 2H4zM10 21h4',
};
const TABS: { id: Tab; label: string }[] = [
  { id: 'lookup', label: 'Tra cứu' },
  { id: 'report', label: 'Báo cáo' },
  { id: 'guide', label: 'Hướng dẫn' },
  { id: 'settings', label: 'Cài đặt' },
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
  user: DemoUser | null;
  onUser(u: DemoUser | null): void;
  notifyOn: boolean;
  onNotify(on: boolean): void;
}) {
  const popup = props.popups[0];
  const mainRef = useRef<HTMLElement>(null);
  useEffect(() => {
    if (mainRef.current) mainRef.current.scrollTop = 0;
  }, [props.tab]);
  return (
    <div className="flex h-full flex-col bg-surface pt-11 text-ink">
      <header className="flex h-12 shrink-0 items-center justify-between border-b border-line bg-white px-4">
        <span className="flex items-center gap-2 text-lg font-extrabold text-brand">
          <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6zM9 12l2 2 4-4" /></svg>
          Scam Mesh
        </span>
        <button type="button" aria-label="Cảnh báo" aria-pressed={props.tab === 'alerts'} onClick={() => props.onTab('alerts')} className={`relative flex h-11 w-11 items-center justify-center rounded-full ${props.tab === 'alerts' ? 'bg-sky-100 text-brand' : 'text-slate-700'}`}>
          <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={ICON.alerts} /></svg>
          {props.unread > 0 && <span aria-hidden className="absolute right-0.5 top-0.5 min-w-5 rounded-full bg-risk-high px-1 text-center text-[13px] font-bold leading-5 text-white">{props.unread}</span>}
        </button>
      </header>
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
      <main ref={mainRef} className="min-h-0 flex-1 overflow-y-auto bg-surface">
        {props.tab === 'lookup' && <Lookup bus={props.bus} onReport={(p) => props.onReportFrom(p)} />}
        {props.tab === 'report' && <Report key={props.reportPrefill.nonce} bus={props.bus} prefill={props.reportPrefill} />}
        {props.tab === 'guide' && <Guide trending={props.trending} />}
        {props.tab === 'settings' && <Settings user={props.user} onUser={props.onUser} notifyOn={props.notifyOn} onNotify={props.onNotify} />}
        {props.tab === 'alerts' && <Alerts alerts={props.alerts} selectedId={props.selectedAlertId} />}
      </main>
      <nav className="grid grid-cols-4 border-t border-line bg-white" aria-label="Điều hướng">
        {TABS.map((t) => (
          <button key={t.id} type="button" onClick={() => props.onTab(t.id)} aria-current={props.tab === t.id ? 'page' : undefined} className={`relative flex min-h-14 flex-col items-center justify-center gap-0.5 py-1.5 text-[13px] font-semibold ${props.tab === t.id ? 'text-brand' : 'text-slate-600'}`}>
            <span className={`flex h-7 w-12 items-center justify-center rounded-full ${props.tab === t.id ? 'bg-sky-100' : ''}`} aria-hidden>
              <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={ICON[t.id]} /></svg>
            </span>
            {t.label}
          </button>
        ))}
      </nav>
      {popup && <AlertPopup alert={popup.alert} receivedAt={popup.receivedAt} queued={props.popups.length - 1} onClose={props.onClosePopup} onView={() => props.onViewPopup(popup.alert.id)} />}
    </div>
  );
}
