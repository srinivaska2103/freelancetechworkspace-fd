'use client';

export function StatusBadge({ status, label }) {
  const s = String(status || '').toUpperCase();
  const styles = {
    // Success: #DCFCE7 / #15803D
    ACTIVE: 'bg-[#DCFCE7] text-[#15803D] dark:bg-[#15803D]/20 dark:text-[#4ADE80] border-[#BBF7D0]',
    COMPLETED: 'bg-[#DCFCE7] text-[#15803D] dark:bg-[#15803D]/20 dark:text-[#4ADE80] border-[#BBF7D0]',
    APPROVED: 'bg-[#DCFCE7] text-[#15803D] dark:bg-[#15803D]/20 dark:text-[#4ADE80] border-[#BBF7D0]',
    PRESENT: 'bg-[#DCFCE7] text-[#15803D] dark:bg-[#15803D]/20 dark:text-[#4ADE80] border-[#BBF7D0]',
    PAID: 'bg-[#DCFCE7] text-[#15803D] dark:bg-[#15803D]/20 dark:text-[#4ADE80] border-[#BBF7D0]',

    // Pending: #FEF3C7 / #B45309
    PENDING: 'bg-[#FEF3C7] text-[#B45309] dark:bg-[#B45309]/20 dark:text-[#FCD34D] border-[#FDE68A]',
    ON_HOLD: 'bg-[#FEF3C7] text-[#B45309] dark:bg-[#B45309]/20 dark:text-[#FCD34D] border-[#FDE68A]',

    // In Progress: #F2EAFE / #6A00F4
    IN_PROGRESS: 'bg-[#F2EAFE] text-[#6A00F4] dark:bg-[#6A00F4]/20 dark:text-[#C084FC] border-[#E9D5FF]',
    PLANNING: 'bg-[#F2EAFE] text-[#6A00F4] dark:bg-[#6A00F4]/20 dark:text-[#C084FC] border-[#E9D5FF]',
    UNDER_REVIEW: 'bg-[#F2EAFE] text-[#6A00F4] dark:bg-[#6A00F4]/20 dark:text-[#C084FC] border-[#E9D5FF]',

    // Rejected / Danger: #FEE2E2 / #DC2626
    CANCELLED: 'bg-[#FEE2E2] text-[#DC2626] dark:bg-[#DC2626]/20 dark:text-[#F87171] border-[#FECACA]',
    REJECTED: 'bg-[#FEE2E2] text-[#DC2626] dark:bg-[#DC2626]/20 dark:text-[#F87171] border-[#FECACA]',
    FAILED: 'bg-[#FEE2E2] text-[#DC2626] dark:bg-[#DC2626]/20 dark:text-[#F87171] border-[#FECACA]',
    ABSENT: 'bg-[#FEE2E2] text-[#DC2626] dark:bg-[#DC2626]/20 dark:text-[#F87171] border-[#FECACA]',
    OVERDUE: 'bg-[#FEE2E2] text-[#DC2626] dark:bg-[#DC2626]/20 dark:text-[#F87171] border-[#FECACA]',

    // Processing: #FCE7F3 / #BE185D
    PROCESSING: 'bg-[#FCE7F3] text-[#BE185D] dark:bg-[#BE185D]/20 dark:text-[#F472B6] border-[#FBCFE8]',

    // Information: #DBEAFE / #1D4ED8
    INFO: 'bg-[#DBEAFE] text-[#1D4ED8] dark:bg-[#1D4ED8]/20 dark:text-[#60A5FA] border-[#BFDBFE]',

    // Inactive / Draft: #F1F5F9 / #64748B
    INACTIVE: 'bg-[#F1F5F9] text-[#64748B] dark:bg-[#1E1B38] dark:text-[#9E9DB5] border-[#E2E8F0]',
    DRAFT: 'bg-[#F1F5F9] text-[#64748B] dark:bg-[#1E1B38] dark:text-[#9E9DB5] border-[#E2E8F0]'
  };

  const currentStyle = styles[s] || styles.INACTIVE;

  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${currentStyle}`}>
      <span className="w-1.5 h-1.5 rounded-full bg-current" />
      <span>{label || status}</span>
    </span>
  );
}

export function StatCard({ title, value, subtext, icon: Icon, change, isPositive }) {
  return (
    <div className="p-5 rounded-2xl bg-white dark:bg-[#14132B] border border-[#E8E6F0] dark:border-[#262447] shadow-sm flex flex-col justify-between hover:shadow-md transition">
      <div className="flex items-center justify-between text-[#71718A]">
        <span className="text-xs font-semibold uppercase tracking-wider text-[#71718A] dark:text-[#9E9DB5]">{title}</span>
        {Icon && (
          <div className="p-2.5 rounded-xl bg-[#F2EAFE] dark:bg-[#6A00F4]/20 text-[#6A00F4] dark:text-[#C084FC]">
            <Icon className="w-4 h-4" />
          </div>
        )}
      </div>

      <div className="mt-3">
        <div className="text-2xl font-bold tracking-tight text-[#17172B] dark:text-white">{value}</div>
        {(subtext || change) && (
          <div className="mt-1 flex items-center gap-1.5 text-xs text-[#71718A] dark:text-[#9E9DB5]">
            {change && (
              <span className={`font-semibold ${isPositive ? 'text-[#15803D]' : 'text-[#DC2626]'}`}>
                {change}
              </span>
            )}
            {subtext && <span>{subtext}</span>}
          </div>
        )}
      </div>
    </div>
  );
}

export function Avatar({ name, role, size = 'md' }) {
  const initial = (name || 'F').charAt(0).toUpperCase();
  const sizes = {
    sm: 'w-7 h-7 text-xs',
    md: 'w-8 h-8 text-xs',
    lg: 'w-10 h-10 text-sm'
  };

  return (
    <div className="flex items-center gap-2.5">
      <div className={`${sizes[size] || sizes.md} rounded-full bg-[#6A00F4] text-white font-bold flex items-center justify-center shrink-0 shadow-xs`}>
        {initial}
      </div>
      {(name || role) && (
        <div className="text-left leading-tight">
          {name && <div className="font-semibold text-xs text-[#17172B] dark:text-white">{name}</div>}
          {role && <div className="text-[10px] text-[#71718A] dark:text-[#9E9DB5]">{role}</div>}
        </div>
      )}
    </div>
  );
}
