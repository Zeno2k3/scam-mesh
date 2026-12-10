import { useState } from 'react';
import { normalizePhone } from '@scam-mesh/core';
import { useBackHandler } from '../phone/back.ts';

export interface DemoUser { name: string }
type View = 'home' | 'login' | 'register';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
function validId(v: string): boolean {
  const t = v.trim();
  if (EMAIL.test(t)) return true;
  try {
    normalizePhone(t);
    return true;
  } catch {
    return false;
  }
}

/** Settings + account. Sign-in and sign-up are a SIMULATION: nothing is sent, checked against a server, or stored. */
export function Settings(props: { user: DemoUser | null; onUser(u: DemoUser | null): void; notifyOn: boolean; onNotify(on: boolean): void }) {
  const [view, setView] = useState<View>('home');
  useBackHandler(() => {
    if (view !== 'home') {
      setView('home');
      return true;
    }
    return false;
  });

  if (view === 'login' || view === 'register') {
    return <AuthForm key={view} mode={view} onDone={(u) => { props.onUser(u); setView('home'); }} onSwitch={() => setView(view === 'login' ? 'register' : 'login')} onBack={() => setView('home')} />;
  }

  return (
    <div className="space-y-4 p-4">
      <h1 className="text-2xl font-bold">Cài đặt</h1>

      <section aria-label="Tài khoản" className="sm-card p-4">
        {props.user ? (
          <div className="flex items-center gap-3">
            <span aria-hidden className="flex h-12 w-12 items-center justify-center rounded-full bg-brand text-lg font-bold text-white">{props.user.name.slice(0, 1).toUpperCase()}</span>
            <div className="flex-1">
              <div className="font-bold">{props.user.name}</div>
              <div className="text-sm text-slate-600">Đã đăng nhập (mô phỏng)</div>
            </div>
            <button type="button" onClick={() => props.onUser(null)} className="min-h-11 rounded-xl border-2 border-slate-300 px-4 font-bold">Đăng xuất</button>
          </div>
        ) : (
          <>
            <h2 className="text-lg font-bold">Chào mừng bạn</h2>
            <p className="mb-3 text-[15px] text-slate-600">Đăng nhập để lưu lịch sử tra cứu và đồng bộ cảnh báo giữa các thiết bị. Không đăng nhập vẫn dùng đầy đủ tính năng.</p>
            <div className="grid grid-cols-2 gap-2">
              <button type="button" onClick={() => setView('login')} className="min-h-12 rounded-xl bg-brand font-bold text-white">Đăng nhập</button>
              <button type="button" onClick={() => setView('register')} className="min-h-12 rounded-xl border-2 border-brand font-bold text-brand">Đăng ký</button>
            </div>
          </>
        )}
      </section>

      <section aria-label="Thông báo" className="sm-card p-4">
        <h2 className="mb-2 text-sm font-bold uppercase tracking-wide text-slate-600">Thông báo</h2>
        <div className="flex items-center justify-between gap-3">
          <div>
            <div className="font-semibold">Hiện cảnh báo lừa đảo mới</div>
            <div className="text-sm text-slate-600">Tắt thì không còn popup/heads-up; cảnh báo vẫn nằm trong chuông ở góc trên.</div>
          </div>
          <button type="button" role="switch" aria-checked={props.notifyOn} aria-label="Hiện cảnh báo lừa đảo mới" onClick={() => props.onNotify(!props.notifyOn)} className={`relative h-8 w-14 shrink-0 rounded-full ${props.notifyOn ? 'bg-brand' : 'bg-slate-300'}`}>
            <span className={`absolute top-1 h-6 w-6 rounded-full bg-white shadow transition-all ${props.notifyOn ? 'left-7' : 'left-1'}`} />
          </button>
        </div>
      </section>

      <section aria-label="Quyền riêng tư" className="sm-card p-4">
        <h2 className="mb-2 text-sm font-bold uppercase tracking-wide text-slate-600">Quyền riêng tư</h2>
        <ul className="list-inside list-disc space-y-1 text-[15px]">
          <li>Báo cáo được gửi ẩn danh: chỉ giá trị đã mã hóa và che, không kèm danh tính, thiết bị hay vị trí.</li>
          <li>Ảnh QR và ảnh chụp bằng chứng chỉ xử lý trên máy.</li>
          <li>Bản demo không lưu tài khoản hay mật khẩu.</li>
        </ul>
      </section>

      <p className="text-center text-sm text-slate-500">Scam Mesh · bản demo</p>
    </div>
  );
}

function AuthForm(props: { mode: 'login' | 'register'; onDone(u: DemoUser): void; onSwitch(): void; onBack(): void }) {
  const reg = props.mode === 'register';
  const [name, setName] = useState('');
  const [id, setId] = useState('');
  const [pw, setPw] = useState('');
  const [pw2, setPw2] = useState('');
  const [agree, setAgree] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const submit = () => {
    const e: Record<string, string> = {};
    if (reg && name.trim().length < 2) e.name = 'Nhập họ tên.';
    if (!validId(id)) e.id = 'Nhập số điện thoại Việt Nam hợp lệ hoặc email.';
    if (pw.length < 8) e.pw = 'Mật khẩu tối thiểu 8 ký tự.';
    if (reg && pw2 !== pw) e.pw2 = 'Mật khẩu nhập lại chưa khớp.';
    if (reg && !agree) e.agree = 'Bạn cần đồng ý điều khoản.';
    setErrors(e);
    if (Object.keys(e).length === 0) props.onDone({ name: reg ? name.trim() : id.trim().includes('@') ? id.trim().split('@')[0]! : 'Người dùng demo' });
  };

  const field = (key: string, label: string, value: string, set: (v: string) => void, opts: { type?: string; ac?: string } = {}) => (
    <div>
      <label htmlFor={`f-${key}`} className="mb-1 block text-sm font-bold text-slate-700">{label}</label>
      <input id={`f-${key}`} type={opts.type ?? 'text'} autoComplete={opts.ac ?? 'off'} value={value} onChange={(e) => { set(e.target.value); setErrors((x) => ({ ...x, [key]: '' })); }} aria-invalid={!!errors[key]} className={`w-full rounded-xl border px-3 py-3 text-lg ${errors[key] ? 'border-risk-high' : 'border-slate-300'}`} />
      {errors[key] && <p role="alert" className="mt-1 text-sm text-risk-high">{errors[key]}</p>}
    </div>
  );

  return (
    <div className="space-y-3 p-4">
      <button type="button" onClick={props.onBack} className="-ml-2 min-h-11 rounded-lg px-2 text-base font-semibold text-brand">‹ Cài đặt</button>
      <h1 className="text-2xl font-bold">{reg ? 'Đăng ký' : 'Đăng nhập'}</h1>
      <p className="rounded-xl bg-risk-warn-bg p-2 text-sm">Mô phỏng cho bản demo: thông tin không được gửi đi, không kiểm tra với máy chủ và không được lưu. Đừng nhập mật khẩu thật.</p>
      {reg && field('name', 'Họ và tên', name, setName, { ac: 'name' })}
      {field('id', 'Số điện thoại hoặc email', id, setId, { ac: 'username' })}
      {field('pw', 'Mật khẩu', pw, setPw, { type: 'password', ac: 'new-password' })}
      {reg && field('pw2', 'Nhập lại mật khẩu', pw2, setPw2, { type: 'password', ac: 'new-password' })}
      {reg && (
        <div>
          <label className="flex min-h-11 items-center gap-2 text-[15px]">
            <input type="checkbox" checked={agree} onChange={(e) => { setAgree(e.target.checked); setErrors((x) => ({ ...x, agree: '' })); }} className="h-5 w-5" />
            Tôi đồng ý với điều khoản sử dụng và chính sách riêng tư
          </label>
          {errors.agree && <p role="alert" className="text-sm text-risk-high">{errors.agree}</p>}
        </div>
      )}
      <button type="button" onClick={submit} className="min-h-12 w-full rounded-xl bg-brand text-lg font-bold text-white">{reg ? 'Tạo tài khoản' : 'Đăng nhập'}</button>
      <button type="button" onClick={props.onSwitch} className="min-h-11 w-full text-base font-semibold text-brand">{reg ? 'Đã có tài khoản? Đăng nhập' : 'Chưa có tài khoản? Đăng ký'}</button>
    </div>
  );
}
