import { afterEach, describe, expect, it, vi } from 'vitest';
import { AGENT_CORPUS, AGENT_PROPOSAL, AGENT_STEPS, DEFAULT_AGENT_STEP_MS, playAgent } from './agent.ts';
import { redact } from './redact.ts';
import { SCENARIOS } from './scenarios.ts';

const group = (g: 1 | 2 | 3) => AGENT_CORPUS.filter((r) => r.group === g);
const evidence = AGENT_STEPS[1]!.evidence ?? [];
/** Every string the agent can put on a screen. */
const shown = [
  ...AGENT_STEPS.map((s) => s.text),
  ...evidence,
  AGENT_PROPOSAL.name,
  ...AGENT_PROPOSAL.signs,
  ...AGENT_PROPOSAL.advice,
];

describe('scripted agent content (SM-055, spec E4 §4.4–4.5)', () => {
  it('N: 18 unclassified reports with unique ids', () => {
    expect(AGENT_CORPUS).toHaveLength(18);
    expect(new Set(AGENT_CORPUS.map((r) => r.id)).size).toBe(18);
    expect(AGENT_STEPS[0]!.text).toContain(String(AGENT_CORPUS.length));
  });

  it('K: 3 groups (6 / 3 / 3) and 6 isolated reports', () => {
    const groups = new Set(AGENT_CORPUS.map((r) => r.group).filter((g) => g !== null));
    expect(groups.size).toBe(3);
    expect([group(1).length, group(2).length, group(3).length]).toEqual([6, 3, 3]);
    expect(AGENT_CORPUS.filter((r) => r.group === null)).toHaveLength(6);
    expect(AGENT_STEPS[1]!.text).toBe(`Gom ${groups.size} nhóm; nhóm 1: ${group(1).length} báo cáo từ ${new Set(group(1).map((r) => r.device)).size} thiết bị`);
  });

  it('M: exactly one proposal, only group 1 reaches >= 5 reports from >= 5 devices', () => {
    const qualifying = ([1, 2, 3] as const).filter((g) => group(g).length >= 5 && new Set(group(g).map((r) => r.device)).size >= 5);
    expect(qualifying).toEqual([1]);
    expect(new Set(group(1).map((r) => r.device)).size).toBe(6);
    expect(AGENT_PROPOSAL.evidenceCount).toBe(6);
    expect(evidence).toHaveLength(AGENT_PROPOSAL.evidenceCount);
    expect(evidence.every((e, i) => e === '[MẪU GIẢ · ' + group(1)[i]!.id + '] ' + group(1)[i]!.text)).toBe(true);
  });

  it('proposal: named, simulated, awaiting review, not one of the existing scenarios', () => {
    expect(AGENT_STEPS[2]!.text).toBe(AGENT_PROPOSAL.name);
    expect(AGENT_PROPOSAL).toMatchObject({ status: 'AI_PROPOSED', simulated: true, modelId: 'scripted-agent-v0', id: 'proposal-tax-refund' });
    expect(AGENT_PROPOSAL.signs).toHaveLength(3);
    expect(AGENT_PROPOSAL.advice).toHaveLength(3);
    expect(Object.values(SCENARIOS).map((s) => s.name)).not.toContain(AGENT_PROPOSAL.name);
  });

  it('4 steps numbered 1..4, all simulated; evidence only on step 2', () => {
    expect(AGENT_STEPS.map((s) => s.step)).toEqual([1, 2, 3, 4]);
    expect(AGENT_STEPS.every((s) => s.simulated)).toBe(true);
    expect(AGENT_STEPS.filter((s) => s.evidence).map((s) => s.step)).toEqual([2]);
  });

  it('AC6: every shown string is already redacted and never names a seed device', () => {
    for (const s of [...shown, ...AGENT_CORPUS.map((r) => r.text)]) {
      expect(redact(s)).toBe(s);
      expect(s).not.toContain('seed-k-');
      expect(s).not.toMatch(/\d{6,}/);
    }
  });
});

describe('playAgent timing (SM-055 AC1, D-055-3)', () => {
  afterEach(() => vi.useRealTimers());

  it('3 s per step: the 4th step lands at 12 s, within the 20 s budget', () => {
    expect(DEFAULT_AGENT_STEP_MS).toBe(3000);
    expect(DEFAULT_AGENT_STEP_MS * AGENT_STEPS.length).toBeLessThanOrEqual(20_000);
    vi.useFakeTimers();
    const seen: number[] = [];
    let done = false;
    playAgent(DEFAULT_AGENT_STEP_MS, (s) => seen.push(s.step), () => (done = true));
    vi.advanceTimersByTime(2999);
    expect(seen).toEqual([]);
    vi.advanceTimersByTime(1);
    expect(seen).toEqual([1]);
    vi.advanceTimersByTime(8999);
    expect([seen, done]).toEqual([[1, 2, 3], false]);
    vi.advanceTimersByTime(1);
    expect([seen, done]).toEqual([[1, 2, 3, 4], true]);
  });

  it('cancel stops the remaining steps and onDone', () => {
    vi.useFakeTimers();
    const seen: number[] = [];
    let done = false;
    const cancel = playAgent(DEFAULT_AGENT_STEP_MS, (s) => seen.push(s.step), () => (done = true));
    vi.advanceTimersByTime(3000);
    cancel();
    vi.advanceTimersByTime(60_000);
    expect([seen, done]).toEqual([[1], false]);
  });
});
