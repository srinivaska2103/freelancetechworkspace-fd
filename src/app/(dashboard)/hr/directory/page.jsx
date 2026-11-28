'use client';

import { useState } from 'react';
import { useEmployees, useDepartments } from '@/features/hr/hooks/useHr';
import { Search, Building2, Mail, Phone, ExternalLink, RefreshCw } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { getRoleScopedPath } from '@/utils/routeHelper';

export default function EmployeeDirectoryPage() {
  const pathname = usePathname();
  const [search, setSearch] = useState('');
  const [departmentId, setDepartmentId] = useState('');

  const { data, isLoading, refetch, isFetching } = useEmployees({
    limit: 100,
    search,
    departmentId: departmentId || undefined,
    status: 'ACTIVE'
  });

  const { data: departments } = useDepartments();

  const { user } = useAuth();
  const userRole = (user?.role || '').toUpperCase();
  const isExecutive = ['CEO', 'ADMIN'].includes(userRole) || pathname?.includes('/ceo/') || pathname?.includes('/admin/');

  const rawEmployees = data?.data?.employees || data?.data || [];
  const employees = isExecutive
    ? rawEmployees
    : rawEmployees.filter((emp) => !['CEO', 'ADMIN'].includes((emp.user?.role || '').toUpperCase()));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Staff Directory
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Visual organizational employee lookup and contact directory.
          </p>
        </div>

        <button
          onClick={() => refetch()}
          disabled={isFetching}
          className="flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 text-slate-700 transition"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isFetching ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col sm:flex-row gap-3 items-center justify-between">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, email, or designation..."
            className="w-full pl-9 pr-4 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#6A00F4]"
          />
        </div>

        <select
          value={departmentId}
          onChange={(e) => setDepartmentId(e.target.value)}
          className="px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 focus:outline-none cursor-pointer"
        >
          <option value="">All Departments</option>
          {(departments || []).map((d) => (
            <option key={d.id} value={d.id}>
              {d.name}
            </option>
          ))}
        </select>
      </div>

      {/* Directory Grid */}
      {isLoading ? (
        <div className="py-24 text-center text-xs text-slate-400">Loading directory...</div>
      ) : employees.length === 0 ? (
        <div className="py-24 text-center text-xs text-slate-400">No active employees found.</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {employees.map((emp) => (
            <div
              key={emp.id}
              className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col justify-between hover:shadow-md transition"
            >
              <div>
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-[#6A00F4]/10 text-[#6A00F4] font-extrabold flex items-center justify-center text-sm shrink-0">
                    {emp.user?.firstName?.[0] || 'E'}
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                      {emp.user?.firstName} {emp.user?.lastName}
                    </h2>
                    <span className="text-[11px] text-[#6A00F4] font-medium block">
                      {emp.designation?.title || 'Staff Member'}
                    </span>
                    <span className="text-[10px] text-slate-400 font-mono">
                      {emp.employeeCode} · {emp.department?.name || 'FREELANCE TECH'}
                    </span>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 space-y-1.5 text-xs text-slate-600 dark:text-slate-400">
                  <div className="flex items-center gap-2">
                    <Mail className="w-3.5 h-3.5 text-slate-400" />
                    <span className="truncate">{emp.user?.email}</span>
                  </div>
                  {emp.phone && (
                    <div className="flex items-center gap-2">
                      <Phone className="w-3.5 h-3.5 text-slate-400" />
                      <span>{emp.phone}</span>
                    </div>
                  )}
                </div>
              </div>

              <Link
                href={getRoleScopedPath(pathname, 'employees', emp.id)}
                className="mt-4 w-full py-2 text-center text-xs font-semibold rounded-xl bg-slate-50 dark:bg-slate-800 hover:bg-[#F2EAFE] hover:text-[#6A00F4] text-slate-700 dark:text-slate-200 block transition"
              >
                View Full Profile
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

