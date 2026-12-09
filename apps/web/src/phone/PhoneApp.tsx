import { useCallback, useEffect, useRef, useState } from 'react';
import type { Alert, CallSignal, Device, IncomingCall, SignalBus } from '@scam-mesh/core';
import { foregroundOf, useOs, type Notice } from '../hooks/useOs.ts';
import { useBusData } from '../hooks/useBusData.ts';
import type { AlertEntry } from '../util/alerts.ts';
import { scenarioName } from '../util/format.ts';
import { surfaceForAlert } from '../util/routing.ts';
import { ScamMeshApp, type Avoided, type Tab } from '../screens/ScamMeshApp.tsx';
import type { ReportPrefill } from '../screens/Report.tsx';
import { CallScreen } from './CallScreen.tsx';
import { HeadsUp } from './HeadsUp.tsx';
import { HomeScreen, OtherApp } from './HomeScreen.tsx';
import { NotificationTray } from './NotificationTray.tsx';
import { PhoneFrame } from './PhoneFrame.tsx';

type Prefill = ReportPrefill & { nonce: number };

export function PhoneApp({ bus, device }: { bus: SignalBus; device: Device }) {
  const [os, dispatch] = useOs();
  const [tab, setTab] = useState<Tab>('lookup');
  const [prefill, setPrefill] = useState<Prefill>({ nonce: 0 });
  const [popups, setPopups] = useState<AlertEntry[]>([]);
  const [selectedAlertId, setSelectedAlertId] = useState<string | null>(null);
  const [avoided, setAvoided] = useState<Avoided | null>(null);
  const [unread, setUnread] = useState<string[]>([]);

  const foreground = foregroundOf(os);
  const fgRef = useRef(foreground);
  const tabRef = useRef(tab);
  useEffect(() => {
    fgRef.current = foreground;
    tabRef.current = tab;
  });

  const onAlert = useCallback((alert: Alert, popup: boolean) => {
    const surface = surfaceForAlert(fgRef.current, popup);
    if (surface === 'none') return;
    const viewingAlerts = fgRef.current === 'scam-mesh' && tabRef.current === 'alerts';
    if (!viewingAlerts) setUnread((u) => [...u, alert.id]);
    if (surface === 'in-app') {
      setPopups((q) => [...q, { alert, receivedAt: Date.now() }]);
      return;
    }
    const notice: Notice = {
      id: alert.id,
      title: 'Cảnh báo lừa đảo mới',
      body: `${alert.masked} — ${scenarioName(alert.scenarioId)}`,
      at: Date.now(),
      alertId: alert.id,
    };
    dispatch({ type: 'notice', notice, headsUp: surface === 'heads-up' });
  }, [dispatch]);

  const onCall = useCallback((call: IncomingCall) => {
    setPopups([]);
    dispatch({ type: 'incoming', call: { callId: call.callId, masked: call.masked, level: call.level, scenarioId: call.scenarioId } });
  }, [dispatch]);

  const onSignal = useCallback((signal: CallSignal) => dispatch({ type: 'signal', signal }), [dispatch]);

  const onReset = useCallback(() => {
    dispatch({ type: 'reset' });
    setPopups([]);
    setAvoided(null);
    setSelectedAlertId(null);
    setUnread([]);
    setTab('lookup');
    setPrefill({ nonce: 0 });
  }, [dispatch]);

  const { alerts, trending, loadError } = useBusData(bus, { onAlert, onCall, onSignal, onReset });

  const goTab = (t: Tab) => {
    setTab(t);
    if (t === 'alerts') setUnread([]);
  };
  const openScamMesh = () => {
    dispatch({ type: 'open', app: 'scam-mesh' });
    if (tab === 'alerts') setUnread([]);
  };
  const goHome = () => {
    setPopups([]);
    dispatch({ type: 'home' });
  };
  const openNotice = (n: Notice) => {
    dispatch({ type: 'removeNotice', id: n.id });
    dispatch({ type: 'open', app: 'scam-mesh' });
    if (n.reportCall && n.callMasked) {
      reportFrom({ type: 'phone', expectedMask: n.callMasked });
      return;
    }
    setSelectedAlertId(n.alertId ?? null);
    setTab('alerts');
    setUnread([]);
  };
  const reportFrom = (p: ReportPrefill) => {
    setPrefill((prev) => ({ ...p, nonce: prev.nonce + 1 }));
    setTab('report');
  };

  const call = os.call;
  const headsUpId = os.headsUp?.id;
  const hideHeadsUp = useCallback(() => {
    if (headsUpId) dispatch({ type: 'hideHeadsUp', id: headsUpId });
  }, [dispatch, headsUpId]);

  const label = new URLSearchParams(location.search).get('label');
  void device;

  return (
    <PhoneFrame
      label={label}
      tone={foreground === 'home' || foreground === 'call' ? 'light' : 'dark'}
      noticeCount={os.notices.length}
      trayOpen={os.trayOpen}
      onToggleTray={() => dispatch({ type: 'tray', open: !os.trayOpen })}
      onHome={() => (os.trayOpen ? dispatch({ type: 'tray', open: false }) : goHome())}
      callPill={call && !call.front ? { text: `Đang gọi · ${call.masked}`, onClick: () => dispatch({ type: 'showCall' }) } : null}
    >
      {os.app === 'home' && <HomeScreen onOpenScamMesh={openScamMesh} onOpenOther={(name) => dispatch({ type: 'open', app: 'other-app', otherApp: name })} unread={unread.length} />}
      {os.app === 'other-app' && <OtherApp name={os.otherApp ?? ''} />}
      {os.app === 'scam-mesh' && (
        <ScamMeshApp
          bus={bus}
          tab={tab}
          onTab={goTab}
          alerts={alerts}
          trending={trending}
          unread={unread.length}
          selectedAlertId={selectedAlertId}
          reportPrefill={prefill}
          onReportFrom={reportFrom}
          popups={foreground === 'scam-mesh' ? popups : []}
          onClosePopup={() => setPopups((q) => q.slice(1))}
          onViewPopup={(id) => {
            setPopups([]);
            setSelectedAlertId(id);
            goTab('alerts');
          }}
          avoided={avoided}
          onDismissAvoided={() => setAvoided(null)}
          onReportAvoided={() => {
            if (!avoided) return;
            reportFrom({ type: 'phone', scenarioId: avoided.scenarioId, expectedMask: avoided.masked });
            setAvoided(null);
          }}
          loadError={loadError}
        />
      )}

      {call && call.front && (
        <CallScreen
          call={call}
          onAnswer={() => dispatch({ type: 'answer', at: Date.now() })}
          onDecline={() => {
            dispatch({ type: 'end' });
            dispatch({ type: 'open', app: 'scam-mesh' });
            setTab('lookup');
            if (call.level === 'HIGH_RISK') setAvoided({ masked: call.masked, scenarioId: call.scenarioId });
          }}
          onDismissOverlay={() => dispatch({ type: 'overlayShown' })}
          onEnd={(suspicious) => {
            dispatch({ type: 'end' });
            dispatch({ type: 'home' });
            if (suspicious) {
              // SM-054 AC6: offer to report; the user still confirms the submission themselves (SM-043).
              dispatch({
                type: 'notice',
                headsUp: true,
                notice: {
                  id: `call-${call.callId}`,
                  title: 'Bạn vừa kết thúc một cuộc gọi đáng ngờ',
                  body: 'Báo cáo số này?',
                  at: Date.now(),
                  reportCall: true,
                  callMasked: call.masked,
                },
              });
            }
          }}
        />
      )}

      {os.headsUp && (foreground === 'home' || foreground === 'other-app') && (
        <HeadsUp notice={os.headsUp} onOpen={() => openNotice(os.headsUp as Notice)} onHide={hideHeadsUp} />
      )}
      {os.trayOpen && (
        <NotificationTray
          notices={os.notices}
          onOpen={openNotice}
          onClear={() => dispatch({ type: 'clearNotices' })}
          onClose={() => dispatch({ type: 'tray', open: false })}
        />
      )}
    </PhoneFrame>
  );
}
