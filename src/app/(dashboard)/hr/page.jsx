'use client';

import { useHrOverview } from '@/features/hr/hooks/useHr';
import {
  Users,
  UserCheck,
  UserX,
  UserPlus,
  CalendarDays,
  Clock,
  Building2,
  Briefcase,
  ArrowUpRight,
  RefreshCw,
  Plus
} from 'lucide-react';
import Link from 'next/link';

export default function HrOverviewPage() {
  const { data: stats, isLoading, refetch, isFetching } = useHrOverview();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Human Resources & Workforce Control
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Manage organization hierarchy, employee lifecycles, department assignments, and verified staff directory.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => refetch()}
            disabled={isFetching}
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 transition cursor-pointer shadow-xs"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isFetching ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>

          <Link
            href="/hr/employees/new"
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl bg-[#6A00F4] hover:bg-[#5400C7] text-white shadow-md shadow-[#6A00F4]/20 transition cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Employee</span>
          </Link>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
            <span>Total Employees</span>
            <Users className="w-4 h-4 text-[#6A00F4]" />
          </div>
          <p className="mt-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            {stats?.totalEmployees || 0}
          </p>
          <div className="mt-2 text-[11px] text-slate-500">
            {stats?.departmentCount || 0} active departments
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
            <span>Active Staff</span>
            <UserCheck className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl font-bold tracking-tight text-emerald-600">
            {stats?.activeEmployees || 0}
          </p>
          <div className="mt-2 text-[11px] text-slate-500">
            {stats?.inactiveEmployees || 0} inactive / offboarded
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
            <span>New Hires This Month</span>
            <UserPlus className="w-4 h-4 text-[#6A00F4]" />
          </div>
          <p className="mt-2 text-2xl font-bold tracking-tight text-[#6A00F4]">
            {stats?.newThisMonth || 0}
          </p>
          <div className="mt-2 text-[11px] text-slate-500">
            Joined in current calendar month
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
            <span>Pending HR Requests</span>
            <Clock className="w-4 h-4 text-amber-500" />
          </div>
          <p className="mt-2 text-2xl font-bold tracking-tight text-amber-600">
            {stats?.pendingRequests || 0}
          </p>
          <div className="mt-2 text-[11px] text-slate-500">
            {stats?.employeesOnLeave || 0} staff members currently on leave
          </div>
        </div>
      </div>

      {/* Department Breakdown Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">Department Headcounts</h2>
              <p className="text-xs text-slate-500">Workforce distribution across registered business departments</p>
            </div>
            <Link
              href="/hr/departments"
              className="text-xs font-semibold text-[#6A00F4] hover:text-[#5400C7] flex items-center gap-1"
            >
              <span>Manage Departments</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2">
            {(stats?.departments || []).map((dept) => (
              <div
                key={dept.id}
                className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800"
              >
                <span className="text-[11px] font-mono font-semibold text-[#6A00F4] block">{dept.code}</span>
                <span className="text-xs font-bold text-slate-900 dark:text-white truncate block mt-0.5">{dept.name}</span>
                <span className="text-base font-extrabold text-slate-700 dark:text-slate-300 block mt-1.5">
                  {dept.employeeCount} <span className="text-[11px] font-normal text-slate-400">members</span>
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Operations Panel */}
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col justify-between">
          <div>
            <h2 className="text-sm font-bold text-slate-900 dark:text-white mb-2">Workforce Modules</h2>
            <p className="text-xs text-slate-500 mb-4">Fast shortcuts to employee administrative consoles</p>

            <div className="space-y-2">
              <Link
                href="/hr/employees"
                className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center justify-between text-xs font-medium text-slate-700 dark:text-slate-200 transition"
              >
                <span>Employee Registry</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-slate-400" />
              </Link>
              <Link
                href="/hr/directory"
                className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center justify-between text-xs font-medium text-slate-700 dark:text-slate-200 transition"
              >
                <span>Staff Directory</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-slate-400" />
              </Link>
              <Link
                href="/hr/organization"
                className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center justify-between text-xs font-medium text-slate-700 dark:text-slate-200 transition"
              >
                <span>Organization Hierarchy</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-slate-400" />
              </Link>
              <Link
                href="/hr/requests"
                className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center justify-between text-xs font-medium text-slate-700 dark:text-slate-200 transition"
              >
                <span>Employee Service Requests</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-slate-400" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

