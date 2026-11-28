'use client';

import { useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useCrm } from '@/features/crm/hooks/useCrm';
import { useQuotations } from '@/features/quotations/hooks/useQuotations';
import { useProjects } from '@/features/projects/hooks/useProjects';
import Link from 'next/link';
import { DatePicker } from '@/components/ui/DatePicker';
import { CustomSelect } from '@/components/ui/CustomSelect';
import { extractCompanySlugFromPath } from '@/utils/companyHelper';
import {
  FolderKanban,
  ArrowLeft,
  Building2,
  FileText,
  IndianRupee,
  Calendar,
  Users,
  CheckCircle2,
  Save,
  Briefcase,
  Layers,
  Sparkles,
  ShieldCheck,
  UserCheck
} from 'lucide-react';

const CONTRACT_TYPE_OPTIONS = [
  { value: 'FIXED', label: 'Fixed Scope Delivery' },
  { value: 'HOURLY', label: 'Time & Materials (Hourly)' },
  { value: 'RETAINER', label: 'Monthly Retainer' }
];

const PRIORITY_OPTIONS = [
  { value: 'LOW', label: 'Low Priority' },
  { value: 'MEDIUM', label: 'Medium Priority' },
  { value: 'HIGH', label: 'High Priority' },
  { value: 'URGENT', label: 'Urgent Priority' }
];

export default function CreateNewProjectPage() {
  const router = useRouter();
  const pathname = usePathname();
  const companySlug = extractCompanySlugFromPath(pathname);

  // Role detection to route correctly back
  const isCeo = pathname?.includes('/ceo');
  const isAdmin = pathname?.includes('/admin');
  const isPm = pathname?.includes('/project-manager');
  const isTl = pathname?.includes('/team-leader');
  const roleBase = isCeo ? 'ceo' : isAdmin ? 'admin' : isPm ? 'project-manager' : isTl ? 'team-leader' : 'projects';
  const projectsListHref = companySlug
    ? (roleBase === 'projects' ? `/${companySlug}/projects/list` : `/${companySlug}/${roleBase}/projects`)
    : (roleBase === 'projects' ? `/projects/list` : `/${roleBase}/projects`);

  const { clients, employees } = useCrm();
  const { quotations } = useQuotations({ limit: 100 });
  const { createProject, isCreatingProject } = useProjects();

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    type: 'FIXED',
    priority: 'MEDIUM',
    clientId: '',
    quotationId: '',
    projectManagerId: '',
    totalValue: '',
    budget: '',
    startDate: '',
    endDate: '',
    selectedMemberIds: []
  });

  const selectedClient = clients.find((c) => c.id === formData.clientId);
  const acceptedQuotations = quotations.filter(
    (q) => q.status === 'ACCEPTED' && (!formData.clientId || q.clientId === formData.clientId)
  );

  // Options for Client Dropdown
  const clientOptions = [
    { value: '', label: '-- Choose Client Account --' },
    ...clients.map((c) => ({
      value: c.id,
      label: `${c.companyName} (${c.clientCode || 'CLI'})`
    }))
  ];

  // Options for Quotation Dropdown
  const quotationOptions = [
    { value: '', label: '-- Manual Project Creation (No Quote) --' },
    ...acceptedQuotations.map((q) => ({
      value: q.id,
      label: `${q.quotationNo || 'QT'} – ₹${parseFloat(q.totalAmount || 0).toLocaleString('en-IN')} (${q.client?.companyName || 'Quotation'})`
    }))
  ];

  // Options for Leader / Manager Dropdown
  const leaderLabel = isPm || isTl ? 'Assigned Team Leader' : 'Designated Project Manager';
  const leaderPlaceholder = isPm || isTl ? 'Select Team Leader...' : 'Select Project Manager...';
  const leaderEmptyOption = isPm || isTl ? '-- Choose Assigned Team Leader --' : '-- Choose Designated Project Manager --';

  // Filter or prioritize team leaders when inside PM/TL portal
  const pmOptions = [
    { value: '', label: leaderEmptyOption },
    ...employees
      .filter((emp) => {
        if (isPm || isTl) {
          // If in PM or TL portal, show team leaders and relevant employees
          const role = emp.user?.role;
          const desig = (emp.designation?.title || '').toLowerCase();
          return role === 'TEAM_LEADER' || desig.includes('lead') || desig.includes('team') || true;
        }
        return true;
      })
      .map((emp) => ({
        value: emp.id,
        label: `${emp.user?.firstName || ''} ${emp.user?.lastName || ''} (${emp.employeeCode || 'EMP'}) – ${emp.designation?.title || (emp.user?.role === 'TEAM_LEADER' ? 'Team Leader' : 'Staff')}`
      }))
  ];

  const handleQuotationChange = (qId) => {
    const q = quotations.find((item) => item.id === qId);
    if (q) {
      setFormData((prev) => ({
        ...prev,
        quotationId: qId,
        clientId: q.clientId || prev.clientId,
        name: prev.name || `${q.client?.companyName || 'Client'} Implementation`,
        totalValue: q.totalAmount,
        budget: q.totalAmount,
        description: q.notes || prev.description
      }));
    } else {
      setFormData((prev) => ({ ...prev, quotationId: '' }));
    }
  };

  const handleMemberToggle = (empId) => {
    setFormData((prev) => {
      const exists = prev.selectedMemberIds.includes(empId);
      return {
        ...prev,
        selectedMemberIds: exists
          ? prev.selectedMemberIds.filter((id) => id !== empId)
          : [...prev.selectedMemberIds, empId]
      };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.clientId) {
      alert('Project name and valid client are required.');
      return;
    }

    try {
      await createProject({
        name: formData.name.trim(),
        description: formData.description || null,
        type: formData.type,
        priority: formData.priority,
        clientId: formData.clientId,
        quotationId: formData.quotationId || undefined,
        projectManagerId: formData.projectManagerId || undefined,
        totalValue: formData.totalValue ? parseFloat(formData.totalValue) : undefined,
        budget: formData.budget ? parseFloat(formData.budget) : undefined,
        startDate: formData.startDate || undefined,
        endDate: formData.endDate || undefined,
        members: formData.selectedMemberIds
      });

      router.push(projectsListHref);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to create project');
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-12 px-2 sm:px-4">
      {/* Top Header & Breadcrumb */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <div className="flex items-center gap-2 text-xs text-[#6A00F4] font-semibold mb-1">
            <Sparkles className="w-4 h-4" />
            <span>Workspace Project Provisioning</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Create New Project
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Initialize an active client project workspace bound to approved quotes, timeline milestones, and designated teams.
          </p>
        </div>

        <Link
          href={projectsListHref}
          className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-[#6A00F4] hover:text-white transition-all shadow-xs self-start sm:self-auto"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Projects</span>
        </Link>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6 text-xs">
        {/* SECTION 1: Client & Commercial Binding */}
        <div className="p-6 rounded-2xl bg-white dark:bg-[#14132B] border border-slate-200 dark:border-[#262447] shadow-xs space-y-5 transition-all">
          <div className="flex items-center gap-2.5 pb-2 border-b border-slate-100 dark:border-[#262447]">
            <div className="w-8 h-8 rounded-xl bg-[#F2EAFE] dark:bg-[#20183B] text-[#6A00F4] flex items-center justify-center font-bold">
              <Building2 className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">Section 1: Client &amp; Commercial Binding</h2>
              <p className="text-[11px] text-slate-400">Map the client account and link accepted sales quotations</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <CustomSelect
              label="Client Account"
              required
              searchable
              value={formData.clientId}
              onChange={(val) => setFormData({ ...formData, clientId: val })}
              options={clientOptions}
              placeholder="Select Client Account..."
            />

            <CustomSelect
              label="Approved Quotation (Optional Link)"
              searchable
              value={formData.quotationId}
              onChange={handleQuotationChange}
              options={quotationOptions}
              placeholder="-- Manual Creation (No Quote) --"
            />
          </div>
        </div>

        {/* SECTION 2: Project Specifications */}
        <div className="p-6 rounded-2xl bg-white dark:bg-[#14132B] border border-slate-200 dark:border-[#262447] shadow-xs space-y-5 transition-all">
          <div className="flex items-center gap-2.5 pb-2 border-b border-slate-100 dark:border-[#262447]">
            <div className="w-8 h-8 rounded-xl bg-[#F2EAFE] dark:bg-[#20183B] text-[#6A00F4] flex items-center justify-center font-bold">
              <Layers className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">Section 2: Project Specifications</h2>
              <p className="text-[11px] text-slate-400">Core deliverables, execution method, and delivery priority</p>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Project Name <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Acme Corp – Fullstack E-Commerce Replatforming"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-3.5 h-[44px] text-xs rounded-xl border border-slate-200 dark:border-[#262447] bg-slate-50/50 dark:bg-[#1A1835] text-slate-900 dark:text-white placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-[#6A00F4]/20 focus:border-[#6A00F4] transition"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <CustomSelect
                label="Contract / Delivery Type"
                value={formData.type}
                onChange={(val) => setFormData({ ...formData, type: val })}
                options={CONTRACT_TYPE_OPTIONS}
              />

              <CustomSelect
                label="Execution Priority"
                value={formData.priority}
                onChange={(val) => setFormData({ ...formData, priority: val })}
                options={PRIORITY_OPTIONS}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Project Scope &amp; Objectives
              </label>
              <textarea
                rows={3}
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Technical objectives, deliverables, architecture stack, client success criteria..."
                className="w-full p-3.5 text-xs rounded-xl border border-slate-200 dark:border-[#262447] bg-slate-50/50 dark:bg-[#1A1835] text-slate-900 dark:text-white placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-[#6A00F4]/20 focus:border-[#6A00F4] transition"
              />
            </div>
          </div>
        </div>

        {/* SECTION 3: Financial Value & Timeline Schedule */}
        <div className="p-6 rounded-2xl bg-white dark:bg-[#14132B] border border-slate-200 dark:border-[#262447] shadow-xs space-y-5 transition-all">
          <div className="flex items-center gap-2.5 pb-2 border-b border-slate-100 dark:border-[#262447]">
            <div className="w-8 h-8 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 flex items-center justify-center font-bold">
              <Calendar className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                {isTl ? 'Section 3: Project Timeline Schedule' : 'Section 3: Financial Value & Timeline Schedule'}
              </h2>
              <p className="text-[11px] text-slate-400">
                {isTl ? 'Establish project execution dates and delivery windows' : 'Budget constraints, contract values, and project milestone window'}
              </p>
            </div>
          </div>

          <div className={`grid grid-cols-1 ${isTl ? 'sm:grid-cols-2' : 'sm:grid-cols-2 lg:grid-cols-4'} gap-4`}>
            {/* Price amounts hidden for Team Leader */}
            {!isTl && (
              <>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Total Contract Value (₹)
                  </label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-3 text-slate-400 font-bold">₹</span>
                    <input
                      type="number"
                      step="0.01"
                      placeholder="100000"
                      value={formData.totalValue}
                      onChange={(e) => setFormData({ ...formData, totalValue: e.target.value })}
                      className="w-full pl-8 pr-3.5 h-[44px] text-xs rounded-xl border border-slate-200 dark:border-[#262447] bg-slate-50/50 dark:bg-[#1A1835] text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-[#6A00F4]/20 focus:border-[#6A00F4] transition"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Budget Allocation (₹)
                  </label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-3 text-slate-400 font-bold">₹</span>
                    <input
                      type="number"
                      step="0.01"
                      placeholder="85000"
                      value={formData.budget}
                      onChange={(e) => setFormData({ ...formData, budget: e.target.value })}
                      className="w-full pl-8 pr-3.5 h-[44px] text-xs rounded-xl border border-slate-200 dark:border-[#262447] bg-slate-50/50 dark:bg-[#1A1835] text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-[#6A00F4]/20 focus:border-[#6A00F4] transition"
                    />
                  </div>
                </div>
              </>
            )}

            <div>
              <DatePicker
                label="Kickoff / Start Date"
                value={formData.startDate}
                onChange={(val) => setFormData({ ...formData, startDate: val })}
              />
            </div>

            <div>
              <DatePicker
                label="Target End Date"
                value={formData.endDate}
                onChange={(val) => setFormData({ ...formData, endDate: val })}
              />
            </div>
          </div>
        </div>

        {/* SECTION 4: Team Allocation */}
        <div className="p-6 rounded-2xl bg-white dark:bg-[#14132B] border border-slate-200 dark:border-[#262447] shadow-xs space-y-5 transition-all">
          <div className="flex items-center gap-2.5 pb-2 border-b border-slate-100 dark:border-[#262447]">
            <div className="w-8 h-8 rounded-xl bg-blue-50 dark:bg-blue-950/40 text-blue-600 flex items-center justify-center font-bold">
              <Users className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">Section 4: Team &amp; Leadership Assignments</h2>
              <p className="text-[11px] text-slate-400">Designate the managing authority and assign team member contributors</p>
            </div>
          </div>

          <div className="space-y-5">
            <CustomSelect
              label={leaderLabel}
              searchable
              value={formData.projectManagerId}
              onChange={(val) => setFormData({ ...formData, projectManagerId: val })}
              options={pmOptions}
              placeholder={leaderPlaceholder}
            />

            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Team Members Allocation ({formData.selectedMemberIds.length} Selected)
                </label>
                {formData.selectedMemberIds.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setFormData((prev) => ({ ...prev, selectedMemberIds: [] }))}
                    className="text-[11px] text-rose-500 hover:underline cursor-pointer"
                  >
                    Clear selection
                  </button>
                )}
              </div>

              {employees.length === 0 ? (
                <div className="p-6 rounded-xl border border-dashed border-slate-200 dark:border-[#262447] text-center text-slate-400 text-xs">
                  No employee records available for team allocation.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {employees.map((emp) => {
                    const isSelected = formData.selectedMemberIds.includes(emp.id);
                    return (
                      <div
                        key={emp.id}
                        onClick={() => handleMemberToggle(emp.id)}
                        className={`p-3 rounded-xl border cursor-pointer select-none text-xs flex items-center justify-between transition-all duration-150 ${
                          isSelected
                            ? 'bg-[#F2EAFE] dark:bg-[#23173F] border-[#6A00F4] text-[#6A00F4] shadow-xs'
                            : 'bg-slate-50/60 dark:bg-[#1A1835] border-slate-200 dark:border-[#262447] text-slate-800 dark:text-slate-200 hover:bg-slate-100/80 dark:hover:bg-[#201c40]'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className={`w-7 h-7 rounded-lg flex items-center justify-center font-bold text-[11px] shrink-0 ${
                            isSelected ? 'bg-[#6A00F4] text-white' : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                          }`}>
                            {(emp.user?.firstName?.[0] || 'E').toUpperCase()}
                          </div>
                          <div className="truncate">
                            <div className="font-semibold truncate">
                              {emp.user?.firstName} {emp.user?.lastName}
                            </div>
                            <div className="text-[10px] text-slate-400 font-mono">
                              {emp.employeeCode} &bull; {emp.designation?.title || 'Staff'}
                            </div>
                          </div>
                        </div>

                        <div className={`w-4 h-4 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                          isSelected ? 'bg-[#6A00F4] border-[#6A00F4] text-white' : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900'
                        }`}>
                          {isSelected && <CheckCircle2 className="w-3.5 h-3.5" />}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Form Actions & Submission Bar */}
        <div className="sticky bottom-4 z-20 p-4 rounded-2xl bg-white/95 dark:bg-[#14132B]/95 backdrop-blur-md border border-slate-200 dark:border-[#262447] shadow-xl flex items-center justify-between gap-3">
          <Link
            href={projectsListHref}
            className="px-5 py-2.5 rounded-xl border border-slate-200 dark:border-[#262447] text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 font-semibold transition"
          >
            Cancel
          </Link>

          <button
            type="submit"
            disabled={isCreatingProject}
            className="px-6 py-2.5 rounded-xl bg-linear-to-r from-[#6A00F4] to-[#5400C7] hover:from-[#5400C7] hover:to-[#400099] text-white font-semibold flex items-center gap-2 shadow-lg shadow-[#6A00F4]/25 transition cursor-pointer disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{isCreatingProject ? 'Initializing Workspace...' : 'Initialize & Launch Project'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
