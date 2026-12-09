// Domain state shared by LocalSignalBus and the server. Holds hashes and masks only, never raw values.
import { AGENT_PROPOSAL } from './agent.ts';
import type { Hasher } from './hmac.ts';
import { maskIndicator, normalizeIndicator } from './normalize.ts';
import { adviceFor, SCENARIO_IDS, TREND_SCENARIOS } from './scenarios.ts';
import { countRange, crossesAlert, DEFAULT_THRESHOLDS, score } from './score.ts';
import { SEED_X_REPORTERS } from './seed.ts';
import {
  BusError, SIGNAL_CODES,
  type AiProposal, type Alert, type CallSignal, type IncomingCall, type IndicatorType,
  type LookupResult, type ReportInput, type ReportResult, type ScenarioId, type Trending,
} from './types.ts';

const HOUR = 3_600_000;
const DAY = 24 * HOUR;
export const SPREADING_PER_HOUR = 5;
export const MAX_DESCRIPTION = 500;

const DEVICE_ID = /^[A-Za-z0-9_-]{8,64}$/;
/** Same shape the server accepts in X-Device-Id, minus names that are unsafe as object keys. */
export function isValidDeviceId(id: unknown): id is string {
  return typeof id === 'string' && DEVICE_ID.test(id) && id !== '__proto__';
}

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);

/** Shape check for state read from untrusted storage (localStorage may hold anything). */
export function isStoreState(v: unknown): v is StoreState {
  if (!isRecord(v)) return false;
  if (!Number.isSafeInteger(v.generation) || !Array.isArray(v.alerts) || !Array.isArray(v.reports)) return false;
  if (v.proposal !== null && !isRecord(v.proposal)) return false;
  if (!isRecord(v.indicators)) return false;
  if (!v.alerts.every((a) => isRecord(a) && typeof a.createdAt === 'number')) return false;
  if (!v.reports.every((r) => isRecord(r) && typeof r.scenarioId === 'string' && typeof r.at === 'number')) return false;
  return Object.values(v.indicators).every(
    (i) => isRecord(i) && typeof i.type === 'string' && typeof i.masked === 'string' &&
      typeof i.lastReportedAt === 'number' && isRecord(i.reporters),
  );
}

interface Indicator {
  type: IndicatorType;
  masked: string;
  /** deviceId -> scenario it reported; one entry per device */
  reporters: Record<string, ScenarioId>;
  lastReportedAt: number;
}

export interface StoreState {
  indicators: Record<string, Indicator>;
  alerts: Alert[];
  reports: { scenarioId: ScenarioId; at: number }[];
  proposal: AiProposal | null;
  /** bumps on reset so that in-flight agent runs can be discarded */
  generation: number;
}

/** A validated indicator with the raw value already discarded. */
export interface Prepared {
  type: IndicatorType;
  hash: string;
  masked: string;
}

export async function prepare(hasher: Hasher, type: IndicatorType, value: string): Promise<Prepared> {
  const normalized = normalizeIndicator(type, value);
  return { type, hash: await hasher(type, normalized), masked: maskIndicator(type, normalized) };
}

export async function prepareReport(hasher: Hasher, input: ReportInput): Promise<Prepared & { scenarioId: ScenarioId }> {
  if (!input || typeof input !== 'object') throw new BusError('INVALID_INPUT');
  const { type, value, scenarioId, description } = input;
  if (!SCENARIO_IDS.includes(scenarioId)) throw new BusError('INVALID_INPUT', 'scenarioId');
  // The description is only validated: it is never stored or forwarded.
  if (description !== undefined && (typeof description !== 'string' || description.length > MAX_DESCRIPTION)) {
    throw new BusError('INVALID_INPUT', 'description');
  }
  return { ...(await prepare(hasher, type, value)), scenarioId };
}

export function assertSlot(slot: unknown): asserts slot is string {
  if (typeof slot !== 'string' || !/^[A-Za-z0-9_-]{1,16}$/.test(slot)) throw new BusError('INVALID_INPUT', 'targetSlot');
}

/** Returns a copy holding only the contract fields. */
export function parseSignal(signal: unknown): CallSignal {
  const s = (signal ?? {}) as Partial<CallSignal>;
  const valid =
    typeof s.callId === 'string' && /^[A-Za-z0-9_-]{1,64}$/.test(s.callId) &&
    SIGNAL_CODES.includes(s.code as CallSignal['code']) &&
    (s.value === undefined || Number.isFinite(s.value));
  if (!valid) throw new BusError('INVALID_INPUT', 'signal');
  return { callId: s.callId!, code: s.code!, ...(s.value === undefined ? {} : { value: s.value }) };
}

function dominantScenario(indicator: Indicator): ScenarioId {
  const counts = new Map<ScenarioId, number>();
  for (const id of Object.values(indicator.reporters)) counts.set(id, (counts.get(id) ?? 0) + 1);
  // A named scenario wins over OTHER; ties go to the first reported.
  const ranked = [...counts].sort((a, b) => Number(a[0] === 'OTHER') - Number(b[0] === 'OTHER') || b[1] - a[1]);
  return ranked[0]?.[0] ?? 'OTHER';
}

export function lookup(state: StoreState, p: Prepared): LookupResult {
  const found = state.indicators[p.hash];
  const count = found ? Object.keys(found.reporters).length : 0;
  const scenarioId = found ? dominantScenario(found) : null;
  return {
    type: p.type,
    masked: p.masked,
    level: score(count, DEFAULT_THRESHOLDS),
    reportCount: countRange(count),
    scenarioId,
    lastReportedAt: found?.lastReportedAt ?? null,
    advice: adviceFor(scenarioId),
  };
}

export interface ReportOutcome {
  result: Omit<ReportResult, 'notifiedDevices'>;
  alert?: Alert;
  trending?: Trending;
}

/** Mutates state. */
export function report(state: StoreState, p: Prepared & { scenarioId: ScenarioId }, deviceId: string, now = Date.now()): ReportOutcome {
  if (!isValidDeviceId(deviceId)) throw new BusError('INVALID_INPUT', 'deviceId');
  const indicator = (state.indicators[p.hash] ??= { type: p.type, masked: p.masked, reporters: Object.create(null) as Record<string, ScenarioId>, lastReportedAt: now });  const before = Object.keys(indicator.reporters).length;
  const base = { masked: p.masked, hashPrefix: p.hash.slice(0, 8) };
  if (Object.hasOwn(indicator.reporters, deviceId)) {
    return { result: { ...base, status: 'duplicate', level: score(before) } };
  }
  indicator.reporters[deviceId] = p.scenarioId;
  indicator.lastReportedAt = now;
  const outcome: ReportOutcome = { result: { ...base, status: 'accepted', level: score(before + 1) } };
  if (crossesAlert(before, before + 1)) {
    const scenarioId = dominantScenario(indicator);
    outcome.alert = {
      id: crypto.randomUUID(), type: p.type, masked: p.masked, scenarioId,
      level: 'HIGH_RISK', advice: adviceFor(scenarioId), createdAt: now,
    };
    state.alerts.unshift(outcome.alert);
  }
  if (p.scenarioId !== 'OTHER') {
    state.reports.push({ scenarioId: p.scenarioId, at: now });
    outcome.trending = trending(state, now);
  }
  return outcome;
}

export function recentAlerts(state: StoreState, now = Date.now()): Alert[] {
  return state.alerts.filter((a) => now - a.createdAt < DAY);
}

export function trending(state: StoreState, now = Date.now()): Trending {
  const scenarios = TREND_SCENARIOS.map((scenarioId) => {
    const times = state.reports.filter((r) => r.scenarioId === scenarioId && now - r.at < DAY).map((r) => r.at);
    const lastHour = times.filter((at) => now - at < HOUR).length;
    return {
      scenarioId,
      count24h: times.length,
      direction: lastHour > 0 ? ('up' as const) : ('flat' as const),
      spreading: lastHour >= SPREADING_PER_HOUR,
    };
  }).sort((a, b) => b.count24h - a.count24h);
  return { scenarios, proposals: state.proposal ? [{ ...state.proposal }] : [] };
}

export function propose(state: StoreState): void {
  state.proposal ??= { ...AGENT_PROPOSAL };
}

export function approve(state: StoreState, id: unknown): void {
  if (!state.proposal || state.proposal.id !== id) throw new BusError('INVALID_INPUT', 'id');
  state.proposal.status = 'APPROVED';
}

/** Prepared (hashed + masked) forms of the demo callers; the raw numbers never need to reach the browser bundle. */
export type DemoFixtures = Record<'X' | 'W', Prepared>;

export async function seedState(fixtures: DemoFixtures, generation = 0, now = Date.now()): Promise<StoreState> {
  const state: StoreState = { indicators: {}, alerts: [], reports: [], proposal: null, generation };
  const x = fixtures.X;
  SEED_X_REPORTERS.forEach((deviceId, i) =>
    report(state, { ...x, scenarioId: 'IMPERSONATE_POLICE' }, deviceId, now - (3 - i) * HOUR),
  );
  return state;
}

export async function incomingCall(state: StoreState, fixtures: DemoFixtures, caller: unknown): Promise<IncomingCall> {
  if (caller !== 'X' && caller !== 'W') throw new BusError('INVALID_INPUT', 'caller');
  const { masked, level, scenarioId } = lookup(state, fixtures[caller]);
  return { callId: crypto.randomUUID(), masked, level, scenarioId };
}

export async function simulatedReport(fixtures: DemoFixtures, key: unknown) {
  if (key !== 'X') throw new BusError('INVALID_INPUT', 'key');
  const input = { ...fixtures.X, scenarioId: 'IMPERSONATE_POLICE' as const };
  return { input, deviceId: `seed-sim-${crypto.randomUUID()}` };
}
