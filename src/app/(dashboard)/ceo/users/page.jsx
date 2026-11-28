'use client';

import { useState, useEffect } from 'react';
import { PageHeader } from '@/components/layout/PageHeader';
import { PrimaryButton, SecondaryButton } from '@/components/common/Buttons';
import { CustomSelect } from '@/components/ui/CustomSelect';
import { LoadingSpinner, ErrorState } from '@/components/common/Feedback';
import { Users, Shield, CheckCircle, AlertTriangle, UserCheck, Search, Share2, Copy, Check, ExternalLink } from 'lucide-react';
import axios from '@/lib/axios';

const SYSTEM_ROLES = [
  { value: 'CEO', label: 'CEO (Full System Access)' },
  { value: 'HR_MANAGER', label: 'HR Manager' },
  { value: 'FINANCE_MANAGER', label: 'Finance Manager' },
  { value: 'PROJECT_MANAGER', label: 'Project Manager' },
  { value: 'TEAM_LEADER', label: 'Team Leader' },
  { value: 'EMPLOYEE', label: 'Employee' }
];

export default function UsersManagementPage() {
  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRole, setSelectedRole] = useState('');
  const [actionLoading, setActionLoading] = useState({});
  const [copiedLink, setCopiedLink] = useState(false);

  const fetchUsers = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await axios.get('/auth/users');
      setUsers(res.data?.data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch user accounts.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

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

  const handleRoleChange = async (userId, newRole) => {
    setActionLoading((prev) => ({ ...prev, [userId]: true }));
    try {
      await axios.patch(`/auth/users/${userId}/role`, { role: newRole });
      setUsers((prev) =>
        prev.map((u) => (u.id === userId ? { ...u, role: newRole } : u))
      );
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update user role.');
    } finally {
      setActionLoading((prev) => ({ ...prev, [userId]: false }));
    }
  };

  const handleStatusToggle = async (userId, currentStatus) => {
    const newStatus = currentStatus === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    setActionLoading((prev) => ({ ...prev, [userId]: true }));
    try {
      await axios.patch(`/auth/users/${userId}/status`, { status: newStatus });
      setUsers((prev) =>
        prev.map((u) => (u.id === userId ? { ...u, status: newStatus } : u))
      );
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update user status.');
    } finally {
      setActionLoading((prev) => ({ ...prev, [userId]: false }));
    }
  };

  const filteredUsers = users.filter((u) => {
    const matchesSearch =
      u.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      `${u.firstName} ${u.lastName}`.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesRole = selectedRole ? u.role === selectedRole : true;
    return matchesSearch && matchesRole;
  });

  if (isLoading) {
    return (
      <div className="py-20 flex flex-col items-center justify-center">
        <LoadingSpinner size="lg" />
        <p className="mt-3 text-xs font-mono text-slate-400">Loading Enterprise Accounts...</p>
      </div>
    );
  }

  if (error) {
    return (
      <ErrorState
        title="Failed to Load Users"
        message={error}
        onRetry={fetchUsers}
      />
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Enterprise User Management"
        subtitle="Review, provision, and assign authorized roles across your organization."
      />

      {/* Share Employee Login Link Banner */}
      <div className="bg-gradient-to-r from-[#101025] to-[#21163B] text-white rounded-[16px] p-6 shadow-md flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <div className="text-xs uppercase font-bold tracking-wider text-purple-300 flex items-center gap-1.5">
            <Share2 className="w-4 h-4 text-[#D414A5]" />
            Employee Portal Invitation & Login Link
          </div>
          <h2 className="text-lg font-bold mt-1">
            Share Employee Login Link with Your Team
          </h2>
          <p className="text-xs text-slate-300 mt-0.5 max-w-xl">
            Employees can sign into their self-service dashboard to clock attendance, submit leave requests, and manage sprint tasks.
          </p>
        </div>
        <button
          onClick={handleCopyEmployeeLogin}
          className="flex items-center gap-2 px-5 py-2.5 rounded-[12px] bg-[#6A00F4] hover:bg-[#5400C7] text-white text-xs font-bold transition shadow-sm cursor-pointer shrink-0"
        >
          {copiedLink ? <Check className="w-4 h-4 text-emerald-300" /> : <Copy className="w-4 h-4" />}
          <span>{copiedLink ? 'Link Copied to Clipboard!' : 'Copy Employee Login URL'}</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white border border-[#E8E6F0] rounded-[16px] p-4 flex flex-col sm:flex-row gap-4 items-center justify-between shadow-xs">
        <div className="relative flex-1 w-full sm:w-auto">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search users by name or email..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-[10px] border border-[#E8E6F0] text-sm focus:outline-hidden focus:border-[#6A00F4]"
          />
        </div>
        <div className="w-full sm:w-64">
          <CustomSelect
            value={selectedRole}
            onChange={setSelectedRole}
            placeholder="All Roles"
            options={[{ value: '', label: 'All Roles' }, ...SYSTEM_ROLES]}
          />
        </div>
      </div>

      {/* User Ledger Table */}
      <div className="bg-white border border-[#E8E6F0] rounded-[16px] overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E8E6F0] bg-[#FAFAFC] text-[12px] font-bold text-slate-500 uppercase tracking-wider">
                <th className="py-3 px-4">User</th>
                <th className="py-3 px-4">Role Assignment</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Last Login</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8E6F0] text-sm">
              {filteredUsers.map((u) => {
                const isWorking = actionLoading[u.id];
                return (
                  <tr key={u.id} className="hover:bg-[#F7F7FB] transition">
                    <td className="py-3 px-4">
                      <div className="font-semibold text-[#17172B]">
                        {u.firstName} {u.lastName}
                      </div>
                      <div className="text-xs text-slate-400 font-mono">{u.email}</div>
                    </td>
                    <td className="py-3 px-4 w-60">
                      <CustomSelect
                        value={u.role}
                        onChange={(newRole) => handleRoleChange(u.id, newRole)}
                        options={SYSTEM_ROLES}
                        disabled={isWorking}
                      />
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                          u.status === 'ACTIVE'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-rose-50 text-rose-700 border border-rose-200'
                        }`}
                      >
                        {u.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-500">
                      {u.lastLoginAt ? new Date(u.lastLoginAt).toLocaleString() : 'Never'}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => handleStatusToggle(u.id, u.status)}
                        disabled={isWorking}
                        className={`px-3 py-1.5 rounded-[8px] text-xs font-semibold transition cursor-pointer ${
                          u.status === 'ACTIVE'
                            ? 'bg-rose-50 hover:bg-rose-100 text-rose-600'
                            : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-600'
                        }`}
                      >
                        {u.status === 'ACTIVE' ? 'Suspend' : 'Activate'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
