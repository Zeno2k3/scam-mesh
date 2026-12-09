import { useEffect, useState, type ReactNode } from 'react';
import { useFitScale } from '../hooks/useFitScale.ts';
import { clockTime } from '../util/format.ts';

const FRAME_W = 410;
const FRAME_H = 880; // frame 864 + label/caption rows

export function PhoneFrame(props: {
  label: string | null;
  noticeCount: number;
  trayOpen: boolean;
  onToggleTray(): void;
  onHome(): void;
  /** Green "return to call" pill in the status bar while a call runs in the background. */
  /** light = white status text (dark screens), dark = black (light screens). */
  tone: 'light' | 'dark';
  callPill?: { text: string; onClick(): void } | null;
  children: ReactNode;
}) {
  const scale = useFitScale(FRAME_W, FRAME_H);
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 15000);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="flex h-full w-full items-start justify-center">
      <div style={{ width: FRAME_W * scale, height: FRAME_H * scale }}>
        <div style={{ width: FRAME_W, height: FRAME_H, transform: `scale(${scale})`, transformOrigin: 'top left' }} className="flex flex-col items-center">
          <div className="h-8 pt-1 text-lg font-semibold text-slate-200">{props.label ?? '\u00a0'}</div>
          <div className="relative h-[820px] w-[390px] overflow-hidden rounded-[52px] border-[10px] border-neutral-800 bg-black shadow-2xl">
            <div className="relative h-full w-full overflow-hidden rounded-[42px] bg-white text-slate-900">
              {props.children}
              {/* Status bar: sits above everything but heads-up/tray */}
              <button
                type="button"
                aria-label="Mở khay thông báo"
                onClick={props.onToggleTray}
                className={`absolute inset-x-0 top-0 z-[35] flex h-11 items-center justify-between px-7 text-[15px] font-semibold ${props.tone === 'light' ? 'text-white' : 'text-slate-900'}`}
              >
                <span>{clockTime(now)}</span>
                {props.callPill && (
                  <span
                    role="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      props.callPill?.onClick();
                    }}
                    className="rounded-full bg-green-600 px-3 py-0.5 text-xs text-white mix-blend-normal"
                  >
                    {props.callPill.text}
                  </span>
                )}
                <span className="flex items-center gap-2">
                  {props.noticeCount > 0 && <span className="h-2 w-2 rounded-full bg-red-500" aria-label={`${props.noticeCount} thông báo`} />}
                  <span aria-hidden>▂▄▆</span>
                  <span aria-hidden>▮</span>
                </span>
              </button>
              <div className="pointer-events-none absolute left-1/2 top-2 z-[36] h-6 w-6 -translate-x-1/2 rounded-full bg-black" aria-hidden />
              <button
                type="button"
                aria-label="Màn hình chính"
                onClick={props.onHome}
                className="absolute inset-x-0 bottom-0 z-[45] flex h-7 items-center justify-center"
              >
                <span className={`h-1.5 w-36 rounded-full ${props.tone === 'light' ? 'bg-white/70' : 'bg-slate-800/70'}`} />
              </button>
            </div>
          </div>
          <div className="pt-1.5 text-sm text-slate-400">Giả lập điện thoại trên web</div>
        </div>
      </div>
    </div>
  );
}
