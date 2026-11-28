'use client';

import { useState, useRef, useEffect } from 'react';
import { 
  Calendar as CalendarIcon, 
  ChevronLeft, 
  ChevronRight, 
  X, 
  CalendarCheck 
} from 'lucide-react';

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

const DAYS_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function DatePicker({
  label,
  value,
  onChange,
  placeholder = 'Select date',
  required = false,
  className = '',
  disabled = false,
  error,
  helperText,
  name,
  id
}) {
  const [isOpen, setIsOpen] = useState(false);

  // Parse initial selected date
  const parsedDate = value ? new Date(value) : null;
  const [currentYear, setCurrentYear] = useState(
    parsedDate && !isNaN(parsedDate) ? parsedDate.getFullYear() : new Date().getFullYear()
  );
  const [currentMonth, setCurrentMonth] = useState(
    parsedDate && !isNaN(parsedDate) ? parsedDate.getMonth() : new Date().getMonth()
  );

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.body.style.overflow = 'unset';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const firstDayIndex = new Date(currentYear, currentMonth, 1).getDay();
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  const prevMonthDays = new Date(currentYear, currentMonth, 0).getDate();

  const handlePrevMonth = (e) => {
    e.stopPropagation();
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear((y) => y - 1);
    } else {
      setCurrentMonth((m) => m - 1);
    }
  };

  const handleNextMonth = (e) => {
    e.stopPropagation();
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear((y) => y + 1);
    } else {
      setCurrentMonth((m) => m + 1);
    }
  };

  const selectDate = (day) => {
    const d = new Date(currentYear, currentMonth, day);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    const isoVal = `${yyyy}-${mm}-${dd}`;
    if (typeof onChange === 'function') {
      onChange(isoVal);
    }
    setIsOpen(false);
  };

  const handleSetToday = (e) => {
    e.stopPropagation();
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const dd = String(today.getDate()).padStart(2, '0');
    const isoVal = `${yyyy}-${mm}-${dd}`;
    if (typeof onChange === 'function') {
      onChange(isoVal);
    }
    setCurrentYear(today.getFullYear());
    setCurrentMonth(today.getMonth());
    setIsOpen(false);
  };

  const handleClear = (e) => {
    e.stopPropagation();
    if (typeof onChange === 'function') {
      onChange('');
    }
    setIsOpen(false);
  };

  let formattedDisplay = '';
  if (value) {
    try {
      const parts = String(value).split('T')[0].split('-');
      if (parts.length === 3) {
        const dObj = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
        if (!isNaN(dObj)) {
          formattedDisplay = dObj.toLocaleDateString('en-GB', {
            day: '2-digit',
            month: 'short',
            year: 'numeric'
          });
        }
      }
    } catch {
      formattedDisplay = String(value);
    }
  }

  return (
    <div className={`relative w-full ${className}`}>
      {label && (
        <label className="block text-xs font-semibold text-[#17172B] dark:text-slate-200 mb-1.5 text-left">
          {label} {required && <span className="text-[#DC2626]">*</span>}
        </label>
      )}

      {/* Trigger Input */}
      <button
        type="button"
        id={id || name}
        disabled={disabled}
        onClick={() => setIsOpen(true)}
        className={`w-full flex items-center justify-between px-3.5 h-[44px] text-xs rounded-xl border transition-all duration-150 select-none ${
          error
            ? 'border-[#DC2626] ring-2 ring-[#DC2626]/10 bg-white dark:bg-[#1A1835]'
            : isOpen
            ? 'border-[#6A00F4] ring-2 ring-[#6A00F4]/15 bg-white dark:bg-[#1A1835] shadow-xs'
            : 'border-[#E8E6F0] dark:border-[#262447] hover:border-slate-300 bg-white dark:bg-[#1A1835]'
        } ${disabled ? 'opacity-50 cursor-not-allowed bg-slate-50 dark:bg-[#101025]' : 'cursor-pointer'}`}
      >
        <span className={`truncate font-medium ${formattedDisplay ? 'text-[#17172B] dark:text-white' : 'text-[#71718A]/60'}`}>
          {formattedDisplay || placeholder}
        </span>
        <div className="flex items-center gap-1.5 shrink-0 ml-2">
          {value && !disabled && (
            <span
              onClick={handleClear}
              className="p-1 rounded-md text-[#71718A] hover:text-[#17172B] hover:bg-[#F2EAFE] transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </span>
          )}
          <CalendarIcon className="w-4 h-4 text-[#6A00F4] shrink-0" />
        </div>
      </button>

      {/* POPUP MODAL DIALOG */}
      {isOpen && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs animate-in fade-in duration-200"
          onClick={() => setIsOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white dark:bg-[#14132B] rounded-3xl border border-[#E8E6F0] dark:border-[#262447] shadow-2xl w-full max-w-sm overflow-hidden animate-in zoom-in-95 duration-200"
          >
            {/* Modal Header with Brand Gradient */}
            <div 
              className="px-6 py-5 text-white flex items-center justify-between shadow-xs"
              style={{
                background: 'linear-gradient(110deg, #6A00F4 0%, #D414A5 45%, #FF4B35 75%, #FF9F0A 100%)'
              }}
            >
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-purple-100">
                  Select Date
                </span>
                <div className="text-xl font-extrabold mt-0.5">
                  {formattedDisplay || 'Choose a Date'}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Calendar Controls */}
            <div className="p-6">
              <div className="flex items-center justify-between pb-4 border-b border-[#E8E6F0] dark:border-[#262447]">
                <span className="text-sm font-bold text-[#17172B] dark:text-white">
                  {MONTH_NAMES[currentMonth]} {currentYear}
                </span>
                <div className="flex items-center gap-1 bg-[#F7F7FB] dark:bg-[#101025] p-1 rounded-xl border border-[#E8E6F0] dark:border-[#262447]">
                  <button
                    type="button"
                    onClick={handlePrevMonth}
                    className="p-1.5 rounded-lg text-[#71718A] hover:text-[#17172B] dark:hover:text-white hover:bg-white dark:hover:bg-[#14132B] transition-colors shadow-2xs"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={handleNextMonth}
                    className="p-1.5 rounded-lg text-[#71718A] hover:text-[#17172B] dark:hover:text-white hover:bg-white dark:hover:bg-[#14132B] transition-colors shadow-2xs"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Day Labels */}
              <div className="grid grid-cols-7 gap-1 mt-4 text-center">
                {DAYS_SHORT.map((d) => (
                  <span key={d} className="text-[11px] font-bold text-[#71718A] uppercase tracking-wider">
                    {d}
                  </span>
                ))}
              </div>

              {/* Calendar Day Grid */}
              <div className="grid grid-cols-7 gap-1 mt-2.5 text-center text-xs">
                {/* Prev Month Inactive Days */}
                {Array.from({ length: firstDayIndex }).map((_, i) => (
                  <span key={`prev-${i}`} className="p-2 text-slate-300 dark:text-slate-600 text-[11px] font-medium">
                    {prevMonthDays - firstDayIndex + i + 1}
                  </span>
                ))}

                {/* Current Month Active Days */}
                {Array.from({ length: daysInMonth }).map((_, i) => {
                  const dayNum = i + 1;
                  const dateObj = new Date(currentYear, currentMonth, dayNum);
                  const yyyy = dateObj.getFullYear();
                  const mm = String(dateObj.getMonth() + 1).padStart(2, '0');
                  const dd = String(dateObj.getDate()).padStart(2, '0');
                  const checkVal = `${yyyy}-${mm}-${dd}`;
                  const isSelected = String(value || '').startsWith(checkVal);
                  const isToday = new Date().toDateString() === dateObj.toDateString();

                  return (
                    <button
                      type="button"
                      key={`day-${dayNum}`}
                      onClick={() => selectDate(dayNum)}
                      className={`h-9 w-9 mx-auto rounded-xl font-bold flex items-center justify-center transition-all ${
                        isSelected
                          ? 'bg-[#6A00F4] text-white shadow-md shadow-[#6A00F4]/30 ring-2 ring-[#6A00F4]/20'
                          : isToday
                          ? 'text-[#6A00F4] dark:text-[#C084FC] font-extrabold bg-[#F2EAFE] dark:bg-[#6A00F4]/20 hover:bg-[#F2EAFE]'
                          : 'text-[#17172B] dark:text-slate-200 hover:bg-[#F2EAFE]/40 dark:hover:bg-[#21163B]'
                      }`}
                    >
                      {dayNum}
                    </button>
                  );
                })}
              </div>

              {/* Action Buttons */}
              <div className="mt-6 pt-4 border-t border-[#E8E6F0] dark:border-[#262447] flex items-center justify-between">
                <button
                  type="button"
                  onClick={handleClear}
                  className="px-4 py-2 text-xs font-semibold text-[#71718A] hover:text-[#17172B] dark:hover:text-white hover:bg-slate-100 dark:hover:bg-[#21163B] rounded-xl transition-colors"
                >
                  Clear Selection
                </button>
                <button
                  type="button"
                  onClick={handleSetToday}
                  className="px-4 py-2 bg-[#6A00F4] hover:bg-[#5400C7] text-white text-xs font-bold rounded-xl shadow-xs transition-colors"
                >
                  Select Today
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {error && <p className="text-[11px] text-[#DC2626] font-medium mt-1 text-left">{error}</p>}
      {helperText && !error && <p className="text-[11px] text-[#71718A] mt-1 text-left">{helperText}</p>}
    </div>
  );
}

export default DatePicker;
