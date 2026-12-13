import type { CallSignal } from '@scam-mesh/core';

/**
 * Synthetic-voice (deepfake) indicator for the incoming-call screen (E4 / SM-056).
 * On the demo there is no real model: the score comes from a simulated DEEPFAKE_SCORE signal
 * sent from the control page, so every result is marked simulated (design spec §8.0/§8.1).
 */
export interface DeepfakeResult {
  /** 0..1 */
  score: number;
  label: string;
  modelId: string;
  simulated: boolean;
}

export interface DeepfakeDetector {
  analyze(chunk: unknown): Promise<DeepfakeResult>;
}

export const SIMULATED_DEEPFAKE_SCORE = 0.9;
export const DEEPFAKE_SHOW_THRESHOLD = 0.5;
export const SIMULATED_DEEPFAKE_MODEL_ID = 'simulated-v0';
export const DEEPFAKE_LABEL = 'Giọng nói: có dấu hiệu tổng hợp';

const clamp01 = (n: number): number => (Number.isFinite(n) ? Math.min(1, Math.max(0, n)) : 0);

const result = (score: number): DeepfakeResult => ({
  score: clamp01(score),
  label: DEEPFAKE_LABEL,
  modelId: SIMULATED_DEEPFAKE_MODEL_ID,
  simulated: true,
});

/** Stand-in for a real audio model: analyze({ value }) echoes `value` (default SIMULATED_DEEPFAKE_SCORE). No audio is read. */
export function createSimulatedDeepfakeDetector(): DeepfakeDetector {
  return {
    analyze(chunk: unknown): Promise<DeepfakeResult> {
      const v =
        chunk !== null && typeof chunk === 'object' && typeof (chunk as { value?: unknown }).value === 'number'
          ? (chunk as { value: number }).value
          : SIMULATED_DEEPFAKE_SCORE;
      return Promise.resolve(result(v));
    },
  };
}

/** Synchronous, for render: the strongest DEEPFAKE_SCORE signal, or null when none reaches DEEPFAKE_SHOW_THRESHOLD. */
export function deepfakeFromSignals(signals: readonly CallSignal[]): DeepfakeResult | null {
  let best: number | null = null;
  for (const s of signals) {
    if (s.code !== 'DEEPFAKE_SCORE') continue;
    const v = clamp01(s.value ?? SIMULATED_DEEPFAKE_SCORE);
    if (best === null || v > best) best = v;
  }
  if (best === null || best < DEEPFAKE_SHOW_THRESHOLD) return null;
  return result(best);
}

/** "Giọng nói: có dấu hiệu tổng hợp (90%)" */
export function formatDeepfake(r: DeepfakeResult): string {
  return `${r.label} (${Math.round(clamp01(r.score) * 100)}%)`;
}
