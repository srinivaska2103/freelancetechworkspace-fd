'use client';

import { useState, useEffect } from 'react';
import { useAuthStore } from '@/store/authStore';
import { useCompanyStore } from '@/store/companyStore';
import { PageHeader } from '@/components/layout/PageHeader';
import { ChangePasswordForm } from '@/features/auth/components/ChangePasswordForm';
import { User, Lock, Shield, Mail, Phone, Building2, BadgeCheck, Upload, Image as ImageIcon, CheckCircle2, Sparkles, Pencil, Check, X } from 'lucide-react';
import { StatusBadge } from '@/components/common/DisplayElements';
import { toast } from '@/components/common/Toast';
import api from '@/services/api';

export default function SettingsPage() {
  const { user, initializeAuth } = useAuthStore();
  const { company, fetchCompany, setCompany } = useCompanyStore();
  const [activeTab, setActiveTab] = useState('profile');
  const isCeoOrAdmin = ['CEO', 'ADMIN'].includes((user?.role || '').toUpperCase());

  // Edit Name State
  const [isEditingName, setIsEditingName] = useState(false);
  const [firstName, setFirstName] = useState(user?.firstName || '');
  const [lastName, setLastName] = useState(user?.lastName || '');
  const [savingName, setSavingName] = useState(false);

  const handleStartEditName = () => {
    setFirstName(user?.firstName || '');
    setLastName(user?.lastName || '');
    setIsEditingName(true);
  };

  const handleSaveName = async (e) => {
    e.preventDefault();
    if (!firstName.trim()) {
      toast.error('First name is required.');
      return;
    }
    setSavingName(true);
    try {
      await api.patch('/auth/profile', { firstName: firstName.trim(), lastName: lastName.trim() });
      await initializeAuth();
      toast.success('Name updated successfully.');
      setIsEditingName(false);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update name.');
    } finally {
      setSavingName(false);
    }
  };

  // Company Logo Upload State
  const [logoFile, setLogoFile] = useState(null);
  const [logoPreview, setLogoPreview] = useState(null);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [uploadMsg, setUploadMsg] = useState(null);

  useEffect(() => {
    fetchCompany();
  }, [fetchCompany]);

  const handleLogoSelect = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setLogoFile(file);
      setLogoPreview(URL.createObjectURL(file));
      setUploadMsg(null);
    }
  };

  const handleUploadLogo = async (e) => {
    e.preventDefault();
    if (!logoFile) return;

    setUploadingLogo(true);
    setUploadMsg(null);

    const formData = new FormData();
    formData.append('logo', logoFile);

    try {
      const res = await api.post('/company/logo', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      if (res?.data?.success && res.data.data?.company) {
        setCompany(res.data.data.company);
        setUploadMsg({ type: 'success', text: 'Company logo updated! It now appears on the sidebar and browser tab.' });
        setLogoFile(null);
      }
    } catch (err) {
      setUploadMsg({ type: 'error', text: err.response?.data?.message || 'Failed to upload company logo.' });
    } finally {
      setUploadingLogo(false);
    }
  };

  const apiBase = process.env.NEXT_PUBLIC_API_URL?.replace('/api/v1', '') || 'http://localhost:5000';
  const currentLogoUrl = company?.logoUrl
    ? (company.logoUrl.startsWith('http') ? company.logoUrl : `${apiBase}${company.logoUrl}`)
    : '/freelance-logo.png';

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
          className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
            activeTab === 'profile'
              ? 'bg-[#6A00F4] text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <User className="w-3.5 h-3.5" />
          <span>Employee Profile</span>
        </button>

        {isCeoOrAdmin && (
          <button
            onClick={() => setActiveTab('branding')}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
              activeTab === 'branding'
                ? 'bg-[#6A00F4] text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Building2 className="w-3.5 h-3.5" />
            <span>Company Branding & Logo</span>
          </button>
        )}

        <button
          onClick={() => setActiveTab('security')}
          className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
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
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-purple-600 to-indigo-600 text-white text-2xl font-black flex items-center justify-center shadow-lg shadow-[#6A00F4]/20 mb-4">
              {user?.firstName?.[0] || 'V'}
            </div>
            {isEditingName ? (
              <form onSubmit={handleSaveName} className="w-full space-y-2 mb-2">
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    placeholder="First Name"
                    required
                    className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-hidden focus:border-[#6A00F4]"
                  />
                  <input
                    type="text"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    placeholder="Last Name"
                    className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-hidden focus:border-[#6A00F4]"
                  />
                </div>
                <div className="flex items-center justify-center gap-2">
                  <button
                    type="submit"
                    disabled={savingName}
                    className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-[#6A00F4] hover:bg-[#5400C7] text-white text-xs font-semibold disabled:opacity-50"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>{savingName ? 'Saving...' : 'Save'}</span>
                  </button>
                  <button
                    type="button"
                    disabled={savingName}
                    onClick={() => setIsEditingName(false)}
                    className="inline-flex items-center gap-1 px-3 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800"
                  >
                    <X className="w-3.5 h-3.5" />
                    <span>Cancel</span>
                  </button>
                </div>
              </form>
            ) : (
              <div className="flex items-center justify-center gap-1.5">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  {user?.firstName ? `${user.firstName} ${user.lastName || ''}` : 'Vexa Administrator'}
                </h3>
                <button
                  type="button"
                  onClick={handleStartEditName}
                  title="Edit Name"
                  className="p-1 text-slate-400 hover:text-[#6A00F4] hover:bg-purple-50 dark:hover:bg-purple-950/40 rounded-lg transition"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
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

      {/* Company Branding Tab (CEO & Admin) */}
      {activeTab === 'branding' && isCeoOrAdmin && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Current Logo Preview */}
          <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col items-center text-center">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">Active Company Logo</span>
            <div className="w-28 h-28 rounded-2xl bg-slate-50 dark:bg-slate-800 border-2 border-dashed border-slate-200 dark:border-slate-700 flex items-center justify-center p-3 overflow-hidden shadow-inner mb-4">
              <img
                src={logoPreview || currentLogoUrl}
                alt="Company Logo Preview"
                className="max-w-full max-h-full object-contain"
              />
            </div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              {company?.companyName || 'Freelance Tech'}
            </h3>
            <span className="text-[11px] font-mono text-purple-600 dark:text-purple-400 mt-0.5">
              Slug: {company?.companySlug || 'freelance-tech'}
            </span>
            <p className="text-[11px] text-slate-400 mt-3">
              This logo is rendered in the <strong>aside navigation bar</strong> and in your <strong>browser tab favicon</strong>.
            </p>
          </div>

          {/* Logo Upload Form */}
          <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs lg:col-span-2 space-y-5">
            <div>
              <h4 className="text-sm font-bold text-slate-900 dark:text-white">Upload New Company Logo</h4>
              <p className="text-xs text-slate-500 mt-1">
                Upload your official company emblem, favicon, or brand icon (PNG, JPG, SVG, ICO). Recommended size: 256x256 or square ratio.
              </p>
            </div>

            {uploadMsg && (
              <div
                className={`p-3.5 rounded-xl text-xs font-semibold flex items-center gap-2 ${
                  uploadMsg.type === 'success'
                    ? 'bg-emerald-50 border border-emerald-200 text-emerald-700'
                    : 'bg-rose-50 border border-rose-200 text-rose-700'
                }`}
              >
                {uploadMsg.type === 'success' && <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />}
                <span>{uploadMsg.text}</span>
              </div>
            )}

            <form onSubmit={handleUploadLogo} className="space-y-4">
              <div className="relative border-2 border-dashed border-slate-200 hover:border-purple-400 dark:border-slate-700 rounded-2xl p-6 transition-all text-center bg-slate-50/50 dark:bg-slate-950/40">
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/svg+xml,image/x-icon,image/webp"
                  onChange={handleLogoSelect}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
                <div className="flex flex-col items-center justify-center gap-2">
                  <div className="w-12 h-12 rounded-2xl bg-purple-50 text-[#6A00F4] flex items-center justify-center">
                    <Upload className="w-6 h-6" />
                  </div>
                  {logoFile ? (
                    <div className="text-xs">
                      <span className="font-bold text-slate-900 dark:text-white">{logoFile.name}</span>
                      <span className="text-slate-400 block text-[11px]">({(logoFile.size / 1024).toFixed(1)} KB)</span>
                    </div>
                  ) : (
                    <div className="text-xs text-slate-600 dark:text-slate-400">
                      <span className="font-bold text-[#6A00F4]">Click to choose company logo</span> or drag and drop
                      <span className="block text-[11px] text-slate-400 mt-1">PNG, JPG, SVG or ICO (up to 5MB)</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  disabled={!logoFile || uploadingLogo}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#6A00F4] hover:bg-[#5800CC] text-white text-xs font-bold shadow-md shadow-purple-600/20 transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>{uploadingLogo ? 'Saving Logo...' : 'Set Company Logo'}</span>
                </button>
              </div>
            </form>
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
