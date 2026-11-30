'use client';

import { useState, useEffect } from 'react';
import { PageHeader } from '@/components/layout/PageHeader';
import { StreakBadge } from '@/components/common/StreakBadge';
import { PrimaryButton } from '@/components/common/Buttons';
import { LoadingSpinner, ErrorState } from '@/components/common/Feedback';
import {
  Users,
  UserCheck,
  UserX,
  CalendarCheck,
  Clock,
  Briefcase,
  AlertCircle,
  Building2,
  CalendarDays,
  ArrowRight
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { extractCompanySlugFromPath } from '@/utils/companyHelper';
import axios from '@/lib/axios';

export default function HrDashboardPage() {
  const pathname = usePathname();
  const companySlug = extractCompanySlugFromPath(pathname) || 'freelance-tech';

  // Determine role base path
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

  const [stats, setStats] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchHrData = async () => {
    setIsLoading(true);
    setError(null);
    try {
      // Parallel fetch from employees, attendance & leave APIs
      const [empRes, deptRes] = await Promise.all([
        axios.get('/employees?limit=100'),
        axios.get('/departments')
      ]);

      const emps = empRes.data?.data?.employees || empRes.data?.data || [];
      const depts = deptRes.data?.data || [];

      const totalEmployees = emps.length;
      const activeEmployees = emps.filter((e) => e.status === 'ACTIVE').length;
      const onLeaveEmployees = emps.filter((e) => e.status === 'ON_LEAVE').length;

      setStats({
        totalEmployees,
        activeEmployees,
        onLeave: onLeaveEmployees,
        departmentsCount: depts.length,
        recentEmployees: emps.slice(0, 5)
      });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load HR metrics.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchHrData();
  }, []);

  if (isLoading) {
    return (
      <div className="py-20 flex flex-col items-center justify-center">
        <LoadingSpinner size="lg" />
        <p className="mt-3 text-xs font-mono text-slate-400">Loading HR Workforce Intelligence...</p>
      </div>
    );
  }

  if (error) {
    return (
      <ErrorState
        title="Failed to Load HR Portal"
        message={error}
        onRetry={fetchHrData}
      />
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Human Resources Portal"
        subtitle="Workforce administration, employee onboarding, attendance tracking, and leave management."
      >
        <div className="flex items-center gap-3">
          <StreakBadge />
          <Link href="/hr/employees/new">
            <PrimaryButton>+ Onboard Employee</PrimaryButton>
          </Link>
        </div>
      </PageHeader>

      {/* HR KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-white border border-[#E8E6F0] rounded-[16px] p-5 shadow-xs flex items-center justify-between">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-slate-400">Total Workforce</div>
            <div className="text-2xl font-extrabold text-[#17172B] mt-1">{stats?.totalEmployees || 0}</div>
            <div className="text-xs text-slate-500 mt-1">Enrolled personnel</div>
          </div>
          <div className="w-12 h-12 rounded-xl bg-purple-50 text-[#6A00F4] flex items-center justify-center">
            <Users className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white border border-[#E8E6F0] rounded-[16px] p-5 shadow-xs flex items-center justify-between">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-slate-400">Active Staff</div>
            <div className="text-2xl font-extrabold text-emerald-600 mt-1">{stats?.activeEmployees || 0}</div>
            <div className="text-xs text-slate-500 mt-1">Operational status</div>
          </div>
          <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <UserCheck className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white border border-[#E8E6F0] rounded-[16px] p-5 shadow-xs flex items-center justify-between">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-slate-400">On Leave Today</div>
            <div className="text-2xl font-extrabold text-[#FF9F0A] mt-1">{stats?.onLeave || 0}</div>
            <div className="text-xs text-slate-500 mt-1">Approved absences</div>
          </div>
          <div className="w-12 h-12 rounded-xl bg-amber-50 text-[#FF9F0A] flex items-center justify-center">
            <CalendarDays className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white border border-[#E8E6F0] rounded-[16px] p-5 shadow-xs flex items-center justify-between">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-slate-400">Departments</div>
            <div className="text-2xl font-extrabold text-[#17172B] mt-1">{stats?.departmentsCount || 0}</div>
            <div className="text-xs text-slate-500 mt-1">Organizational units</div>
          </div>
          <div className="w-12 h-12 rounded-xl bg-purple-50 text-[#6A00F4] flex items-center justify-center">
            <Building2 className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Workforce Details & Quick Links */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white border border-[#E8E6F0] rounded-[16px] p-6 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-base text-[#17172B]">Recent Employee Directory</h3>
            <Link href={`/${companySlug}/${roleBase}/employees`} className="text-xs text-[#6A00F4] hover:underline flex items-center gap-1 font-semibold">
              View All <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="divide-y divide-[#E8E6F0]">
            {(stats?.recentEmployees || []).map((emp) => (
              <div key={emp.id} className="py-3 flex items-center justify-between">
                <div>
                  <div className="font-semibold text-sm text-[#17172B]">
                    {emp.user?.firstName} {emp.user?.lastName}
                  </div>
                  <div className="text-xs text-slate-400">
                    {emp.designation?.title || 'Team Member'} &bull; {emp.department?.name || 'General'}
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-xs font-mono font-bold text-slate-600 px-2 py-0.5 rounded-sm bg-slate-100">
                    {emp.employeeCode}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white border border-[#E8E6F0] rounded-[16px] p-6 shadow-xs space-y-4">
          <h3 className="font-bold text-base text-[#17172B]">HR Operations Quick Navigation</h3>
          <div className="space-y-2">
            <Link
              href={`/${companySlug}/${roleBase}/attendance`}
              className="flex items-center justify-between p-3 rounded-xl border border-[#E8E6F0] hover:bg-[#F7F7FB] transition"
            >
              <div className="flex items-center gap-3">
                <Clock className="w-4 h-4 text-[#6A00F4]" />
                <span className="text-sm font-semibold text-[#17172B]">Attendance Ledger</span>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-400" />
            </Link>

            <Link
              href={`/${companySlug}/${roleBase}/leave-requests`}
              className="flex items-center justify-between p-3 rounded-xl border border-[#E8E6F0] hover:bg-[#F7F7FB] transition"
            >
              <div className="flex items-center gap-3">
                <CalendarDays className="w-4 h-4 text-[#D414A5]" />
                <span className="text-sm font-semibold text-[#17172B]">Leave Requests</span>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-400" />
            </Link>

            <Link
              href={`/${companySlug}/${roleBase}/holidays`}
              className="flex items-center justify-between p-3 rounded-xl border border-[#E8E6F0] hover:bg-[#F7F7FB] transition"
            >
              <div className="flex items-center gap-3">
                <CalendarCheck className="w-4 h-4 text-[#FF4B35]" />
                <span className="text-sm font-semibold text-[#17172B]">Holiday Calendar</span>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-400" />
            </Link>

            <Link
              href={`/${companySlug}/${roleBase}/payroll`}
              className="flex items-center justify-between p-3 rounded-xl border border-[#E8E6F0] hover:bg-[#F7F7FB] transition"
            >
              <div className="flex items-center gap-3">
                <Briefcase className="w-4 h-4 text-[#FF9F0A]" />
                <span className="text-sm font-semibold text-[#17172B]">Payroll Disbursal</span>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-400" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
