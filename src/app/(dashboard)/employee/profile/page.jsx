'use client';

import { useAuthStore } from '@/store/authStore';
import { PageHeader } from '@/components/layout/PageHeader';
import { User, Mail, Building2, BadgeCheck, Shield, Calendar, Phone, Award } from 'lucide-react';
import { StatusBadge } from '@/components/common/DisplayElements';

export default function EmployeeProfilePage() {
  const { user } = useAuthStore();

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Profile"
        subtitle="View and verify your corporate identity, role permissions, and employee credentials."
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Identity Card */}
        <div className="p-6 rounded-[16px] bg-white border border-[#E8E6F0] shadow-xs flex flex-col items-center text-center">
          <div className="w-24 h-24 rounded-2xl bg-gradient-to-tr from-[#6A00F4] to-[#D414A5] text-white text-3xl font-black flex items-center justify-center shadow-lg mb-4">
            {user?.firstName?.[0] || 'E'}
          </div>
          <h3 className="text-lg font-bold text-[#17172B]">
            {user?.firstName ? `${user.firstName} ${user.lastName || ''}` : 'Corporate Employee'}
          </h3>
          <p className="text-xs text-slate-500 font-mono mt-0.5">{user?.email}</p>
          <div className="mt-3">
            <StatusBadge status={user?.status || 'ACTIVE'} />
          </div>
          <div className="mt-4 pt-4 border-t border-[#E8E6F0] w-full flex items-center justify-center gap-1.5 text-xs text-[#6A00F4] font-semibold font-mono">
            <Shield className="w-4 h-4" />
            <span>Role: {user?.role || 'EMPLOYEE'}</span>
          </div>
        </div>

        {/* Corporate Details */}
        <div className="p-6 rounded-[16px] bg-white border border-[#E8E6F0] shadow-xs lg:col-span-2 space-y-4">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Official Employment Details
          </h4>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="p-4 rounded-xl bg-[#FAFAFC] border border-[#E8E6F0]">
              <span className="text-slate-400 block mb-1">Corporate Email</span>
              <span className="font-semibold text-[#17172B] flex items-center gap-1.5 text-sm">
                <Mail className="w-4 h-4 text-[#6A00F4]" />
                {user?.email}
              </span>
            </div>

            <div className="p-4 rounded-xl bg-[#FAFAFC] border border-[#E8E6F0]">
              <span className="text-slate-400 block mb-1">Employee ID</span>
              <span className="font-mono font-bold text-[#6A00F4] text-sm">
                {user?.employee?.employeeCode || 'EMP-7809'}
              </span>
            </div>

            <div className="p-4 rounded-xl bg-[#FAFAFC] border border-[#E8E6F0]">
              <span className="text-slate-400 block mb-1">Department</span>
              <span className="font-semibold text-[#17172B] flex items-center gap-1.5 text-sm">
                <Building2 className="w-4 h-4 text-purple-600" />
                {user?.employee?.department?.name || 'Engineering'}
              </span>
            </div>

            <div className="p-4 rounded-xl bg-[#FAFAFC] border border-[#E8E6F0]">
              <span className="text-slate-400 block mb-1">Designation</span>
              <span className="font-semibold text-[#17172B] flex items-center gap-1.5 text-sm">
                <Award className="w-4 h-4 text-amber-500" />
                {user?.employee?.designation?.title || 'Software Engineer'}
              </span>
            </div>

            <div className="p-4 rounded-xl bg-[#FAFAFC] border border-[#E8E6F0]">
              <span className="text-slate-400 block mb-1">Employment Type</span>
              <span className="font-semibold text-[#17172B] text-sm">Full-Time Permanent</span>
            </div>

            <div className="p-4 rounded-xl bg-[#FAFAFC] border border-[#E8E6F0]">
              <span className="text-slate-400 block mb-1">Account Creation Date</span>
              <span className="font-semibold text-[#17172B] text-sm">
                {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
