'use client';

import { useState, useRef, useEffect } from 'react';
import { ChevronDown, Check, Search, X } from 'lucide-react';

export function CustomSelect({
  label,
  value,
  onChange,
  options = [],
  placeholder = 'Select an option',
  disabled = false,
  className = '',
  required = false,
  error,
  helperText,
  searchable = false,
  isClearable = false,
  placement = 'auto', // 'auto' | 'bottom' | 'top'
  name,
  id
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [dropdownPosition, setDropdownPosition] = useState('bottom');
  const [searchQuery, setSearchQuery] = useState('');
  const containerRef = useRef(null);
  const searchInputRef = useRef(null);

  // Normalize options array: string[] or { value, label }[]
  const normalizedOptions = options.map((opt) => {
    if (typeof opt === 'object' && opt !== null) {
      return {
        value: opt.value !== undefined ? String(opt.value) : '',
        label: opt.label || String(opt.value || ''),
        disabled: Boolean(opt.disabled)
      };
    }
    return {
      value: String(opt),
      label: String(opt),
      disabled: false
    };
  });

  const selectedOption = normalizedOptions.find(
    (opt) => String(opt.value) === String(value)
  );

  // Filter options if searchable
  const filteredOptions = searchable && searchQuery.trim()
    ? normalizedOptions.filter((opt) =>
        opt.label.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : normalizedOptions;

  useEffect(() => {
    if (isOpen) {
      if (placement === 'top') {
        setDropdownPosition('top');
      } else if (placement === 'bottom') {
        setDropdownPosition('bottom');
      } else if (containerRef.current) {
        // Auto-detect available space below trigger vs above trigger
        const rect = containerRef.current.getBoundingClientRect();
        const spaceBelow = window.innerHeight - rect.bottom;
        const spaceAbove = rect.top;
        if (spaceBelow < 260 && spaceAbove > spaceBelow) {
          setDropdownPosition('top');
        } else {
          setDropdownPosition('bottom');
        }
      }
    }
  }, [isOpen, placement]);

  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
        setSearchQuery('');
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  useEffect(() => {
    if (isOpen && searchable && searchInputRef.current) {
      setTimeout(() => {
        searchInputRef.current?.focus();
      }, 50);
    }
  }, [isOpen, searchable]);

  const handleSelect = (optVal) => {
    if (typeof onChange === 'function') {
      onChange(optVal);
    }
    setIsOpen(false);
    setSearchQuery('');
  };

  const handleClear = (e) => {
    e.stopPropagation();
    if (typeof onChange === 'function') {
      onChange('');
    }
  };

  return (
    <div className={`relative w-full ${className}`} ref={containerRef}>
      {label && (
        <label className="block text-xs font-semibold text-[#17172B] dark:text-slate-200 mb-1.5 text-left">
          {label} {required && <span className="text-[#DC2626]">*</span>}
        </label>
      )}

      {/* Trigger Control */}
      <button
        type="button"
        id={id || name}
        disabled={disabled}
        onClick={() => setIsOpen(!isOpen)}
        className={`w-full flex items-center justify-between px-3.5 h-[44px] text-xs rounded-xl border transition-all duration-150 select-none ${
          error
            ? 'border-[#DC2626] ring-2 ring-[#DC2626]/10 bg-white dark:bg-[#1A1835]'
            : isOpen
            ? 'border-[#6A00F4] ring-2 ring-[#6A00F4]/15 bg-white dark:bg-[#1A1835] shadow-xs'
            : 'border-[#E8E6F0] dark:border-[#262447] hover:border-slate-300 bg-white dark:bg-[#1A1835]'
        } ${disabled ? 'opacity-50 cursor-not-allowed bg-slate-50 dark:bg-[#101025]' : 'cursor-pointer'}`}
      >
        <span className={`truncate font-medium ${selectedOption && selectedOption.value !== '' ? 'text-[#17172B] dark:text-white' : 'text-[#71718A]/60'}`}>
          {selectedOption && selectedOption.value !== '' ? selectedOption.label : placeholder}
        </span>
        <div className="flex items-center gap-1.5 shrink-0 ml-2">
          {isClearable && selectedOption && selectedOption.value !== '' && !disabled && (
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

      {/* Modern Popover Panel */}
      {isOpen && (
        <div
          className={`absolute left-0 right-0 z-[100] max-h-64 overflow-hidden flex flex-col bg-white dark:bg-[#14132B] rounded-2xl border border-slate-200 dark:border-[#262447] shadow-2xl shadow-slate-900/20 p-1.5 animate-in fade-in zoom-in-95 duration-150 ${
            dropdownPosition === 'top' ? 'bottom-full mb-1.5' : 'top-full mt-1.5'
          }`}
        >
          {/* Optional Search Input */}
          {(searchable || normalizedOptions.length > 7) && (
            <div className="p-1.5 border-b border-[#E8E6F0]/60 dark:border-[#262447] mb-1">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-[#71718A] absolute left-2.5 top-2.5" />
                <input
                  ref={searchInputRef}
                  type="text"
                  placeholder="Search options..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-8 pr-3 py-1.5 text-xs bg-[#FAFAFC] dark:bg-[#1A1835] border border-[#E8E6F0] dark:border-[#262447] rounded-xl focus:outline-hidden focus:ring-1 focus:ring-[#6A00F4] focus:bg-white dark:focus:bg-[#1A1835] text-[#17172B] dark:text-white placeholder-[#71718A]/60"
                />
              </div>
            </div>
          )}

          <div className="overflow-y-auto max-h-52 space-y-0.5">
            {filteredOptions.length === 0 ? (
              <div className="px-3 py-3 text-xs text-[#71718A] text-center">No options match</div>
            ) : (
              filteredOptions.map((opt) => {
                const isSelected = String(opt.value) === String(value);
                return (
                  <button
                    type="button"
                    key={opt.value}
                    disabled={opt.disabled}
                    onClick={() => handleSelect(opt.value)}
                    className={`w-full flex items-center justify-between px-3 py-2 text-xs rounded-xl transition-colors font-medium text-left ${
                      opt.disabled
                        ? 'opacity-40 cursor-not-allowed'
                        : isSelected
                        ? 'bg-[#F2EAFE] dark:bg-[#6A00F4]/20 text-[#6A00F4] dark:text-[#C084FC] font-semibold'
                        : 'text-[#17172B] dark:text-slate-200 hover:bg-[#F2EAFE]/40 dark:hover:bg-[#21163B]'
                    }`}
                  >
                    <span className="truncate">{opt.label}</span>
                    {isSelected && <Check className="w-3.5 h-3.5 text-[#6A00F4] dark:text-[#C084FC] shrink-0 ml-2" />}
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}

      {error && <p className="text-[11px] text-[#DC2626] font-medium mt-1 text-left">{error}</p>}
      {helperText && !error && <p className="text-[11px] text-[#71718A] mt-1 text-left">{helperText}</p>}
    </div>
  );
}

export default CustomSelect;
