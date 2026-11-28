'use client';

import { useState, useEffect } from 'react';
import { useAuthStore } from '@/store';
import { LogIn, LogOut, Coffee, UtensilsCrossed } from 'lucide-react';
import axios from '@/lib/axios';
import { tabSync, SYNC_EVENTS } from '@/utils/crossTabSync';
import { toast } from '@/components/common/Toast';

export function AttendanceQuickWidget() {
  const { user } = useAuthStore();
  const [record, setRecord] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // CEO and ADMIN are executive supervisors and do not clock in/out
  const isExecutive = user?.role === 'CEO' || user?.role === 'ADMIN';

  const fetchMyTodayRecord = async () => {
    if (isExecutive) return;
    try {
      setIsLoading(true);
      const employeeId = user?.employee?.id;
      const todayStr = new Date().toLocaleDateString('en-CA');
      const res = await axios.get('/hrm/attendance', {
        params: {
          startDate: todayStr,
          endDate: todayStr
        }
      });
      const list = res.data?.data || [];
      const myRecord = list.find((r) => {
        if (employeeId && r.employeeId === employeeId) return true;
        if (user?.id && r.employee?.userId === user.id) return true;
        if (user?.email && r.employee?.user?.email === user.email) return true;
        return false;
      });
      setRecord(myRecord || null);
    } catch (e) {
      // fail gracefully
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchMyTodayRecord();
    const unsub = tabSync.subscribe(SYNC_EVENTS.ATTENDANCE_UPDATED, () => {
      fetchMyTodayRecord();
    });
    return () => unsub();
  }, [user]);

  if (isExecutive) return null;

  const isCheckedIn = Boolean(record && record.checkIn && !record.checkOut);
  const isCheckedOut = Boolean(record && record.checkOut);
  const currentStatus = record?.status;
  const isOnBreak = currentStatus === 'ON_BREAK';
  const isOnLunch = currentStatus === 'ON_LUNCH';

  const handleAction = async (actionType) => {
    setIsSubmitting(true);
    try {
      const employeeId = user?.employee?.id;
      if (actionType === 'CHECK_IN') {
        await axios.post('/hrm/attendance/check-in', { employeeId, location: 'Web Client Portal' });
        toast.success('Checked in successfully!');
      } else if (actionType === 'CHECK_OUT') {
        await axios.post('/hrm/attendance/check-out', { employeeId, location: 'Web Client Portal' });
        toast.success('Shift completed! Checked out.');
      } else if (actionType === 'START_BREAK') {
        await axios.post('/hrm/attendance/break/start', { employeeId });
        toast.success('Break started.');
      } else if (actionType === 'END_BREAK') {
        await axios.post('/hrm/attendance/break/end', { employeeId });
        toast.success('Break ended. Work resumed.');
      } else if (actionType === 'START_LUNCH') {
        await axios.post('/hrm/attendance/lunch/start', { employeeId });
        toast.success('Lunch started.');
      } else if (actionType === 'END_LUNCH') {
        await axios.post('/hrm/attendance/lunch/end', { employeeId });
        toast.success('Lunch ended. Work resumed.');
      }
      tabSync.emit(SYNC_EVENTS.ATTENDANCE_UPDATED, { action: actionType, timestamp: Date.now() });
      await fetchMyTodayRecord();
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || 'Attendance action failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isCheckedOut) {
    return (
      <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-purple-50 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-800 text-purple-700 dark:text-purple-300 text-xs font-semibold">
        <span className="w-2 h-2 rounded-full bg-purple-500" />
        <span>Shift Done</span>
      </div>
    );
  }

  if (isCheckedIn) {
    return (
      <div className="flex items-center gap-2">
        {isOnBreak ? (
          <button
            onClick={() => handleAction('END_BREAK')}
            disabled={isSubmitting}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl bg-amber-500 hover:bg-amber-600 text-white shadow-xs transition animate-pulse cursor-pointer"
          >
            <Coffee className="w-3.5 h-3.5" />
            <span>End Break</span>
          </button>
        ) : isOnLunch ? (
          <button
            onClick={() => handleAction('END_LUNCH')}
            disabled={isSubmitting}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl bg-orange-500 hover:bg-orange-600 text-white shadow-xs transition animate-pulse cursor-pointer"
          >
            <UtensilsCrossed className="w-3.5 h-3.5" />
            <span>End Lunch</span>
          </button>
        ) : (
          <>
            <button
              onClick={() => handleAction('START_BREAK')}
              disabled={isSubmitting}
              title="Take a quick tea/coffee break"
              className="hidden md:flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 transition cursor-pointer"
            >
              <Coffee className="w-3.5 h-3.5 text-amber-500" />
              <span>Break</span>
            </button>
            <button
              onClick={() => handleAction('START_LUNCH')}
              disabled={isSubmitting}
              title="Start lunch hour"
              className="hidden md:flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 transition cursor-pointer"
            >
              <UtensilsCrossed className="w-3.5 h-3.5 text-orange-500" />
              <span>Lunch</span>
            </button>
          </>
        )}

        <button
          onClick={() => handleAction('CHECK_OUT')}
          disabled={isSubmitting || isOnBreak || isOnLunch}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl bg-rose-600 hover:bg-rose-700 text-white shadow-xs shadow-rose-600/20 transition cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Check Out</span>
        </button>
      </div>
    );
  }

  // Not checked in yet
  return (
    <button
      onClick={() => handleAction('CHECK_IN')}
      disabled={isSubmitting}
      className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs shadow-emerald-600/20 transition cursor-pointer"
    >
      <LogIn className="w-3.5 h-3.5" />
      <span>{isSubmitting ? 'Checking In...' : 'Check In'}</span>
    </button>
  );
}
