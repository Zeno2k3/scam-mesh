/** Which "app" the fake OS has in front. `call` wins over the others while a call screen is visible. */
export type ForegroundApp = 'home' | 'scam-mesh' | 'other-app' | 'call';

/** Where a community alert is shown (SM-054 AC1, AC2). Exactly one surface per alert, never two. */
export type AlertSurface = 'in-app' | 'heads-up' | 'tray-only' | 'none';

export function surfaceForAlert(foreground: ForegroundApp, popup: boolean): AlertSurface {
  if (!popup) return 'none'; // this device sent the report that triggered the alert: only the thank-you screen
  switch (foreground) {
    case 'scam-mesh':
      return 'in-app';
    case 'home':
    case 'other-app':
      return 'heads-up';
    case 'call':
      return 'tray-only'; // never cover a call with a notification for another number
  }
}
