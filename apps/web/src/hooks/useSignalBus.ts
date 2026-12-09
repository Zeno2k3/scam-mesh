import type { Device, SignalBus } from '@scam-mesh/core';
import { createSignalBus, deviceFromUrl } from '../bus/index.ts';

export interface BusHandle {
  bus: SignalBus | null;
  device: Device | null;
  error: string | null;
}

const handles: Partial<Record<Device['role'], BusHandle>> = {};

/** One bus per page for its lifetime (BroadcastChannel/SSE closes on unload); safe under StrictMode double-mount. A phone without ?device= defaults to slot A. */
export function getBusHandle(role: Device['role'], search: string = location.search): BusHandle {
  const cached = handles[role];
  if (cached) return cached;
  let handle: BusHandle;
  try {
    const params = new URLSearchParams(search);
    if (role === 'phone' && !params.get('device')) params.set('device', 'A');
    const device = deviceFromUrl(role, `?${params.toString()}`);
    handle = { bus: createSignalBus(device), device, error: null };
  } catch {
    handle = { bus: null, device: null, error: 'Tham số ?device= không hợp lệ (chỉ chữ, số, _ và -, tối đa 16 ký tự).' };
  }
  handles[role] = handle;
  return handle;
}
