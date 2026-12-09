import type { CountRange, RiskLevel, ScenarioId } from '@scam-mesh/core';
import { SCENARIOS } from '@scam-mesh/core';

export const LEVEL_LABEL: Record<RiskLevel, string> = {
  UNKNOWN: 'Chưa có báo cáo',
  SUSPICIOUS: 'Nghi ngờ',
  HIGH_RISK: 'Rủi ro cao',
};

export const RANGE_LABEL: Record<CountRange, string> = { '0': '0', '1-2': '1–2', '3-10': '3–10', '>10': '> 10' };

export const TYPE_LABEL = { phone: 'SĐT', bank: 'STK', url: 'Link' } as const;

/** Display name of a scenario; the contract leaves OTHER without a name (open point §9.6), "Khác" is used until PO decides. */
export function scenarioName(id: ScenarioId | null): string {
  if (!id || id === 'OTHER') return 'Khác';
  return SCENARIOS[id].name;
}

/** 1.234 -> "1,2" (Vietnamese decimal comma), negatives clamp to 0. */
export function formatSeconds(seconds: number): string {
  return Math.max(0, seconds).toFixed(1).replace('.', ',');
}

const pad = (n: number) => String(n).padStart(2, '0');

export function clockTime(ts: number, withSeconds = false): string {
  const d = new Date(ts);
  return `${pad(d.getHours())}:${pad(d.getMinutes())}${withSeconds ? `:${pad(d.getSeconds())}` : ''}`;
}

/** Past this many seconds, "nhận sau x,x giây" stops describing how fast the alert spread (late/catch-up alert), contract §8.12. */
export const RECEIVED_AFTER_MAX_SECONDS = 10;

/** SM-046 AC2: "nhận sau x,x giây kể từ khi được báo cáo". Alerts loaded from history or received late show a clock time instead. */
export function receivedLabel(createdAt: number, receivedAt: number | null): string {
  if (receivedAt === null) return `lúc ${clockTime(createdAt, true)}`;
  const seconds = (receivedAt - createdAt) / 1000;
  if (seconds > RECEIVED_AFTER_MAX_SECONDS) return `nhận bù lúc ${clockTime(receivedAt, true)}`;
  return `nhận sau ${formatSeconds(seconds)} giây kể từ khi được báo cáo`;
}

export function timeAgo(ts: number, now: number): string {
  const s = Math.max(0, Math.round((now - ts) / 1000));
  if (s < 60) return 'vừa xong';
  const m = Math.round(s / 60);
  if (m < 60) return `${m} phút trước`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} giờ trước`;
  return `${Math.round(h / 24)} ngày trước`;
}

export function formatDuration(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  return `${pad(Math.floor(s / 60))}:${pad(s % 60)}`;
}
