'use client';

import { useState, useEffect } from 'react';
import { PageHeader } from '@/components/layout/PageHeader';
import { StreakBadge } from '@/components/common/StreakBadge';
import { LoadingSpinner } from '@/components/common/Feedback';
import {
  Clock,
  CalendarDays,
  Target,
  FolderKanban,
  CheckCircle,
  Bell,
  ArrowRight,
  TrendingUp,
  AlertCircle
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { extractCompanySlugFromPath } from '@/utils/companyHelper';
import { useAuthStore } from '@/store';
import axios from '@/lib/axios';
import { tabSync, SYNC_EVENTS } from '@/utils/crossTabSync';
import { toast } from '@/components/common/Toast';

export default function EmployeeDashboardPage() {
  const pathname = usePathname();
  const companySlug = extractCompanySlugFromPath(pathname) || 'freelance-tech';
  const { user } = useAuthStore();
  const [isCheckedIn, setIsCheckedIn] = useState(false);
  const [checkInTime, setCheckInTime] = useState(null);
  const [checkOutTime, setCheckOutTime] = useState(null);
  const [attendanceRecords, setAttendanceRecords] = useState([]);
  const [leaveBalance, setLeaveBalance] = useState(0);
  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmittingCheckIn, setIsSubmittingCheckIn] = useState(false);

  const fetchDashboardData = async () => {
    setIsLoading(true);
    try {
      const employeeId = user?.employee?.id;

      const [annRes, projRes, taskRes, attRes, leaveRes] = await Promise.all([
        axios.get('/notifications/announcements').catch(() => ({ data: { data: [] } })),
        axios.get('/projects').catch(() => ({ data: { data: [] } })),
        axios.get('/tasks', { params: employeeId ? { assignedToId: employeeId } : {} }).catch(() => ({ data: { data: [] } })),
        axios.get('/hrm/attendance', { params: employeeId ? { employeeId } : {} }).catch(() => ({ data: { data: [] } })),
        axios.get('/hrm/leaves/balance').catch(() => ({ data: { data: [] } }))
      ]);

      setAnnouncements(annRes.data?.data || []);

      const projectList = projRes.data?.data?.projects || projRes.data?.data || [];
      setProjects(projectList);

      const taskList = taskRes.data?.data?.tasks || taskRes.data?.data || [];
      setTasks(Array.isArray(taskList) ? taskList : []);

      const records = attRes.data?.data?.records || attRes.data?.data || [];
      setAttendanceRecords(Array.isArray(records) ? records : []);

      // Check today's check-in status from real records
      const todayStr = new Date().toLocaleDateString('en-CA'); // "YYYY-MM-DD" in local timezone
      const todayRecord = records.find(r => {
        if (!r.date) return false;
        const recordDateStr = typeof r.date === 'string' ? r.date.split('T')[0] : new Date(r.date).toLocaleDateString('en-CA');
        return recordDateStr === todayStr;
      });

      if (todayRecord) {
        if (todayRecord.checkIn) {
          setIsCheckedIn(!todayRecord.checkOut);
          setCheckInTime(new Date(todayRecord.checkIn).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
        } else {
          setIsCheckedIn(false);
          setCheckInTime(null);
        }
        if (todayRecord.checkOut) {
          setCheckOutTime(new Date(todayRecord.checkOut).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
        } else {
          setCheckOutTime(null);
        }
      } else {
        setIsCheckedIn(false);
        setCheckInTime(null);
        setCheckOutTime(null);
      }

      // Calculate total remaining leave balance from real API
      const balances = leaveRes.data?.data || [];
      if (Array.isArray(balances) && balances.length > 0) {
        const totalRemaining = balances.reduce((acc, b) => acc + (Number(b.remaining) || 0), 0);
        setLeaveBalance(totalRemaining);
      } else {
        setLeaveBalance(0);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();

    // Listen for live cross-tab check-in / check-out updates
    const unsubscribe = tabSync.subscribe(SYNC_EVENTS.ATTENDANCE_UPDATED, (payload) => {
      fetchDashboardData();
    });

    return () => {
      unsubscribe();
    };
  }, [user]);

  const handleToggleCheckIn = async () => {
    setIsSubmittingCheckIn(true);
    try {
      if (isCheckedIn) {
        await axios.post('/hrm/attendance/check-out', {});
        setIsCheckedIn(false);
        setCheckOutTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
        tabSync.emit(SYNC_EVENTS.ATTENDANCE_UPDATED, { action: 'CHECK_OUT', timestamp: Date.now() });
        toast.success('Checked out successfully!');
      } else {
        await axios.post('/hrm/attendance/check-in', {});
        setIsCheckedIn(true);
        setCheckInTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
        setCheckOutTime(null);
        tabSync.emit(SYNC_EVENTS.ATTENDANCE_UPDATED, { action: 'CHECK_IN', timestamp: Date.now() });
        toast.success('Checked in successfully!');
      }
      fetchDashboardData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Attendance action failed. Please try again.');
    } finally {
      setIsSubmittingCheckIn(false);
    }
  };

  const totalWorkingDays = attendanceRecords.filter(r => r.status === 'PRESENT' || r.status === 'LATE').length;
  const isAlreadyCompletedToday = Boolean(!isCheckedIn && checkOutTime);
  const pendingTasksCount = tasks.filter((t) => t.status !== 'COMPLETED').length;
  const completedTasksCount = tasks.filter((t) => t.status === 'COMPLETED').length;

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Welcome, ${user?.firstName || 'Employee'}!`}
        subtitle="Employee Self-Service Portal — Track attendance, manage tasks, and view project updates."
      >
        <StreakBadge />
      </PageHeader>

      {/* Attendance Check-in Banner */}
      <div className="bg-gradient-to-r from-[#101025] to-[#21163B] text-white rounded-[16px] p-6 shadow-md flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <div className="text-xs uppercase font-bold tracking-wider text-purple-300">
            Today's Attendance Status
          </div>
          <h2 className="text-xl font-bold mt-1">
            {isCheckedIn
              ? `Checked In at ${checkInTime}`
              : checkOutTime
              ? `Checked Out at ${checkOutTime}`
              : 'You have not checked in today.'}
          </h2>
          <p className="text-xs text-slate-300 mt-0.5">
            {isCheckedIn
              ? 'Your active working shift is currently being recorded.'
              : 'Record your arrival time to verify your daily shift.'}
          </p>
        </div>
        <button
          onClick={handleToggleCheckIn}
          disabled={isSubmittingCheckIn || isAlreadyCompletedToday}
          className={`px-5 py-2.5 rounded-[12px] font-bold text-sm transition shadow-sm ${
            isAlreadyCompletedToday
              ? 'bg-slate-700 text-slate-400 cursor-not-allowed opacity-80'
              : isCheckedIn
              ? 'bg-rose-500 hover:bg-rose-600 text-white cursor-pointer'
              : 'bg-[#6A00F4] hover:bg-[#5400C7] text-white cursor-pointer'
          }`}
        >
          {isSubmittingCheckIn
            ? 'Processing...'
            : isAlreadyCompletedToday
            ? 'Shift Completed Today'
            : isCheckedIn
            ? 'Check Out'
            : 'Check In Today'}
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-white border border-[#E8E6F0] rounded-[16px] p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Total Working Days</span>
            <Clock className="w-5 h-5 text-[#6A00F4]" />
          </div>
          <div className="text-2xl font-extrabold text-[#17172B] mt-2">
            {totalWorkingDays} {totalWorkingDays === 1 ? 'Day' : 'Days'}
          </div>
          <div className="text-xs text-slate-500 mt-1">Recorded attendance days</div>
        </div>

        <div className="bg-white border border-[#E8E6F0] rounded-[16px] p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Leave Balance</span>
            <CalendarDays className="w-5 h-5 text-[#D414A5]" />
          </div>
          <div className="text-2xl font-extrabold text-[#17172B] mt-2">
            {leaveBalance} {leaveBalance === 1 ? 'Day' : 'Days'}
          </div>
          <div className="text-xs text-slate-500 mt-1">Available leave balance</div>
        </div>

        <div className="bg-white border border-[#E8E6F0] rounded-[16px] p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Pending Tasks</span>
            <Target className="w-5 h-5 text-[#FF4B35]" />
          </div>
          <div className="text-2xl font-extrabold text-amber-600 mt-2">{pendingTasksCount} Tasks</div>
          <div className="text-xs text-slate-500 mt-1">Active deliverables</div>
        </div>

        <div className="bg-white border border-[#E8E6F0] rounded-[16px] p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Completed Tasks</span>
            <CheckCircle className="w-5 h-5 text-emerald-600" />
          </div>
          <div className="text-2xl font-extrabold text-emerald-600 mt-2">{completedTasksCount} Done</div>
          <div className="text-xs text-slate-500 mt-1">Signed off successfully</div>
        </div>
      </div>

      {/* Grid: Assigned Projects & Recent Notifications */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Assigned Projects */}
        <div className="bg-white border border-[#E8E6F0] rounded-[16px] p-6 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <FolderKanban className="w-4 h-4 text-[#6A00F4]" />
              <h3 className="font-bold text-base text-[#17172B]">My Assigned Projects</h3>
            </div>
            <Link href={`/${companySlug}/employee/projects`} className="text-xs text-[#6A00F4] hover:underline flex items-center gap-1 font-semibold">
              View All <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="divide-y divide-[#E8E6F0]">
            {projects.length === 0 ? (
              <p className="text-xs text-slate-400 py-4 text-center">No projects assigned currently.</p>
            ) : (
              projects.slice(0, 3).map((p) => (
                <div key={p.id} className="py-3 flex items-center justify-between">
                  <div>
                    <div className="font-semibold text-sm text-[#17172B]">{p.name}</div>
                    <div className="text-xs text-slate-400 font-mono">{p.projectCode || p.code || 'PRJ'}</div>
                  </div>
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-purple-50 text-[#6A00F4]">
                    {p.status || 'ACTIVE'}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Notifications & Announcements */}
        <div className="bg-white border border-[#E8E6F0] rounded-[16px] p-6 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Bell className="w-4 h-4 text-[#D414A5]" />
              <h3 className="font-bold text-base text-[#17172B]">Recent Notifications</h3>
            </div>
            <Link href="/employee/notifications" className="text-xs text-[#6A00F4] hover:underline flex items-center gap-1 font-semibold">
              View All <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="divide-y divide-[#E8E6F0]">
            {announcements.length === 0 ? (
              <p className="text-xs text-slate-400 py-4 text-center">No new announcements.</p>
            ) : (
              announcements.slice(0, 3).map((a) => (
                <div key={a.id} className="py-3">
                  <div className="font-semibold text-sm text-[#17172B]">{a.title}</div>
                  <div className="text-xs text-slate-500 mt-1 line-clamp-2">{a.content}</div>
                  <div className="text-[10px] text-slate-400 mt-1 font-mono">
                    {a.createdAt ? new Date(a.createdAt).toLocaleDateString() : ''}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
