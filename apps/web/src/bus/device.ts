import { BusError, isValidDeviceId, type Device } from '@scam-mesh/core';

const SLOT = /^[A-Za-z0-9_-]{1,16}$/;
export const DEVICE_ID_KEY_PREFIX = 'sm.deviceId.';

type DeviceStorage = Pick<Storage, 'getItem' | 'setItem'>;

/**
 * Creates the Device for a slot. The deviceId is generated once per slot and kept in localStorage
 * under `sm.deviceId.<slot>`, so windows A and B of one browser are two devices and a reload keeps the same one.
 * If storage is unavailable the id lives only as long as the page.
 */
export function createDevice(slot: string, role: Device['role'] = 'phone', storage?: DeviceStorage): Device {
  if (typeof slot !== 'string' || !SLOT.test(slot)) throw new BusError('INVALID_INPUT', 'slot');
  const key = DEVICE_ID_KEY_PREFIX + slot;
  let deviceId: string | null = null;
  try {
    const store = storage ?? localStorage;
    const saved = store.getItem(key);
    if (isValidDeviceId(saved)) deviceId = saved;
    else store.setItem(key, (deviceId = crypto.randomUUID()));
  } catch {
    // storage blocked or full: fall back to a per-page id
  }
  return { deviceId: deviceId ?? crypto.randomUUID(), slot, role };
}

/** Reads ?device=A|B. A control page without the parameter uses slot "control"; a phone without it is an error. */
export function deviceFromUrl(
  role: Device['role'],
  search: string = globalThis.location?.search ?? '',
  storage?: DeviceStorage,
): Device {
  const slot = new URLSearchParams(search).get('device') ?? (role === 'control' ? 'control' : '');
  return createDevice(slot, role, storage);
}
