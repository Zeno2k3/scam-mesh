import { describe, expect, it } from 'vitest';
import { createDevice, deviceFromUrl } from './device.ts';

function memory() {
  const data = new Map<string, string>();
  return { data, getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => void data.set(k, v) };
}

describe('createDevice', () => {
  it('keeps one deviceId per slot and separates slots', () => {
    const storage = memory();
    const a1 = createDevice('A', 'phone', storage);
    const a2 = createDevice('A', 'phone', storage);
    const b = createDevice('B', 'phone', storage);
    expect(a2.deviceId).toBe(a1.deviceId);
    expect(b.deviceId).not.toBe(a1.deviceId);
    expect(storage.data.get('sm.deviceId.A')).toBe(a1.deviceId);
    expect(a1).toMatchObject({ slot: 'A', role: 'phone' });
  });

  it('replaces a malformed stored id', () => {
    const storage = memory();
    storage.data.set('sm.deviceId.A', 'x y');
    const device = createDevice('A', 'phone', storage);
    expect(device.deviceId).toMatch(/^[A-Za-z0-9_-]{8,64}$/);
    expect(storage.data.get('sm.deviceId.A')).toBe(device.deviceId);
  });

  it('survives unavailable storage', () => {
    const broken = { getItem: () => { throw new Error('blocked'); }, setItem: () => { throw new Error('blocked'); } };
    expect(createDevice('A', 'phone', broken).deviceId).toMatch(/^[A-Za-z0-9_-]{8,64}$/);
  });

  it('rejects a bad slot without echoing it', () => {
    expect(() => createDevice('../x', 'phone', memory())).toThrowError(expect.objectContaining({ code: 'INVALID_INPUT', field: 'slot' }));
  });
});

describe('deviceFromUrl', () => {
  it('reads ?device= and defaults the control slot', () => {
    const storage = memory();
    expect(deviceFromUrl('phone', '?device=B&mode=local', storage)).toMatchObject({ slot: 'B', role: 'phone' });
    expect(deviceFromUrl('control', '', storage)).toMatchObject({ slot: 'control', role: 'control' });
    expect(() => deviceFromUrl('phone', '', storage)).toThrow();
  });
});
