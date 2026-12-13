// Domain state shared by LocalSignalBus and the server. Holds hashes and masks only, never raw values.
import { AGENT_PROPOSAL } from './agent.ts';
import type { Hasher } from './hmac.ts';
import { maskIndicator, normalizeIndicator } from './normalize.ts';
import { redact } from './redact.ts';
import { adviceFor, SCENARIO_IDS, TREND_SCENARIOS } from './scenarios.ts';
import { countRange, crossesAlert, DEFAULT_THRESHOLDS, score } from './score.ts';
import { SEED_X_REPORTERS } from './seed.ts';
import {
  BusError, EVIDENCE_CHANNELS, EVIDENCE_LOSS, EVIDENCE_SIGNS, EVIDENCE_WHEN, SIGNAL_CODES,
  type AiProposal, type Alert, type CallSignal, type EvidenceSummary, type IncomingCall, type IndicatorType,
  type LookupResult, type ReportEvidence, type ReportInput, type ReportResult, type ScenarioId, type Trending,
  type TrendingStats,
} from './types.ts';

const HOUR = 3_600_000;
const DAY = 24 * HOUR;
export const SPREADING_PER_HOUR = 5;
export const MAX_DESCRIPTION = 500;
export const MAX_EXCERPT = 280;
export const MAX_ATTACHMENTS = 3;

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
  /** deviceId -> evidence that reporter chose to share (optional; old saved states do not have it) */
  evidence?: Record<string, ReportEvidence>;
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

/** Validates evidence and keeps only the contract fields. The excerpt is redacted again here, whatever the client did. */
export function sanitizeEvidence(raw: unknown): ReportEvidence | undefined {
  if (raw === undefined || raw === null) return undefined;
  if (!isRecord(raw)) throw new BusError('INVALID_INPUT', 'evidence');
  const bad = (): never => { throw new BusError('INVALID_INPUT', 'evidence'); };
  const pick = <T extends string>(value: unknown, allowed: readonly T[]): T | undefined => {
    if (value === undefined) return undefined;
    return typeof value === 'string' && (allowed as readonly string[]).includes(value) ? (value as T) : bad();
  };
  const out: ReportEvidence = {};
  const channel = pick(raw.channel, EVIDENCE_CHANNELS); if (channel) out.channel = channel;
  const when = pick(raw.when, EVIDENCE_WHEN); if (when) out.when = when;
  const loss = pick(raw.loss, EVIDENCE_LOSS); if (loss) out.loss = loss;
  if (raw.signs !== undefined) {
    if (!Array.isArray(raw.signs) || raw.signs.length > EVIDENCE_SIGNS.length) bad();
    const signs = [...new Set((raw.signs as unknown[]).map((s) => pick(s, EVIDENCE_SIGNS) ?? bad()))];
    if (signs.length) out.signs = signs;
  }
  if (raw.excerpt !== undefined) {
    if (typeof raw.excerpt !== 'string' || raw.excerpt.length > MAX_EXCERPT * 4) bad();
    const excerpt = redact(raw.excerpt as string).replace(/\s+/g, ' ').trim().slice(0, MAX_EXCERPT);
    if (excerpt) out.excerpt = excerpt;
  }
  if (raw.attachments !== undefined) {
    if (!Number.isInteger(raw.attachments) || (raw.attachments as number) < 0 || (raw.attachments as number) > MAX_ATTACHMENTS) bad();
    if (raw.attachments) out.attachments = raw.attachments as number;
  }
  return Object.keys(out).length ? out : undefined;
}

export type PreparedReport = Prepared & { scenarioId: ScenarioId; evidence?: ReportEvidence };

export async function prepareReport(hasher: Hasher, input: ReportInput): Promise<PreparedReport> {
  if (!input || typeof input !== 'object') throw new BusError('INVALID_INPUT');
  const { type, value, scenarioId, description } = input;
  if (!SCENARIO_IDS.includes(scenarioId)) throw new BusError('INVALID_INPUT', 'scenarioId');
  // The description is only validated: it is never stored or forwarded.
  if (description !== undefined && (typeof description !== 'string' || description.length > MAX_DESCRIPTION)) {
    throw new BusError('INVALID_INPUT', 'description');
  }
  const evidence = sanitizeEvidence(input.evidence);
  return { ...(await prepare(hasher, type, value)), scenarioId, ...(evidence ? { evidence } : {}) };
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

/** Tolerates junk: saved state comes from localStorage. Only valid enum values are counted. */
function summarizeEvidence(indicator: Indicator): EvidenceSummary | undefined {
  const list = Object.values(indicator.evidence ?? {}).filter(isRecord);
  if (!list.length) return undefined;
  const channels = new Map<string, number>();
  const signs = new Map<string, number>();
  let lossReports = 0;
  let attachments = 0;
  const excerpts: string[] = [];
  for (const e of list) {
    if (typeof e.channel === 'string' && (EVIDENCE_CHANNELS as readonly string[]).includes(e.channel)) channels.set(e.channel, (channels.get(e.channel) ?? 0) + 1);
    if (Array.isArray(e.signs)) for (const s of e.signs) if (typeof s === 'string' && (EVIDENCE_SIGNS as readonly string[]).includes(s)) signs.set(s, (signs.get(s) ?? 0) + 1);
    if (typeof e.loss === 'string' && e.loss !== 'NONE' && (EVIDENCE_LOSS as readonly string[]).includes(e.loss)) lossReports += 1;
    if (Number.isInteger(e.attachments) && (e.attachments as number) > 0) attachments += Math.min(e.attachments as number, MAX_ATTACHMENTS);
    if (typeof e.excerpt === 'string' && e.excerpt) excerpts.push(e.excerpt.slice(0, MAX_EXCERPT));
  }
  const ranked = <K extends string>(m: Map<string, number>) => [...m].sort((a, b) => b[1] - a[1]).map(([k, count]) => ({ k: k as K, count }));
  return {
    reportsWithEvidence: list.length,
    channels: ranked<EvidenceSummary['channels'][number]['channel']>(channels).map(({ k, count }) => ({ channel: k, count })),
    signs: ranked<EvidenceSummary['signs'][number]['sign']>(signs).map(({ k, count }) => ({ sign: k, count })),
    lossReports,
    attachments,
    excerpts: excerpts.slice(-3).reverse(),
  };
}

export function lookup(state: StoreState, p: Prepared): LookupResult {
  const found = state.indicators[p.hash];
  const count = found ? Object.keys(found.reporters).length : 0;
  const scenarioId = found ? dominantScenario(found) : null;
  const evidence = found ? summarizeEvidence(found) : undefined;
  return {
    ...(evidence ? { evidence } : {}),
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
export function report(state: StoreState, p: PreparedReport, deviceId: string, now = Date.now()): ReportOutcome {
  if (!isValidDeviceId(deviceId)) throw new BusError('INVALID_INPUT', 'deviceId');
  const indicator = (state.indicators[p.hash] ??= { type: p.type, masked: p.masked, reporters: Object.create(null) as Record<string, ScenarioId>, lastReportedAt: now });  const before = Object.keys(indicator.reporters).length;
  const base = { masked: p.masked, hashPrefix: p.hash.slice(0, 8) };
  if (Object.hasOwn(indicator.reporters, deviceId)) {
    return { result: { ...base, status: 'duplicate', level: score(before) } };
  }
  indicator.reporters[deviceId] = p.scenarioId;
  indicator.lastReportedAt = now;
  if (p.evidence) (indicator.evidence ??= Object.create(null) as Record<string, ReportEvidence>)[deviceId] = p.evidence;
  const outcome: ReportOutcome = { result: { ...base, status: 'accepted', level: score(before + 1) } };
  if (crossesAlert(before, before + 1)) {
    const scenarioId = dominantScenario(indicator);
    outcome.alert = {
      id: crypto.randomUUID(), type: p.type, masked: p.masked, scenarioId,
      level: 'HIGH_RISK', advice: adviceFor(scenarioId), createdAt: now,
    };
    state.alerts.unshift(outcome.alert);
  }
  if (p.scenarioId !== 'OTHER') state.reports.push({ scenarioId: p.scenarioId, at: now });
  // Every accepted report changes the statistics, so every accepted report refreshes them.
  outcome.trending = trending(state, now);
  return outcome;
}

export function recentAlerts(state: StoreState, now = Date.now()): Alert[] {
  return state.alerts.filter((a) => now - a.createdAt < DAY);
}

const STATS_LIMIT = 20;

/** Statistics over everything reported so far: masked values and ranges only, never hashes or device ids. */
export function indicatorStats(state: StoreState): TrendingStats {
  const rows = Object.values(state.indicators)
    .map((i) => ({ i, count: Object.keys(i.reporters).length }))
    .filter((r) => r.count > 0)
    .sort((a, b) => b.count - a.count || b.i.lastReportedAt - a.i.lastReportedAt);
  const byType: Record<IndicatorType, number> = { phone: 0, bank: 0, url: 0 };
  let reports = 0, highRisk = 0, withEvidence = 0;
  for (const { i, count } of rows) {
    if (i.type in byType) byType[i.type] += 1;
    reports += count;
    if (score(count) === 'HIGH_RISK') highRisk += 1;
    if (summarizeEvidence(i)) withEvidence += 1;
  }
  return {
    totals: { indicators: rows.length, reports, highRisk, withEvidence, byType },
    indicators: rows.slice(0, STATS_LIMIT).map(({ i, count }) => ({
      type: i.type, masked: i.masked, level: score(count), reportCount: countRange(count),
      scenarioId: dominantScenario(i), lastReportedAt: i.lastReportedAt, withEvidence: !!summarizeEvidence(i),
    })),
  };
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
  return { scenarios, proposals: state.proposal ? [{ ...state.proposal }] : [], stats: indicatorStats(state) };
}

export function propose(state: StoreState): void {
  state.proposal ??= { ...AGENT_PROPOSAL };
}

export function approve(state: StoreState, id: unknown): void {
  if (!state.proposal || state.proposal.id !== id) throw new BusError('INVALID_INPUT', 'id');
  state.proposal.status = 'APPROVED';
}

/** Prepared (hashed + masked) forms of the demo callers; the raw numbers never need to reach the browser bundle. */
export interface SeededIndicator {
  prepared: Prepared;
  scenarioId: Exclude<ScenarioId, 'OTHER'>;
  reporters: number;
  hoursAgo: number;
  evidence: ReportEvidence[];
}
export interface DemoFixtures {
  X: Prepared;
  W: Prepared;
  /** Extra fake indicators for the statistics tab */
  seeded: SeededIndicator[];
}

export async function seedState(fixtures: DemoFixtures, generation = 0, now = Date.now()): Promise<StoreState> {
  const state: StoreState = { indicators: {}, alerts: [], reports: [], proposal: null, generation };
  const x = fixtures.X;
  SEED_X_REPORTERS.forEach((deviceId, i) =>
    report(state, { ...x, scenarioId: 'IMPERSONATE_POLICE' }, deviceId, now - (3 - i) * HOUR),
  );
  // Written directly (not through report()) so seeding creates no alerts and leaves the scenario trend untouched.
  for (const s of fixtures.seeded) {
    const reporters = Object.create(null) as Record<string, ScenarioId>;
    const evidence = Object.create(null) as Record<string, ReportEvidence>;
    for (let n = 0; n < s.reporters; n++) {
      const id = `seed-${s.prepared.hash.slice(0, 8)}-${n}`;
      reporters[id] = s.scenarioId;
      const e = s.evidence[n];
      if (e) evidence[id] = e;
    }
    state.indicators[s.prepared.hash] = {
      type: s.prepared.type, masked: s.prepared.masked, reporters, lastReportedAt: now - s.hoursAgo * HOUR,
      ...(Object.keys(evidence).length ? { evidence } : {}),
    };
  }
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
