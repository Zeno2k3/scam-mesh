// Server-backed implementation: fetch + SSE. The stream is read with fetch so reconnection is explicit.
import {
  BusError, type Alert, type BusErrorCode, type BusEvent, type Device, type DemoControls, type SignalBus, type Trending,
} from '@scam-mesh/core';
import { Emitter } from './emitter.ts';

/** Server heartbeat is 15s; silence longer than this means the connection is dead. */
const IDLE_TIMEOUT_MS = 35_000;

export interface RemoteBusOptions {
  baseUrl?: string;
  retryMs?: number;
}

export function createRemoteSignalBus(device: Device, options: RemoteBusOptions = {}): SignalBus {
  const base = options.baseUrl ?? '';
  const retryMs = options.retryMs ?? 1000;
  const startedAt = Date.now();
  const emitter = new Emitter();
  const seen = new Set<string>(); // Alert.id already delivered
  const own = new Map<string, number>(); // "type|masked" this device pushed to HIGH_RISK -> when
  let closed = false;
  let connectedBefore = false;
  let abort: AbortController | null = null;
  let retryTimer: ReturnType<typeof setTimeout> | undefined;

  async function request<T>(method: 'GET' | 'POST', path: string, body?: unknown): Promise<T> {
    let response: Response;
    try {
      response = await fetch(base + path, {
        method,
        headers: { 'x-device-id': device.deviceId, ...(body === undefined ? {} : { 'content-type': 'application/json' }) },
        ...(body === undefined ? {} : { body: JSON.stringify(body) }),
      });
    } catch {
      throw new BusError('UNAVAILABLE');
    }
    const text = await response.text().catch(() => '');
    let data: unknown;
    try {
      data = text ? JSON.parse(text) : undefined;
    } catch {
      throw new BusError('UNAVAILABLE');
    }
    if (!response.ok) {
      const error = data as { code?: BusErrorCode; field?: string } | undefined;
      throw new BusError(error?.code ?? 'UNAVAILABLE', error?.field);
    }
    return data as T;
  }

  function deliverAlert(alert: Alert, popup: boolean) {
    if (seen.has(alert.id)) return;
    seen.add(alert.id);
    emitter.emit({ type: 'alert', alert, popup });
  }

  /** Contract rule 5: after reconnecting, fetch what was missed and de-duplicate by Alert.id. */
  async function catchUp(reconnected: boolean) {
    const [alerts, trending] = await Promise.all([
      request<Alert[]>('GET', '/api/alerts'),
      request<Trending>('GET', '/api/trending'),
    ]);
    if (closed) return;
    for (const alert of alerts.reverse()) {
      // Alerts older than this bus are history: the UI reads them through alerts().
      if (alert.createdAt < startedAt) continue;
      const mine = own.get(`${alert.type}|${alert.masked}`);
      deliverAlert(alert, mine === undefined || alert.createdAt < mine);
    }
    if (reconnected) emitter.emit({ type: 'trending', trending });
  }

  function dispatch(block: string) {
    const data = block.split('\n').filter((l) => l.startsWith('data:')).map((l) => l.slice(5).trimStart()).join('\n');
    if (!data) return; // heartbeat comment
    const event = JSON.parse(data) as BusEvent;
    if (event.type === 'alert') return deliverAlert(event.alert, event.popup);
    if (event.type === 'reset') {
      seen.clear();
      own.clear();
    }
    emitter.emit(event);
  }

  async function connect() {
    if (closed) return;
    const controller = (abort = new AbortController());
    let idle: ReturnType<typeof setTimeout> | undefined;
    const touch = () => {
      clearTimeout(idle);
      idle = setTimeout(() => controller.abort(), IDLE_TIMEOUT_MS);
    };
    try {
      touch();
      const query = new URLSearchParams({ deviceId: device.deviceId, slot: device.slot, role: device.role });
      const response = await fetch(`${base}/api/stream?${query}`, { signal: controller.signal });
      if (!response.ok || !response.body) throw new BusError('UNAVAILABLE');
      // Also on the first connect: an alert may be raised before the stream is registered.
      void catchUp(connectedBefore).catch(() => controller.abort());
      connectedBefore = true;
      const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
      let buffer = '';
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        touch();
        const blocks = (buffer + value).split('\n\n');
        buffer = blocks.pop()!;
        blocks.forEach(dispatch);
      }
    } catch {
      // network error or abort: retry below
    } finally {
      clearTimeout(idle);
      controller.abort();
      if (!closed) retryTimer = setTimeout(() => void connect(), retryMs);
    }
  }
  void connect();

  const post = (path: string, body?: unknown) => request<void>('POST', path, body);
  const demo: DemoControls = {
    reset: () => post('/api/demo/reset'),
    simulateReport: (key) => request('POST', '/api/demo/simulate-report', { key }),
    call: (targetSlot, caller) => request('POST', '/api/demo/call', { targetSlot, caller }),
    signal: (targetSlot, signal) => post('/api/demo/signal', { targetSlot, signal }),
    runAgent: () => post('/api/demo/agent/run'),
    approveProposal: (id) => post('/api/demo/agent/approve', { id }),
  };

  return {
    demo,
    lookup: (type, value) => request('POST', '/api/lookup', { type, value }),
    async report(input) {
      const at = Date.now();
      const result = await request<Awaited<ReturnType<SignalBus['report']>>>('POST', '/api/reports', input);
      if (result.status === 'accepted' && result.level === 'HIGH_RISK') own.set(`${input.type}|${result.masked}`, at);
      return result;
    },
    alerts: () => request('GET', '/api/alerts'),
    trending: () => request('GET', '/api/trending'),
    subscribe: (handler) => emitter.subscribe(handler),
    close() {
      closed = true;
      clearTimeout(retryTimer);
      abort?.abort();
      emitter.clear();
    },
  };
}
