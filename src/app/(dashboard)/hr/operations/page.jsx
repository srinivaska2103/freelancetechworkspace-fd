'use client';

import { useHrOperationsOverview } from '@/features/hrm/hooks/useHrm';
import {
  Clock,
  CalendarDays,
  Wallet,
  CheckCircle2,
  AlertTriangle,
  ArrowUpRight,
  RefreshCw,
  Users,
  Building2,
  Calendar
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { extractCompanySlugFromPath } from '@/utils/companyHelper';

export default function HrOperationsOverviewPage() {
  const pathname = usePathname();
  const companySlug = extractCompanySlugFromPath(pathname) || 'freelance-tech';

  const isCeo = pathname?.includes('/ceo');
  const isAdmin = pathname?.includes('/admin');
  const isFinance = pathname?.includes('/finance');
  const isPm = pathname?.includes('/project-manager');
  const isTeamLeader = pathname?.includes('/team-leader');
  const isHr = pathname?.includes('/hr');
  const isEmployee = pathname?.includes('/employee');

  const roleBase = isCeo
    ? 'ceo'
    : isAdmin
    ? 'admin'
    : isFinance
    ? 'finance'
    : isPm
    ? 'project-manager'
    : isTeamLeader
    ? 'team-leader'
    : isHr
    ? 'hr'
    : isEmployee
    ? 'employee'
    : 'hr';

  const { data: stats, isLoading, refetch, isFetching } = useHrOperationsOverview();

  const attendance = stats?.attendance || {};
  const leave = stats?.leave || {};
  const payroll = stats?.payroll || {};
  const holidays = stats?.upcomingHolidays || [];

  const formatINR = (val) =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 2
    }).format(val || 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            HR Operations Control
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Real-time daily attendance tracking, leave requests approval, holiday schedule, and monthly payroll processing.
          </p>
        </div>

        <button
          onClick={() => refetch()}
          disabled={isFetching}
          className="flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 text-slate-700 transition cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isFetching ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </button>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
            <span>Present Today</span>
            <Clock className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl font-bold tracking-tight text-emerald-600">
            {attendance.presentToday || 0}{' '}
            <span className="text-xs font-normal text-slate-500">
              / {attendance.totalActive || 0}
            </span>
          </p>
          <div className="mt-2 text-[11px] text-slate-500">
            {attendance.attendancePercentage || 0}% active presence today
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
            <span>Late Check-ins</span>
            <AlertTriangle className="w-4 h-4 text-amber-500" />
          </div>
          <p className="mt-2 text-2xl font-bold tracking-tight text-amber-600">
            {attendance.lateToday || 0}
          </p>
          <div className="mt-2 text-[11px] text-slate-500">
            {attendance.halfDayToday || 0} half-day shifts recorded
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
            <span>Pending Leave Claims</span>
            <CalendarDays className="w-4 h-4 text-[#6A00F4]" />
          </div>
          <p className="mt-2 text-2xl font-bold tracking-tight text-[#6A00F4]">
            {leave.pendingCount || 0}
          </p>
          <div className="mt-2 text-[11px] text-slate-500">
            Requires manager review
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
            <span>Net Monthly Payroll</span>
            <Wallet className="w-4 h-4 text-slate-700 dark:text-slate-300" />
          </div>
          <p className="mt-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            {formatINR(payroll.totalNetSalary)}
          </p>
          <div className="mt-2 text-[11px] text-slate-500">
            {payroll.employeesIncluded || 0} employee payrolls generated
          </div>
        </div>
      </div>

      {/* Operations Navigation Quick Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <Link
          href={`/${companySlug}/${roleBase}/attendance`}
          className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-400 transition flex items-center justify-between"
        >
          <div>
            <span className="text-xs font-bold text-slate-900 dark:text-white block">Attendance</span>
            <span className="text-[11px] text-slate-400">Daily check-in / check-out</span>
          </div>
          <ArrowUpRight className="w-4 h-4 text-slate-400" />
        </Link>

        <Link
          href={`/${companySlug}/${roleBase}/leave-requests`}
          className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-400 transition flex items-center justify-between"
        >
          <div>
            <span className="text-xs font-bold text-slate-900 dark:text-white block">Leave Management</span>
            <span className="text-[11px] text-slate-400">Approvals & balance ledger</span>
          </div>
          <ArrowUpRight className="w-4 h-4 text-slate-400" />
        </Link>

        <Link
          href={`/${companySlug}/${roleBase}/holidays`}
          className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-400 transition flex items-center justify-between"
        >
          <div>
            <span className="text-xs font-bold text-slate-900 dark:text-white block">Holiday Calendar</span>
            <span className="text-[11px] text-slate-400">Company gazetted schedule</span>
          </div>
          <ArrowUpRight className="w-4 h-4 text-slate-400" />
        </Link>

        <Link
          href={`/${companySlug}/${roleBase}/payroll`}
          className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-400 transition flex items-center justify-between"
        >
          <div>
            <span className="text-xs font-bold text-slate-900 dark:text-white block">Monthly Payroll</span>
            <span className="text-[11px] text-slate-400">Payslips & salary disbursement</span>
          </div>
          <ArrowUpRight className="w-4 h-4 text-slate-400" />
        </Link>
      </div>

      {/* Main Details Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pending Leaves List */}
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">Pending Leave Requests</h2>
            <Link href="/leave" className="text-xs text-[#6A00F4] font-semibold hover:underline">
              View All
            </Link>
          </div>

          {(leave.pendingRequests || []).length === 0 ? (
            <div className="py-12 text-center text-xs text-slate-400">
              No leave requests awaiting approval.
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
              {leave.pendingRequests.map((req) => (
                <div key={req.id} className="py-3 flex items-center justify-between">
                  <div>
                    <div className="font-semibold text-slate-900 dark:text-white">
                      {req.employee?.user?.firstName} {req.employee?.user?.lastName}
                    </div>
                    <div className="text-[11px] text-slate-400">
                      {req.leaveType?.name} · {req.totalDays} day(s) · {new Date(req.startDate).toLocaleDateString()}
                    </div>
                  </div>
                  <Link
                    href="/leave"
                    className="px-2.5 py-1 text-[11px] font-semibold rounded-lg bg-[#F2EAFE] text-[#6A00F4] hover:bg-[#E9D5FF]"
                  >
                    Review
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Upcoming Holidays */}
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">Upcoming Holidays</h2>
            <Link href="/hr/holidays" className="text-xs text-[#6A00F4] font-semibold hover:underline">
              Holiday Schedule
            </Link>
          </div>

          {holidays.length === 0 ? (
            <div className="py-12 text-center text-xs text-slate-400">
              No upcoming holidays scheduled in the calendar.
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
              {holidays.map((h) => (
                <div key={h.id} className="py-3 flex items-center justify-between">
                  <div>
                    <div className="font-semibold text-slate-900 dark:text-white">{h.name}</div>
                    <div className="text-[11px] text-slate-400">{h.description || 'Public Holiday'}</div>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 text-slate-700">
                    {new Date(h.date).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', weekday: 'short' })}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

