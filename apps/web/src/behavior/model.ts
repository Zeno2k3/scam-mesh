import type { CallSignal, RiskLevel, SignalCode } from '@scam-mesh/core';

/** Contract §6 BehaviorRiskModel. Rules with weights, not machine learning; inputs on the demo are simulated signal codes. */
export interface BehaviorRiskModel {
  score(signals: CallSignal[]): {
    score: number;
    level: 'OK' | 'WARN' | 'DANGER';
    reasons: string[];
    modelId: string;
    simulated: boolean;
  };
}

export interface BehaviorConfig {
  warn: number;
  danger: number;
  /** Points added once per distinct signal code (DEEPFAKE_SCORE and NUMBER_RISK_LEVEL scale with `value`). */
  weights: Record<SignalCode, number>;
}

/** Backlog SM-057 / SM-054 AC4–AC5 (WARN 50, DANGER 80). Approved as-is by PO, spec E4 §7 D-057-1 (contract §9.7). */
export const DEFAULT_BEHAVIOR_CONFIG: BehaviorConfig = {
  warn: 50,
  danger: 80,
  weights: {
    UNKNOWN_CALLER: 15,
    NUMBER_RISK_LEVEL: 10, // × value 0..2
    LONG_CALL: 10,
    KW_AUTHORITY_THREAT: 25,
    KW_SECRECY: 25,
    KW_MONEY_TRANSFER_URGENT: 35,
    KW_INSTALL_APP: 25,
    KW_OTP_REQUEST: 30,
    SCENARIO_MATCH: 10,
    DEEPFAKE_SCORE: 30, // × value 0..1
  },
};

const REASON: Record<SignalCode, string> = {
  UNKNOWN_CALLER: 'Số lạ, chưa có trong danh bạ',
  NUMBER_RISK_LEVEL: 'Số này đã được cộng đồng báo cáo',
  LONG_CALL: 'Cuộc gọi kéo dài từ số lạ',
  KW_AUTHORITY_THREAT: 'Người gọi tự xưng cơ quan chức năng và đe dọa',
  KW_SECRECY: 'Người gọi yêu cầu giữ bí mật',
  KW_MONEY_TRANSFER_URGENT: 'Người gọi giục chuyển tiền gấp',
  KW_INSTALL_APP: 'Người gọi yêu cầu cài ứng dụng',
  KW_OTP_REQUEST: 'Người gọi yêu cầu đọc mã OTP',
  SCENARIO_MATCH: 'Nội dung khớp mẫu lừa đảo đang lan rộng',
  DEEPFAKE_SCORE: 'Giọng nói có dấu hiệu tổng hợp (mô phỏng)',
};

export const BEHAVIOR_MODEL_ID = 'behavior-rules-v0';

export function createBehaviorModel(config: BehaviorConfig = DEFAULT_BEHAVIOR_CONFIG): BehaviorRiskModel {
  return {
    score(signals) {
      // Repeated codes count once, the strongest value wins (a repeated keyword must not inflate the score).
      const best = new Map<SignalCode, number>();
      for (const s of signals) best.set(s.code, Math.max(best.get(s.code) ?? 0, s.value ?? 1));
      const parts: { code: SignalCode; points: number }[] = [];
      for (const [code, value] of best) {
        const scaled = code === 'NUMBER_RISK_LEVEL' || code === 'DEEPFAKE_SCORE' ? value : 1;
        const points = config.weights[code] * scaled;
        if (points > 0) parts.push({ code, points });
      }
      const score = Math.min(100, Math.round(parts.reduce((sum, p) => sum + p.points, 0)));
      const level = score >= config.danger ? 'DANGER' : score >= config.warn ? 'WARN' : 'OK';
      const reasons = parts
        .sort((a, b) => b.points - a.points)
        .slice(0, 3)
        .map((p) => REASON[p.code]);
      return { score, level, reasons, modelId: BEHAVIOR_MODEL_ID, simulated: false };
    },
  };
}

/** Signals the phone derives itself when a call arrives (contract §8.4), before any simulated signal. */
export function baseSignals(callId: string, level: RiskLevel): CallSignal[] {
  const out: CallSignal[] = [];
  if (level === 'UNKNOWN') out.push({ callId, code: 'UNKNOWN_CALLER' });
  out.push({ callId, code: 'NUMBER_RISK_LEVEL', value: level === 'HIGH_RISK' ? 2 : level === 'SUSPICIOUS' ? 1 : 0 });
  return out;
}

/** Demo call scripts played from the control page (SM-049 AC5/AC6). Codes only, no transcript.
 *  Scam: 3 signals, WARN at the 2nd and DANGER at the 3rd (spec E4 D-057-2 dropped KW_INSTALL_APP). */
export const SCAM_SCRIPT: SignalCode[] = ['KW_AUTHORITY_THREAT', 'KW_SECRECY', 'KW_MONEY_TRANSFER_URGENT'];
export const HARMLESS_SCRIPT: SignalCode[] = ['LONG_CALL'];
