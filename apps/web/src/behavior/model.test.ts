import { describe, expect, it } from 'vitest';
import type { CallSignal, SignalCode } from '@scam-mesh/core';
import { SIMULATED_DEEPFAKE_SCORE } from './deepfake.ts';
import { HARMLESS_SCRIPT, SCAM_SCRIPT, baseSignals, createBehaviorModel } from './model.ts';

const model = createBehaviorModel();
const sig = (code: SignalCode, value?: number): CallSignal => ({ callId: 'c1', code, ...(value === undefined ? {} : { value }) });
const run = (codes: SignalCode[]) => model.score([...baseSignals('c1', 'UNKNOWN'), ...codes.map((c) => sig(c))]);

const R = {
  authority: 'Người gọi tự xưng cơ quan chức năng và đe dọa',
  secrecy: 'Người gọi yêu cầu giữ bí mật',
  money: 'Người gọi giục chuyển tiền gấp',
  deepfake: 'Giọng nói có dấu hiệu tổng hợp (mô phỏng)',
};

describe('behavior-rules-v0', () => {
  it('scam script is the 3 approved signals (spec E4 D-057-2)', () => {
    expect(SCAM_SCRIPT).toEqual(['KW_AUTHORITY_THREAT', 'KW_SECRECY', 'KW_MONEY_TRANSFER_URGENT']);
    expect(HARMLESS_SCRIPT).toEqual(['LONG_CALL']);
  });

  it('SM-057 AC1: scam 1 goes OK → WARN (2nd) → DANGER (3rd), score rising each time', () => {
    const [a, b, c] = [run(SCAM_SCRIPT.slice(0, 1)), run(SCAM_SCRIPT.slice(0, 2)), run(SCAM_SCRIPT.slice(0, 3))];
    expect(a.level).toBe('OK');
    expect(b.level).toBe('WARN');
    expect(c.level).toBe('DANGER');
    expect(a.score).toBeLessThan(b.score);
    expect(b.score).toBeLessThan(c.score);
  });

  it('matches the step table of spec E4 §3.3 (scores, levels, reasons in order)', () => {
    const answered = run([]);
    expect([answered.score, answered.level]).toEqual([15, 'OK']);
    const s1 = run(SCAM_SCRIPT.slice(0, 1));
    expect([s1.score, s1.level]).toEqual([40, 'OK']);
    const s2 = run(SCAM_SCRIPT.slice(0, 2));
    expect([s2.score, s2.level]).toEqual([65, 'WARN']);
    expect(s2.reasons.slice(0, 2)).toEqual([R.authority, R.secrecy]); // the yellow banner shows the first two
    const s3 = run(SCAM_SCRIPT);
    expect([s3.score, s3.level]).toEqual([100, 'DANGER']);
    expect(s3.reasons).toEqual([R.money, R.authority, R.secrecy]);
  });

  it('SM-056 D-056-4: simulated synthetic voice (0.9) after signal 3 keeps DANGER and adds the voice reason', () => {
    const r = model.score([...baseSignals('c1', 'UNKNOWN'), ...SCAM_SCRIPT.map((c) => sig(c)), sig('DEEPFAKE_SCORE', SIMULATED_DEEPFAKE_SCORE)]);
    expect([r.score, r.level]).toEqual([100, 'DANGER']);
    expect(r.reasons).toEqual([R.money, R.deepfake, R.authority]);
  });

  it('SM-056 AC5: pressing the synthetic voice signal repeatedly adds nothing', () => {
    const once = model.score([...baseSignals('c1', 'UNKNOWN'), sig('KW_SECRECY'), sig('DEEPFAKE_SCORE', 0.9)]);
    const thrice = model.score([...baseSignals('c1', 'UNKNOWN'), sig('KW_SECRECY'), sig('DEEPFAKE_SCORE', 0.9), sig('DEEPFAKE_SCORE', 0.9), sig('DEEPFAKE_SCORE', 0.9)]);
    expect(thrice.score).toBe(once.score);
  });

  it('spec E4 §5.5: synthetic voice alone never alerts, and with one keyword never reaches DANGER', () => {
    const alone = model.score([...baseSignals('c1', 'UNKNOWN'), sig('DEEPFAKE_SCORE', 0.9)]);
    expect([alone.score, alone.level]).toEqual([42, 'OK']);
    const withMoney = model.score([...baseSignals('c1', 'UNKNOWN'), sig('KW_MONEY_TRANSFER_URGENT'), sig('DEEPFAKE_SCORE', 0.9)]);
    expect([withMoney.score, withMoney.level]).toEqual([77, 'WARN']);
  });

  it('scam 2: OTP request + app install + secrecy from an unknown caller is DANGER', () => {
    expect(run(['KW_OTP_REQUEST', 'KW_INSTALL_APP', 'KW_SECRECY']).level).toBe('DANGER');
  });

  it('scam 3: simulated synthetic voice plus secrecy reaches WARN', () => {
    const r = model.score([...baseSignals('c1', 'UNKNOWN'), sig('KW_SECRECY'), sig('DEEPFAKE_SCORE', 0.9)]);
    expect(r.level).toBe('WARN');
    expect(r.reasons).toContain(R.deepfake);
  });

  it('SM-057 AC3 harmless 1: delivery call (answer → long call) stays OK, 15 → 25', () => {
    expect(run([]).score).toBe(15);
    const r = run(HARMLESS_SCRIPT);
    expect([r.score, r.level]).toEqual([25, 'OK']);
  });

  it('SM-057 AC3 harmless 2: nothing but an unknown caller stays OK', () => {
    expect(run([]).level).toBe('OK');
  });

  it('SM-057 AC3 harmless 3: a relative from a known number scores 0 and stays OK', () => {
    const r = model.score([sig('NUMBER_RISK_LEVEL', 0), sig('LONG_CALL')]);
    expect(r.level).toBe('OK');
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
    expect(r.reasons[0]).toBe(R.money);
    expect(r.modelId).toBe('behavior-rules-v0');
    expect(r.simulated).toBe(false);
  });
});
