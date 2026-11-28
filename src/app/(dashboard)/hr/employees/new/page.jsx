'use client';

import { useState, useMemo } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useDepartments, useDesignations, useEmployees, useHrMutations } from '@/features/hr/hooks/useHr';
import { useAuthStore } from '@/store';
import {
  UserPlus,
  ArrowLeft,
  Building2,
  Briefcase,
  Mail,
  Lock,
  Phone,
  MapPin,
  ShieldCheck,
  CheckCircle2,
  Shield
} from 'lucide-react';
import Link from 'next/link';
import { ModernSelect } from '@/components/forms/ModernSelect';
import { ModernDatePicker } from '@/components/forms/ModernDatePicker';

export default function AddEmployeePage() {
  const router = useRouter();
  const pathname = usePathname();

  const isCeo = pathname?.includes('/ceo');
  const isAdmin = pathname?.includes('/admin');
  const rolePrefix = isCeo ? '/ceo' : isAdmin ? '/admin' : '/hr';

  const parts = (pathname || '').split('/').filter(Boolean);
  const firstPart = parts[0];
  const reserved = ['login', 'api', '_next', 'admin', 'ceo', 'hr', 'employee', 'finance', 'project-manager', 'team-leader'];
  const companySlug = firstPart && !reserved.includes(firstPart) ? firstPart : null;

  const returnHref = companySlug ? `/${companySlug}${rolePrefix}/employees` : `${rolePrefix}/employees`;
  const { data: departments } = useDepartments();
  const { data: designations } = useDesignations();
  const { data: managersData } = useEmployees({ limit: 100, status: 'ACTIVE' });
  const { createEmployeeMutation } = useHrMutations();
  const { user: currentUser } = useAuthStore();
  const currentUserRole = currentUser?.role;

  // Filter available System Roles that the logged-in user is authorized to assign
  const availableRoleOptions = useMemo(() => {
    if (currentUserRole === 'CEO') {
      return [
        { value: 'EMPLOYEE', label: 'Employee (Standard Self-Service)' },
        { value: 'TEAM_LEADER', label: 'Team Leader' },
        { value: 'PROJECT_MANAGER', label: 'Project Manager' },
        { value: 'FINANCE_MANAGER', label: 'Finance Manager' },
        { value: 'HR_MANAGER', label: 'HR Manager' },
        { value: 'ADMIN', label: 'System Administrator' },
        { value: 'CEO', label: 'Chief Executive Officer (CEO)' }
      ];
    }
    if (currentUserRole === 'ADMIN') {
      return [
        { value: 'EMPLOYEE', label: 'Employee (Standard Self-Service)' },
        { value: 'TEAM_LEADER', label: 'Team Leader' },
        { value: 'PROJECT_MANAGER', label: 'Project Manager' },
        { value: 'FINANCE_MANAGER', label: 'Finance Manager' },
        { value: 'HR_MANAGER', label: 'HR Manager' },
        { value: 'ADMIN', label: 'System Administrator' }
      ];
    }
    // HR Managers can only assign Employee role
    return [
      { value: 'EMPLOYEE', label: 'Employee (Standard Self-Service)' }
    ];
  }, [currentUserRole]);

  const managers = managersData?.data?.employees || managersData?.data || [];

  // Form states
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('VexaTech@2026');
  const [role, setRole] = useState('EMPLOYEE');
  const [departmentId, setDepartmentId] = useState('');
  const [designationId, setDesignationId] = useState('');
  const [managerId, setManagerId] = useState('');
  const [employmentType, setEmploymentType] = useState('FULL_TIME');
  const [dateOfJoining, setDateOfJoining] = useState(
    new Date().toISOString().split('T')[0]
  );
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [emergencyContact, setEmergencyContact] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!firstName.trim() || !lastName.trim() || !email.trim() || !password) {
      alert('Please fill in all mandatory fields.');
      return;
    }

    try {
      await createEmployeeMutation.mutateAsync({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: email.trim().toLowerCase(),
        password,
        role,
        departmentId: departmentId || undefined,
        designationId: designationId || undefined,
        managerId: managerId || undefined,
        employmentType,
        dateOfJoining,
        phone: phone ? phone.trim() : undefined,
        address: address ? address.trim() : undefined,
        emergencyContact: emergencyContact ? emergencyContact.trim() : undefined
      });

      router.push(returnHref);
    } catch (err) {
      alert(err.response?.data?.message || err.message || 'Failed to register employee.');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-4xl mx-auto pb-12">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link
            href={returnHref}
            className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 hover:text-slate-900"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Register New Employee
            </h1>
            <p className="text-xs text-slate-500">
              Create employee profile, provision system account credentials, and configure organizational role.
            </p>
          </div>
        </div>

        <button
          type="submit"
          disabled={createEmployeeMutation.isPending}
          className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-xl bg-[#6A00F4] hover:bg-[#5400C7] text-white shadow-md shadow-[#6A00F4]/20 transition cursor-pointer"
        >
          <CheckCircle2 className="w-3.5 h-3.5" />
          <span>Save Employee</span>
        </button>
      </div>

      {/* Personal Details */}
      <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
        <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <UserPlus className="w-4 h-4 text-[#6A00F4]" />
          <span>Personal Information</span>
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              First Name *
            </label>
            <input
              type="text"
              required
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              placeholder="e.g. Rahul"
              className="w-full p-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Last Name *
            </label>
            <input
              type="text"
              required
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              placeholder="e.g. Sharma"
              className="w-full p-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Official Email Address *
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="e.g. rahul.sharma@vexatech.com"
              className="w-full p-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Phone Number
            </label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="e.g. +91 98765 43210"
              className="w-full p-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Residential Address
            </label>
            <textarea
              rows={2}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Street address, city, state, postal code"
              className="w-full p-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Emergency Contact (Name & Phone)
            </label>
            <input
              type="text"
              value={emergencyContact}
              onChange={(e) => setEmergencyContact(e.target.value)}
              placeholder="e.g. Sunita Sharma (Spouse) - +91 98765 00000"
              className="w-full p-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100"
            />
          </div>
        </div>
      </div>

      {/* Employment & Organizational Hierarchy */}
      <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
        <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <Building2 className="w-4 h-4 text-[#6A00F4]" />
          <span>Employment & Hierarchy</span>
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <ModernSelect
            label="Department"
            value={departmentId}
            onChange={(val) => setDepartmentId(val)}
            placeholder="-- Choose Department --"
            options={(departments || []).map((d) => ({
              value: d.id,
              label: `${d.name} (${d.code})`
            }))}
          />

          <ModernSelect
            label="Designation"
            value={designationId}
            onChange={(val) => setDesignationId(val)}
            placeholder="-- Choose Designation --"
            options={(designations || []).map((des) => ({
              value: des.id,
              label: `${des.title} (${des.code})`
            }))}
          />

          <ModernSelect
            label="Reporting Manager"
            value={managerId}
            onChange={(val) => setManagerId(val)}
            placeholder="-- Direct CEO / Independent --"
            options={[
              { value: '', label: '-- Direct CEO / Independent --' },
              ...managers.map((m) => ({
                value: m.id,
                label: `${m.user?.firstName || ''} ${m.user?.lastName || ''} (${m.employeeCode})`
              }))
            ]}
          />

          <ModernSelect
            label="Employment Type"
            required
            value={employmentType}
            onChange={(val) => setEmploymentType(val)}
            options={[
              { value: 'FULL_TIME', label: 'Full Time' },
              { value: 'PART_TIME', label: 'Part Time' },
              { value: 'CONTRACT', label: 'Contract' },
              { value: 'INTERN', label: 'Intern' }
            ]}
          />

          <ModernDatePicker
            label="Date of Joining"
            required
            value={dateOfJoining}
            onChange={(val) => setDateOfJoining(val)}
          />

          <ModernSelect
            label="System Role"
            required
            value={role}
            onChange={(val) => setRole(val)}
            options={availableRoleOptions}
          />
        </div>
      </div>

      {/* Account Security Initializer */}
      <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
        <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          <span>Initial Access Password</span>
        </h2>
        <div className="max-w-md">
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
            Temporary Login Password *
          </label>
          <input
            type="text"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full p-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 font-mono"
          />
          <span className="text-[11px] text-slate-400 mt-1 block">
            The employee can also authenticate using CEO Email OTP or reset their password anytime.
          </span>
        </div>
      </div>
    </form>
  );
}

