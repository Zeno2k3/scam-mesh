import { describe, expect, it } from 'vitest';
import type { CallSignal } from '@scam-mesh/core';
import {
  DEEPFAKE_SHOW_THRESHOLD,
  SIMULATED_DEEPFAKE_SCORE,
  createSimulatedDeepfakeDetector,
  deepfakeFromSignals,
  formatDeepfake,
} from './deepfake.ts';

const df = (value?: number): CallSignal => ({ callId: 'c1', code: 'DEEPFAKE_SCORE', ...(value === undefined ? {} : { value }) });

describe('deepfake (simulated)', () => {
  it('constants match the shared interface', () => {
    expect(SIMULATED_DEEPFAKE_SCORE).toBe(0.9);
    expect(DEEPFAKE_SHOW_THRESHOLD).toBe(0.5);
  });

  it('simulated detector echoes the given value and defaults to 0.9', async () => {
    const d = createSimulatedDeepfakeDetector();
    const a = await d.analyze({ value: 0.7 });
    expect(a).toEqual({ score: 0.7, label: 'Giọng nói: có dấu hiệu tổng hợp', modelId: 'simulated-v0', simulated: true });
    expect((await d.analyze(undefined)).score).toBe(0.9);
    expect((await d.analyze({})).score).toBe(0.9);
    expect((await d.analyze({ value: 3 })).score).toBe(1);
  });

  it('returns null without a DEEPFAKE_SCORE signal or below the threshold', () => {
    expect(deepfakeFromSignals([])).toBeNull();
    expect(deepfakeFromSignals([{ callId: 'c1', code: 'KW_SECRECY' }])).toBeNull();
    expect(deepfakeFromSignals([df(0.49)])).toBeNull();
    expect(deepfakeFromSignals([df(0.5)])?.score).toBe(0.5);
  });

  it('takes the strongest DEEPFAKE_SCORE signal', () => {
    const r = deepfakeFromSignals([df(0.3), { callId: 'c1', code: 'KW_SECRECY' }, df(0.9), df(0.6)]);
    expect(r?.score).toBe(0.9);
  });

  it('is always marked simulated with the simulated model id', () => {
    const r = deepfakeFromSignals([df(SIMULATED_DEEPFAKE_SCORE)]);
    expect(r?.simulated).toBe(true);
    expect(r?.modelId).toBe('simulated-v0');
  });

  it('formats as a rounded percentage', () => {
    const r = deepfakeFromSignals([df(0.9)]);
    expect(r && formatDeepfake(r)).toBe('Giọng nói: có dấu hiệu tổng hợp (90%)');
    expect(formatDeepfake({ score: 0.555, label: 'Giọng nói: có dấu hiệu tổng hợp', modelId: 'x', simulated: true })).toBe('Giọng nói: có dấu hiệu tổng hợp (56%)');
  });
});
