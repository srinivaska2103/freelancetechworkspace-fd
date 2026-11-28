'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  FileText, 
  Plus, 
  Trash2, 
  Download, 
  Play, 
  Layers, 
  AlertCircle,
  CheckCircle2,
  Filter,
  X,
  Users,
  FolderKanban,
  CreditCard,
  Receipt,
  IndianRupee,
  UserCheck,
  ChevronDown,
  Check,
  Sparkles
} from 'lucide-react';
import { reportService } from '@/features/reports/services/report.service';
import { Spinner } from '@/components/common/Feedback';

const CATEGORIES = [
  { value: 'CLIENTS', label: 'Clients & Accounts', desc: 'Customer directory, contact profiles & lead records', icon: Users, color: 'text-blue-600 bg-blue-50 border-blue-200' },
  { value: 'PROJECTS', label: 'Projects & Milestones', desc: 'Active builds, delivery squads & timeline tracking', icon: FolderKanban, color: 'text-indigo-600 bg-indigo-50 border-indigo-200' },
  { value: 'PAYMENTS', label: 'Payments & Receipts', desc: 'Client cash inflows, advance tokens & settlements', icon: CreditCard, color: 'text-emerald-600 bg-emerald-50 border-emerald-200' },
  { value: 'INVOICES', label: 'Invoices & Billing', desc: 'Issued tax invoices, billed amounts & receivables', icon: Receipt, color: 'text-amber-600 bg-amber-50 border-amber-200' },
  { value: 'EXPENSES', label: 'Corporate Expenses', desc: 'Employee claims, disbursements & project expenditures', icon: IndianRupee, color: 'text-rose-600 bg-rose-50 border-rose-200' },
  { value: 'EMPLOYEES', label: 'Workforce & Staff', desc: 'Staff directory, payroll bands & team allocations', icon: UserCheck, color: 'text-purple-600 bg-purple-50 border-purple-200' }
];

export default function CustomReportsPage() {
  const queryClient = useQueryClient();
  const [showModal, setShowModal] = useState(false);
  const [categoryDropdownOpen, setCategoryDropdownOpen] = useState(false);
  const [previewData, setPreviewData] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    category: 'CLIENTS',
    description: '',
    config: {
      dateRange: 'ALL_TIME',
      sortBy: 'createdAt',
      sortOrder: 'desc'
    }
  });
  const [errorMsg, setErrorMsg] = useState('');

  const { data: reports = [], isLoading } = useQuery({
    queryKey: ['reports-custom'],
    queryFn: () => reportService.listCustom()
  });

  const createMutation = useMutation({
    mutationFn: (data) => reportService.createCustom(data),
    onSuccess: () => {
      queryClient.invalidateQueries(['reports-custom']);
      setShowModal(false);
      setFormData({
        title: '',
        category: 'CLIENTS',
        description: '',
        config: { dateRange: 'ALL_TIME', sortBy: 'createdAt', sortOrder: 'desc' }
      });
      setErrorMsg('');
    },
    onError: (err) => {
      setErrorMsg(err.response?.data?.message || err.message || 'Failed to create report template');
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => reportService.deleteCustom(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['reports-custom']);
    }
  });

  const handleRunReport = async (report) => {
    // Fetch live data based on category
    let res = null;
    if (report.category === 'CLIENTS') res = await reportService.getClients();
    else if (report.category === 'PROJECTS') res = await reportService.getProjects();
    else if (report.category === 'PAYMENTS') res = await reportService.getRevenue();
    else if (report.category === 'EXPENSES') res = await reportService.getExpenses();
    else if (report.category === 'EMPLOYEES') res = await reportService.getEmployees();
    setPreviewData({ report, data: res });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.title.trim()) {
      setErrorMsg('Report title is required');
      return;
    }
    createMutation.mutate(formData);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Custom Report Generator</h1>
          <p className="text-xs text-slate-500 mt-1">
            Build, save, and execute tailored data queries across operational and financial entities.
          </p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="inline-flex items-center gap-2 px-4 py-2 bg-[#6A00F4] hover:bg-[#5400C7] text-white text-xs font-semibold rounded-xl shadow-xs transition-colors"
        >
          <Plus className="w-4 h-4" />
          Create Report Config
        </button>
      </div>

      {isLoading ? (
        <div className="flex justify-center p-12">
          <Spinner />
        </div>
      ) : reports.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
          <Layers className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-sm font-semibold text-slate-800">No Custom Reports Saved</h3>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            Design reusable analytical queries with custom filters, grouping, and metrics.
          </p>
          <button
            onClick={() => setShowModal(true)}
            className="mt-4 px-4 py-2 bg-[#6A00F4] text-white text-xs font-medium rounded-xl hover:bg-[#5400C7]"
          >
            Create First Report
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {reports.map((report) => (
            <div 
              key={report.id}
              className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col justify-between hover:border-blue-300 transition-all"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#F2EAFE] text-[#5400C7] border border-[#E9D5FF]">
                    {report.category}
                  </span>
                  <button
                    onClick={() => deleteMutation.mutate(report.id)}
                    className="text-slate-400 hover:text-rose-600 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <h3 className="text-base font-bold text-slate-900">{report.title}</h3>
                <p className="text-xs text-slate-500 mt-1 line-clamp-2">
                  {report.description || 'Pre-configured custom reporting view.'}
                </p>
              </div>

              <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between">
                <span className="text-[11px] text-slate-400">
                  {new Date(report.createdAt).toLocaleDateString('en-IN')}
                </span>
                <button
                  onClick={() => handleRunReport(report)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#F2EAFE] hover:bg-[#E9D5FF] text-[#5400C7] font-semibold rounded-xl text-xs transition-colors"
                >
                  <Play className="w-3.5 h-3.5 fill-blue-700" />
                  Run Report
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Preview Section */}
      {previewData && (
        <div className="bg-white rounded-2xl border border-[#E9D5FF] p-6 shadow-sm animate-in fade-in">
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#6A00F4] bg-[#F2EAFE] px-2 py-0.5 rounded">
                Live Query Result
              </span>
              <h3 className="text-base font-bold text-slate-900 mt-1">{previewData.report.title}</h3>
            </div>
            <button
              onClick={() => setPreviewData(null)}
              className="text-xs text-slate-500 hover:text-slate-900"
            >
              Close Result
            </button>
          </div>
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200/60 text-xs font-mono max-h-80 overflow-y-auto">
            <pre>{JSON.stringify(previewData.data, null, 2)}</pre>
          </div>
        </div>
      )}

      {/* Create Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-200/80 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#F2EAFE] border border-[#E9D5FF] flex items-center justify-center text-[#6A00F4]">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">Create Custom Report</h3>
                  <p className="text-xs text-slate-500">Set up parameters and data entity to inspect.</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setShowModal(false);
                  setCategoryDropdownOpen(false);
                }}
                className="w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {errorMsg && (
              <div className="mt-4 p-3 bg-red-50 border border-red-200 text-red-600 rounded-2xl text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4 mt-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Report Title <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Q4 Client Revenue Pipeline"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#6A00F4]/20 focus:border-[#6A00F4] outline-hidden transition-all text-slate-900 placeholder:text-slate-400"
                />
              </div>

              {/* Modern Interactive Dropdown for Data Category */}
              <div className="relative">
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Data Category <span className="text-rose-500">*</span>
                </label>
                
                {/* Trigger Button */}
                <button
                  type="button"
                  onClick={() => setCategoryDropdownOpen(!categoryDropdownOpen)}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 text-xs rounded-xl border bg-white transition-all text-left ${
                    categoryDropdownOpen
                      ? 'border-[#6A00F4] ring-2 ring-[#6A00F4]/20 shadow-xs'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  {(() => {
                    const sel = CATEGORIES.find(c => c.value === formData.category) || CATEGORIES[0];
                    const Icon = sel.icon;
                    return (
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 border ${sel.color}`}>
                          <Icon className="w-3.5 h-3.5" />
                        </div>
                        <div className="min-w-0">
                          <span className="font-bold text-slate-900 block truncate">{sel.label}</span>
                        </div>
                      </div>
                    );
                  })()}
                  <ChevronDown className={`w-4 h-4 text-slate-400 shrink-0 transition-transform duration-200 ${categoryDropdownOpen ? 'rotate-180 text-[#6A00F4]' : ''}`} />
                </button>

                {/* Dropdown Menu */}
                {categoryDropdownOpen && (
                  <>
                    <div 
                      className="fixed inset-0 z-40" 
                      onClick={() => setCategoryDropdownOpen(false)} 
                    />
                    <div className="absolute left-0 right-0 z-50 mt-1.5 p-1.5 bg-white rounded-2xl border border-slate-200 shadow-xl shadow-slate-900/10 max-h-64 overflow-y-auto animate-in fade-in zoom-in-95 duration-150 space-y-1">
                      {CATEGORIES.map((c) => {
                        const isSelected = formData.category === c.value;
                        const Icon = c.icon;
                        return (
                          <button
                            type="button"
                            key={c.value}
                            onClick={() => {
                              setFormData({ ...formData, category: c.value });
                              setCategoryDropdownOpen(false);
                            }}
                            className={`w-full flex items-center justify-between p-2.5 rounded-xl transition-all text-left group ${
                              isSelected
                                ? 'bg-[#F2EAFE] text-[#5400C7]'
                                : 'hover:bg-slate-50 text-slate-700'
                            }`}
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 border transition-transform group-hover:scale-105 ${c.color}`}>
                                <Icon className="w-4 h-4" />
                              </div>
                              <div className="min-w-0">
                                <div className="font-semibold text-xs text-slate-900 flex items-center gap-2">
                                  {c.label}
                                  <span className="text-[10px] font-mono px-1.5 py-0.2 bg-slate-100 text-slate-500 rounded border border-slate-200">
                                    {c.value}
                                  </span>
                                </div>
                                <div className="text-[11px] text-slate-400 truncate">{c.desc}</div>
                              </div>
                            </div>
                            {isSelected && (
                              <Check className="w-4 h-4 text-[#6A00F4] shrink-0 ml-2" />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Description</label>
                <textarea
                  rows="2"
                  placeholder="Purpose or target audience of this report..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-3.5 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#6A00F4]/20 focus:border-[#6A00F4] outline-hidden transition-all text-slate-900 placeholder:text-slate-400"
                ></textarea>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    setCategoryDropdownOpen(false);
                  }}
                  className="px-4 py-2 border border-slate-200 text-slate-600 rounded-xl text-xs font-semibold hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createMutation.isPending}
                  className="px-4 py-2 bg-[#6A00F4] hover:bg-[#5400C7] text-white rounded-xl text-xs font-semibold shadow-xs disabled:opacity-50 transition-colors flex items-center gap-1.5"
                >
                  {createMutation.isPending ? 'Saving...' : 'Save Configuration'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

