import type { CountRange, RiskLevel } from './types.ts';

export interface Thresholds {
  suspicious: number;
  highRisk: number;
}

export const DEFAULT_THRESHOLDS: Thresholds = { suspicious: 1, highRisk: 3 };

export function score(independentDevices: number, thresholds: Thresholds = DEFAULT_THRESHOLDS): RiskLevel {
  if (independentDevices >= thresholds.highRisk) return 'HIGH_RISK';
  if (independentDevices >= thresholds.suspicious) return 'SUSPICIOUS';
  return 'UNKNOWN';
}

/** True only on the transition into HIGH_RISK, so an indicator alerts once. */
export function crossesAlert(before: number, after: number, thresholds: Thresholds = DEFAULT_THRESHOLDS): boolean {
  return score(before, thresholds) !== 'HIGH_RISK' && score(after, thresholds) === 'HIGH_RISK';
}

export function countRange(count: number): CountRange {
  if (count === 0) return '0';
  if (count <= 2) return '1-2';
  if (count <= 10) return '3-10';
  return '>10';
}
