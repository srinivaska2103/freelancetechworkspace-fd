'use client';

import { create } from 'zustand';
import { HelpCircle, AlertTriangle, CheckCircle2, X } from 'lucide-react';

export const useConfirmStore = create((set) => ({
  isOpen: false,
  title: 'Please Confirm',
  message: '',
  confirmText: 'Confirm',
  cancelText: 'Cancel',
  type: 'confirm', // 'confirm' | 'danger' | 'info'
  resolveCallback: null,

  ask: ({ title = 'Please Confirm', message, confirmText = 'Confirm', cancelText = 'Cancel', type = 'confirm' }) => {
    return new Promise((resolve) => {
      set({
        isOpen: true,
        title,
        message,
        confirmText,
        cancelText,
        type,
        resolveCallback: resolve
      });
    });
  },

  handleConfirm: () => {
    set((state) => {
      if (state.resolveCallback) state.resolveCallback(true);
      return { isOpen: false, resolveCallback: null };
    });
  },

  handleCancel: () => {
    set((state) => {
      if (state.resolveCallback) state.resolveCallback(false);
      return { isOpen: false, resolveCallback: null };
    });
  }
}));

export function confirmModal(message, options = {}) {
  const isDanger = /delete|reject|cancel|remove|deactivate|terminate/i.test(message);
  return useConfirmStore.getState().ask({
    message,
    title: options.title || (isDanger ? 'Action Confirmation' : 'Please Confirm'),
    confirmText: options.confirmText || (isDanger ? 'Yes, Proceed' : 'Confirm'),
    cancelText: options.cancelText || 'Cancel',
    type: options.type || (isDanger ? 'danger' : 'confirm')
  });
}

export function ModernConfirmDialog() {
  const { isOpen, title, message, confirmText, cancelText, type, handleConfirm, handleCancel } = useConfirmStore();

  if (!isOpen) return null;

  const isDanger = type === 'danger' || /delete|reject|cancel|remove|deactivate/i.test(message);

  return (
    <div className="fixed inset-0 z-[99999] flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div 
        className="w-full max-w-md rounded-3xl bg-white dark:bg-[#111026] border border-slate-100 dark:border-slate-800 p-6 shadow-2xl transition-all scale-100 animate-in zoom-in-95 duration-150"
        role="dialog"
        aria-modal="true"
      >
        <div className="flex items-start gap-4">
          <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 shadow-xs ${
            isDanger 
              ? 'bg-rose-50 text-rose-600 dark:bg-rose-950/50 dark:text-rose-400' 
              : 'bg-[#F2EAFE] text-[#6A00F4] dark:bg-purple-950/50 dark:text-purple-400'
          }`}>
            {isDanger ? <AlertTriangle className="w-6 h-6" /> : <HelpCircle className="w-6 h-6" />}
          </div>

          <div className="flex-1 min-w-0 pt-0.5">
            <h4 className="text-base font-bold text-slate-900 dark:text-white leading-snug">
              {title}
            </h4>
            <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-normal">
              {message}
            </p>
          </div>

          <button
            onClick={handleCancel}
            className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="mt-6 flex items-center justify-end gap-3 pt-3 border-t border-slate-100 dark:border-slate-800/60">
          <button
            type="button"
            onClick={handleCancel}
            className="px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
          >
            {cancelText}
          </button>
          <button
            type="button"
            autoFocus
            onClick={handleConfirm}
            className={`px-5 py-2.5 rounded-xl text-xs font-semibold text-white shadow-md transition cursor-pointer active:scale-[0.98] ${
              isDanger
                ? 'bg-rose-600 hover:bg-rose-700 shadow-rose-600/30'
                : 'bg-[#6A00F4] hover:bg-[#5400C7] shadow-[#6A00F4]/30'
            }`}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}
