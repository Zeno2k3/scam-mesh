import { useEffect, useRef, useState } from 'react';
import { DEFAULT_AGENT_STEP_MS, type AgentStep, type AiProposal, type SignalBus } from '@scam-mesh/core';
import { HARMLESS_SCRIPT, SCAM_SCRIPT } from './behavior/model.ts';
import { SIMULATED_DEEPFAKE_SCORE } from './behavior/deepfake.ts';
import { AGENT_STEP_NAMES, AGENT_TIMEOUT_MS, MAX_EVIDENCE_SHOWN, evidenceParts, formatSecondsVi, isRedactedEvidence } from './util/agentPanel.ts';

const errorCode = (e: unknown) => (e as { code?: string } | null)?.code ?? 'UNAVAILABLE';
const timeNow = () => new Date().toLocaleTimeString('vi-VN');

/** Hidden demo control page (?view=control). Button order follows the presenter's printout (design §8.4). */
export function ControlPage({ bus }: { bus: SignalBus }) {
  const [target, setTarget] = useState('B');
  const [phones, setPhones] = useState<number | null>(null);
  // Each line carries its own id: two identical lines in the same second must not share a React key (BUG-E4-04).
  const [log, setLog] = useState<{ id: number; text: string }[]>([]);
  const logSeq = useRef(0);
  // Call whose signals the "next signal" buttons feed, and how far each script has played.
  const [call, setCall] = useState<{ callId: string; target: string } | null>(null);
  const [script, setScript] = useState<{ kind: 'scam' | 'harmless'; next: number }>({ kind: 'scam', next: 0 });
  // The synthetic-voice signal was sent for this call (SM-056); a new call or Reset clears it.
  const [deepfakeSentFor, setDeepfakeSentFor] = useState<string | null>(null);

  useEffect(
    () =>
      bus.subscribe((e) => {
        if (e.type === 'presence') setPhones(e.phones);
        if (e.type === 'reset') {
          // Phones drop their call on reset, so signal buttons must not keep feeding the old one.
          setCall(null);
          setScript({ kind: 'scam', next: 0 });
          setDeepfakeSentFor(null);
        }
      }),
    [bus],
  );

  const addLog = (line: string) => {
    const id = ++logSeq.current;
    setLog((l) => [{ id, text: `${timeNow()} ${line}` }, ...l].slice(0, 8));
  };
  const run = async (name: string, fn: () => Promise<unknown>, onError?: (code: string) => void) => {
    try {
      await fn();
      addLog(`${name}: xong`);
    } catch (e) {
      addLog(`${name}: lỗi ${errorCode(e)}`);
      onError?.(errorCode(e));
    }
  };
  const callFrom = (caller: 'X' | 'W') =>
    run(`Gọi từ SỐ-${caller}`, async () => {
      const r = await bus.demo.call(target, caller);
      setCall({ callId: r.callId, target });
      setScript((p) => ({ ...p, next: 0 }));
    });
  const nextSignal = (kind: 'scam' | 'harmless') =>
    run('Tín hiệu tiếp theo', async () => {
      if (!call) throw new Error('no call');
      const codes = kind === 'scam' ? SCAM_SCRIPT : HARMLESS_SCRIPT;
      const i = script.kind === kind ? script.next : 0;
      const code = codes[i];
      if (!code) return;
      await bus.demo.signal(call.target, { callId: call.callId, code });
      setScript({ kind, next: i + 1 });
    });
  // Does not touch the scam/harmless counters; sending again is harmless (the model keeps the max).
  const sendDeepfake = () =>
    run('Tín hiệu giọng tổng hợp', async () => {
      if (!call) throw new Error('no call');
      await bus.demo.signal(call.target, { callId: call.callId, code: 'DEEPFAKE_SCORE', value: SIMULATED_DEEPFAKE_SCORE });
      setDeepfakeSentFor(call.callId);
    });

  const btn = 'rounded-lg bg-slate-700 px-4 py-3 text-left text-base font-semibold text-white hover:bg-slate-600';
  const group = 'pt-3 text-sm font-semibold text-slate-400';
  const deepfakeSent = call !== null && deepfakeSentFor === call.callId;

  return (
    <div className="mx-auto h-full max-w-md space-y-3 overflow-y-auto p-5 text-slate-100">
      <h1 className="text-xl font-bold">Điều khiển demo</h1>
      <p className="text-sm text-slate-400">Điện thoại đang mở: {phones ?? '—'}</p>
      <label className="block text-sm">
        Máy nhận cuộc gọi (slot)
        <input value={target} onChange={(e) => setTarget(e.target.value)} className="mt-1 block w-full rounded bg-slate-800 px-3 py-2" />
      </label>
      <div className="grid gap-2">
        <button type="button" className={btn} onClick={() => void run('Reset', () => bus.demo.reset())}>Reset</button>

        <h2 className={group}>Báo cáo và cuộc gọi từ số đã bị báo cáo</h2>
        <button type="button" className={btn} onClick={() => void run('Mô phỏng báo cáo SỐ-X', () => bus.demo.simulateReport('X'))}>Mô phỏng 1 báo cáo cộng đồng cho SỐ-X</button>
        <button type="button" className={btn} onClick={() => void callFrom('X')}>Gọi tới máy {target} từ SỐ-X</button>

        <h2 className={group}>Cảnh 7 · Cuộc gọi từ số mới (SỐ-W)</h2>
        <button type="button" className={btn} onClick={() => void callFrom('W')}>Gọi tới máy {target} từ SỐ-W</button>
        <p className="pt-2 text-sm text-slate-400">Tín hiệu cuộc gọi (mô phỏng) — máy nhận phải đã bấm Nghe{call ? '' : ' (chưa có cuộc gọi: bấm gọi từ SỐ-W trước)'}</p>
        <button type="button" disabled={!call} className={`${btn} disabled:opacity-40`} onClick={() => void nextSignal('scam')}>Kịch bản lừa đảo: tín hiệu tiếp theo ({script.kind === 'scam' ? script.next : 0}/{SCAM_SCRIPT.length})</button>
        <button type="button" disabled={!call} className={`${btn} disabled:opacity-40`} onClick={() => void nextSignal('harmless')}>Kịch bản vô hại: tín hiệu tiếp theo ({script.kind === 'harmless' ? script.next : 0}/{HARMLESS_SCRIPT.length})</button>
        <button type="button" disabled={!call} className={`${btn} disabled:opacity-40`} onClick={() => void sendDeepfake()}>
          Tín hiệu: giọng tổng hợp{' '}
          <span className="block text-sm font-normal text-slate-300">mô phỏng · điểm {Math.round(SIMULATED_DEEPFAKE_SCORE * 100)}%{deepfakeSent ? ' · đã gửi' : ''}</span>
        </button>

        <h2 className={group}>Cảnh 8</h2>
      </div>
      <AgentPanel bus={bus} run={run} />
      <ul className="space-y-1 text-sm text-slate-300">{log.map((l) => <li key={l.id}>{l.text}</li>)}</ul>
    </div>
  );
}

type StepNo = AgentStep['step'];
interface AgentState {
  steps: Partial<Record<StepNo, AgentStep>>;
  running: boolean;
  /** Set only when this page pressed "Chạy"; used for "Xong 4/4 sau x,x giây". */
  startedAt: number | null;
  doneMs: number | null;
  proposal: AiProposal | null;
  error: string | null;
}
const idleAgent: AgentState = { steps: {}, running: false, startedAt: null, doneMs: null, proposal: null, error: null };

type Runner = (name: string, fn: () => Promise<unknown>, onError?: (code: string) => void) => Promise<void>;

/** SM-055 agent panel (design §8.2). State follows bus events, so another control tab or a Reset keeps it in sync. */
function AgentPanel({ bus, run }: { bus: SignalBus; run: Runner }) {
  const [s, setS] = useState<AgentState>(idleAgent);
  const [approving, setApproving] = useState(false);
  // Synchronous guard against a double click: `phase` is stale until React re-renders (BUG-E4-04).
  const starting = useRef(false);

  useEffect(() => {
    let alive = true;
    bus
      .trending()
      .then((t) => alive && setS((p) => (p.proposal ? p : { ...p, proposal: t.proposals[0] ?? null })))
      .catch(() => undefined);
    const off = bus.subscribe((e) => {
      if (e.type === 'agent.step') {
        setS((p) => ({
          ...p,
          running: true,
          error: null,
          steps: { ...p.steps, [e.step.step]: e.step },
          doneMs: e.step.step === 4 && p.startedAt !== null ? Date.now() - p.startedAt : p.doneMs,
        }));
      } else if (e.type === 'trending') {
        const proposal = e.trending.proposals[0] ?? null;
        setS((p) => ({ ...p, proposal, running: proposal ? false : p.running }));
      } else if (e.type === 'reset') {
        starting.current = false;
        setS(idleAgent);
        setApproving(false);
      }
    });
    return () => {
      alive = false;
      off();
    };
  }, [bus]);

  const phase: 'idle' | 'running' | 'proposed' | 'approved' = s.proposal
    ? s.proposal.status === 'APPROVED' ? 'approved' : 'proposed'
    : s.running ? 'running' : 'idle';

  // Failsafe: a run that has not reached step 4 in 25 s goes back to idle with an error code.
  useEffect(() => {
    if (phase !== 'running') return;
    const t = setTimeout(() => setS((p) => (p.steps[4] || p.proposal ? p : { ...idleAgent, error: 'TIMEOUT' })), AGENT_TIMEOUT_MS);
    return () => clearTimeout(t);
  }, [phase]);

  const received = ([1, 2, 3, 4] as const).filter((n) => s.steps[n]).length;
  const nextStep = Math.min(received + 1, 4);

  // Back in idle (Reset, failsafe timeout or error): the run button may start a new run.
  useEffect(() => {
    if (phase === 'idle') starting.current = false;
  }, [phase]);

  const start = () => {
    if (phase !== 'idle' || starting.current) return;
    starting.current = true;
    setS({ ...idleAgent, running: true, startedAt: Date.now() });
    void run('Chạy agent (mô phỏng)', () => bus.demo.runAgent(), (code) => {
      starting.current = false;
      setS({ ...idleAgent, error: code });
    });
  };
  const approve = () => {
    const id = s.proposal?.id;
    if (!id || phase !== 'proposed' || approving) return;
    setApproving(true);
    setS((p) => ({ ...p, error: null }));
    void run('Duyệt đề xuất', () => bus.demo.approveProposal(id), (code) => setS((p) => ({ ...p, error: code }))).finally(() => setApproving(false));
  };

  const big = 'min-h-12 w-full rounded-lg px-4 py-3 text-base font-semibold';
  const runLabel = phase === 'idle' ? 'Chạy agent (mô phỏng)' : phase === 'running' ? `Đang phát lại bước ${nextStep}/4…` : 'Đã chạy · bấm Reset để chạy lại';
  const runStyle =
    phase === 'idle' ? 'bg-indigo-600 text-white hover:bg-indigo-500' : phase === 'running' ? 'cursor-progress bg-indigo-950 text-indigo-200' : 'cursor-not-allowed bg-slate-800 text-slate-400';

  let status: { text: string; tone: string };
  if (s.error) status = { text: `Không chạy được (mã: ${s.error}). Bấm Reset rồi chạy lại.`, tone: 'text-red-300' };
  else if (phase === 'idle') status = { text: `Chưa chạy. 4 bước, khoảng ${Math.round((4 * DEFAULT_AGENT_STEP_MS) / 1000)} giây.`, tone: 'text-slate-400' };
  else if (phase === 'running') status = { text: 'Đang phát lại kịch bản dựng sẵn.', tone: 'text-indigo-300' };
  else if (phase === 'proposed') status = { text: s.doneMs !== null ? `Xong 4/4 sau ${formatSecondsVi(s.doneMs)} giây.` : 'Xong 4/4.', tone: 'text-emerald-300' };
  else status = { text: "Đã duyệt. Thẻ trên điện thoại chuyển sang 'đã kiểm duyệt'.", tone: 'text-emerald-300' };

  return (
    <section aria-labelledby="agent-panel-title" className="space-y-3 rounded-xl border border-slate-700 bg-slate-900 p-4">
      <h3 id="agent-panel-title" className="text-lg font-bold">Cảnh 8 · Luồng agent phát hiện kịch bản mới</h3>
      {/* Sticky so the strip stays on screen while the presenter scrolls down to "Duyệt" (SM-055 AC4, BUG-E4-06). */}
      <div className="sticky top-0 z-10 -mx-4 bg-slate-900 px-4 pb-2 pt-1 shadow-[0_6px_8px_-6px_rgba(0,0,0,0.6)]" data-testid="agent-sim-strip">
        <p className="rounded-lg bg-white px-3 py-2 text-[15px] font-bold text-slate-900">MÔ PHỎNG — kết quả dựng sẵn theo kịch bản</p>
        <p className="mt-1 text-sm text-slate-300">Không có AI nào đang chạy: không gọi LLM, không gửi dữ liệu ra khỏi máy này.</p>
      </div>
      <button type="button" disabled={phase !== 'idle'} aria-busy={phase === 'running'} className={`${big} ${runStyle}`} onClick={start}>
        {runLabel}
      </button>
      <p role="status" aria-live="polite" className={`text-sm ${status.tone}`}>{status.text}</p>

      <ol className="space-y-3" aria-label="Các bước agent">
        {([1, 2, 3, 4] as const).map((n) => {
          const step = s.steps[n];
          const done = !!step || phase === 'proposed' || phase === 'approved';
          const active = !done && phase === 'running' && n === nextStep;
          return <StepRow key={n} n={n} step={step} state={done ? 'done' : active ? 'active' : 'waiting'} />;
        })}
      </ol>

      {s.proposal && (phase === 'proposed' || phase === 'approved') && (
        <div className={`space-y-2 rounded-lg border-2 p-3 ${phase === 'approved' ? 'border-solid border-emerald-500' : 'border-dashed border-indigo-400'}`}>
          <div className="flex flex-wrap">
            <span className={`rounded-full px-2 py-0.5 text-sm font-bold text-white ${phase === 'approved' ? 'bg-emerald-700' : 'bg-indigo-600'}`}>
              {phase === 'approved' ? '✓ Kịch bản mới · AI đề xuất · đã kiểm duyệt' : 'Kịch bản mới · AI đề xuất · chờ kiểm duyệt'}
            </span>
          </div>
          <p className="text-lg font-bold text-white">{s.proposal.name}</p>
          <p className="text-sm text-slate-300">{s.proposal.evidenceCount} báo cáo bằng chứng · không phát cảnh báo · không đổi mức rủi ro của số/STK/link nào</p>
          <button
            type="button"
            disabled={phase === 'approved' || approving}
            className={`mt-1 ${big} ${phase === 'approved' ? 'bg-slate-800 text-emerald-300' : 'bg-emerald-700 text-white hover:bg-emerald-600 disabled:opacity-60'}`}
            onClick={approve}
          >
            {phase === 'approved' ? '✓ Đã duyệt' : 'Duyệt'}
          </button>
          {phase === 'proposed' && <p className="text-sm text-slate-400">Bạn đang đóng vai người kiểm duyệt.</p>}
        </div>
      )}
    </section>
  );
}

function StepRow({ n, step, state }: { n: StepNo; step: AgentStep | undefined; state: 'waiting' | 'active' | 'done' }) {
  const circle =
    state === 'done'
      ? 'bg-emerald-500 text-slate-950'
      : state === 'active'
        ? 'border-2 border-indigo-400 text-indigo-200 animate-pulse motion-reduce:animate-none'
        : 'border-2 border-slate-600 text-slate-400';
  const label = state === 'done' ? 'Xong' : state === 'active' ? 'Đang phát lại' : 'Chờ';
  const labelTone = state === 'done' ? 'text-emerald-300' : state === 'active' ? 'text-indigo-300' : 'text-slate-400';
  const text = state === 'done' && step ? (n === 3 ? `“${step.text}”` : step.text) : '—';
  const evidence = n === 2 && state === 'done' ? step?.evidence ?? [] : [];
  return (
    <li className="grid grid-cols-[32px_1fr] gap-3" data-step={n} data-state={state}>
      <span aria-hidden="true" className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold ${circle}`}>
        {state === 'done' ? '✓' : state === 'active' ? '…' : n}
      </span>
      <div className="min-w-0">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <span className={`text-base font-bold ${state === 'waiting' ? 'text-slate-300' : 'text-white'}`}>{n} · {AGENT_STEP_NAMES[n - 1]}</span>
          <span className={`text-sm ${labelTone}`}>{label}</span>
        </div>
        <p className={`text-[15px] ${state === 'done' && step ? 'text-slate-100' : 'text-slate-500'}`}>{text}</p>
        {evidence.length > 0 && <EvidenceList items={evidence} />}
      </div>
    </li>
  );
}

/** Redacted fake evidence (control role only). Never logged; any line that still looks raw is hidden. */
function EvidenceList({ items }: { items: string[] }) {
  const shown = items.slice(0, MAX_EVIDENCE_SHOWN);
  return (
    <div>
      <p className="mt-2 text-sm font-semibold text-slate-300">Bằng chứng: {items.length} báo cáo giả, đã che</p>
      <ul className="mt-1 space-y-1.5" aria-label="Bằng chứng đã che">
        {shown.map((line, i) =>
          isRedactedEvidence(line) ? (
            <li key={i} className="rounded-md bg-slate-800 px-3 py-1.5 text-sm text-slate-100">
              {evidenceParts(line).map((p, j) =>
                p.token ? <span key={j} className="rounded bg-slate-700 px-1 font-semibold text-amber-200">{p.text}</span> : <span key={j}>{p.text}</span>,
              )}
            </li>
          ) : (
            <li key={i} className="rounded-md bg-slate-800 px-3 py-1.5 text-sm text-red-300">(ẩn: bằng chứng chưa được che)</li>
          ),
        )}
      </ul>
      {items.length > MAX_EVIDENCE_SHOWN && <p className="mt-1 text-sm text-slate-400">+{items.length - MAX_EVIDENCE_SHOWN} báo cáo khác</p>}
    </div>
  );
}
