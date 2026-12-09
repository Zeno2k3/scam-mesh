import type { IndicatorType } from './types.ts';

export type Hasher = (type: IndicatorType, normalized: string) => Promise<string>;

/**
 * HMAC-SHA256(pepper, "type|normalized") as hex, via WebCrypto.
 * In the browser (local mode) the pepper ships in the bundle: illustration only, not real anonymisation.
 */
export function webCryptoHasher(pepper: string): Hasher {
  const encoder = new TextEncoder();
  const key = crypto.subtle.importKey('raw', encoder.encode(pepper), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return async (type, normalized) => {
    const mac = await crypto.subtle.sign('HMAC', await key, encoder.encode(`${type}|${normalized}`));
    return Array.from(new Uint8Array(mac), (b) => b.toString(16).padStart(2, '0')).join('');
  };
}
