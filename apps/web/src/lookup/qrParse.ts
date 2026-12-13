import { bankName } from './banks.ts';

export type QrContent =
  | { kind: 'url'; url: string }
  | { kind: 'vietqr'; bin: string; bank: string | null; account: string; amount: string | null; holder: string | null; purpose: string | null; crcOk: boolean; dynamic: boolean }
  | { kind: 'phone'; phone: string }
  | { kind: 'text'; text: string };

/** CRC-16/CCITT-FALSE as used by EMVCo QR payloads (poly 0x1021, init 0xFFFF). */
export function crc16(s: string): string {
  let crc = 0xffff;
  for (let i = 0; i < s.length; i++) {
    crc ^= (s.charCodeAt(i) & 0xff) << 8;
    for (let b = 0; b < 8; b++) crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
  }
  return crc.toString(16).toUpperCase().padStart(4, '0');
}

/** Parse a flat TLV string (2-char tag, 2-digit length). Returns null if it is malformed. */
export function parseTlv(s: string): Map<string, string> | null {
  const out = new Map<string, string>();
  let i = 0;
  while (i < s.length) {
    if (i + 4 > s.length) return null;
    const tag = s.slice(i, i + 2);
    const len = Number(s.slice(i + 2, i + 4));
    if (!Number.isInteger(len) || !/^\d{2}$/.test(s.slice(i + 2, i + 4)) || i + 4 + len > s.length) return null;
    out.set(tag, s.slice(i + 4, i + 4 + len));
    i += 4 + len;
  }
  return out;
}

function parseVietQr(text: string): QrContent | null {
  if (!text.startsWith('0002')) return null;
  const top = parseTlv(text);
  if (!top) return null;
  const merchant = top.get('38');
  if (!merchant) return null;
  const m = parseTlv(merchant);
  if (!m || m.get('00') !== 'A000000727') return null;
  const dest = m.get('01') ? parseTlv(m.get('01')!) : null;
  const bin = dest?.get('00');
  const account = dest?.get('01');
  if (!bin || !account) return null;
  const crcField = text.slice(-8);
  const crcOk = crcField.startsWith('6304') && crc16(text.slice(0, -4)) === crcField.slice(4).toUpperCase();
  const extra = top.get('62') ? parseTlv(top.get('62')!) : null;
  return {
    kind: 'vietqr',
    bin,
    bank: bankName(bin),
    account,
    amount: top.get('54') ?? null,
    holder: top.get('59') ?? null,
    purpose: extra?.get('08') ?? null,
    crcOk,
    dynamic: top.get('01') === '12',
  };
}

/** Decide what a scanned QR contains. Never opens anything; only extracts text. */
export function parseQrPayload(raw: string): QrContent {
  const text = raw.trim();
  const vietqr = parseVietQr(text);
  if (vietqr) return vietqr;
  if (/^tel:/i.test(text)) return { kind: 'phone', phone: text.slice(4).replace(/[^\d+]/g, '') };
  if (/^https?:\/\//i.test(text)) return { kind: 'url', url: text };
  // bare domain such as "ten-mien.example/duong-dan"
  if (!/\s/.test(text) && /^[a-z0-9-]+(\.[a-z0-9-]+)+(:\d+)?(\/\S*)?$/i.test(text)) return { kind: 'url', url: text };
  return { kind: 'text', text };
}

/** Build a VietQR payload (used for the demo sample codes and tests). */
export function buildVietQr(bin: string, account: string, opts: { amount?: string; holder?: string; purpose?: string } = {}): string {
  const tlv = (tag: string, v: string) => `${tag}${String(v.length).padStart(2, '0')}${v}`;
  const dest = tlv('00', bin) + tlv('01', account);
  const merchant = tlv('00', 'A000000727') + tlv('01', dest) + tlv('02', 'QRIBFTTA');
  let body = tlv('00', '01') + tlv('01', opts.amount ? '12' : '11') + tlv('38', merchant) + tlv('53', '704');
  if (opts.amount) body += tlv('54', opts.amount);
  body += tlv('58', 'VN');
  if (opts.holder) body += tlv('59', opts.holder);
  if (opts.purpose) body += tlv('62', tlv('08', opts.purpose));
  body += '6304';
  return body + crc16(body);
}
