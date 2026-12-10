import { useEffect, useRef, useState } from 'react';
import { decodeDataUrl, decodeFile, decodeSource, renderQr } from '../lookup/qrImage.ts';
import { QR_SAMPLES } from '../lookup/samples.ts';

type Mode = 'menu' | 'camera';

/** Reads a QR on this device only; the picture never leaves the phone. Only the decoded text is passed on. */
export function QrScan(props: { onText(text: string): void }) {
  const [mode, setMode] = useState<Mode>('menu');
  const [error, setError] = useState<string | null>(null);
  const [thumbs, setThumbs] = useState<Record<string, string>>({});
  const videoRef = useRef<HTMLVideoElement>(null);
  const onText = useRef(props.onText);
  useEffect(() => {
    onText.current = props.onText;
  });

  useEffect(() => {
    let alive = true;
    void Promise.all(QR_SAMPLES.map(async (s) => [s.id, await renderQr(s.payload)] as const))
      .then((entries) => alive && setThumbs(Object.fromEntries(entries)))
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    if (mode !== 'camera') return;
    let stream: MediaStream | null = null;
    let raf = 0;
    let stopped = false;
    const stop = () => {
      stopped = true;
      cancelAnimationFrame(raf);
      stream?.getTracks().forEach((t) => t.stop());
    };
    (async () => {
      try {
        if (!navigator.mediaDevices?.getUserMedia) throw new Error('unsupported');
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false });
        if (stopped) return stop();
        const v = videoRef.current;
        if (!v) return stop();
        v.srcObject = stream;
        await v.play();
        const tick = () => {
          if (stopped) return;
          const text = v.readyState >= 2 ? decodeSource(v, v.videoWidth, v.videoHeight, 640) : null;
          if (text) {
            stop();
            setMode('menu');
            onText.current(text);
            return;
          }
          raf = requestAnimationFrame(tick);
        };
        tick();
      } catch {
        stop();
        setMode('menu');
        setError('Không mở được camera (chưa cấp quyền hoặc thiết bị không hỗ trợ). Hãy chọn ảnh có mã QR hoặc dùng mã mẫu.');
      }
    })();
    return stop;
  }, [mode]);

  const pickFile = async (file: File | undefined) => {
    if (!file) return;
    setError(null);
    try {
      const text = await decodeFile(file);
      if (text) props.onText(text);
      else setError('Không đọc được mã QR trong ảnh này. Thử ảnh rõ hơn, chụp thẳng và đủ sáng.');
    } catch {
      setError('Không mở được tệp ảnh này.');
    }
  };

  const pickSample = async (id: string) => {
    const url = thumbs[id];
    const sample = QR_SAMPLES.find((s) => s.id === id);
    if (!url || !sample) return;
    setError(null);
    const text = await decodeDataUrl(url).catch(() => null);
    props.onText(text ?? sample.payload);
  };

  return (
    <div className="space-y-3">
      <p className="text-[15px] text-slate-600">Quét mã QR để xem nó dẫn tới đâu hoặc tới tài khoản nào, trước khi bấm hay chuyển tiền. Ảnh được đọc ngay trên máy, không gửi đi.</p>
      {mode === 'camera' ? (
        <div className="space-y-2">
          <video ref={videoRef} muted playsInline aria-label="Khung quét QR" className="aspect-square w-full rounded-2xl bg-black object-cover" />
          <button type="button" onClick={() => setMode('menu')} className="w-full rounded-xl border-2 border-slate-300 py-2.5 font-bold">Dừng quét</button>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-2">
          <button type="button" onClick={() => { setError(null); setMode('camera'); }} className="rounded-xl bg-brand py-3 font-bold text-white">📷 Quét bằng camera</button>
          <label className="relative cursor-pointer rounded-xl border-2 border-brand py-3 text-center font-bold text-brand">
            🖼️ Chọn ảnh QR
            <input type="file" accept="image/*" className="sr-only" aria-label="Chọn ảnh chứa mã QR" onChange={(e) => { void pickFile(e.target.files?.[0]); e.target.value = ''; }} />
          </label>
        </div>
      )}
      {error && <p role="alert" className="rounded-xl bg-risk-warn-bg p-2 text-sm">{error}</p>}
      <section aria-label="Mã QR mẫu">
        <h2 className="mb-1.5 text-sm font-bold uppercase tracking-wide text-slate-600">Mã QR mẫu (mô phỏng, dùng khi demo)</h2>
        <div className="grid grid-cols-2 gap-2">
          {QR_SAMPLES.map((s) => (
            <button key={s.id} type="button" onClick={() => void pickSample(s.id)} disabled={!thumbs[s.id]} className="rounded-xl border border-slate-300 p-2 text-left disabled:opacity-50" aria-label={`Quét mã mẫu: ${s.title}`}>
              {thumbs[s.id] ? <img src={thumbs[s.id]} alt="" className="mx-auto h-24 w-24" /> : <div className="mx-auto h-24 w-24 rounded bg-slate-100" />}
              <div className="mt-1 text-sm font-bold">{s.title}</div>
              <div className="text-sm text-slate-500">{s.hint}</div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
