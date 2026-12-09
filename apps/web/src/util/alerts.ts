import type { Alert } from '@scam-mesh/core';

export interface AlertEntry {
  alert: Alert;
  /** Set for alerts that arrived live on this page; null for history loaded from alerts(). */
  receivedAt: number | null;
}

const DAY_MS = 24 * 60 * 60 * 1000;

/** Merge by Alert.id (contract §8.3: HTTP response and event order are not guaranteed), newest first, last 24h only. */
export function mergeAlerts(existing: AlertEntry[], incoming: AlertEntry[], now: number): AlertEntry[] {
  const byId = new Map<string, AlertEntry>();
  for (const entry of [...existing, ...incoming]) {
    const prev = byId.get(entry.alert.id);
    if (!prev || (prev.receivedAt === null && entry.receivedAt !== null)) byId.set(entry.alert.id, entry);
  }
  return [...byId.values()]
    .filter((e) => now - e.alert.createdAt <= DAY_MS)
    .sort((a, b) => b.alert.createdAt - a.alert.createdAt);
}
