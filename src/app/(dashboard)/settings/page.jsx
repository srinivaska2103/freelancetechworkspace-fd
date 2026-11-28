'use client';

import { useState } from 'react';
import { useAuthStore } from '@/store/authStore';
import { PageHeader } from '@/components/layout/PageHeader';
import { ChangePasswordForm } from '@/features/auth/components/ChangePasswordForm';
import { User, Lock, Shield, Mail, Phone, Building2, BadgeCheck } from 'lucide-react';
import { StatusBadge } from '@/components/common/DisplayElements';

export default function SettingsPage() {
  const { user } = useAuthStore();
  const [activeTab, setActiveTab] = useState('profile');

  return (
    <div className="space-y-6">
      <PageHeader
        title="Settings & Profile Management"
        description="View corporate employee credentials, manage personal information and update authentication security."
        breadcrumbs={[{ label: 'System' }, { label: 'Settings' }]}
      />

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-2">
        <button
          onClick={() => setActiveTab('profile')}
          className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition ${
            activeTab === 'profile'
              ? 'bg-[#6A00F4] text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <User className="w-3.5 h-3.5" />
          <span>Employee Profile</span>
        </button>

        <button
          onClick={() => setActiveTab('security')}
          className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition ${
            activeTab === 'security'
              ? 'bg-[#6A00F4] text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <Lock className="w-3.5 h-3.5" />
          <span>Security & Password</span>
        </button>
      </div>

      {/* Profile Details Tab */}
      {activeTab === 'profile' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Identity Card */}
          <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col items-center text-center">
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white text-2xl font-black flex items-center justify-center shadow-lg shadow-[#6A00F4]/20 mb-4">
              {user?.firstName?.[0] || 'V'}
            </div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              {user?.firstName ? `${user.firstName} ${user.lastName || ''}` : 'Vexa Administrator'}
            </h3>
            <p className="text-xs text-slate-500 font-mono mt-0.5">{user?.email}</p>
            <div className="mt-3">
              <StatusBadge status={user?.status || 'ACTIVE'} />
            </div>
            <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 w-full flex items-center justify-center gap-1.5 text-xs text-[#6A00F4] font-semibold font-mono">
              <Shield className="w-4 h-4" />
              <span>Assigned Role: {user?.role || 'CEO'}</span>
            </div>
          </div>

          {/* Detailed Info */}
          <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs lg:col-span-2 space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Corporate Record Summary
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
                <span className="text-slate-400 block mb-1">Corporate Email</span>
                <span className="font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-[#6A00F4]" />
                  {user?.email || 'ceo@vexatech.com'}
                </span>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
                <span className="text-slate-400 block mb-1">Employee Code</span>
                <span className="font-mono font-bold text-[#6A00F4] dark:text-purple-400">
                  {user?.employee?.employeeCode || 'EMP-0001 (Executive)'}
                </span>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
                <span className="text-slate-400 block mb-1">Department</span>
                <span className="font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <Building2 className="w-3.5 h-3.5 text-purple-500" />
                  {user?.employee?.department?.name || 'Executive Leadership'}
                </span>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
                <span className="text-slate-400 block mb-1">Security Level</span>
                <span className="font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <BadgeCheck className="w-3.5 h-3.5 text-emerald-500" />
                  System Administrator
                </span>
              </div>
            </div>

            <p className="text-[11px] text-slate-400 pt-2">
              Note: Department re-assignments and privileged role promotions require authorization by the CEO or HR Manager in the Employee Management module.
            </p>
          </div>
        </div>
      )}

      {/* Security Tab */}
      {activeTab === 'security' && (
        <div className="max-w-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xs p-6 space-y-4">
          <div className="pb-3 border-b border-slate-100 dark:border-slate-800">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Change Account Password
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Updates your corporate password against the PostgreSQL security store.
            </p>
          </div>

          <ChangePasswordForm />
        </div>
      )}
    </div>
  );
}
