'use client';

import { CustomSelect } from '@/components/ui/CustomSelect';
import { DatePicker } from '@/components/ui/DatePicker';
import { TimePicker } from '@/components/ui/TimePicker';
import { DateRangePicker } from '@/components/ui/DateRangePicker';

export { CustomSelect, DatePicker, TimePicker, DateRangePicker };
export { CustomSelect as ModernSelect, DatePicker as ModernDatePicker };

export function Input({ label, error, helperText, className = '', id, ...props }) {
  const inputId = id || props.name;
  return (
    <div className="space-y-1.5 w-full text-left">
      {label && (
        <label htmlFor={inputId} className="block text-xs font-semibold text-[#17172B] dark:text-slate-200">
          {label}
        </label>
      )}
      <input
        id={inputId}
        className={`w-full px-3.5 h-[44px] text-xs rounded-xl border bg-[#FAFAFC] dark:bg-[#1A1835] text-[#17172B] dark:text-white placeholder-[#71718A]/60 focus:outline-hidden focus:ring-2 focus:ring-[#6A00F4]/20 focus:border-[#6A00F4] transition ${
          error ? 'border-[#DC2626]' : 'border-[#E8E6F0] dark:border-[#262447] hover:border-slate-300'
        } ${className}`}
        {...props}
      />
      {error && <p className="text-[11px] text-[#DC2626] font-medium">{error}</p>}
      {helperText && !error && <p className="text-[11px] text-[#71718A]">{helperText}</p>}
    </div>
  );
}

export function Textarea({ label, error, className = '', id, ...props }) {
  const inputId = id || props.name;
  return (
    <div className="space-y-1.5 w-full text-left">
      {label && (
        <label htmlFor={inputId} className="block text-xs font-semibold text-[#17172B] dark:text-slate-200">
          {label}
        </label>
      )}
      <textarea
        id={inputId}
        rows={3}
        className={`w-full px-3.5 py-2.5 text-xs rounded-xl border bg-[#FAFAFC] dark:bg-[#1A1835] text-[#17172B] dark:text-white placeholder-[#71718A]/60 focus:outline-hidden focus:ring-2 focus:ring-[#6A00F4]/20 focus:border-[#6A00F4] transition ${
          error ? 'border-[#DC2626]' : 'border-[#E8E6F0] dark:border-[#262447] hover:border-slate-300'
        } ${className}`}
        {...props}
      />
      {error && <p className="text-[11px] text-[#DC2626] font-medium">{error}</p>}
    </div>
  );
}

export function Select({ label, error, options = [], className = '', id, value, onChange, ...props }) {
  return (
    <CustomSelect
      id={id || props.name}
      label={label}
      error={error}
      value={value}
      onChange={(val) => {
        if (typeof onChange === 'function') {
          onChange({ target: { name: props.name || id, value: val } });
        }
      }}
      options={options}
      className={className}
      {...props}
    />
  );
}

export function Checkbox({ label, id, className = '', ...props }) {
  const inputId = id || props.name;
  return (
    <label htmlFor={inputId} className={`inline-flex items-center gap-2 cursor-pointer select-none text-xs text-[#17172B] dark:text-slate-200 ${className}`}>
      <input
        type="checkbox"
        id={inputId}
        className="w-4 h-4 rounded-md border-[#E8E6F0] text-[#6A00F4] focus:ring-[#6A00F4] transition accent-[#6A00F4]"
        {...props}
      />
      <span>{label}</span>
    </label>
  );
}
