import { useReducer } from 'react';
import type { CallSignal, RiskLevel, ScenarioId } from '@scam-mesh/core';
import type { ForegroundApp } from '../util/routing.ts';

export interface Notice {
  id: string;
  title: string;
  body: string;
  at: number;
  /** Alert to open when tapped. */
  alertId?: string;
  /** Opens the report form pre-filled for a number from a call. */
  reportCall?: boolean;
  /** Masked number of that call, used to check the number the user types. */
  callMasked?: string;
}

export interface CallState {
  callId: string;
  masked: string;
  level: RiskLevel;
  scenarioId: ScenarioId | null;
  phase: 'ringing' | 'active';
  answeredAt: number | null;
  /** Call screen is in front (false = user went Home during an active call). */
  front: boolean;
  /** Simulated signal codes received while the call is active (SM-057). Client-only, dropped when the call ends. */
  signals: CallSignal[];
  /** The full-screen DANGER layer shows at most once per call (SM-054 safety rule). */
  overlayShown: boolean;
}

export interface OsState {
  app: Exclude<ForegroundApp, 'call'>;
  otherApp: string | null;
  call: CallState | null;
  notices: Notice[];
  headsUp: Notice | null;
  trayOpen: boolean;
  /** Apps opened since boot, most recent first: 'scam-mesh' or 'other:<name>'. */
  recents: string[];
  recentsOpen: boolean;
}

export const appKey = (app: 'scam-mesh' | 'other-app', otherApp?: string | null) => (app === 'scam-mesh' ? 'scam-mesh' : `other:${otherApp ?? ''}`);

export type OsAction =
  | { type: 'open'; app: 'scam-mesh' | 'other-app'; otherApp?: string }
  | { type: 'home' }
  | { type: 'incoming'; call: Omit<CallState, 'phase' | 'answeredAt' | 'front' | 'signals' | 'overlayShown'> }
  | { type: 'answer'; at: number }
  | { type: 'signal'; signal: CallSignal }
  | { type: 'overlayShown' }
  | { type: 'end' }
  | { type: 'showCall' }
  | { type: 'notice'; notice: Notice; headsUp: boolean }
  | { type: 'hideHeadsUp'; id: string }
  | { type: 'removeNotice'; id: string }
  | { type: 'clearNotices' }
  | { type: 'tray'; open: boolean }
  | { type: 'recents'; open: boolean }
  | { type: 'closeApp'; key: string }
  | { type: 'clearRecents' }
  | { type: 'reset' };

export const initialOs: OsState = { app: 'home', otherApp: null, call: null, notices: [], headsUp: null, trayOpen: false, recents: [], recentsOpen: false };

export function foregroundOf(s: OsState): ForegroundApp {
  return s.call && s.call.front ? 'call' : s.app;
}

export function osReducer(s: OsState, a: OsAction): OsState {
  switch (a.type) {
    case 'open':
      return { ...s, app: a.app, otherApp: a.otherApp ?? null, trayOpen: false, recentsOpen: false, headsUp: null, recents: [appKey(a.app, a.otherApp), ...s.recents.filter((k) => k !== appKey(a.app, a.otherApp))], call: s.call ? { ...s.call, front: false } : null };
    case 'home':
      if (s.call?.phase === 'ringing') return s; // ringing cannot be swiped away
      return { ...s, app: 'home', otherApp: null, trayOpen: false, recentsOpen: false, call: s.call ? { ...s.call, front: false } : null };
    case 'incoming':
      return { ...s, trayOpen: false, recentsOpen: false, headsUp: null, call: { ...a.call, phase: 'ringing', answeredAt: null, front: true, signals: [], overlayShown: false } };
    case 'answer':
      return s.call ? { ...s, call: { ...s.call, phase: 'active', answeredAt: a.at, front: true } } : s;
    case 'signal':
      // Only for the current call and only once answered; anything else is dropped (contract §8.4).
      return s.call && s.call.phase === 'active' && s.call.callId === a.signal.callId
        ? { ...s, call: { ...s.call, signals: [...s.call.signals, a.signal] } }
        : s;
    case 'overlayShown':
      return s.call ? { ...s, call: { ...s.call, overlayShown: true } } : s;
    case 'end':
      return { ...s, call: null };
    case 'showCall':
      return s.call ? { ...s, trayOpen: false, recentsOpen: false, call: { ...s.call, front: true } } : s;
    case 'notice':
      return {
        ...s,
        notices: [a.notice, ...s.notices.filter((n) => n.id !== a.notice.id)],
        headsUp: a.headsUp ? a.notice : s.headsUp,
      };
    case 'hideHeadsUp':
      return s.headsUp?.id === a.id ? { ...s, headsUp: null } : s;
    case 'removeNotice':
      return { ...s, notices: s.notices.filter((n) => n.id !== a.id), headsUp: s.headsUp?.id === a.id ? null : s.headsUp };
    case 'clearNotices':
      return { ...s, notices: [], headsUp: null };
    case 'tray':
      return { ...s, trayOpen: a.open, headsUp: a.open ? null : s.headsUp };
    case 'recents':
      return { ...s, recentsOpen: a.open, trayOpen: false, headsUp: a.open ? null : s.headsUp };
    case 'closeApp': {
      const recents = s.recents.filter((k) => k !== a.key);
      const closingForeground = s.app !== 'home' && appKey(s.app, s.otherApp) === a.key;
      return { ...s, recents, ...(closingForeground ? { app: 'home' as const, otherApp: null } : {}) };
    }
    case 'clearRecents':
      return { ...s, recents: [], app: 'home', otherApp: null, recentsOpen: false };
    case 'reset':
      return initialOs;
  }
}

export function useOs() {
  return useReducer(osReducer, initialOs);
}
