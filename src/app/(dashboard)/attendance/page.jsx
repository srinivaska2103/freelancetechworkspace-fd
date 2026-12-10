'use client';

import React, { useState, useEffect } from 'react';
import { useAttendance, useHrmMutations } from '@/features/hrm/hooks/useHrm';
import { useAuthStore } from '@/store/authStore';
import {
  Clock,
  LogIn,
  LogOut,
  Coffee,
  UtensilsCrossed,
  Calendar,
  Search,
  Filter,
  CheckCircle2,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  ShieldCheck
} from 'lucide-react';
import { ModernDatePicker } from '@/components/forms/ModernDatePicker';
import { tabSync, SYNC_EVENTS } from '@/utils/crossTabSync';
import { toast } from '@/components/common/Toast';

export default function AttendancePage() {
  const { user } = useAuthStore();
  const pathname = typeof window !== 'undefined' ? window.location.pathname : '';
  const userRole = user?.role;
  // CEO and ADMIN are executive supervisors and do not clock in / check out.
  // All other roles (HR, Project Manager, Team Leader, Finance, Employee) clock in and out.
  const isExecutive = userRole === 'CEO' || userRole === 'ADMIN' || pathname.includes('/ceo') || pathname.includes('/admin');

  const [page, setPage] = useState(1);
  const [selectedDate, setSelectedDate] = useState(new Date().toLocaleDateString('en-CA'));
  const [expandedRow, setExpandedRow] = useState(null);

  const isManager = userRole === 'CEO' || userRole === 'ADMIN' || userRole === 'HR_MANAGER';
  const myEmployeeId = user?.employee?.id;

  const { data, isLoading, refetch } = useAttendance({
    page,
    limit: 20,
    startDate: selectedDate,
    endDate: selectedDate,
    employeeId: !isManager && myEmployeeId ? myEmployeeId : undefined
  });

  const {
    checkInMutation,
    checkOutMutation,
    startBreakMutation,
    endBreakMutation,
    startLunchMutation,
    endLunchMutation
  } = useHrmMutations();

  // Listen for cross-tab check-in / check-out updates to keep the attendance table synced automatically
  useEffect(() => {
    const unsubscribe = tabSync.subscribe(SYNC_EVENTS.ATTENDANCE_UPDATED, () => {
      refetch();
    });
    return () => {
      unsubscribe();
    };
  }, [refetch]);

  const records = data?.data || [];
  const pagination = data?.pagination || {};

  // Check if current logged-in employee has an active or completed record today
  const todayStr = new Date().toLocaleDateString('en-CA');
  const myUserId = user?.id;

  const myTodayRecord = records.find((r) => {
    const recordDateStr = typeof r.date === 'string' ? r.date.split('T')[0] : new Date(r.date).toLocaleDateString('en-CA');
    if (recordDateStr !== todayStr) return false;

    // Match specifically to the logged-in user / employee record
    if (myEmployeeId && r.employeeId) {
      return r.employeeId === myEmployeeId;
    }
    if (myUserId && r.employee?.userId) {
      return r.employee.userId === myUserId;
    }
    if (user?.email && r.employee?.user?.email) {
      return r.employee.user.email === user.email;
    }
    return false;
  });

  const currentStatus = myTodayRecord?.status;
  const isCheckedIn = Boolean(myTodayRecord && myTodayRecord.checkIn && !myTodayRecord.checkOut);
  const isCheckedOut = Boolean(myTodayRecord && myTodayRecord.checkOut);
  const isOnBreak = currentStatus === 'ON_BREAK';
  const isOnLunch = currentStatus === 'ON_LUNCH';
  const isShiftComplete = isCheckedOut;

  // Actions with automatic mutation, cross-tab broadcast, toast feedback, and immediate refetch
  // Explicitly supply the active employeeId so the backend checks out the current user, not another employee
  const handleCheckIn = async () => {
    try {
      await checkInMutation.mutateAsync({
        employeeId: myEmployeeId || undefined,
        location: 'Web Client Portal'
      });
      tabSync.emit(SYNC_EVENTS.ATTENDANCE_UPDATED, { action: 'CHECK_IN', timestamp: Date.now() });
      toast.success('Check-in recorded successfully!');
      refetch();
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || 'Check-in failed.');
    }
  };

  const handleStartBreak = async () => {
    try {
      await startBreakMutation.mutateAsync({
        employeeId: myEmployeeId || undefined
      });
      tabSync.emit(SYNC_EVENTS.ATTENDANCE_UPDATED, { action: 'START_BREAK', timestamp: Date.now() });
      toast.success('Break started. Enjoy your break!');
      refetch();
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || 'Failed to start break.');
    }
  };

  const handleEndBreak = async () => {
    try {
      await endBreakMutation.mutateAsync({
        employeeId: myEmployeeId || undefined
      });
      tabSync.emit(SYNC_EVENTS.ATTENDANCE_UPDATED, { action: 'END_BREAK', timestamp: Date.now() });
      toast.success('Break ended. Active work resumed.');
      refetch();
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || 'Failed to end break.');
    }
  };

  const handleStartLunch = async () => {
    try {
      await startLunchMutation.mutateAsync({
        employeeId: myEmployeeId || undefined
      });
      tabSync.emit(SYNC_EVENTS.ATTENDANCE_UPDATED, { action: 'START_LUNCH', timestamp: Date.now() });
      toast.success('Lunch break started. Enjoy your lunch!');
      refetch();
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || 'Failed to start lunch.');
    }
  };

  const handleEndLunch = async () => {
    try {
      await endLunchMutation.mutateAsync({
        employeeId: myEmployeeId || undefined
      });
      tabSync.emit(SYNC_EVENTS.ATTENDANCE_UPDATED, { action: 'END_LUNCH', timestamp: Date.now() });
      toast.success('Lunch ended. Active work resumed.');
      refetch();
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || 'Failed to end lunch.');
    }
  };

  const handleCheckOut = async () => {
    try {
      await checkOutMutation.mutateAsync({
        employeeId: myEmployeeId || undefined,
        location: 'Web Client Portal'
      });
      tabSync.emit(SYNC_EVENTS.ATTENDANCE_UPDATED, { action: 'CHECK_OUT', timestamp: Date.now() });
      toast.success('Check-out recorded successfully! Shift complete.');
      refetch();
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || 'Check-out failed.');
    }
  };

  const isPendingAny =
    checkInMutation.isPending ||
    checkOutMutation.isPending ||
    startBreakMutation.isPending ||
    endBreakMutation.isPending ||
    startLunchMutation.isPending ||
    endLunchMutation.isPending;

  return (
    <div className="space-y-6">
      {/* Header with Title & Structured Attendance Action Suite (No manual refresh button) */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Daily Attendance Management
            </h1>
            {!isExecutive && myTodayRecord && (
              <span
                className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
                  isOnBreak
                    ? 'bg-amber-50 text-amber-700 border-amber-300 dark:bg-amber-950/40'
                    : isOnLunch
                    ? 'bg-orange-50 text-orange-700 border-orange-300 dark:bg-orange-950/40'
                    : isShiftComplete
                    ? 'bg-slate-100 text-slate-700 border-slate-300 dark:bg-slate-800'
                    : isCheckedIn
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-300 dark:bg-emerald-950/40 animate-pulse'
                    : 'bg-slate-100 text-slate-500 border-slate-200'
                }`}
              >
                ● {currentStatus?.replace('_', ' ') || 'NOT CHECKED IN'}
              </span>
            )}
            {isExecutive && (
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-950/40 dark:text-purple-300 dark:border-purple-850">
                ● EXECUTIVE SUPERVISION
              </span>
            )}
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Real-time server-verified attendance, dedicated break & lunch tracking, and net working hour calculation.
          </p>
        </div>

          {/* Attendance Action Suite (Hidden for CEO and Admin as they supervise, shown for employees/staff) */}
          {isExecutive ? (
            <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-purple-50 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-800 text-purple-700 dark:text-purple-300 text-xs font-semibold">
              <ShieldCheck className="w-4 h-4 text-[#6A00F4]" />
              <span>Executive Supervision Mode &bull; Organization-wide Attendance</span>
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-2">
              {/* 1. Check In Button */}
              <button
                onClick={handleCheckIn}
                disabled={isPendingAny || isCheckedIn || isShiftComplete}
                className={`flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl shadow-xs transition ${
                  isCheckedIn || isShiftComplete
                    ? 'bg-slate-100 dark:bg-slate-800 text-slate-400 border border-slate-200 dark:border-slate-700 cursor-not-allowed'
                    : 'bg-[#873CE8] hover:bg-[#742BD0] text-white cursor-pointer'
                }`}
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Check In</span>
              </button>

              {/* 2. Break Button (Start Break / End Break) */}
              {isOnBreak ? (
                <button
                  onClick={handleEndBreak}
                  disabled={isPendingAny}
                  className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl bg-amber-600 hover:bg-amber-700 text-white shadow-md shadow-amber-600/20 cursor-pointer animate-pulse"
                >
                  <Coffee className="w-3.5 h-3.5" />
                  <span>End Break</span>
                </button>
              ) : (
                <button
                  onClick={handleStartBreak}
                  disabled={isPendingAny || !isCheckedIn || isShiftComplete || isOnLunch}
                  className={`flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl shadow-xs transition ${
                    !isCheckedIn || isShiftComplete || isOnLunch
                      ? 'bg-slate-100 dark:bg-slate-800 text-slate-400 border border-slate-200 dark:border-slate-700 cursor-not-allowed'
                      : 'bg-amber-500 hover:bg-amber-600 text-white shadow-amber-500/20 cursor-pointer'
                  }`}
                >
                  <Coffee className="w-3.5 h-3.5" />
                  <span>Start Break</span>
                </button>
              )}

              {/* 3. Lunch Button (Lunch Check In / Lunch Check Out) */}
              {isOnLunch ? (
                <button
                  onClick={handleEndLunch}
                  disabled={isPendingAny}
                  className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl bg-orange-600 hover:bg-orange-700 text-white shadow-md shadow-orange-600/20 cursor-pointer animate-pulse"
                >
                  <UtensilsCrossed className="w-3.5 h-3.5" />
                  <span>Lunch Check Out</span>
                </button>
              ) : (
                <button
                  onClick={handleStartLunch}
                  disabled={isPendingAny || !isCheckedIn || isShiftComplete || isOnBreak}
                  className={`flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl shadow-xs transition ${
                    !isCheckedIn || isShiftComplete || isOnBreak
                      ? 'bg-slate-100 dark:bg-slate-800 text-slate-400 border border-slate-200 dark:border-slate-700 cursor-not-allowed'
                      : 'bg-orange-500 hover:bg-orange-600 text-white shadow-orange-500/20 cursor-pointer'
                  }`}
                >
                  <UtensilsCrossed className="w-3.5 h-3.5" />
                  <span>Lunch Check In</span>
                </button>
              )}

              {/* 4. Check Out Button */}
              <button
                onClick={handleCheckOut}
                disabled={isPendingAny || !isCheckedIn || isShiftComplete || isOnBreak || isOnLunch}
                className={`flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl shadow-xs transition ${
                  !isCheckedIn || isShiftComplete || isOnBreak || isOnLunch
                    ? 'bg-slate-100 dark:bg-slate-800 text-slate-400 border border-slate-200 dark:border-slate-700 cursor-not-allowed'
                    : 'bg-rose-600 hover:bg-rose-700 text-white shadow-rose-600/20 cursor-pointer'
                }`}
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>{isShiftComplete ? 'Shift Done' : 'Check Out'}</span>
              </button>
            </div>
          )}
      </div>

      {/* Working Hours Summary Cards */}
      {!isExecutive && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="bg-white border border-[#E9E5EF] rounded-2xl p-4 shadow-2xs">
            <span className="text-[11px] font-medium text-[#777281] block">Check In Time</span>
            <span className="text-lg font-bold text-[#211B2C] mt-1 block font-mono">
              {myTodayRecord?.checkIn
                ? new Date(myTodayRecord.checkIn).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                : '--:--'}
            </span>
          </div>
          <div className="bg-white border border-[#E9E5EF] rounded-2xl p-4 shadow-2xs">
            <span className="text-[11px] font-medium text-[#777281] block">Check Out Time</span>
            <span className="text-lg font-bold text-[#211B2C] mt-1 block font-mono">
              {myTodayRecord?.checkOut
                ? new Date(myTodayRecord.checkOut).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                : '--:--'}
            </span>
          </div>
          <div className="bg-white border border-[#E9E5EF] rounded-2xl p-4 shadow-2xs">
            <span className="text-[11px] font-medium text-[#777281] block">Total Break &amp; Lunch</span>
            <span className="text-lg font-bold text-[#873CE8] mt-1 block">
              {(myTodayRecord?.totalBreakMinutes || 0) + (myTodayRecord?.totalLunchMinutes || 0)} mins
            </span>
          </div>
          <div className="bg-white border border-[#E9E5EF] rounded-2xl p-4 shadow-2xs">
            <span className="text-[11px] font-medium text-[#777281] block">Net Working Hours</span>
            <span className="text-lg font-bold text-[#16A085] mt-1 block">
              {myTodayRecord?.totalHours != null
                ? (() => {
                    const totalMins = Math.round(Number(myTodayRecord.totalHours) * 60);
                    const hrs = Math.floor(totalMins / 60);
                    const mins = totalMins % 60;
                    return `${hrs}h ${mins}m`;
                  })()
                : '--'}
            </span>
          </div>
        </div>
      )}

      {/* Date Filter Bar */}
      <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs flex items-center justify-between">
        <div className="flex items-center gap-3">
          <ModernDatePicker
            value={selectedDate}
            onChange={(val) => setSelectedDate(val)}
            className="w-56"
          />
        </div>
        <div className="text-xs text-slate-400 font-mono">
          Showing {records.length} {records.length === 1 ? 'record' : 'records'}
        </div>
      </div>

      {/* Attendance Table with Break & Lunch Columns and History Expansion */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                <th className="py-3 px-4">Employee</th>
                <th className="py-3 px-4">Department</th>
                <th className="py-3 px-4">Check-in Time</th>
                <th className="py-3 px-4">Check-out Time</th>
                <th className="py-3 px-4 text-center">Break Duration</th>
                <th className="py-3 px-4 text-center">Lunch Duration</th>
                <th className="py-3 px-4 text-center">Net Working Hours</th>
                <th className="py-3 px-4 text-center">Status</th>
                <th className="py-3 px-4 text-center">Sessions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-xs text-slate-700 dark:text-slate-300">
              {isLoading ? (
                <tr>
                  <td colSpan="9" className="py-12 text-center text-slate-400">Loading attendance...</td>
                </tr>
              ) : records.length === 0 ? (
                <tr>
                  <td colSpan="9" className="py-12 text-center text-slate-400">No attendance records logged for this date.</td>
                </tr>
              ) : (
                records.map((att) => {
                  const isExpanded = expandedRow === att.id;
                  const breakCount = att.breaks?.length || 0;

                  return (
                    <React.Fragment key={att.id}>
                      <tr className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition">
                        <td className="py-3 px-4">
                          <div className="font-semibold text-slate-900 dark:text-white">
                            {att.employee?.user?.firstName} {att.employee?.user?.lastName}
                          </div>
                          <div className="text-[10px] font-mono text-slate-400">{att.employee?.employeeCode}</div>
                        </td>
                        <td className="py-3 px-4 text-slate-500">
                          {att.employee?.department?.name || 'FREELANCE TECH'}
                        </td>
                        <td className="py-3 px-4 font-mono font-medium">
                          {att.checkIn ? new Date(att.checkIn).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '--:--'}
                        </td>
                        <td className="py-3 px-4 font-mono font-medium">
                          {att.checkOut ? new Date(att.checkOut).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '--:--'}
                        </td>
                        <td className="py-3 px-4 text-center font-mono text-amber-600 font-semibold">
                          {att.totalBreakMinutes ? `${att.totalBreakMinutes} mins` : '0 mins'}
                        </td>
                        <td className="py-3 px-4 text-center font-mono text-orange-600 font-semibold">
                          {att.totalLunchMinutes ? `${att.totalLunchMinutes} mins` : '0 mins'}
                        </td>
                        <td className="py-3 px-4 text-center font-bold font-mono text-slate-900 dark:text-white">
                          {att.totalHours ? `${att.totalHours} hrs` : '--'}
                        </td>
                        <td className="py-3 px-4 text-center">
                          <span
                            className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold border uppercase ${
                              att.status === 'PRESENT'
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                : att.status === 'ON_BREAK'
                                ? 'bg-amber-50 text-amber-700 border-amber-300 animate-pulse'
                                : att.status === 'ON_LUNCH'
                                ? 'bg-orange-50 text-orange-700 border-orange-300 animate-pulse'
                                : att.status === 'CHECKED_OUT'
                                ? 'bg-purple-50 text-purple-700 border-purple-200'
                                : att.status === 'LATE'
                                ? 'bg-amber-50 text-amber-700 border-amber-200'
                                : att.status === 'HALF_DAY'
                                ? 'bg-[#F2EAFE] text-[#5400C7] border-[#E9D5FF]'
                                : 'bg-rose-50 text-rose-700 border-rose-200'
                            }`}
                          >
                            {att.status?.replace('_', ' ')}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-center">
                          {breakCount > 0 ? (
                            <button
                              onClick={() => setExpandedRow(isExpanded ? null : att.id)}
                              className="inline-flex items-center gap-1 text-[11px] font-medium text-[#6A00F4] hover:underline cursor-pointer"
                            >
                              <span>{breakCount} {breakCount === 1 ? 'session' : 'sessions'}</span>
                              {isExpanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                            </button>
                          ) : (
                            <span className="text-slate-400 text-[11px]">None</span>
                          )}
                        </td>
                      </tr>

                      {/* Expandable Break & Lunch History Detail */}
                      {isExpanded && att.breaks?.length > 0 && (
                        <tr className="bg-slate-50/60 dark:bg-slate-800/30">
                          <td colSpan="9" className="py-3 px-6">
                            <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2">
                              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                                Break & Lunch Session Breakdown
                              </div>
                              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
                                {att.breaks.map((b) => (
                                  <div
                                    key={b.id}
                                    className="p-2.5 rounded-lg border border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs"
                                  >
                                    <div className="flex items-center gap-2">
                                      {b.type === 'LUNCH' ? (
                                        <UtensilsCrossed className="w-4 h-4 text-orange-500" />
                                      ) : (
                                        <Coffee className="w-4 h-4 text-amber-500" />
                                      )}
                                      <div>
                                        <div className="font-semibold text-slate-800 dark:text-slate-200">
                                          {b.type === 'LUNCH' ? 'Lunch Break' : 'General Break'}
                                        </div>
                                        <div className="text-[10px] font-mono text-slate-400">
                                          {new Date(b.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} -{' '}
                                          {b.endTime ? new Date(b.endTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Active'}
                                        </div>
                                      </div>
                                    </div>
                                    <span className="font-mono text-xs font-bold text-slate-700 dark:text-slate-300">
                                      {b.durationMins ? `${b.durationMins}m` : 'In Progress'}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
