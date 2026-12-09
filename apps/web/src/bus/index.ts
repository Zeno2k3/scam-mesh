import type { Device, SignalBus } from '@scam-mesh/core';
import { createLocalSignalBus } from './local.ts';
import { createRemoteSignalBus } from './remote.ts';

export type BusMode = 'local' | 'remote';
export { createLocalSignalBus, type LocalBusOptions } from './local.ts';
export { createRemoteSignalBus, type RemoteBusOptions } from './remote.ts';
export { createDevice, deviceFromUrl, DEVICE_ID_KEY_PREFIX } from './device.ts';

/** Reads ?mode=local|remote; anything else means local. */
export function modeFromUrl(search: string = globalThis.location?.search ?? ''): BusMode {
  return new URLSearchParams(search).get('mode') === 'remote' ? 'remote' : 'local';
}

export function createSignalBus(device: Device, mode: BusMode = modeFromUrl()): SignalBus {
  return mode === 'remote' ? createRemoteSignalBus(device) : createLocalSignalBus(device);
}
