import { describe, expect, it } from 'vitest';
import type { Alert } from '@scam-mesh/core';
import { mergeAlerts } from './alerts.ts';
import { formatSeconds, receivedLabel } from './format.ts';
import { surfaceForAlert } from './routing.ts';

const alert = (id: string, createdAt: number): Alert => ({ id, type: 'phone', masked: '09x xxx x001', scenarioId: 'IMPERSONATE_POLICE', level: 'HIGH_RISK', advice: ['a', 'b', 'c'], createdAt });

describe('surfaceForAlert (SM-054 AC1, AC2)', () => {
  it('routes by foreground app, exactly one surface', () => {
    expect(surfaceForAlert('scam-mesh', true)).toBe('in-app');
    expect(surfaceForAlert('home', true)).toBe('heads-up');
    expect(surfaceForAlert('other-app', true)).toBe('heads-up');
    expect(surfaceForAlert('call', true)).toBe('tray-only');
  });
  it('shows nothing on the device that sent the triggering report', () => {
    for (const fg of ['home', 'scam-mesh', 'other-app', 'call'] as const) expect(surfaceForAlert(fg, false)).toBe('none');
  });
});

describe('mergeAlerts', () => {
  const now = 1_000_000_000;
  it('dedupes by id, prefers the live entry, sorts newest first, drops > 24h', () => {
    const merged = mergeAlerts(
      [{ alert: alert('a', now - 5000), receivedAt: null }, { alert: alert('old', now - 25 * 3600_000), receivedAt: null }],
      [{ alert: alert('a', now - 5000), receivedAt: now }, { alert: alert('b', now - 1000), receivedAt: now }],
      now,
    );
    expect(merged.map((e) => e.alert.id)).toEqual(['b', 'a']);
    expect(merged[1]?.receivedAt).toBe(now);
  });
});

describe('formatting', () => {
  it('uses a decimal comma and clamps negatives', () => {
    expect(formatSeconds(1.26)).toBe('1,3');
    expect(formatSeconds(-3)).toBe('0,0');
  });
  it('shows "nhận sau" only for fast alerts (contract §8.12)', () => {
    expect(receivedLabel(1000, 3200)).toBe('nhận sau 2,2 giây kể từ khi được báo cáo');
    expect(receivedLabel(1000, 60_000)).toMatch(/^nhận bù lúc /);
    expect(receivedLabel(1000, null)).toMatch(/^lúc /);
  });
});
