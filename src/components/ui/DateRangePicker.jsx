'use client';

import { useState, useRef, useEffect } from 'react';
import { Calendar as CalendarIcon, ChevronDown, Check, X } from 'lucide-react';

const PRESETS = [
  { label: 'Today', days: 0 },
  { label: 'Yesterday', days: -1 },
  { label: 'Last 7 Days', days: 7 },
  { label: 'Last 30 Days', days: 30 },
  { label: 'This Month', type: 'month' },
  { label: 'This Year', type: 'year' }
];

export function DateRangePicker({
  label,
  startDate,
  endDate,
  onChange,
  className = ''
}) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  const [start, setStart] = useState(startDate || '');
  const [end, setEnd] = useState(endDate || '');

  useEffect(() => {
    setStart(startDate || '');
    setEnd(endDate || '');
  }, [startDate, endDate]);

  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const handleApplyPreset = (preset) => {
    const today = new Date();
    const toIso = (d) => d.toISOString().split('T')[0];

    let s = toIso(today);
    let e = toIso(today);

    if (preset.days === -1) {
      const y = new Date(today);
      y.setDate(y.getDate() - 1);
      s = toIso(y);
      e = toIso(y);
    } else if (preset.days > 0) {
      const past = new Date(today);
      past.setDate(past.getDate() - preset.days);
      s = toIso(past);
      e = toIso(today);
    } else if (preset.type === 'month') {
      const first = new Date(today.getFullYear(), today.getMonth(), 1);
      s = toIso(first);
      e = toIso(today);
    } else if (preset.type === 'year') {
      const firstYear = new Date(today.getFullYear(), 0, 1);
      s = toIso(firstYear);
      e = toIso(today);
    }

    setStart(s);
    setEnd(e);
    if (typeof onChange === 'function') {
      onChange({ startDate: s, endDate: e });
    }
    setIsOpen(false);
  };

  const handleApplyCustom = () => {
    if (typeof onChange === 'function') {
      onChange({ startDate: start, endDate: end });
    }
    setIsOpen(false);
  };

  const handleClear = (e) => {
    e.stopPropagation();
    setStart('');
    setEnd('');
    if (typeof onChange === 'function') {
      onChange({ startDate: '', endDate: '' });
    }
  };

  const displayString = start && end 
    ? `${start} — ${end}`
    : start 
    ? `From ${start}`
    : 'Select date range';

  return (
    <div className={`relative w-full ${className}`} ref={containerRef}>
      {label && (
        <label className="block text-xs font-semibold text-[#17172B] dark:text-slate-200 mb-1.5 text-left">
          {label}
        </label>
      )}

      {/* Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`w-full flex items-center justify-between px-3.5 h-[44px] text-xs rounded-xl border transition-all duration-150 select-none ${
          isOpen
            ? 'border-[#6A00F4] ring-2 ring-[#6A00F4]/15 bg-white dark:bg-[#1A1835] shadow-xs'
            : 'border-[#E8E6F0] dark:border-[#262447] hover:border-slate-300 bg-white dark:bg-[#1A1835]'
        } cursor-pointer`}
      >
        <div className="flex items-center gap-2 truncate">
          <CalendarIcon className="w-4 h-4 text-[#6A00F4] shrink-0" />
          <span className={`font-medium ${start || end ? 'text-[#17172B] dark:text-white' : 'text-[#71718A]/60'}`}>
            {displayString}
          </span>
        </div>
        <div className="flex items-center gap-1.5 shrink-0 ml-2">
          {(start || end) && (
            <span
              onClick={handleClear}
              className="p-1 rounded-md text-[#71718A] hover:text-[#17172B] hover:bg-[#F2EAFE] transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </span>
          )}
          <ChevronDown
            className={`w-4 h-4 text-[#71718A] transition-transform duration-200 ${
              isOpen ? 'rotate-180 text-[#6A00F4]' : ''
            }`}
          />
        </div>
      </button>

      {/* Range Popover Panel */}
      {isOpen && (
        <div className="absolute left-0 z-50 mt-1.5 w-80 bg-white dark:bg-[#14132B] rounded-2xl border border-[#E8E6F0] dark:border-[#262447] shadow-xl shadow-slate-900/10 p-4 animate-in fade-in zoom-in-95 duration-150">
          <div className="text-xs font-bold text-[#17172B] dark:text-white mb-2.5">
            Quick Date Presets
          </div>
          <div className="grid grid-cols-2 gap-1.5 mb-4">
            {PRESETS.map((p) => (
              <button
                type="button"
                key={p.label}
                onClick={() => handleApplyPreset(p)}
                className="px-2.5 py-1.5 text-xs text-left font-medium rounded-xl border border-[#E8E6F0] dark:border-[#262447] hover:bg-[#F2EAFE] hover:text-[#6A00F4] hover:border-[#6A00F4]/30 text-[#17172B] dark:text-slate-200 transition-colors"
              >
                {p.label}
              </button>
            ))}
          </div>

          <div className="text-xs font-bold text-[#17172B] dark:text-white mb-2 pt-3 border-t border-[#E8E6F0] dark:border-[#262447]">
            Custom Range
          </div>
          <div className="space-y-2 mb-4">
            <div>
              <span className="block text-[11px] font-semibold text-[#71718A] mb-1">Start Date</span>
              <input
                type="date"
                value={start}
                onChange={(e) => setStart(e.target.value)}
                className="w-full px-3 py-1.5 text-xs rounded-xl border border-[#E8E6F0] dark:border-[#262447] bg-[#FAFAFC] dark:bg-[#1A1835] text-[#17172B] dark:text-white focus:outline-hidden focus:ring-1 focus:ring-[#6A00F4]"
              />
            </div>
            <div>
              <span className="block text-[11px] font-semibold text-[#71718A] mb-1">End Date</span>
              <input
                type="date"
                value={end}
                min={start}
                onChange={(e) => setEnd(e.target.value)}
                className="w-full px-3 py-1.5 text-xs rounded-xl border border-[#E8E6F0] dark:border-[#262447] bg-[#FAFAFC] dark:bg-[#1A1835] text-[#17172B] dark:text-white focus:outline-hidden focus:ring-1 focus:ring-[#6A00F4]"
              />
            </div>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-[#E8E6F0] dark:border-[#262447]">
            <button
              type="button"
              onClick={handleClear}
              className="px-3 py-1.5 text-xs font-semibold text-[#71718A] hover:text-[#17172B] dark:hover:text-white transition"
            >
              Clear
            </button>
            <button
              type="button"
              onClick={handleApplyCustom}
              className="px-4 py-1.5 bg-[#6A00F4] hover:bg-[#5400C7] text-white text-xs font-bold rounded-xl transition"
            >
              Apply Range
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default DateRangePicker;
