import { describe, expect, it } from 'vitest';
import type { CallSignal, SignalCode } from '@scam-mesh/core';
import { HARMLESS_SCRIPT, SCAM_SCRIPT, baseSignals, createBehaviorModel } from './model.ts';

const model = createBehaviorModel();
const sig = (code: SignalCode, value?: number): CallSignal => ({ callId: 'c1', code, ...(value === undefined ? {} : { value }) });
const run = (codes: SignalCode[]) => model.score([...baseSignals('c1', 'UNKNOWN'), ...codes.map((c) => sig(c))]);

describe('behavior-rules-v0', () => {
  it('scam 1: authority + secrecy + money goes OK → WARN (2nd) → DANGER (3rd), score rising each time', () => {
    const [a, b, c] = [run(SCAM_SCRIPT.slice(0, 1)), run(SCAM_SCRIPT.slice(0, 2)), run(SCAM_SCRIPT.slice(0, 3))];
    expect(a.level).toBe('OK');
    expect(b.level).toBe('WARN');
    expect(c.level).toBe('DANGER');
    expect(a.score).toBeLessThan(b.score);
    expect(b.score).toBeLessThan(c.score);
  });
  it('scam 2: OTP request + app install + secrecy from an unknown caller is DANGER', () => {
    expect(run(['KW_OTP_REQUEST', 'KW_INSTALL_APP', 'KW_SECRECY']).level).toBe('DANGER');
  });
  it('scam 3: simulated synthetic voice plus secrecy reaches WARN', () => {
    const r = model.score([...baseSignals('c1', 'UNKNOWN'), sig('KW_SECRECY'), sig('DEEPFAKE_SCORE', 0.9)]);
    expect(r.level).toBe('WARN');
    expect(r.reasons).toContain('Giọng nói có dấu hiệu tổng hợp (mô phỏng)');
  });
  it('harmless 1: delivery call (long call only) never exceeds WARN', () => {
    expect(['OK', 'WARN']).toContain(run(HARMLESS_SCRIPT).level);
  });
  it('harmless 2: nothing but an unknown caller stays OK', () => {
    expect(run([]).level).toBe('OK');
  });
  it('harmless 3: a relative from a known number scores 0', () => {
    expect(model.score([sig('NUMBER_RISK_LEVEL', 0)]).score).toBe(0);
  });
  it('repeating a code does not inflate the score; caps at 100', () => {
    const once = run(['KW_SECRECY']).score;
    expect(model.score([...baseSignals('c1', 'UNKNOWN'), sig('KW_SECRECY'), sig('KW_SECRECY'), sig('KW_SECRECY')]).score).toBe(once);
    expect(run(['KW_AUTHORITY_THREAT', 'KW_SECRECY', 'KW_MONEY_TRANSFER_URGENT', 'KW_INSTALL_APP', 'KW_OTP_REQUEST']).score).toBe(100);
  });
  it('gives at most 3 Vietnamese reasons, strongest first, and states simulated=false for the rules', () => {
    const r = run(['KW_AUTHORITY_THREAT', 'KW_SECRECY', 'KW_MONEY_TRANSFER_URGENT']);
    expect(r.reasons).toHaveLength(3);
    expect(r.reasons[0]).toBe('Người gọi giục chuyển tiền gấp');
    expect(r.modelId).toBe('behavior-rules-v0');
    expect(r.simulated).toBe(false);
  });
});
