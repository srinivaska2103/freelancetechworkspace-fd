'use client';

export function KpiCard({ title, value, description, icon: Icon, loading = false, onClick }) {
  if (loading) {
    return (
      <div className="bg-white border border-[#E8E8EF] rounded-2xl p-5 shadow-2xs animate-pulse flex items-center justify-between gap-3">
        <div className="space-y-2 flex-1">
          <div className="h-3 w-24 rounded bg-slate-200" />
          <div className="h-7 w-20 rounded bg-purple-100" />
          <div className="h-3 w-28 rounded bg-slate-100" />
        </div>
        <div className="w-11 h-11 rounded-xl bg-[#F3EAFF] shrink-0" />
      </div>
    );
  }

  return (
    <div
      onClick={onClick}
      className={`bg-white border border-[#E8E8EF] rounded-2xl p-5 shadow-2xs flex items-center justify-between gap-3 transition hover:border-[#873CE8]/40 ${
        onClick ? 'cursor-pointer' : ''
      }`}
    >
      <div className="min-w-0">
        <div className="text-[12px] font-semibold uppercase tracking-wider text-[#8792A4] truncate">
          {title}
        </div>
        <div className="text-[26px] leading-tight font-extrabold text-[#873CE8] mt-1 truncate">
          {value}
        </div>
        {description && (
          <div className="text-[12px] text-[#737487] mt-1 truncate">{description}</div>
        )}
      </div>
      {Icon && (
        <div className="w-11 h-11 rounded-xl bg-[#F3EAFF] text-[#873CE8] flex items-center justify-center shrink-0">
          <Icon className="w-5 h-5" />
        </div>
      )}
    </div>
  );
}
