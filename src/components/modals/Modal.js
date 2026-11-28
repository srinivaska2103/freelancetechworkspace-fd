'use client';

import { X } from 'lucide-react';

export function Modal({
  isOpen,
  onClose,
  title,
  subtitle,
  children,
  maxWidth,
  size = 'md'
}) {
  if (!isOpen) return null;

  // Resolve responsive width based on size prop or custom maxWidth
  const sizeMap = {
    sm: 'max-w-md',
    md: 'max-w-lg',
    lg: 'max-w-2xl',
    xl: 'max-w-3xl',
    '2xl': 'max-w-4xl',
    full: 'max-w-5xl'
  };

  const computedWidth = maxWidth || sizeMap[size] || 'max-w-2xl';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-900/60 backdrop-blur-sm overflow-y-auto">
      {/* Modal Dialog Shell */}
      <div
        className={`w-full ${computedWidth} my-auto bg-white dark:bg-[#14132B] border border-[#E8E6F0] dark:border-[#262447] rounded-2xl sm:rounded-3xl shadow-2xl animate-in fade-in zoom-in-95 duration-150 flex flex-col max-h-[92vh] overflow-hidden`}
      >
        {/* Modal Header */}
        <div className="flex items-start justify-between px-6 py-4.5 border-b border-[#E8E6F0] dark:border-[#262447] bg-[#FAFAFC] dark:bg-[#101025] shrink-0">
          <div>
            <h3 className="text-base sm:text-lg font-bold text-[#17172B] dark:text-white leading-snug">
              {title}
            </h3>
            {subtitle && (
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {subtitle}
              </p>
            )}
          </div>
          <button
            onClick={onClose}
            className="text-[#71718A] hover:text-[#17172B] dark:hover:text-white p-1.5 rounded-xl hover:bg-[#F2EAFE] dark:hover:bg-[#21163B] transition-colors shrink-0 ml-2"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Scrollable Body */}
        <div className="p-6 overflow-y-auto sidebar-scroll flex-1">
          {children}
        </div>
      </div>
    </div>
  );
}
