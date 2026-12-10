import jsQR from 'jsqr';
import QRCode from 'qrcode';

function decodeCanvas(canvas: HTMLCanvasElement): string | null {
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return null;
  const img = ctx.getImageData(0, 0, canvas.width, canvas.height);
  return jsQR(img.data, img.width, img.height, { inversionAttempts: 'attemptBoth' })?.data ?? null;
}

/** Draw a picture (image file or video frame) scaled down to at most `max` px, then try to read a QR from it. */
export function decodeSource(src: CanvasImageSource, w: number, h: number, max = 1024): string | null {
  if (!w || !h) return null;
  const k = Math.min(1, max / Math.max(w, h));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(w * k);
  canvas.height = Math.round(h * k);
  canvas.getContext('2d')?.drawImage(src, 0, 0, canvas.width, canvas.height);
  return decodeCanvas(canvas);
}

export async function decodeFile(file: File): Promise<string | null> {
  const bmp = await createImageBitmap(file);
  try {
    return decodeSource(bmp, bmp.width, bmp.height);
  } finally {
    bmp.close();
  }
}

/** Data URL of a QR image for the demo samples. */
export const renderQr = (text: string): Promise<string> => QRCode.toDataURL(text, { margin: 2, width: 240, errorCorrectionLevel: 'M' });

/** Load a data URL and decode it with the same code path a user photo takes. */
export async function decodeDataUrl(url: string): Promise<string | null> {
  const img = new Image();
  img.src = url;
  await img.decode();
  return decodeSource(img, img.naturalWidth, img.naturalHeight);
}
