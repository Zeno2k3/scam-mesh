import { useState } from 'react';
import { SCENARIOS, type AiProposal, type ScenarioId, type Trending } from '@scam-mesh/core';

const STEPS = [
  { t: 'Dừng lại', d: 'Kẻ lừa đảo luôn tạo áp lực: gấp, bí mật, đe dọa. Chậm lại vài phút là cách phòng thân hiệu quả nhất.' },
  { t: 'Tự xác minh', d: 'Cúp máy, tự gọi lại số in trên thẻ, app chính thức hoặc cơ quan nơi bạn cư trú. Không dùng số hay link người lạ gửi.' },
  { t: 'Không chuyển tiền, không đọc OTP', d: 'Không cung cấp mã OTP, mật khẩu, mã PIN; không cài ứng dụng theo yêu cầu; không chuyển tiền cho người chưa xác minh.' },
];
const AFTER = [
  'Gọi ngay tổng đài ngân hàng (số in trên thẻ hoặc trong app chính thức) để khóa thẻ/tài khoản hoặc yêu cầu chặn giao dịch.',
  'Giữ lại bằng chứng: ảnh chụp tin nhắn, lịch sử cuộc gọi, số tài khoản nhận tiền, sao kê. Đừng xóa cuộc trò chuyện.',
  'Báo công an phường/xã nơi cư trú (khẩn cấp: 113) và mang theo bằng chứng.',
  'Đổi mật khẩu các tài khoản liên quan; nếu đã cài ứng dụng lạ thì gỡ bỏ và tạm ngắt kết nối mạng.',
  'Báo cáo số điện thoại, số tài khoản, link đó trong Scam Mesh để cảnh báo người khác.',
];

/** "Hướng dẫn" tab: what to do (before, during, after) plus scenario cards with live 24h counts. */
export function Guide({ trending }: { trending: Trending | null }) {
  const counts = new Map(trending?.scenarios.map((s) => [s.scenarioId, s]));
  const ids = Object.keys(SCENARIOS) as Exclude<ScenarioId, 'OTHER'>[];
  const ordered = [...ids].sort((a, c) => (counts.get(c)?.count24h ?? 0) - (counts.get(a)?.count24h ?? 0));
  return (
    <div className="space-y-4 p-4">
      <h1 className="text-2xl font-bold">Hướng dẫn</h1>
      <p className="text-[15px] text-slate-600">Cách xử lý khi gặp cuộc gọi, tin nhắn hay link đáng ngờ. Đây là lời khuyên phòng ngừa chung, không thay thế tư vấn của cơ quan chức năng.</p>

      {trending?.proposals.map((p) => <ProposalCard key={p.id} p={p} />)}

      <section aria-label="Khi gặp tình huống đáng ngờ" className="space-y-2">
        <h2 className="text-lg font-bold">Khi gặp tình huống đáng ngờ</h2>
        <ol className="space-y-2">
          {STEPS.map((s, i) => (
            <li key={s.t} className="flex gap-3 sm-card p-3">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand text-sm font-bold text-white">{i + 1}</span>
              <span><b className="block">{s.t}</b><span className="text-[15px]">{s.d}</span></span>
            </li>
          ))}
        </ol>
      </section>

      <section aria-label="Nếu đã lỡ chuyển tiền hoặc lộ thông tin" className="space-y-2 rounded-2xl border border-risk-high bg-risk-high-bg p-3">
        <h2 className="text-lg font-bold">Nếu đã lỡ chuyển tiền hoặc lộ thông tin</h2>
        <ul className="list-inside list-disc space-y-1 text-[15px]">{AFTER.map((x) => <li key={x}>{x}</li>)}</ul>
      </section>

      <section aria-label="Theo kiểu lừa đảo" className="space-y-2">
        <h2 className="text-lg font-bold">Theo kiểu lừa đảo</h2>
        {ordered.map((id) => {
          const info = SCENARIOS[id];
          const t = counts.get(id);
          return (
            <article key={id} className="space-y-2 sm-card p-3">
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-base font-bold leading-snug">{info.name}</h3>
                {t && <Count value={t.count24h} direction={t.direction} />}
              </div>
              {t?.spreading && <span className="inline-block rounded-full bg-risk-high px-2.5 py-0.5 text-sm font-bold text-white">Đang lan rộng</span>}
              <details>
                <summary className="min-h-8 cursor-pointer text-sm font-semibold text-brand">Dấu hiệu và cách xử lý</summary>
                <h4 className="mt-1 text-sm font-bold text-slate-500">Dấu hiệu nhận biết</h4>
                <ul className="list-inside list-disc text-sm">{info.signs.map((x) => <li key={x}>{x}</li>)}</ul>
                <h4 className="mt-1 text-sm font-bold text-slate-500">Nên làm</h4>
                <ul className="list-inside list-disc text-sm">{info.advice.map((x) => <li key={x}>{x}</li>)}</ul>
              </details>
            </article>
          );
        })}
      </section>
    </div>
  );
}

/** Highlights briefly whenever the count differs from what it was when the card first appeared (SM-047 AC2). */
function Count({ value, direction }: { value: number; direction: 'up' | 'flat' }) {
  const [initial] = useState(value);
  return (
    <div key={value} className={`shrink-0 rounded-lg px-2 py-1 text-right ${value !== initial ? 'sm-bump' : ''}`}>
      <div className="text-2xl font-bold leading-none">{value}</div>
      <div className="text-[13px] text-slate-500">báo cáo / 24h {direction === 'up' ? '↑' : '→'}</div>
    </div>
  );
}

/**
 * SM-055 proposal card (design §8.3): always labelled as simulated; dashed until a human approves it, solid after.
 * Never raises an alert, badge or heads-up. Stays at the top of the tab in both states.
 */
export function ProposalCard({ p }: { p: AiProposal }) {
  const approved = p.status === 'APPROVED';
  return (
    <article
      aria-label={`Kịch bản mới do AI đề xuất, mô phỏng: ${p.name}`}
      className={`space-y-2 rounded-2xl border-2 p-3 ${approved ? 'border-solid border-emerald-600 bg-emerald-50' : 'border-dashed border-indigo-400 bg-indigo-50'}`}
    >
      <div className="flex flex-wrap gap-1.5 text-[13px] font-bold">
        <span className={`rounded-full px-2 py-0.5 text-white ${approved ? 'bg-emerald-700' : 'bg-indigo-600'}`}>
          {approved ? '✓ Kịch bản mới · AI đề xuất · đã kiểm duyệt' : 'Kịch bản mới · AI đề xuất · chờ kiểm duyệt'}
        </span>
        <span className="rounded-full bg-slate-800 px-2 py-0.5 text-white">MÔ PHỎNG — kết quả dựng sẵn theo kịch bản</span>
      </div>
      <h2 className="text-lg font-bold">{p.name}</h2>
      <p className="text-sm text-slate-600">Dựa trên {p.evidenceCount} báo cáo ẩn danh (dữ liệu giả).</p>
      <h3 className="mt-1 text-sm font-bold text-slate-600">Dấu hiệu nhận biết</h3>
      <ul className="list-inside list-disc text-[15px]">{p.signs.map((x) => <li key={x}>{x}</li>)}</ul>
      <h3 className="mt-1 text-sm font-bold text-slate-600">Nên làm</h3>
      <ul className="list-inside list-disc text-[15px]">{p.advice.map((x) => <li key={x}>{x}</li>)}</ul>
      <p className={`text-sm font-semibold ${approved ? 'text-emerald-800' : 'text-indigo-800'}`}>
        {approved ? 'Đã qua người kiểm duyệt. Không số nào bị gắn cờ chỉ vì AI.' : 'Chưa dùng để cảnh báo — đang chờ người kiểm duyệt.'}
      </p>
    </article>
  );
}
