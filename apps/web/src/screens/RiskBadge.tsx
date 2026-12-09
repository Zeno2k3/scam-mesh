import type { RiskLevel } from '@scam-mesh/core';
import { LEVEL_LABEL } from '../util/format.ts';

const STYLE: Record<RiskLevel, string> = {
  HIGH_RISK: 'bg-risk-high text-white',
  SUSPICIOUS: 'bg-amber-400 text-amber-950',
  UNKNOWN: 'bg-risk-none-bg text-risk-none border border-slate-300',
};

export function RiskBadge({ level }: { level: RiskLevel }) {
  return <span className={`inline-block rounded-full px-3 py-1 text-base font-bold ${STYLE[level]}`}>{LEVEL_LABEL[level]}</span>;
}

export function AdviceList({ advice }: { advice: string[] }) {
  return (
    <ol className="space-y-1.5">
      {advice.map((a, i) => (
        <li key={a} className="flex gap-2 text-[15px]">
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-900 text-sm font-bold text-white">{i + 1}</span>
          <span>{a}</span>
        </li>
      ))}
    </ol>
  );
}
