'use client';

import { useState } from 'react';
import { useEmployees, useDepartments, useHrMutations } from '@/features/hr/hooks/useHr';
import {
  Users,
  Plus,
  Search,
  Filter,
  RefreshCw,
  UserCheck,
  UserX,
  ExternalLink,
  Building2,
  Briefcase,
  Download,
  Copy,
  Check,
  Trash2
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { confirmModal } from '@/components/common/ConfirmDialog';
import { toast } from '@/components/common/Toast';
import { getRoleScopedPath } from '@/utils/routeHelper';

export default function EmployeesListPage() {
  const pathname = usePathname();
  const [search, setSearch] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [copiedLink, setCopiedLink] = useState(false);

  // Role-scoped links preserving CEO, Admin, or HR namespace
  const addEmployeeHref = getRoleScopedPath(pathname, 'employees/new');

  const handleCopyEmployeeLogin = () => {
    if (typeof window !== 'undefined') {
      const parts = window.location.pathname.split('/').filter(Boolean);
      const firstPart = parts[0];
      const reserved = ['login', 'api', '_next', 'admin', 'ceo', 'hr', 'employee', 'finance', 'project-manager', 'team-leader'];
      const companySlug = firstPart && !reserved.includes(firstPart) ? firstPart : 'freelance-tech';
      const loginUrl = `${window.location.origin}/${companySlug}/employee/login`;
      navigator.clipboard.writeText(loginUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    }
  };

  const { data, isLoading, refetch, isFetching } = useEmployees({
    page,
    limit: 10,
    search,
    departmentId: departmentFilter || undefined,
    status: statusFilter || undefined
  });

  const { data: departments } = useDepartments();
  const { updateEmployeeStatusMutation, deleteEmployeeMutation } = useHrMutations();

  const { user } = useAuth();
  const userRole = (user?.role || '').toUpperCase();
  const isExecutive = ['CEO', 'ADMIN'].includes(userRole) || pathname?.includes('/ceo/') || pathname?.includes('/admin/');

  const rawEmployees = data?.data?.employees || data?.data || [];
  const employees = isExecutive
    ? rawEmployees
    : rawEmployees.filter((emp) => !['CEO', 'ADMIN'].includes((emp.user?.role || '').toUpperCase()));
  const pagination = data?.pagination || {};

  const handleStatusToggle = async (emp) => {
    const newStatus = emp.status === 'ACTIVE' ? 'RESIGNED' : 'ACTIVE';
    const action = newStatus === 'ACTIVE' ? 'activate' : 'deactivate';
    const confirmed = await confirmModal(
      `Are you sure you want to ${action} ${emp.user?.firstName} ${emp.user?.lastName}?`,
      {
        title: `${action === 'activate' ? 'Activate' : 'Deactivate'} Employee Account`,
        confirmText: `Yes, ${action.charAt(0).toUpperCase() + action.slice(1)}`,
        type: action === 'activate' ? 'confirm' : 'danger'
      }
    );

    if (confirmed) {
      try {
        await updateEmployeeStatusMutation.mutateAsync({
          id: emp.id,
          status: newStatus
        });
        toast.success(`Employee account successfully ${action}d.`);
        refetch();
      } catch (err) {
        toast.error(err.response?.data?.message || err.message || `Failed to ${action} employee.`);
      }
    }
  };

  const handleDeleteEmployee = async (emp) => {
    const empRole = (emp.user?.role || '').toUpperCase();
    if (empRole === 'CEO') {
      toast.error('The CEO account is protected and cannot be deleted.');
      return;
    }

    const employeeName = `${emp.user?.firstName || ''} ${emp.user?.lastName || ''}`.trim() || emp.employeeCode;
    const confirmed = await confirmModal(
      `Are you sure you want to permanently delete employee "${employeeName}" (${emp.employeeCode})? This will permanently delete their account, workforce record, attendance, leave, and associations.`,
      {
        title: 'Delete Employee Account',
        confirmText: 'Delete Permanently',
        type: 'danger'
      }
    );

    if (confirmed) {
      try {
        await deleteEmployeeMutation.mutateAsync(emp.id);
        toast.success(`Employee ${employeeName} deleted successfully.`);
        refetch();
      } catch (err) {
        toast.error(err.response?.data?.message || err.message || 'Failed to delete employee.');
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Employee Directory & Workforce Registry
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Maintain complete staff records, department assignments, reporting hierarchy, and account access.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleCopyEmployeeLogin}
            className={`flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl border transition cursor-pointer shadow-xs ${
              copiedLink
                ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border-emerald-300 dark:border-emerald-700'
                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200'
            }`}
            title="Copy common Staff / Employee portal login URL"
          >
            {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5 text-[#6A00F4]" />}
            <span>{copiedLink ? 'Link Copied!' : 'Copy Employee Login'}</span>
          </button>

          <button
            onClick={() => refetch()}
            disabled={isFetching}
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 transition cursor-pointer shadow-xs"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isFetching ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>

          <Link
            href={addEmployeeHref}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl bg-[#6A00F4] hover:bg-[#5400C7] text-white shadow-md shadow-[#6A00F4]/20 transition cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Employee</span>
          </Link>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col sm:flex-row gap-3 items-center justify-between">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by code, name, email or phone..."
            className="w-full pl-9 pr-4 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#6A00F4]"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <select
            value={departmentFilter}
            onChange={(e) => setDepartmentFilter(e.target.value)}
            className="px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 focus:outline-none cursor-pointer"
          >
            <option value="">All Departments</option>
            {(departments || []).map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 focus:outline-none cursor-pointer"
          >
            <option value="">All Statuses</option>
            <option value="ACTIVE">Active Staff</option>
            <option value="ON_LEAVE">On Leave</option>
            <option value="RESIGNED">Resigned / Inactive</option>
            <option value="TERMINATED">Terminated</option>
          </select>
        </div>
      </div>

      {/* Employees Table */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                <th className="py-3 px-4">Employee</th>
                <th className="py-3 px-4">Code</th>
                <th className="py-3 px-4">Department & Designation</th>
                <th className="py-3 px-4">Reporting Manager</th>
                <th className="py-3 px-4">Joining Date</th>
                <th className="py-3 px-4">Employment Type</th>
                <th className="py-3 px-4 text-center">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-xs text-slate-700 dark:text-slate-300">
              {isLoading ? (
                <tr>
                  <td colSpan="8" className="py-12 text-center text-slate-400">
                    Loading employee profiles...
                  </td>
                </tr>
              ) : employees.length === 0 ? (
                <tr>
                  <td colSpan="8" className="py-12 text-center text-slate-400">
                    No employees found matching the search criteria.
                  </td>
                </tr>
              ) : (
                employees.map((emp) => (
                  <tr key={emp.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-[#6A00F4]/10 text-[#6A00F4] font-bold flex items-center justify-center shrink-0 text-xs">
                          {emp.user?.firstName?.[0] || 'E'}
                        </div>
                        <div>
                          <div className="font-semibold text-slate-900 dark:text-white">
                            {emp.user?.firstName} {emp.user?.lastName}
                          </div>
                          <div className="text-[11px] text-slate-400">{emp.user?.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 font-mono font-bold text-[#6A00F4]">
                      {emp.employeeCode}
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-medium text-slate-900 dark:text-white">
                        {emp.designation?.title || 'Unassigned'}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {emp.department?.name || 'No Department'}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-slate-600 dark:text-slate-400">
                      {emp.manager?.user
                        ? `${emp.manager.user.firstName} ${emp.manager.user.lastName}`
                        : 'Direct CEO'}
                    </td>
                    <td className="py-3 px-4 text-slate-500">
                      {new Date(emp.dateOfJoining).toLocaleDateString('en-IN')}
                    </td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-[10px] font-medium text-slate-700 dark:text-slate-300">
                        {emp.employmentType}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-semibold border ${
                          emp.status === 'ACTIVE'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : 'bg-rose-50 text-rose-700 border-rose-200'
                        }`}
                      >
                        {emp.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <Link
                          href={getRoleScopedPath(pathname, 'employees', emp.id)}
                          className="px-2 py-1 text-[11px] font-medium rounded-lg bg-[#F2EAFE] text-[#6A00F4] hover:bg-[#E9D5FF] transition cursor-pointer"
                        >
                          View Profile
                        </Link>
                        <button
                          onClick={() => handleStatusToggle(emp)}
                          className={`p-1 rounded-lg transition cursor-pointer ${
                            emp.status === 'ACTIVE'
                              ? 'text-slate-400 hover:text-rose-600 hover:bg-rose-50'
                              : 'text-slate-400 hover:text-emerald-600 hover:bg-emerald-50'
                          }`}
                          title={emp.status === 'ACTIVE' ? 'Deactivate' : 'Activate'}
                        >
                          {emp.status === 'ACTIVE' ? <UserX className="w-3.5 h-3.5" /> : <UserCheck className="w-3.5 h-3.5" />}
                        </button>
                        {isExecutive && (emp.user?.role || '').toUpperCase() !== 'CEO' && (
                          <button
                            onClick={() => handleDeleteEmployee(emp)}
                            className="p-1 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                            title="Delete Employee Permanently"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="p-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500">
          <span>
            Page {pagination.page || 1} of {pagination.totalPages || 1} ({pagination.total || 0} total)
          </span>
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page <= 1}
              className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 disabled:opacity-50"
            >
              Previous
            </button>
            <button
              onClick={() => setPage((p) => (p < pagination.totalPages ? p + 1 : p))}
              disabled={page >= (pagination.totalPages || 1)}
              className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 disabled:opacity-50"
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

