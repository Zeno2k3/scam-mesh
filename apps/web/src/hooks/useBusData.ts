import { useEffect, useRef, useState } from 'react';
import type { Alert, CallSignal, IncomingCall, SignalBus, Trending } from '@scam-mesh/core';
import { mergeAlerts, type AlertEntry } from '../util/alerts.ts';

export interface BusHandlers {
  onAlert(alert: Alert, popup: boolean): void;
  onCall(call: IncomingCall): void;
  onSignal(signal: CallSignal): void;
  onReset(): void;
}

/** Keeps alerts (24h), trending and presence for the phone; forwards live events that need UI decisions. */
export function useBusData(bus: SignalBus, handlers: BusHandlers) {
  const [alerts, setAlerts] = useState<AlertEntry[]>([]);
  const [trending, setTrending] = useState<Trending | null>(null);
  const [presence, setPresence] = useState<number | null>(null);
  const [loadError, setLoadError] = useState(false);
  const handlersRef = useRef(handlers);
  useEffect(() => {
    handlersRef.current = handlers;
  });

  useEffect(() => {
    let alive = true;
    const seen = new Set<string>();
    const load = async () => {
      try {
        const [history, t] = await Promise.all([bus.alerts(), bus.trending()]);
        if (!alive) return;
        for (const a of history) seen.add(a.id);
        setAlerts((prev) => mergeAlerts(prev, history.map((alert) => ({ alert, receivedAt: null })), Date.now()));
        setTrending(t);
        setLoadError(false);
      } catch {
        if (alive) setLoadError(true);
      }
    };
    const off = bus.subscribe((e) => {
      if (!alive) return;
      switch (e.type) {
        case 'alert': {
          const now = Date.now();
          const fresh = !seen.has(e.alert.id);
          seen.add(e.alert.id);
          setAlerts((prev) => mergeAlerts(prev, [{ alert: e.alert, receivedAt: now }], now));
          if (fresh) handlersRef.current.onAlert(e.alert, e.popup);
          break;
        }
        case 'trending':
          setTrending(e.trending);
          break;
        case 'presence':
          setPresence(e.phones);
          break;
        case 'call.incoming':
          handlersRef.current.onCall(e.call);
          break;
        case 'call.signal':
          handlersRef.current.onSignal(e.signal);
          break;
        case 'reset':
          seen.clear();
          setAlerts([]);
          handlersRef.current.onReset();
          void load();
          break;
        default:
          break;
      }
    });
    void load();
    return () => {
      alive = false;
      off();
    };
  }, [bus]);

  return { alerts, trending, presence, loadError };
}
