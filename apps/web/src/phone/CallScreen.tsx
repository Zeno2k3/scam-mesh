import { useEffect, useMemo, useState } from 'react';
import { GENERAL_ADVICE, SCENARIOS } from '@scam-mesh/core';
import { baseSignals, createBehaviorModel } from '../behavior/model.ts';
import type { CallState } from '../hooks/useOs.ts';
import { formatDuration, scenarioName } from '../util/format.ts';
import { startRing, stopRing } from '../util/ringtone.ts';

/** Simulated OS call screen. The red layer belongs to Scam Mesh but is drawn above the OS call UI (SM-054 AC3). */
const model = createBehaviorModel();

/** `suspicious` = the behaviour model reached DANGER, so ending the call offers to report the number (SM-054 AC6). */
export function CallScreen(props: {
  call: CallState;
  onAnswer(): void;
  onDecline(): void;
  onEnd(suspicious: boolean): void;
  onDismissOverlay(): void;
}) {
  const { call } = props;
  const ringing = call.phase === 'ringing';
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!ringing) return;
    startRing();
    return stopRing;
  }, [ringing]);

  useEffect(() => {
    if (ringing) return;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [ringing]);

  // SM-054B only applies to numbers nobody reported yet (AC4); signals are simulated, scoring is real rules.
  const behavior = useMemo(
    () => (!ringing && call.level === 'UNKNOWN' ? model.score([...baseSignals(call.callId, call.level), ...call.signals]) : null),
    [ringing, call.level, call.callId, call.signals],
  );
  const danger = behavior?.level === 'DANGER';
  const showOverlay = danger && !call.overlayShown;

  const high = call.level === 'HIGH_RISK';
  const scenario = call.scenarioId && call.scenarioId !== 'OTHER' ? SCENARIOS[call.scenarioId].name : scenarioName(call.scenarioId);

  return (
    <div className="absolute inset-0 z-20 flex flex-col items-center bg-gradient-to-b from-slate-800 to-slate-950 px-6 pb-14 pt-24 text-white">
      <span className="absolute right-4 top-12 rounded bg-white/15 px-2 py-0.5 text-[11px] uppercase tracking-wide">Mô phỏng</span>
      <div className="text-sm text-slate-300">{ringing ? 'Cuộc gọi đến' : 'Đang trong cuộc gọi'}</div>
      <div className="mt-3 text-[34px] font-semibold tracking-wide">{call.masked}</div>
      <div className="mt-1 text-slate-400">{ringing ? 'Di động' : formatDuration((now - (call.answeredAt ?? now)) / 1000)}</div>

      {call.level === 'SUSPICIOUS' && (
        <div className="mt-5 rounded-xl bg-amber-400 px-4 py-2 text-center text-base font-semibold text-amber-950">
          Nghi ngờ: số này có báo cáo từ cộng đồng
        </div>
      )}
      {!ringing && high && (
        <div className="mt-5 rounded-xl bg-red-600 px-4 py-2 text-center text-base font-semibold">
          Số này được cộng đồng báo cáo có dấu hiệu lừa đảo
        </div>
      )}

      {behavior && (behavior.level === 'WARN' || danger) && (
        <div className={`mt-5 w-full rounded-xl px-4 py-2.5 ${danger ? 'bg-red-600 text-white' : 'bg-amber-400 text-amber-950'}`} role="status">
          <div className="text-base font-bold">Cuộc gọi có dấu hiệu lừa đảo</div>
          <ul className="mt-1 list-inside list-disc text-sm">{behavior.reasons.slice(0, 2).map((r) => <li key={r}>{r}</li>)}</ul>
          <div className="mt-1 text-[10px] uppercase tracking-wide opacity-80">Đánh giá hành vi (luật v0) · Tín hiệu cuộc gọi: mô phỏng</div>
        </div>
      )}

      <div className="mt-auto flex w-full items-end justify-around">
        {ringing ? (
          <>
            <RoundButton color="bg-red-600" label="Từ chối" onClick={props.onDecline} icon="✕" />
            <RoundButton color="bg-green-600 sm-ring" label="Nghe" onClick={props.onAnswer} icon="✆" />
          </>
        ) : (
          <RoundButton color="bg-red-600" label="Kết thúc" onClick={() => props.onEnd(danger)} icon="✕" />
        )}
      </div>

      {showOverlay && behavior && (
        <div className="absolute inset-0 z-10 flex flex-col bg-red-700 px-6 pb-14 pt-24 text-white" role="alertdialog" aria-label="Cảnh báo đang trong cuộc gọi">
          <div className="mb-3 flex items-center gap-2 whitespace-nowrap text-xs text-red-100">
            <span className="flex h-5 w-5 items-center justify-center rounded bg-white text-[11px]">🛡️</span>
            Scam Mesh
            <span className="ml-auto text-[10px] uppercase tracking-wide">Mô phỏng thông báo HĐH</span>
          </div>
          <div className="text-4xl">⚠️</div>
          <h2 className="mt-3 text-[28px] font-bold leading-tight">Có thể bạn đang bị lừa đảo</h2>
          <ul className="mt-3 list-inside list-disc text-lg">{behavior.reasons.map((r) => <li key={r}>{r}</li>)}</ul>
          <ol className="mt-4 space-y-1 text-base text-red-50">{GENERAL_ADVICE.map((a, i) => <li key={a}>{i + 1}. {a}</li>)}</ol>
          <div className="mt-2 text-[10px] uppercase tracking-wide text-red-200">Đánh giá hành vi (luật v0) · Tín hiệu cuộc gọi: mô phỏng</div>
          <div className="mt-auto space-y-3">
            <button type="button" onClick={() => props.onEnd(true)} className="w-full rounded-2xl bg-white py-4 text-xl font-bold text-red-700">Kết thúc cuộc gọi</button>
            <button type="button" onClick={props.onDismissOverlay} className="w-full rounded-2xl border border-white/60 py-3 text-base">Tôi hiểu, tiếp tục</button>
          </div>
        </div>
      )}

      {ringing && high && (
        <div className="absolute inset-0 z-10 flex flex-col bg-red-700 px-6 pb-14 pt-24 text-white" role="alertdialog" aria-label="Cảnh báo cuộc gọi">
          <div className="mb-3 flex items-center gap-2 whitespace-nowrap text-xs text-red-100">
            <span className="flex h-5 w-5 items-center justify-center rounded bg-white text-[11px]">🛡️</span>
            Scam Mesh
            <span className="ml-auto text-[10px] uppercase tracking-wide">Mô phỏng thông báo HĐH</span>
          </div>
          <div className="text-4xl">⚠️</div>
          <h2 className="mt-3 text-[26px] font-bold leading-tight">Cảnh báo: số này được cộng đồng báo cáo lừa đảo — {scenario}.</h2>
          <p className="mt-3 text-lg text-red-50">Đây là mẫu lừa đảo đang lan rộng. Không chuyển tiền, không cài ứng dụng theo yêu cầu.</p>
          <div className="mt-2 text-base text-red-100">{call.masked}</div>
          <div className="mt-auto space-y-3">
            <button type="button" onClick={props.onDecline} className="w-full rounded-2xl bg-white py-4 text-xl font-bold text-red-700">
              Từ chối
            </button>
            <button type="button" onClick={props.onAnswer} className="w-full rounded-2xl border border-white/60 py-3 text-base">
              Vẫn nghe
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function RoundButton(props: { color: string; label: string; icon: string; onClick(): void }) {
  return (
    <button type="button" onClick={props.onClick} className="flex flex-col items-center gap-2 text-sm">
      <span className={`flex h-[72px] w-[72px] items-center justify-center rounded-full text-3xl ${props.color}`}>{props.icon}</span>
      {props.label}
    </button>
  );
}
