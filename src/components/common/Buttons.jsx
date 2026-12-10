'use client';

export function SecondaryButton({ children, className = '', icon: Icon, isLoading, ...props }) {
  // Ensure isLoading is not leaked to DOM <button>
  const { isLoading: _unusedLoading, ...buttonProps } = props;
  return (
    <button
      className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white dark:bg-[#14132B] border border-[#E9E5EF] dark:border-[#262447] text-[#211B2C] dark:text-[#A855F7] hover:bg-[#F5F3FA] dark:hover:bg-[#21163B] text-xs font-semibold transition active:scale-[0.98] disabled:opacity-50 ${className}`}
      disabled={isLoading || buttonProps.disabled}
      {...buttonProps}
    >
      {isLoading ? (
        <span className="w-3.5 h-3.5 border-2 border-[#6A00F4]/30 border-t-[#6A00F4] dark:border-[#A855F7]/30 dark:border-t-[#A855F7] rounded-full animate-spin" />
      ) : Icon ? (
        <Icon className="w-4 h-4 shrink-0" />
      ) : null}
      <span>{children}</span>
    </button>
  );
}

export function PrimaryButton({ children, className = '', icon: Icon, isLoading, ...props }) {
  const { isLoading: _unusedLoading, ...buttonProps } = props;
  return (
    <button
      className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#873CE8] hover:bg-[#742BD0] text-white text-xs font-semibold shadow-2xs transition active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none ${className}`}
      disabled={isLoading || buttonProps.disabled}
      {...buttonProps}
    >
      {isLoading ? (
        <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
      ) : Icon ? (
        <Icon className="w-4 h-4 shrink-0" />
      ) : null}
      <span>{children}</span>
    </button>
  );
}

export function GradientButton({ children, className = '', icon: Icon, isLoading, ...props }) {
  return (
    <button
      className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-white text-xs font-bold shadow-md transition active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none ${className}`}
      style={{
        background: 'linear-gradient(110deg, #6A00F4 0%, #D414A5 45%, #FF4B35 75%, #FF9F0A 100%)'
      }}
      disabled={isLoading || props.disabled}
      {...props}
    >
      {isLoading ? (
        <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
      ) : Icon ? (
        <Icon className="w-4 h-4 shrink-0" />
      ) : null}
      <span>{children}</span>
    </button>
  );
}

export function OutlineButton({ children, className = '', icon: Icon, isLoading, ...props }) {
  return (
    <button
      className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white dark:bg-[#14132B] border border-[#E8E6F0] dark:border-[#262447] hover:bg-slate-50 dark:hover:bg-[#1E1B38] text-[#17172B] dark:text-slate-200 text-xs font-semibold transition shadow-2xs active:scale-[0.98] disabled:opacity-50 ${className}`}
      disabled={isLoading || props.disabled}
      {...props}
    >
      {isLoading ? (
        <span className="w-3.5 h-3.5 border-2 border-[#17172B]/30 border-t-[#17172B] dark:border-white/30 dark:border-t-white rounded-full animate-spin" />
      ) : Icon ? (
        <Icon className="w-4 h-4 shrink-0" />
      ) : null}
      <span>{children}</span>
    </button>
  );
}

export function IconButton({ icon: Icon, className = '', title, isLoading, ...props }) {
  return (
    <button
      title={title}
      className={`p-2 rounded-xl text-[#71718A] hover:text-[#6A00F4] dark:text-slate-400 dark:hover:text-[#A855F7] hover:bg-[#F2EAFE] dark:hover:bg-[#21163B] transition disabled:opacity-50 ${className}`}
      disabled={isLoading || props.disabled}
      {...props}
    >
      {isLoading ? (
        <span className="w-4 h-4 border-2 border-[#6A00F4]/30 border-t-[#6A00F4] rounded-full animate-spin inline-block" />
      ) : (
        <Icon className="w-4 h-4" />
      )}
    </button>
  );
}

export function DangerButton({ children, className = '', icon: Icon, isLoading, ...props }) {
  return (
    <button
      className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#DC2626] hover:bg-[#B91C1C] text-white text-xs font-semibold shadow-xs transition active:scale-[0.98] disabled:opacity-50 ${className}`}
      disabled={isLoading || props.disabled}
      {...props}
    >
      {Icon && <Icon className="w-4 h-4 shrink-0" />}
      <span>{children}</span>
    </button>
  );
}

export function SuccessButton({ children, className = '', icon: Icon, isLoading, ...props }) {
  return (
    <button
      className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white text-xs font-semibold shadow-xs transition active:scale-[0.98] disabled:opacity-50 ${className}`}
      disabled={isLoading || props.disabled}
      {...props}
    >
      {Icon && <Icon className="w-4 h-4 shrink-0" />}
      <span>{children}</span>
    </button>
  );
}
