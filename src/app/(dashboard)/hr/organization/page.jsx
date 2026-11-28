'use client';

import { useOrganizationHierarchy } from '@/features/hr/hooks/useHr';
import { useAuthStore } from '@/store/authStore';
import { Target, Users, RefreshCw, ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { getRoleScopedPath } from '@/utils/routeHelper';

export default function OrganizationStructurePage() {
  const pathname = usePathname();
  const { user } = useAuthStore();
  const isCeoOrAdmin = user?.role === 'CEO' || user?.role === 'ADMIN';
  const { data: employees, isLoading, refetch, isFetching } = useOrganizationHierarchy();

  // Group employees by department (excluding Executive Leadership / CEO for HR view)
  const deptMap = {};
  (employees || []).forEach((emp) => {
    const deptName = emp.department?.name || 'General Management';
    const desigTitle = (emp.designation?.title || '').toLowerCase();
    const isCeo = emp.user?.role === 'CEO' || desigTitle.includes('chief executive officer');
    if (isCeo || deptName.toLowerCase().includes('executive leadership')) {
      return;
    }
    if (!deptMap[deptName]) {
      deptMap[deptName] = [];
    }
    deptMap[deptName].push(emp);
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Organizational Structure & Hierarchy
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Visual departmental mapping and operational reporting chains across FREELANCE TECH.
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

      {/* CEO Executive Root Card (Only visible to CEO / Admin) */}
      {isCeoOrAdmin && (
        <div className="p-6 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-700 text-white shadow-lg shadow-[#6A00F4]/20 max-w-md mx-auto text-center space-y-2">
          <span className="px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-white/20 text-white inline-block">
            Executive Leadership
          </span>
          <h2 className="text-lg font-bold">Chief Executive Officer (CEO)</h2>
          <p className="text-xs text-blue-100">
            Executive oversight of corporate strategy, capital deployment, and enterprise technology operations.
          </p>
        </div>
      )}

      {/* Department Clusters */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
        {Object.entries(deptMap).map(([dept, staff]) => (
          <div
            key={dept}
            className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4"
          >
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">{dept}</h3>
                <span className="text-[11px] text-slate-400">{staff.length} staff member(s)</span>
              </div>
              <span className="p-2 rounded-xl bg-[#F2EAFE] text-[#6A00F4] dark:bg-blue-950/40">
                <Users className="w-4 h-4" />
              </span>
            </div>

            <div className="space-y-2.5">
              {staff.map((emp) => (
                <Link
                  key={emp.id}
                  href={getRoleScopedPath(pathname, 'employees', emp.id)}
                  className="p-3 rounded-xl border border-slate-100 dark:border-slate-800 hover:border-[#E9D5FF] hover:bg-slate-50 dark:hover:bg-slate-800/60 flex items-center justify-between transition group"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-[#6A00F4]/10 text-[#6A00F4] font-bold flex items-center justify-center text-xs shrink-0">
                      {emp.user?.firstName?.[0] || 'E'}
                    </div>
                    <div>
                      <div className="text-xs font-semibold text-slate-900 dark:text-white group-hover:text-[#6A00F4] transition">
                        {emp.user?.firstName} {emp.user?.lastName}
                      </div>
                      <div className="text-[10px] text-slate-400">
                        {emp.designation?.title || 'Staff'} · {emp.employeeCode}
                      </div>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-[#6A00F4] transition" />
                </Link>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

