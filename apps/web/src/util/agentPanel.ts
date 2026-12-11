/** Helpers for the simulated agent panel on the control page (SM-055, design §8.2). */

export const AGENT_STEP_NAMES = ['Thu thập', 'Gom cụm', 'Đặt tên', 'Đề xuất'] as const;
export const MAX_EVIDENCE_SHOWN = 8;
/** Run is treated as failed if the 4th step has not arrived by then (design §8.2 "error"). */
export const AGENT_TIMEOUT_MS = 25_000;

const REDACTION_TOKEN = /(\[(?:SĐT|STK|LINK|EMAIL)\])/;

/**
 * UI-side safety net (SM-055 AC2): evidence must already be redacted by the bus. A line that still holds
 * 6+ consecutive digits (ignoring spaces and dots) or a URL is never rendered.
 */
export function isRedactedEvidence(text: string): boolean {
  if (/\d{6,}/.test(text.replace(/[\s.]/g, ''))) return false;
  if (/https?:\/\/|www\./i.test(text)) return false;
  return true;
}

/** Splits an evidence line so that redaction tokens ([SĐT], [STK], [LINK], [EMAIL]) can be highlighted. */
export function evidenceParts(text: string): { text: string; token: boolean }[] {
  // split() with one capture group puts the tokens at odd indexes.
  return text
    .split(REDACTION_TOKEN)
    .map((p, i) => ({ text: p, token: i % 2 === 1 }))
    .filter((p) => p.text !== '');
}

/** "12,3" — one decimal, Vietnamese separator. */
export function formatSecondsVi(ms: number): string {
  return (ms / 1000).toLocaleString('vi-VN', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
}
