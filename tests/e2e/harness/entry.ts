// Test harness only: exposes the real bus on window so Playwright can drive it.
import { createSignalBus, modeFromUrl } from '../../../apps/web/src/bus/index.ts';
import { deviceFromUrl } from '../../../apps/web/src/bus/device.ts';

const q = new URLSearchParams(location.search);
const role = q.get('role') === 'control' ? 'control' : 'phone';
const device = deviceFromUrl(role);
const bus = createSignalBus(device, modeFromUrl());
const events: { t: number; e: unknown }[] = [];
bus.subscribe((e) => events.push({ t: performance.timeOrigin + performance.now(), e }));
(window as unknown as Record<string, unknown>).__sm = { bus, device, events, now: () => performance.timeOrigin + performance.now() };
