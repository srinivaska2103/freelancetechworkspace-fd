'use client';

import { create } from 'zustand';
import { CheckCircle2, AlertCircle, Info, AlertTriangle, X } from 'lucide-react';

export const useToastStore = create((set, get) => ({
  toasts: [],

  addToast: (message, type = 'info', duration = 4000) => {
    const id = Date.now().toString() + Math.random().toString(36).substring(2, 6);
    const toast = { id, message, type, duration };

    set((state) => ({
      toasts: [...state.toasts, toast]
    }));

    if (duration > 0) {
      setTimeout(() => {
        get().removeToast(id);
      }, duration);
    }

    return id;
  },

  removeToast: (id) => {
    set((state) => ({
      toasts: state.toasts.filter((t) => t.id !== id)
    }));
  },

  clearAll: () => set({ toasts: [] })
}));

/**
 * Global helpers for invoking modern toasts from anywhere
 */
export const toast = {
  success: (msg, duration = 4000) => useToastStore.getState().addToast(msg, 'success', duration),
  error: (msg, duration = 5000) => useToastStore.getState().addToast(msg, 'error', duration),
  warning: (msg, duration = 4500) => useToastStore.getState().addToast(msg, 'warning', duration),
  info: (msg, duration = 4000) => useToastStore.getState().addToast(msg, 'info', duration)
};

/**
 * Modern Toast Container Component with smooth entry/exit animations
 */
export function ModernToastContainer() {
  const { toasts, removeToast } = useToastStore();

  if (!toasts || toasts.length === 0) return null;

  return (
    <div className="fixed top-5 right-5 z-[99999] flex flex-col gap-3 max-w-sm w-full pointer-events-none select-none">
      {toasts.map((t) => {
        const isSuccess = t.type === 'success';
        const isError = t.type === 'error';
        const isWarning = t.type === 'warning';

        return (
          <div
            key={t.id}
            className={`pointer-events-auto flex items-start gap-3 p-4 rounded-2xl border shadow-xl backdrop-blur-md transition-all duration-300 animate-in slide-in-from-top-4 fade-in ${
              isSuccess
                ? 'bg-white/95 dark:bg-slate-900/95 border-emerald-200 dark:border-emerald-800 text-slate-800 dark:text-slate-100 shadow-emerald-500/10'
                : isError
                ? 'bg-white/95 dark:bg-slate-900/95 border-rose-200 dark:border-rose-800 text-slate-800 dark:text-slate-100 shadow-rose-500/10'
                : isWarning
                ? 'bg-white/95 dark:bg-slate-900/95 border-amber-200 dark:border-amber-800 text-slate-800 dark:text-slate-100 shadow-amber-500/10'
                : 'bg-white/95 dark:bg-slate-900/95 border-purple-200 dark:border-purple-800 text-slate-800 dark:text-slate-100 shadow-purple-500/10'
            }`}
          >
            <div className="shrink-0 mt-0.5">
              {isSuccess && <CheckCircle2 className="w-5 h-5 text-emerald-500" />}
              {isError && <AlertCircle className="w-5 h-5 text-rose-500" />}
              {isWarning && <AlertTriangle className="w-5 h-5 text-amber-500" />}
              {!isSuccess && !isError && !isWarning && <Info className="w-5 h-5 text-[#6A00F4]" />}
            </div>

            <div className="flex-1 text-xs font-medium leading-relaxed pr-2">
              <span className="block font-bold mb-0.5 text-[11px] uppercase tracking-wider opacity-60">
                {isSuccess ? 'Success' : isError ? 'Notification' : isWarning ? 'Warning' : 'Information'}
              </span>
              {t.message}
            </div>

            <button
              onClick={() => removeToast(t.id)}
              className="shrink-0 text-slate-400 hover:text-slate-700 dark:hover:text-white p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
