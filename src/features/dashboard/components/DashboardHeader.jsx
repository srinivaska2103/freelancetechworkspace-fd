'use client';

import { useAuthStore } from '@/store/authStore';
import { Calendar, RefreshCw, Filter } from 'lucide-react';
import { formatDate } from '@/utils';

export function DashboardHeader({ onRefresh, isRefreshing, dateFilter, onDateFilterChange, lastUpdated }) {
  const { user } = useAuthStore();

  const filterOptions = [
    { label: 'Today', value: 'TODAY' },
    { label: 'This Week', value: 'THIS_WEEK' },
    { label: 'This Month', value: 'THIS_MONTH' },
    { label: 'This Quarter', value: 'THIS_QUARTER' },
    { label: 'This Year', value: 'THIS_YEAR' }
  ];

  return (
    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
      <div>
        <div className="flex items-center gap-2">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Welcome back, {user?.firstName || 'Chief Executive Officer'}
          </h1>
          <span className="text-[11px] font-bold font-mono px-2 py-0.5 rounded-full bg-[#F2EAFE] dark:bg-blue-950/60 text-[#6A00F4] dark:text-purple-400 border border-[#E9D5FF] dark:border-blue-800">
            CEO SUITE
          </span>
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-2">
          <span className="flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5 text-slate-400" />
            {formatDate(new Date())}
          </span>
          <span>•</span>
          <span>Monitor live enterprise health, net cash balances, project timelines, and workforce operations.</span>
        </p>
      </div>

      <div className="flex items-center gap-2.5 flex-wrap shrink-0">
        {/* Date Filter Bar */}
        <div className="flex items-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-1 shadow-2xs text-xs">
          {filterOptions.map((opt) => (
            <button
              key={opt.value}
              onClick={() => onDateFilterChange(opt.value)}
              className={`px-3 py-1 rounded-lg font-semibold transition ${
                dateFilter === opt.value
                  ? 'bg-[#6A00F4] text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        {/* Refresh Button */}
        <button
          onClick={onRefresh}
          disabled={isRefreshing}
          className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/80 shadow-2xs transition disabled:opacity-50"
          title={`Last updated at ${lastUpdated ? lastUpdated.toLocaleTimeString() : 'now'}`}
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin text-[#6A00F4]' : ''}`} />
          <span>{isRefreshing ? 'Refreshing...' : 'Refresh'}</span>
        </button>
      </div>
    </div>
  );
}

