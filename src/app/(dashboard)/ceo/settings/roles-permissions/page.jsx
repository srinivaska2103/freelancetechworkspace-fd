'use client';

import { useState, useEffect } from 'react';
import { PageHeader } from '@/components/layout/PageHeader';
import { PrimaryButton } from '@/components/common/Buttons';
import { LoadingSpinner, ErrorState } from '@/components/common/Feedback';
import { Shield, Check, Lock, Info } from 'lucide-react';
import axios from '@/lib/axios';

const SYSTEM_ROLES = [
  { id: 'CEO', name: 'Chief Executive Officer', desc: 'Unrestricted business visibility & administrative authority' },
  { id: 'HR_MANAGER', name: 'HR Manager', desc: 'Employee administration, attendance, leave & HR analytics' },
  { id: 'FINANCE_MANAGER', name: 'Finance Manager', desc: 'Payments, receivables, invoices, expenses & financial reports' },
  { id: 'PROJECT_MANAGER', name: 'Project Manager', desc: 'Assigned projects, milestones, task planning & project workload' },
  { id: 'TEAM_LEADER', name: 'Team Leader', desc: 'Team task tracking, team attendance summary & milestones' },
  { id: 'EMPLOYEE', name: 'Employee', desc: 'Self-service dashboard, tasks, check-in, leave & claims' }
];

export default function RolesPermissionsPage() {
  const [matrix, setMatrix] = useState({});
  const [activeRole, setActiveRole] = useState('HR_MANAGER');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const fetchMatrix = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await axios.get('/auth/permissions');
      setMatrix(res.data?.data || {});
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch permission matrix.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchMatrix();
  }, []);

  const handleToggle = (perm) => {
    if (activeRole === 'CEO') return; // Cannot modify CEO
    setMatrix((prev) => {
      const currentList = prev[activeRole] || [];
      const hasPerm = currentList.includes(perm);
      const updatedList = hasPerm
        ? currentList.filter((p) => p !== perm)
        : [...currentList, perm];
      return { ...prev, [activeRole]: updatedList };
    });
  };

  const handleSave = async () => {
    if (activeRole === 'CEO') return;
    setIsSaving(true);
    setSaveSuccess(false);
    try {
      await axios.put(`/auth/permissions/roles/${activeRole}`, {
        permissions: matrix[activeRole] || []
      });
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to save permission modifications.');
    } finally {
      setIsSaving(false);
    }
  };

  const allAvailablePermissions = [
    { category: 'CRM & Clients', perms: ['clients:view', 'clients:create', 'clients:update', 'clients:delete', 'leads:view', 'leads:manage', 'quotations:view', 'quotations:create', 'quotations:approve'] },
    { category: 'Projects & Tasks', perms: ['projects:view', 'projects:create', 'projects:update', 'projects:delete', 'projects:assign', 'tasks:view', 'tasks:create', 'tasks:update', 'tasks:delete', 'tasks:assign', 'milestones:view', 'milestones:manage'] },
    { category: 'Finance & Treasury', perms: ['payments:view', 'payments:create', 'payments:allocate', 'refunds:view', 'refunds:create', 'refunds:approve', 'invoices:view', 'invoices:create', 'invoices:update', 'expenses:view', 'expenses:create', 'expenses:approve', 'expenses:pay', 'finance_reports:view'] },
    { category: 'HR & Workforce', perms: ['employees:view', 'employees:create', 'employees:update', 'employees:delete', 'departments:manage', 'designations:manage', 'attendance:view_all', 'attendance:view_team', 'attendance:mark', 'attendance:correct', 'leave:view_all', 'leave:view_team', 'leave:apply', 'leave:approve', 'payroll:view', 'payroll:prepare', 'payroll:approve', 'payroll:pay', 'hr_reports:view'] },
    { category: 'Employee Self-Service', perms: ['self:profile_view', 'self:attendance', 'self:leave', 'self:payslips', 'self:documents', 'self:tasks'] },
    { category: 'Executive Administration', perms: ['roles:view', 'roles:manage', 'users:view', 'users:manage', 'audit:view', 'reports:executive', 'reports:export'] }
  ];

  if (isLoading) {
    return (
      <div className="py-20 flex flex-col items-center justify-center">
        <LoadingSpinner size="lg" />
        <p className="mt-3 text-xs font-mono text-slate-400">Loading Permission Architecture...</p>
      </div>
    );
  }

  if (error) {
    return (
      <ErrorState
        title="Failed to Load Permissions"
        message={error}
        onRetry={fetchMatrix}
      />
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Role & Permission Administration"
        subtitle="Manage access clearance, action authorization, and security boundaries across enterprise roles."
      />

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {/* Role Selector Sidebar */}
        <div className="space-y-2">
          {SYSTEM_ROLES.map((role) => {
            const isSelected = activeRole === role.id;
            return (
              <button
                key={role.id}
                onClick={() => setActiveRole(role.id)}
                className={`w-full text-left p-3.5 rounded-[12px] border transition ${
                  isSelected
                    ? 'bg-[#6A00F4] text-white border-[#6A00F4] shadow-xs'
                    : 'bg-white text-[#17172B] border-[#E8E6F0] hover:bg-[#F7F7FB]'
                }`}
              >
                <div className="font-bold text-sm">{role.name}</div>
                <div className={`text-xs mt-0.5 line-clamp-2 ${isSelected ? 'text-purple-100' : 'text-slate-400'}`}>
                  {role.desc}
                </div>
              </button>
            );
          })}
        </div>

        {/* Permissions Configuration Panel */}
        <div className="md:col-span-3 bg-white border border-[#E8E6F0] rounded-[16px] p-6 shadow-xs space-y-6">
          <div className="flex items-center justify-between border-b border-[#E8E6F0] pb-4">
            <div>
              <h3 className="font-bold text-base text-[#17172B]">
                Configuring Clearance for: <span className="text-[#6A00F4]">{activeRole}</span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                {activeRole === 'CEO'
                  ? 'CEO retains full universal permissions across all enterprise modules.'
                  : 'Toggle permitted actions to refine row and action boundaries.'}
              </p>
            </div>
            {activeRole !== 'CEO' && (
              <div className="flex items-center gap-3">
                {saveSuccess && (
                  <span className="text-xs text-emerald-600 font-bold flex items-center gap-1">
                    <Check className="w-4 h-4" /> Saved!
                  </span>
                )}
                <PrimaryButton onClick={handleSave} disabled={isSaving}>
                  {isSaving ? 'Saving...' : 'Save Matrix'}
                </PrimaryButton>
              </div>
            )}
          </div>

          <div className="space-y-6">
            {allAvailablePermissions.map((cat) => {
              const currentPerms = matrix[activeRole] || [];
              return (
                <div key={cat.category} className="space-y-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 border-l-2 border-[#6A00F4] pl-2">
                    {cat.category}
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                    {cat.perms.map((perm) => {
                      const isGranted = activeRole === 'CEO' || currentPerms.includes(perm);
                      return (
                        <label
                          key={perm}
                          className={`flex items-center gap-2.5 p-2.5 rounded-[10px] border cursor-pointer select-none transition ${
                            isGranted
                              ? 'bg-purple-50/60 border-purple-200 text-[#17172B]'
                              : 'bg-[#FAFAFC] border-[#E8E6F0] text-slate-400 hover:bg-slate-50'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={isGranted}
                            disabled={activeRole === 'CEO'}
                            onChange={() => handleToggle(perm)}
                            className="w-4 h-4 rounded text-[#6A00F4] focus:ring-[#6A00F4]"
                          />
                          <span className="text-xs font-mono font-medium">{perm}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
