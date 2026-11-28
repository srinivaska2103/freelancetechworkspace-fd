'use client';

import { useState, useRef, useEffect } from 'react';
import { Clock, ChevronDown, Check } from 'lucide-react';

export function TimePicker({
  label,
  value = '09:00',
  onChange,
  required = false,
  className = '',
  disabled = false
}) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  // Parse time "HH:mm" (24h)
  const [hours, setHours] = useState('09');
  const [minutes, setMinutes] = useState('00');

  useEffect(() => {
    if (value && value.includes(':')) {
      const [h, m] = value.split(':');
      setHours(h.padStart(2, '0'));
      setMinutes(m.padStart(2, '0'));
    }
  }, [value]);

  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const updateTime = (newH, newM) => {
    const formatted = `${newH}:${newM}`;
    if (typeof onChange === 'function') {
      onChange(formatted);
    }
  };

  const HOUR_OPTIONS = Array.from({ length: 24 }).map((_, i) => String(i).padStart(2, '0'));
  const MINUTE_OPTIONS = ['00', '15', '30', '45'];

  return (
    <div className={`relative w-full ${className}`} ref={containerRef}>
      {label && (
        <label className="block text-xs font-semibold text-[#17172B] dark:text-slate-200 mb-1.5 text-left">
          {label} {required && <span className="text-[#DC2626]">*</span>}
        </label>
      )}

      {/* Trigger Button */}
      <button
        type="button"
        disabled={disabled}
        onClick={() => setIsOpen(!isOpen)}
        className={`w-full flex items-center justify-between px-3.5 h-[44px] text-xs rounded-xl border transition-all duration-150 select-none ${
          isOpen
            ? 'border-[#6A00F4] ring-2 ring-[#6A00F4]/15 bg-white dark:bg-[#1A1835] shadow-xs'
            : 'border-[#E8E6F0] dark:border-[#262447] hover:border-slate-300 bg-white dark:bg-[#1A1835]'
        } ${disabled ? 'opacity-50 cursor-not-allowed bg-slate-50 dark:bg-[#101025]' : 'cursor-pointer'}`}
      >
        <div className="flex items-center gap-2 truncate">
          <Clock className="w-4 h-4 text-[#6A00F4] shrink-0" />
          <span className="font-semibold text-[#17172B] dark:text-white">
            {hours}:{minutes}
          </span>
        </div>
        <ChevronDown
          className={`w-4 h-4 text-[#71718A] transition-transform duration-200 ${
            isOpen ? 'rotate-180 text-[#6A00F4]' : ''
          }`}
        />
      </button>

      {/* Time Picker Popover */}
      {isOpen && (
        <div className="absolute left-0 z-50 mt-1.5 w-56 bg-white dark:bg-[#14132B] rounded-2xl border border-[#E8E6F0] dark:border-[#262447] shadow-xl shadow-slate-900/10 p-3 animate-in fade-in zoom-in-95 duration-150">
          <div className="flex items-center justify-between text-[11px] font-bold text-[#71718A] uppercase tracking-wider mb-2 px-1">
            <span>Hours</span>
            <span>Minutes</span>
          </div>

          <div className="grid grid-cols-2 gap-2 max-h-48">
            {/* Hours Column */}
            <div className="overflow-y-auto max-h-44 pr-1 space-y-1">
              {HOUR_OPTIONS.map((h) => {
                const isSelected = h === hours;
                return (
                  <button
                    type="button"
                    key={`h-${h}`}
                    onClick={() => {
                      setHours(h);
                      updateTime(h, minutes);
                    }}
                    className={`w-full text-center py-1.5 rounded-xl text-xs font-semibold transition ${
                      isSelected
                        ? 'bg-[#6A00F4] text-white shadow-xs'
                        : 'text-[#17172B] dark:text-slate-200 hover:bg-[#F2EAFE] hover:text-[#6A00F4] dark:hover:bg-[#21163B]'
                    }`}
                  >
                    {h}
                  </button>
                );
              })}
            </div>

            {/* Minutes Column */}
            <div className="overflow-y-auto max-h-44 pr-1 space-y-1">
              {MINUTE_OPTIONS.map((m) => {
                const isSelected = m === minutes;
                return (
                  <button
                    type="button"
                    key={`m-${m}`}
                    onClick={() => {
                      setMinutes(m);
                      updateTime(hours, m);
                      setIsOpen(false);
                    }}
                    className={`w-full text-center py-1.5 rounded-xl text-xs font-semibold transition ${
                      isSelected
                        ? 'bg-[#6A00F4] text-white shadow-xs'
                        : 'text-[#17172B] dark:text-slate-200 hover:bg-[#F2EAFE] hover:text-[#6A00F4] dark:hover:bg-[#21163B]'
                    }`}
                  >
                    {m}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default TimePicker;
