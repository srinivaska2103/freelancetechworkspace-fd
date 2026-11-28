'use client';

import { useState } from 'react';
import { useInvoices, useAccountingMutations } from '@/features/accounting/hooks/useAccounting';
import {
  Receipt,
  Plus,
  Search,
  Filter,
  Download,
  Send,
  Ban,
  CheckCircle2,
  RefreshCw,
  ExternalLink,
  ChevronRight,
  RotateCcw
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { extractCompanySlugFromPath } from '@/utils/companyHelper';
import { confirmModal } from '@/components/common/ConfirmDialog';
import { toast } from '@/components/common/Toast';

export default function InvoicesListPage() {
  const pathname = usePathname();
  const companySlug = extractCompanySlugFromPath(pathname) || 'freelance-tech';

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
    : 'finance';

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [page, setPage] = useState(1);
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [creditNoteModalOpen, setCreditNoteModalOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState('');
  const [creditNoteAmount, setCreditNoteAmount] = useState('');
  const [creditNoteReason, setCreditNoteReason] = useState('');

  const { data, isLoading, refetch, isFetching } = useInvoices({
    page,
    limit: 10,
    search,
    status: statusFilter
  });

  const {
    issueInvoiceMutation,
    cancelInvoiceMutation,
    createCreditNoteMutation
  } = useAccountingMutations();

  const invoices = data?.data || [];
  const pagination = data?.pagination || {};

  const formatINR = (val) =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 2
    }).format(val || 0);

  const getStatusBadge = (status) => {
    switch (status) {
      case 'PAID':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-400';
      case 'PARTIALLY_PAID':
        return 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/30 dark:text-amber-400';
      case 'SENT':
        return 'bg-[#F2EAFE] text-[#5400C7] border-[#E9D5FF] dark:bg-blue-950/30 dark:text-purple-400';
      case 'DRAFT':
        return 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300';
      case 'OVERDUE':
        return 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/30 dark:text-rose-400';
      case 'CANCELLED':
        return 'bg-gray-100 text-gray-500 border-gray-200 dark:bg-gray-800 dark:text-gray-400';
      default:
        return 'bg-slate-50 text-slate-700 border-slate-200';
    }
  };

  const handleIssue = async (id) => {
    const confirmed = await confirmModal('Issue this invoice now? The client will receive an official email notification.', {
      title: 'Issue Invoice',
      confirmText: 'Yes, Issue Invoice'
    });
    if (confirmed) {
      try {
        await issueInvoiceMutation.mutateAsync(id);
        toast.success('Invoice issued successfully.');
        refetch();
      } catch (err) {
        toast.error(err.response?.data?.message || err.message || 'Failed to issue invoice.');
      }
    }
  };

  const handleCancelSubmit = async (e) => {
    e.preventDefault();
    if (!selectedInvoice) return;
    await cancelInvoiceMutation.mutateAsync({
      id: selectedInvoice.id,
      reason: cancelReason
    });
    setCancelModalOpen(false);
    setSelectedInvoice(null);
    setCancelReason('');
    refetch();
  };

  const handleCreditNoteSubmit = async (e) => {
    e.preventDefault();
    if (!selectedInvoice) return;
    await createCreditNoteMutation.mutateAsync({
      invoiceId: selectedInvoice.id,
      amount: creditNoteAmount,
      reason: creditNoteReason
    });
    setCreditNoteModalOpen(false);
    setSelectedInvoice(null);
    setCreditNoteAmount('');
    setCreditNoteReason('');
    refetch();
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Tax Invoices & Accounts Receivable
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Generate GST-compliant tax invoices, track payment allocations, issue audited credit notes.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => refetch()}
            disabled={isFetching}
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 transition cursor-pointer shadow-xs"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isFetching ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>

          <Link
            href={`/${companySlug}/${roleBase}/invoices/new`}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl bg-[#6A00F4] hover:bg-[#5400C7] text-white shadow-md shadow-[#6A00F4]/20 transition cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Create Invoice</span>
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
            placeholder="Search by invoice number or client..."
            className="w-full pl-9 pr-4 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#6A00F4]"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 focus:outline-none cursor-pointer"
          >
            <option value="ALL">All Statuses</option>
            <option value="DRAFT">Draft</option>
            <option value="SENT">Sent / Issued</option>
            <option value="PARTIALLY_PAID">Partially Paid</option>
            <option value="PAID">Fully Paid</option>
            <option value="OVERDUE">Overdue</option>
            <option value="CANCELLED">Cancelled</option>
          </select>
        </div>
      </div>

      {/* Invoices Table */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                <th className="py-3 px-4">Invoice No</th>
                <th className="py-3 px-4">Client & Project</th>
                <th className="py-3 px-4">Issue Date</th>
                <th className="py-3 px-4">Due Date</th>
                <th className="py-3 px-4 text-right">Total Amount</th>
                <th className="py-3 px-4 text-right">Paid / Allocated</th>
                <th className="py-3 px-4 text-right">Balance Due</th>
                <th className="py-3 px-4 text-center">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-xs text-slate-700 dark:text-slate-300">
              {isLoading ? (
                <tr>
                  <td colSpan="9" className="py-12 text-center text-slate-400">
                    Loading invoices...
                  </td>
                </tr>
              ) : invoices.length === 0 ? (
                <tr>
                  <td colSpan="9" className="py-12 text-center text-slate-400">
                    No invoices found matching your criteria.
                  </td>
                </tr>
              ) : (
                invoices.map((inv) => {
                  const balanceDue = Math.max(
                    0,
                    parseFloat(inv.totalAmount || 0) -
                      parseFloat(inv.paidAmount || 0) -
                      parseFloat(inv.creditNoteAmount || 0)
                  );

                  return (
                    <tr key={inv.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition">
                      <td className="py-3 px-4 font-mono font-bold text-[#6A00F4]">
                        {inv.invoiceNo}
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-semibold text-slate-900 dark:text-white">
                          {inv.client?.companyName}
                        </div>
                        {inv.project && (
                          <div className="text-[11px] text-slate-400">
                            {inv.project.name} ({inv.project.projectCode})
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-4 text-slate-500">
                        {new Date(inv.issueDate).toLocaleDateString('en-IN')}
                      </td>
                      <td className="py-3 px-4 text-slate-500">
                        {new Date(inv.dueDate).toLocaleDateString('en-IN')}
                      </td>
                      <td className="py-3 px-4 text-right font-medium text-slate-900 dark:text-white">
                        {formatINR(inv.totalAmount)}
                      </td>
                      <td className="py-3 px-4 text-right text-emerald-600 font-medium">
                        {formatINR(inv.paidAmount)}
                      </td>
                      <td className="py-3 px-4 text-right font-bold text-slate-900 dark:text-white">
                        {formatINR(balanceDue)}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-semibold border ${getStatusBadge(
                            inv.status
                          )}`}
                        >
                          {inv.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {inv.status === 'DRAFT' && (
                            <button
                              onClick={() => handleIssue(inv.id)}
                              className="px-2 py-1 text-[11px] font-medium rounded-lg bg-[#F2EAFE] text-[#6A00F4] hover:bg-[#E9D5FF] transition cursor-pointer"
                              title="Issue Invoice"
                            >
                              Issue
                            </button>
                          )}

                          {inv.pdfUrl && (
                            <a
                              href={`http://localhost:5000${inv.pdfUrl}`}
                              target="_blank"
                              rel="noreferrer"
                              className="p-1.5 rounded-lg text-slate-500 hover:text-[#6A00F4] hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                              title="Download PDF"
                            >
                              <Download className="w-3.5 h-3.5" />
                            </a>
                          )}

                          {inv.status !== 'DRAFT' && inv.status !== 'CANCELLED' && (
                            <button
                              onClick={() => {
                                setSelectedInvoice(inv);
                                setCreditNoteModalOpen(true);
                              }}
                              className="p-1.5 rounded-lg text-slate-500 hover:text-amber-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                              title="Issue Credit Note"
                            >
                              <RotateCcw className="w-3.5 h-3.5" />
                            </button>
                          )}

                          {inv.status === 'DRAFT' && (
                            <button
                              onClick={() => {
                                setSelectedInvoice(inv);
                                setCancelModalOpen(true);
                              }}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition"
                              title="Cancel Invoice"
                            >
                              <Ban className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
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

      {/* Cancel Modal */}
      {cancelModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-xl space-y-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Cancel Invoice {selectedInvoice?.invoiceNo}
            </h3>
            <p className="text-xs text-slate-500">
              This invoice will be marked as cancelled in audit records.
            </p>
            <form onSubmit={handleCancelSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Cancellation Reason
                </label>
                <textarea
                  required
                  rows={3}
                  value={cancelReason}
                  onChange={(e) => setCancelReason(e.target.value)}
                  placeholder="Enter reason for audit logs..."
                  className="w-full p-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setCancelModalOpen(false)}
                  className="px-4 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600"
                >
                  Close
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs rounded-xl bg-rose-600 text-white font-semibold"
                >
                  Confirm Cancellation
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Credit Note Modal */}
      {creditNoteModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-xl space-y-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Issue Credit Note for {selectedInvoice?.invoiceNo}
            </h3>
            <p className="text-xs text-slate-500">
              Apply audited adjustment to reduce invoice balance without deleting or modifying the original invoice.
            </p>
            <form onSubmit={handleCreditNoteSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Credit Amount (₹)
                </label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={creditNoteAmount}
                  onChange={(e) => setCreditNoteAmount(e.target.value)}
                  placeholder="e.g. 5000"
                  className="w-full p-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Reason for Credit Note
                </label>
                <textarea
                  required
                  rows={3}
                  value={creditNoteReason}
                  onChange={(e) => setCreditNoteReason(e.target.value)}
                  placeholder="e.g. Service scope adjustment or customer rebate"
                  className="w-full p-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setCreditNoteModalOpen(false)}
                  className="px-4 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600"
                >
                  Close
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs rounded-xl bg-[#6A00F4] text-white font-semibold"
                >
                  Issue Credit Note
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

