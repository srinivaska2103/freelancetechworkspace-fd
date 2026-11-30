'use client';

import { useState, useEffect } from 'react';
import { useAuthStore } from '@/store';
import { Flame, Award, Zap } from 'lucide-react';
import axios from '@/lib/axios';
import { tabSync, SYNC_EVENTS } from '@/utils/crossTabSync';

export function StreakBadge({ className = '', showDetails = true }) {
  const { user } = useAuthStore();
  const [streakData, setStreakData] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  // Strictly exclude CEO and ADMIN as requested
  const isExecutive = user?.role === 'CEO' || user?.role === 'ADMIN';

  const fetchStreak = async () => {
    if (isExecutive) return;
    try {
      setIsLoading(true);
      const res = await axios.get('/hrm/attendance/streak');
      if (res.data?.success && res.data?.data) {
        setStreakData(res.data.data);
      }
    } catch (e) {
      // fail gracefully
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchStreak();
    const unsub = tabSync.subscribe(SYNC_EVENTS.ATTENDANCE_UPDATED, () => {
      fetchStreak();
    });
    return () => unsub?.();
  }, [user?.role]);

  // If role is CEO or ADMIN, or not eligible, render nothing
  if (isExecutive || !streakData || !streakData.eligible) {
    return null;
  }

  const streak = streakData.currentStreak || 0;
  const isFire = streak >= 3;

  return (
    <div
      className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full border transition-all select-none bg-rose-500/10 border-rose-500/30 text-rose-600 dark:text-rose-400 shadow-xs shadow-rose-500/10 ${className}`}
      title={`Current Attendance Streak: ${streak} day(s). Longest: ${streakData.longestStreak || 0} day(s).`}
    >
      <div className="relative flex items-center justify-center">
        <Flame className="w-4 h-4 text-amber-400 fill-amber-400 drop-shadow-[0_0_6px_rgba(251,191,36,0.6)] animate-pulse" />
      </div>

      <div className="flex items-center gap-1.5 font-bold text-xs tracking-tight text-rose-600 dark:text-rose-400">
        <span className="font-extrabold">{streak}</span>
        <span className="text-[11px] font-semibold opacity-95">
          {streak === 1 ? 'Day Streak' : 'Days Streak'}
        </span>
      </div>

      {showDetails && streakData.badge && (
        <span className="hidden sm:inline-block text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded-md bg-rose-100/80 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 border border-rose-300 dark:border-rose-800 ml-0.5">
          {streakData.badge}
        </span>
      )}
    </div>
  );
}
