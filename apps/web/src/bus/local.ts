// Single-laptop implementation: state in localStorage, events over BroadcastChannel.
import {
  approve, assertSlot, BusError, DEFAULT_AGENT_STEP_MS, incomingCall, isStoreState, isValidDeviceId, lookup, parseSignal, playAgent, prepare,
  prepareReport, propose, recentAlerts, report, seedState, simulatedReport, trending, webCryptoHasher,
  type Alert, type BusEvent, type Device, type DemoControls, type PreparedReport, type ReportInput, type ReportResult,
  type SignalBus, type StoreState,
} from '@scam-mesh/core';
import { Emitter } from './emitter.ts';
import { DEMO_FIXTURES } from './fixtures.ts';

/** Ships in the bundle on purpose: local-mode hashing only illustrates anonymisation. */
export const ILLUSTRATIVE_PEPPER = 'scam-mesh-local-demo-not-a-secret';
const STATE_KEY = 'sm.state';
const CHANNEL = 'sm.bus';
const HEARTBEAT_MS = 2000;
const PRESENCE_TTL_MS = 5000;
const LOCK_HANDOFF_MS = 5;

type Message =
  | { kind: 'hello'; from: Device }
  | { kind: 'beat'; from: Device }
  | { kind: 'bye'; from: Device }
  | { kind: 'alert'; alert: Alert; originDeviceId: string }
  | { kind: 'event'; event: BusEvent; targetSlot?: string }
  /** Latest committed state, so the next lock holder never works from a stale localStorage read. */
  | { kind: 'state'; rev: number; state: StoreState };

type Versioned = StoreState & { rev?: number };

export interface LocalBusOptions {
  storage?: Pick<Storage, 'getItem' | 'setItem'>;
  channelName?: string;
  agentStepMs?: number;
}

export function createLocalSignalBus(device: Device, options: LocalBusOptions = {}): SignalBus {
  const storage = options.storage ?? localStorage;
  const channel = new BroadcastChannel(options.channelName ?? CHANNEL);
  const hasher = webCryptoHasher(ILLUSTRATIVE_PEPPER);
  const emitter = new Emitter();
  const peers = new Map<string, number>(); // phone deviceId -> last heartbeat
  let cancelAgent: (() => void) | null = null;
  let phones = -1;
  let closed = false;
  /** Highest-revision state seen on the channel or written here. */
  let newest: { rev: number; state: StoreState } | null = null;

  const revOf = (state: Versioned) => (Number.isSafeInteger(state.rev) ? (state.rev as number) : 0);

  function remember(rev: number, state: StoreState) {
    if (!newest || rev >= newest.rev) newest = { rev, state };
  }

  /** Always reads storage afresh (never a copy taken before a lock was acquired); falls back to the seed. */
  async function load(): Promise<Versioned> {
    let stored: Versioned | null = null;
    const raw = storage.getItem(STATE_KEY);
    if (raw) {
      try {
        const parsed: unknown = JSON.parse(raw);
        if (isStoreState(parsed)) stored = parsed;
      } catch {
        // corrupted storage: fall back to the seed
      }
    }
    // localStorage writes of another window can become visible late; a newer revision from the channel wins.
    if (newest && newest.rev > (stored ? revOf(stored) : -1)) return structuredClone(newest.state) as Versioned;
    if (stored) return stored;
    const state: Versioned = await seedState(DEMO_FIXTURES);
    storage.setItem(STATE_KEY, JSON.stringify(state));
    return state;
  }

  /** Read-modify-write, serialised across windows where Web Locks exist. */
  async function update<T>(mutate: (state: StoreState) => T): Promise<T> {
    const run = async () => {
      const state = await load();
      const out = mutate(state);
      state.rev = revOf(state) + 1;
      storage.setItem(STATE_KEY, JSON.stringify(state));
      remember(state.rev, state);
      if (!closed) channel.postMessage({ kind: 'state', rev: state.rev, state } satisfies Message);
      // keep the lock for a moment so the commit reaches the other windows before the next holder reads
      if (globalThis.navigator?.locks) await new Promise((r) => setTimeout(r, LOCK_HANDOFF_MS));
      return out;
    };
    const locks = globalThis.navigator?.locks;
    return locks ? ((await locks.request(STATE_KEY, run)) as T) : run();
  }

  function refreshPresence() {
    const now = Date.now();
    for (const [id, seen] of peers) if (now - seen > PRESENCE_TTL_MS) peers.delete(id);
    const count = new Set([...peers.keys(), ...(device.role === 'phone' ? [device.deviceId] : [])]).size;
    if (count !== phones) {
      phones = count;
      emitter.emit({ type: 'presence', phones });
    }
  }

  function receive(message: Message) {
    if (message.kind === 'state') {
      if (isStoreState(message.state) && Number.isSafeInteger(message.rev)) remember(message.rev, message.state);
      return;
    }
    if (closed) return;
    if (message.kind === 'alert') {
      emitter.emit({ type: 'alert', alert: message.alert, popup: message.originDeviceId !== device.deviceId });
    } else if (message.kind === 'event') {
      const { event, targetSlot } = message;
      if (targetSlot !== undefined && (device.role !== 'phone' || device.slot !== targetSlot)) return;
      if (event.type === 'reset') {
        cancelAgent?.();
        cancelAgent = null;
      }
      if (event.type === 'agent.step' && device.role !== 'control') {
        const { step, text, simulated } = event.step;
        emitter.emit({ type: 'agent.step', step: { step, text, simulated } });
      } else {
        emitter.emit(event);
      }
    } else if (message.from.role === 'phone') {
      if (message.kind === 'bye') peers.delete(message.from.deviceId);
      else peers.set(message.from.deviceId, Date.now());
      if (message.kind === 'hello') channel.postMessage({ kind: 'beat', from: device } satisfies Message);
      refreshPresence();
    } else if (message.kind === 'hello') {
      channel.postMessage({ kind: 'beat', from: device } satisfies Message);
    }
  }

  /** Delivers to the other windows and to this one. */
  function publish(message: Message) {
    if (closed) return;
    channel.postMessage(message);
    queueMicrotask(() => receive(message));
  }
  const send = (event: BusEvent, targetSlot?: string) =>
    publish({ kind: 'event', event, ...(targetSlot === undefined ? {} : { targetSlot }) });

  channel.onmessage = (e: MessageEvent<Message>) => receive(e.data);
  channel.postMessage({ kind: 'hello', from: device } satisfies Message);
  const beat = setInterval(() => {
    channel.postMessage({ kind: 'beat', from: device } satisfies Message);
    refreshPresence();
  }, HEARTBEAT_MS);
  queueMicrotask(refreshPresence);

  async function submit(input: PreparedReport, reporterId: string): Promise<ReportResult> {
    const outcome = await update((state) => report(state, input, reporterId));
    let notifiedDevices = 0;
    if (outcome.alert) {
      refreshPresence();
      notifiedDevices = [...peers.keys()].filter((id) => id !== reporterId).length;
      // peers holds only other windows; count this one too when it is a phone other than the reporter.
      if (device.role === 'phone' && device.deviceId !== reporterId) notifiedDevices += 1;
      publish({ kind: 'alert', alert: outcome.alert, originDeviceId: reporterId });
    }
    if (outcome.trending) send({ type: 'trending', trending: outcome.trending });
    return { ...outcome.result, notifiedDevices };
  }

  const demo: DemoControls = {
    async reset() {
      const generation = (await load()).generation + 1;
      const fresh = await seedState(DEMO_FIXTURES, generation);
      await update((state) => Object.assign(state, fresh));
      send({ type: 'reset' });
    },
    async simulateReport(key) {
      const { input, deviceId } = await simulatedReport(DEMO_FIXTURES, key);
      return submit(input, deviceId);
    },
    async call(targetSlot, caller) {
      assertSlot(targetSlot);
      const call = await incomingCall(await load(), DEMO_FIXTURES, caller);
      send({ type: 'call.incoming', call }, targetSlot);
      return { callId: call.callId };
    },
    async signal(targetSlot, signal) {
      assertSlot(targetSlot);
      send({ type: 'call.signal', signal: parseSignal(signal) }, targetSlot);
    },
    async runAgent() {
      if (cancelAgent) return;
      const { generation } = await load();
      if (cancelAgent) return;
      const cancel = playAgent(
        options.agentStepMs ?? DEFAULT_AGENT_STEP_MS,
        (step) => send({ type: 'agent.step', step }),
        () => {
          void update((state) => {
            if (state.generation !== generation) return null;
            propose(state);
            return trending(state);
          }).then((next) => {
            // a reset may have cancelled this run and a new one may already hold the handle
            if (cancelAgent !== cancel) return;
            cancelAgent = null;
            if (next) send({ type: 'trending', trending: next });
          });
        },
      );
      cancelAgent = cancel;
    },
    async approveProposal(id) {
      const next = await update((state) => {
        approve(state, id);
        return trending(state);
      });
      send({ type: 'trending', trending: next });
    },
  };

  return {
    demo,
    async lookup(type, value) {
      const prepared = await prepare(hasher, type, value);
      return lookup(await load(), prepared);
    },
    async report(input: ReportInput) {
      if (!isValidDeviceId(device.deviceId)) throw new BusError('INVALID_INPUT', 'deviceId');
      return submit(await prepareReport(hasher, input), device.deviceId);
    },
    alerts: async () => recentAlerts(await load()),
    trending: async () => trending(await load()),
    subscribe: (handler) => emitter.subscribe(handler),
    close() {
      if (closed) return;
      channel.postMessage({ kind: 'bye', from: device } satisfies Message);
      closed = true;
      cancelAgent?.();
      clearInterval(beat);
      channel.close();
      emitter.clear();
    },
  };
}
