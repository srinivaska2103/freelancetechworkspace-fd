'use client';

import { useState } from 'react';
import { useQuotations } from '@/features/quotations/hooks/useQuotations';
import { useCrm } from '@/features/crm/hooks/useCrm';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { extractCompanySlugFromPath } from '@/utils/companyHelper';
import {
  FileText,
  Plus,
  Search,
  Filter,
  Download,
  Mail,
  Copy,
  FolderKanban,
  CheckCircle2,
  XCircle,
  Clock,
  Send,
  AlertCircle,
  MoreVertical,
  Printer
} from 'lucide-react';
import { Modal } from '@/components/modals/Modal';
import { CustomSelect } from '@/components/ui/CustomSelect';
import { DatePicker } from '@/components/ui/DatePicker';
import { confirmModal } from '@/components/common/ConfirmDialog';
import { toast } from '@/components/common/Toast';

export default function QuotationsListPage() {
  const pathname = usePathname();
  const companySlug = extractCompanySlugFromPath(pathname);
  const isCeo = pathname?.includes('/ceo');
  const isAdmin = pathname?.includes('/admin');
  const isFinance = pathname?.includes('/finance');
  const isHr = pathname?.includes('/hr');
  const isPm = pathname?.includes('/project-manager');
  const isTeamLeader = pathname?.includes('/team-leader');

  const roleBase = isCeo
    ? 'ceo'
    : isAdmin
    ? 'admin'
    : isFinance
    ? 'finance'
    : isHr
    ? 'hr'
    : isPm
    ? 'project-manager'
    : isTeamLeader
    ? 'team-leader'
    : 'ceo';

  const newQuotationUrl = companySlug
    ? `/${companySlug}/${roleBase}/quotations/new`
    : `/${roleBase}/quotations/new`;

  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');

  const {
    quotations,
    pagination,
    stats,
    isQuotationListLoading,
    isStatsLoading,
    refetchQuotations,
    refetchStats,
    updateStatus,
    isUpdatingStatus,
    sendEmail,
    isSendingEmail,
    convertToProject,
    isConvertingToProject,
    duplicateQuotation,
    isDuplicating
  } = useQuotations({ page, limit: 10, search, status });

  const { employees } = useCrm();

  // Modals
  const [activeQuote, setActiveQuote] = useState(null);
  const [isDecisionModal, setIsDecisionModal] = useState(false);
  const [decisionStatus, setDecisionStatus] = useState('ACCEPTED');
  const [decisionNotes, setDecisionNotes] = useState('');

  const [isConvertModal, setIsConvertModal] = useState(false);
  const [projectName, setProjectName] = useState('');
  const [selectedPmId, setSelectedPmId] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [projectDesc, setProjectDesc] = useState('');

  // Handlers
  const handleSendEmail = async (id, quoteNo) => {
    const confirmed = await confirmModal(`Send official quotation ${quoteNo} to client via email?`, {
      title: 'Email Quotation to Client',
      confirmText: 'Yes, Send Email'
    });
    if (!confirmed) return;
    try {
      await sendEmail(id);
      toast.success('Quotation emailed successfully.');
      refetchQuotations();
      refetchStats();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send quotation email');
    }
  };

  const handleStatusSubmit = async (e) => {
    e.preventDefault();
    if (!activeQuote) return;
    try {
      await updateStatus({ id: activeQuote.id, status: decisionStatus, notes: decisionNotes });
      setIsDecisionModal(false);
      setActiveQuote(null);
      setDecisionNotes('');
      refetchQuotations();
      refetchStats();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update quotation status');
    }
  };

  const handleConvertToProject = async (e) => {
    e.preventDefault();
    if (!activeQuote) return;
    try {
      await convertToProject({
        id: activeQuote.id,
        projectData: {
          name: projectName || `${activeQuote.client?.companyName} - Project`,
          projectManagerId: selectedPmId || undefined,
          startDate: startDate || undefined,
          endDate: endDate || undefined,
          description: projectDesc || undefined
        }
      });
      alert('Approved quotation successfully converted into active project.');
      setIsConvertModal(false);
      setActiveQuote(null);
      refetchQuotations();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to convert quotation to project');
    }
  };

  const handleDuplicate = async (id, quoteNo) => {
    const confirmed = await confirmModal(`Create a duplicated/revised quotation from ${quoteNo}?`, {
      title: 'Duplicate Quotation',
      confirmText: 'Yes, Duplicate'
    });
    if (!confirmed) return;
    try {
      await duplicateQuotation(id);
      toast.success('Quotation duplicated successfully.');
      refetchQuotations();
      refetchStats();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to duplicate quotation');
    }
  };

  const getStatusBadge = (s) => {
    const config = {
      DRAFT: { label: 'Draft', bg: 'bg-slate-50 text-slate-700 border-slate-200' },
      SENT: { label: 'Sent to Client', bg: 'bg-[#F2EAFE] text-[#5400C7] border-[#E9D5FF]' },
      ACCEPTED: { label: 'Approved', bg: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
      REJECTED: { label: 'Rejected', bg: 'bg-rose-50 text-rose-700 border-rose-200' },
      EXPIRED: { label: 'Expired', bg: 'bg-amber-50 text-amber-700 border-amber-200' }
    };
    const c = config[s] || { label: s, bg: 'bg-slate-50 text-slate-700 border-slate-200' };
    return (
      <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${c.bg}`}>
        {c.label}
      </span>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-[#111827]">Quotation Management</h1>
          <p className="text-xs text-[#64748B] mt-0.5">
            Draft itemized proposals with 18% GST tax calculation, client approvals, and project conversions.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <Link
            href={newQuotationUrl}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[12px] bg-[#2563EB] hover:bg-[#5400C7] text-white text-xs font-semibold shadow-md shadow-[#6A00F4]/20 transition"
          >
            <Plus className="w-4 h-4" />
            <span>Create Quotation</span>
          </Link>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-3">
        <div className="p-3.5 rounded-[14px] bg-white border border-[#E2E8F0] shadow-xs">
          <span className="text-[10px] font-medium text-[#64748B]">Total</span>
          <div className="text-lg font-bold text-[#111827] mt-1">{stats.total || 0}</div>
        </div>
        <div className="p-3.5 rounded-[14px] bg-white border border-[#E2E8F0] shadow-xs">
          <span className="text-[10px] font-medium text-[#64748B]">Drafts</span>
          <div className="text-lg font-bold text-[#64748B] mt-1">{stats.draft || 0}</div>
        </div>
        <div className="p-3.5 rounded-[14px] bg-white border border-[#E2E8F0] shadow-xs">
          <span className="text-[10px] font-medium text-[#64748B]">Sent</span>
          <div className="text-lg font-bold text-[#6A00F4] mt-1">{stats.sent || 0}</div>
        </div>
        <div className="p-3.5 rounded-[14px] bg-white border border-[#E2E8F0] shadow-xs">
          <span className="text-[10px] font-medium text-[#64748B]">Approved</span>
          <div className="text-lg font-bold text-emerald-600 mt-1">{stats.approved || 0}</div>
        </div>
        <div className="p-3.5 rounded-[14px] bg-white border border-[#E2E8F0] shadow-xs">
          <span className="text-[10px] font-medium text-[#64748B]">Rejected</span>
          <div className="text-lg font-bold text-rose-600 mt-1">{stats.rejected || 0}</div>
        </div>
        <div className="p-3.5 rounded-[14px] bg-white border border-[#E2E8F0] shadow-xs">
          <span className="text-[10px] font-medium text-[#64748B]">Expired</span>
          <div className="text-lg font-bold text-amber-600 mt-1">{stats.expired || 0}</div>
        </div>
        <div className="p-3.5 rounded-[14px] bg-white border border-[#E2E8F0] shadow-xs">
          <span className="text-[10px] font-medium text-[#64748B]">Total Quoted</span>
          <div className="text-sm font-bold text-[#111827] mt-1 truncate">
            ₹ {(stats.totalQuotedValue || 0).toLocaleString('en-IN')}
          </div>
        </div>
        <div className="p-3.5 rounded-[14px] bg-white border border-[#E2E8F0] shadow-xs">
          <span className="text-[10px] font-medium text-emerald-600">Total Approved</span>
          <div className="text-sm font-bold text-emerald-600 mt-1 truncate">
            ₹ {(stats.totalApprovedValue || 0).toLocaleString('en-IN')}
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="p-4 rounded-[16px] bg-white border border-[#E2E8F0] shadow-xs flex flex-col sm:flex-row gap-3 items-center justify-between">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search quotation number, client or lead..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="w-full pl-9 pr-3.5 py-2 text-xs rounded-[10px] border border-[#E2E8F0] bg-[#F8FAFC] text-[#111827] focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:bg-white transition"
          />
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          <CustomSelect
            value={status}
            onChange={(val) => {
              setStatus(val);
              setPage(1);
            }}
            placeholder="All Statuses"
            className="w-full sm:w-44"
            options={[
              { value: '', label: 'All Statuses' },
              { value: 'DRAFT', label: 'Draft' },
              { value: 'SENT', label: 'Sent' },
              { value: 'ACCEPTED', label: 'Approved (Accepted)' },
              { value: 'REJECTED', label: 'Rejected' },
              { value: 'EXPIRED', label: 'Expired' }
            ]}
          />
        </div>
      </div>

      {/* Quotations Table */}
      <div className="rounded-[16px] bg-white border border-[#E2E8F0] shadow-xs overflow-hidden">
        {isQuotationListLoading ? (
          <div className="py-16 text-center text-xs text-[#64748B]">Loading quotations...</div>
        ) : quotations.length === 0 ? (
          <div className="py-16 text-center text-xs text-[#64748B]">No quotations match your criteria.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="text-[11px] font-semibold text-[#64748B] bg-[#F8FAFC] border-b border-[#E2E8F0]">
                <tr>
                  <th className="py-3 px-4">Quotation No</th>
                  <th className="py-3 px-4">Client / Prospect</th>
                  <th className="py-3 px-4">Issue &amp; Expiry Date</th>
                  <th className="py-3 px-4">Subtotal</th>
                  <th className="py-3 px-4">GST (18%)</th>
                  <th className="py-3 px-4">Grand Total</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {quotations.map((q) => (
                  <tr key={q.id} className="hover:bg-[#F8FAFC] transition">
                    <td className="py-3 px-4">
                      <span className="font-bold text-[#111827]">{q.quotationNo}</span>
                      <span className="text-[10px] text-[#64748B] block">
                        {q._count?.items || 1} line item(s)
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      {q.client ? (
                        <div>
                          <div className="font-semibold text-[#111827]">{q.client.companyName}</div>
                          <div className="text-[10px] text-[#64748B] font-mono">{q.client.clientCode}</div>
                        </div>
                      ) : q.lead ? (
                        <div>
                          <div className="font-semibold text-[#111827]">{q.lead.title}</div>
                          <div className="text-[10px] text-[#64748B]">Lead: {q.lead.contactName}</div>
                        </div>
                      ) : (
                        <span className="text-[#94A3B8]">Direct Proposal</span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-[11px]">
                      <div>Issued: {new Date(q.createdAt).toLocaleDateString()}</div>
                      <div className="text-[#64748B]">
                        Valid till: {new Date(q.expiryDate).toLocaleDateString()}
                      </div>
                    </td>
                    <td className="py-3 px-4 font-mono">
                      ₹ {parseFloat(q.subtotal || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="py-3 px-4 font-mono text-[#64748B]">
                      ₹ {parseFloat(q.taxAmount || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="py-3 px-4 font-bold font-mono text-[#111827]">
                      ₹ {parseFloat(q.totalAmount || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="py-3 px-4">{getStatusBadge(q.status)}</td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {/* PDF Download Link */}
                        {q.pdfUrl && (
                          <a
                            href={`http://localhost:5000${q.pdfUrl}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-1 text-[#64748B] hover:text-[#2563EB] transition"
                            title="Download PDF"
                          >
                            <Download className="w-3.5 h-3.5" />
                          </a>
                        )}

                        {/* Send Email */}
                        <button
                          onClick={() => handleSendEmail(q.id, q.quotationNo)}
                          disabled={isSendingEmail}
                          className="p-1 text-[#64748B] hover:text-[#2563EB] transition"
                          title="Send Email to Client"
                        >
                          <Mail className="w-3.5 h-3.5" />
                        </button>

                        {/* Duplicate */}
                        <button
                          onClick={() => handleDuplicate(q.id, q.quotationNo)}
                          disabled={isDuplicating}
                          className="p-1 text-[#64748B] hover:text-slate-800 transition"
                          title="Duplicate Quotation"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>

                        {/* Approve / Reject Decision */}
                        {q.status !== 'ACCEPTED' && (
                          <button
                            onClick={() => {
                              setActiveQuote(q);
                              setIsDecisionModal(true);
                            }}
                            className="text-[11px] font-semibold text-[#2563EB] hover:underline"
                            title="Record Decision"
                          >
                            Status
                          </button>
                        )}

                        {/* Convert to Project */}
                        {q.status === 'ACCEPTED' && (
                          <button
                            onClick={() => {
                              setActiveQuote(q);
                              setProjectName(`${q.client?.companyName || 'Client'} - Implementation`);
                              setIsConvertModal(true);
                            }}
                            className="px-2 py-0.5 rounded-[8px] bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-semibold hover:bg-emerald-100 transition"
                          >
                            Convert to Project
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Pagination */}
      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-between text-xs text-[#64748B]">
          <span>
            Showing page {pagination.page} of {pagination.totalPages} ({pagination.total} records)
          </span>
          <div className="flex items-center gap-1.5">
            <button
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="px-3 py-1.5 rounded-[8px] bg-white border border-[#E2E8F0] disabled:opacity-50 cursor-pointer"
            >
              Previous
            </button>
            <button
              disabled={page >= pagination.totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="px-3 py-1.5 rounded-[8px] bg-white border border-[#E2E8F0] disabled:opacity-50 cursor-pointer"
            >
              Next
            </button>
          </div>
        </div>
      )}

      {/* Decision Modal */}
      {isDecisionModal && (
        <Modal
          title={`Update Status – ${activeQuote?.quotationNo}`}
          isOpen={isDecisionModal}
          onClose={() => setIsDecisionModal(false)}
        >
          <form onSubmit={handleStatusSubmit} className="space-y-4 text-xs">
            <div>
              <label className="block font-semibold text-[#111827] mb-1">Select Status</label>
              <CustomSelect
                value={decisionStatus}
                onChange={(val) => setDecisionStatus(val)}
                options={[
                  { value: 'ACCEPTED', label: 'Approved / Accepted' },
                  { value: 'REJECTED', label: 'Rejected' },
                  { value: 'SENT', label: 'Mark as Sent' }
                ]}
                placeholder="Select Decision Status"
              />
            </div>

            <div>
              <label className="block font-semibold text-[#111827] mb-1">Decision Notes / Justification</label>
              <textarea
                rows={3}
                value={decisionNotes}
                onChange={(e) => setDecisionNotes(e.target.value)}
                placeholder="Reasoning, client comments, scope adjustments..."
                className="w-full p-2.5 rounded-[10px] border border-[#E2E8F0] bg-[#F8FAFC] text-[#111827]"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsDecisionModal(false)}
                className="px-3 py-2 rounded-[10px] border border-[#E2E8F0] text-[#64748B]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isUpdatingStatus}
                className="px-4 py-2 rounded-[10px] bg-[#2563EB] text-white font-semibold disabled:opacity-50"
              >
                {isUpdatingStatus ? 'Updating...' : 'Save Decision'}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* Convert to Project Modal */}
      {isConvertModal && (
        <Modal
          title={`Convert Quotation to Project – ${activeQuote?.quotationNo}`}
          isOpen={isConvertModal}
          onClose={() => setIsConvertModal(false)}
        >
          <form onSubmit={handleConvertToProject} className="space-y-4 text-xs">
            <div className="p-3 rounded-[10px] bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] leading-relaxed">
              Approved value of <strong>₹ {parseFloat(activeQuote?.totalAmount || 0).toLocaleString('en-IN')}</strong> will be transferred as the official project budget in PostgreSQL.
            </div>

            <div>
              <label className="block font-semibold text-[#111827] mb-1">Project Name</label>
              <input
                type="text"
                required
                value={projectName}
                onChange={(e) => setProjectName(e.target.value)}
                className="w-full p-2.5 rounded-[10px] border border-[#E2E8F0] bg-[#F8FAFC] text-[#111827]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <CustomSelect
                label="Project Manager"
                value={selectedPmId}
                onChange={(val) => setSelectedPmId(val)}
                placeholder="-- Choose PM --"
                options={[
                  { value: '', label: '-- Choose PM --' },
                  ...employees.map((emp) => ({
                    value: emp.id,
                    label: `${emp.user?.firstName || ''} ${emp.user?.lastName || ''} (${emp.employeeCode || 'EMP'})`
                  }))
                ]}
              />

              <DatePicker
                label="Target End Date"
                value={endDate}
                onChange={(val) => setEndDate(val)}
              />
            </div>

            <div>
              <label className="block font-semibold text-[#111827] mb-1">Project Description &amp; Scope</label>
              <textarea
                rows={3}
                value={projectDesc}
                onChange={(e) => setProjectDesc(e.target.value)}
                placeholder="Transferred scope items..."
                className="w-full p-2.5 rounded-[10px] border border-[#E2E8F0] bg-[#F8FAFC] text-[#111827]"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsConvertModal(false)}
                className="px-3 py-2 rounded-[10px] border border-[#E2E8F0] text-[#64748B]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isConvertingToProject}
                className="px-4 py-2 rounded-[10px] bg-emerald-600 text-white font-semibold disabled:opacity-50"
              >
                {isConvertingToProject ? 'Converting...' : 'Create Active Project'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
