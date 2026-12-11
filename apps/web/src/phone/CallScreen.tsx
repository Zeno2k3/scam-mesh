import { useEffect, useMemo, useState } from 'react';
import { GENERAL_ADVICE, SCENARIOS } from '@scam-mesh/core';
import { baseSignals, createBehaviorModel } from '../behavior/model.ts';
import { deepfakeFromSignals, formatDeepfake, type DeepfakeResult } from '../behavior/deepfake.ts';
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
  // SM-056: simulated synthetic-voice indicator; nothing at all without a signal or below the threshold.
  const deepfake = ringing ? null : deepfakeFromSignals(call.signals);
  const behaviorBanner = !!behavior && (behavior.level === 'WARN' || danger);
  const bannerAbove = behaviorBanner || call.level === 'SUSPICIOUS' || (!ringing && high);
  const scenario = call.scenarioId && call.scenarioId !== 'OTHER' ? SCENARIOS[call.scenarioId].name : scenarioName(call.scenarioId);

  return (
    <div className="absolute inset-0 z-20 flex flex-col items-center bg-gradient-to-b from-slate-800 to-slate-950 px-6 pb-8 pt-24 text-white">
      <span className="absolute right-4 top-12 rounded bg-white/15 px-2 py-0.5 text-[13px]">Mô phỏng</span>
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
          <div className="mt-1 text-[13px] opacity-80">Đánh giá hành vi (luật v0) · Tín hiệu cuộc gọi: mô phỏng</div>
        </div>
      )}

      {deepfake && !showOverlay && <DeepfakeIndicator result={deepfake} variant="call" className={bannerAbove ? 'mt-3' : 'mt-5'} />}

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
        <div className="absolute inset-0 z-10 flex flex-col bg-red-700 px-6 pb-6 pt-14 text-white" role="alertdialog" aria-label="Cảnh báo đang trong cuộc gọi">
          <div className="mb-3 flex items-center gap-2 whitespace-nowrap text-sm text-red-100">
            <span className="flex h-5 w-5 items-center justify-center rounded bg-white text-[13px]">🛡️</span>
            Scam Mesh
            <span className="ml-auto text-[13px]">Mô phỏng thông báo HĐH</span>
          </div>
          {/* Sized to fit the 960 x 1000 projector window without scrolling, even with the voice indicator (BUG-E4-01).
              The scroll is only a fallback for smaller windows; the two buttons stay pinned to the bottom (design §8.1).
              The "luật v0 · mô phỏng" label sits right under the reasons and the indicator, before the advice (spec SM-056 AC1). */}
          <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
            <h2 className="flex items-start gap-2 text-[26px] font-bold leading-tight">
              <span aria-hidden="true" className="text-[30px] leading-none">⚠️</span>
              Có thể bạn đang bị lừa đảo
            </h2>
            <ul className="mt-3 list-inside list-disc space-y-0.5 text-lg leading-snug">{behavior.reasons.map((r) => <li key={r}>{r}</li>)}</ul>
            {deepfake && <DeepfakeIndicator result={deepfake} variant="overlay" className="mt-2.5 self-start" />}
            <div className="mt-2 text-[13px] text-red-100">Đánh giá hành vi (luật v0) · Tín hiệu cuộc gọi: mô phỏng</div>
            <ol className="mt-3 space-y-1 text-base leading-snug text-red-50">{GENERAL_ADVICE.map((a, i) => <li key={a}>{i + 1}. {a}</li>)}</ol>
          </div>
          <div className="mt-auto shrink-0 space-y-3 pt-3">
            <button type="button" onClick={() => props.onEnd(true)} className="w-full rounded-2xl bg-white py-4 text-xl font-bold text-red-700">Kết thúc cuộc gọi</button>
            <button type="button" onClick={props.onDismissOverlay} className="w-full rounded-2xl border border-white/60 py-3 text-base">Tôi hiểu, tiếp tục</button>
          </div>
        </div>
      )}

      {ringing && high && (
        <div className="absolute inset-0 z-10 flex flex-col bg-red-700 px-6 pb-8 pt-24 text-white" role="alertdialog" aria-label="Cảnh báo cuộc gọi">
          <div className="mb-3 flex items-center gap-2 whitespace-nowrap text-sm text-red-100">
            <span className="flex h-5 w-5 items-center justify-center rounded bg-white text-[13px]">🛡️</span>
            Scam Mesh
            <span className="ml-auto text-[13px]">Mô phỏng thông báo HĐH</span>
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

/** The "MÔ PHỎNG" chip has no prop to hide it: every result shown here is simulated (SM-056 AC2, design §8.0). */
function DeepfakeIndicator({ result, variant, className }: { result: DeepfakeResult; variant: 'call' | 'overlay'; className: string }) {
  const pct = Math.round(result.score * 100);
  const box = variant === 'call' ? 'bg-amber-300/10 ring-amber-300/80' : 'bg-white/15 ring-white/70';
  // One row (BUG-E4-03): emoji and chip never wrap away; only the text itself may break onto a second line
  // in a narrow frame, and the chip then stays on the same row, vertically centred next to it.
  return (
    <div
      role="status"
      aria-live={variant === 'call' ? 'polite' : undefined}
      aria-label={`Giọng nói có dấu hiệu tổng hợp, ${pct} phần trăm. Mô phỏng.`}
      className={`flex max-w-full flex-nowrap items-center gap-2 rounded-2xl px-3 py-1.5 ring-1 ${box} ${className}`}
      data-testid="deepfake-indicator"
    >
      <span aria-hidden="true" className="shrink-0 text-[15px] leading-none">🎙️</span>
      <span className={`min-w-0 text-[15px] font-semibold leading-tight ${variant === 'call' ? 'text-amber-100' : 'text-white'}`}>{formatDeepfake(result)}</span>
      <span className={`shrink-0 whitespace-nowrap rounded bg-white px-1.5 py-0.5 text-sm font-bold ${variant === 'call' ? 'text-slate-900' : 'text-red-800'}`}>MÔ PHỎNG</span>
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
