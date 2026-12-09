// Shapes copied from prototype/docs/architecture/api/demo-contract.md §2-§3. Do not change here without changing the contract.
export type IndicatorType = 'phone' | 'bank' | 'url';
export type RiskLevel = 'UNKNOWN' | 'SUSPICIOUS' | 'HIGH_RISK';
export type ScenarioId =
  | 'IMPERSONATE_POLICE' | 'INVESTMENT' | 'TASK_JOB'
  | 'IMPERSONATE_BANK' | 'ONLINE_SHOPPING' | 'OTHER';
export type CountRange = '0' | '1-2' | '3-10' | '>10';

export interface Device {
  deviceId: string;
  slot: string;
  role: 'phone' | 'control';
}

export interface LookupResult {
  type: IndicatorType;
  masked: string;
  level: RiskLevel;
  reportCount: CountRange;
  scenarioId: ScenarioId | null;
  lastReportedAt: number | null;
  advice: string[];
}

export interface ReportInput {
  type: IndicatorType;
  value: string;
  scenarioId: ScenarioId;
  description?: string;
}

export interface ReportResult {
  status: 'accepted' | 'duplicate';
  masked: string;
  hashPrefix: string;
  level: RiskLevel;
  notifiedDevices: number;
}

export interface Alert {
  id: string;
  type: IndicatorType;
  masked: string;
  scenarioId: ScenarioId;
  level: 'HIGH_RISK';
  advice: string[];
  createdAt: number;
}

export interface ScenarioTrend {
  scenarioId: ScenarioId;
  count24h: number;
  direction: 'up' | 'flat';
  spreading: boolean;
}

export interface AiProposal {
  id: string;
  name: string;
  signs: string[];
  advice: string[];
  evidenceCount: number;
  status: 'AI_PROPOSED' | 'APPROVED';
  modelId: string;
  simulated: true;
}

export interface Trending {
  scenarios: ScenarioTrend[];
  proposals: AiProposal[];
}

export interface AgentStep {
  step: 1 | 2 | 3 | 4;
  text: string;
  evidence?: string[];
  simulated: true;
}

export interface IncomingCall {
  callId: string;
  masked: string;
  level: RiskLevel;
  scenarioId: ScenarioId | null;
}

export const SIGNAL_CODES = [
  'UNKNOWN_CALLER', 'NUMBER_RISK_LEVEL', 'LONG_CALL',
  'KW_AUTHORITY_THREAT', 'KW_SECRECY', 'KW_MONEY_TRANSFER_URGENT',
  'KW_INSTALL_APP', 'KW_OTP_REQUEST', 'SCENARIO_MATCH', 'DEEPFAKE_SCORE',
] as const;
export type SignalCode = (typeof SIGNAL_CODES)[number];

export interface CallSignal {
  callId: string;
  code: SignalCode;
  value?: number;
}

export type BusEvent =
  | { type: 'alert'; alert: Alert; popup: boolean }
  | { type: 'trending'; trending: Trending }
  | { type: 'presence'; phones: number }
  | { type: 'agent.step'; step: AgentStep }
  | { type: 'call.incoming'; call: IncomingCall }
  | { type: 'call.signal'; signal: CallSignal }
  | { type: 'reset' };

export interface SignalBus {
  lookup(type: IndicatorType, value: string): Promise<LookupResult>;
  report(input: ReportInput): Promise<ReportResult>;
  alerts(): Promise<Alert[]>;
  trending(): Promise<Trending>;
  subscribe(handler: (e: BusEvent) => void): () => void;
  close(): void;
  demo: DemoControls;
}

export interface DemoControls {
  reset(): Promise<void>;
  simulateReport(key: 'X'): Promise<ReportResult>;
  call(targetSlot: string, caller: 'X' | 'W'): Promise<{ callId: string }>;
  signal(targetSlot: string, signal: CallSignal): Promise<void>;
  runAgent(): Promise<void>;
  approveProposal(id: string): Promise<void>;
}

export type BusErrorCode = 'INVALID_VALUE' | 'INVALID_INPUT' | 'DEMO_DISABLED' | 'UNAVAILABLE';

/** Never carries the entered value: the message is the code only. */
export class BusError extends Error {
  readonly code: BusErrorCode;
  readonly field?: string;
  constructor(code: BusErrorCode, field?: string) {
    super(code);
    this.name = 'BusError';
    this.code = code;
    if (field !== undefined) this.field = field;
  }
}
