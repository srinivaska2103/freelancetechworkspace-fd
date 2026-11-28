'use client';

import { useState } from 'react';
import { useCreditNotes } from '@/features/accounting/hooks/useAccounting';
import { RotateCcw, Search, RefreshCw, FileText, Download } from 'lucide-react';
import Link from 'next/link';

export default function CreditNotesPage() {
  const [page, setPage] = useState(1);
  const { data, isLoading, refetch, isFetching } = useCreditNotes({ page, limit: 10 });

  const creditNotes = data?.data || [];
  const pagination = data?.pagination || {};

  const formatINR = (val) =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 2
    }).format(val || 0);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Credit Notes & Adjustments
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Audited financial adjustments applied to issued invoices without altering original transactional records.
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
        </div>
      </div>

      {/* Credit Notes Table */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                <th className="py-3 px-4">Credit Note No</th>
                <th className="py-3 px-4">Target Invoice</th>
                <th className="py-3 px-4">Client</th>
                <th className="py-3 px-4">Reason</th>
                <th className="py-3 px-4 text-right">Adjustment Amount</th>
                <th className="py-3 px-4">Issued By</th>
                <th className="py-3 px-4">Created Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-xs text-slate-700 dark:text-slate-300">
              {isLoading ? (
                <tr>
                  <td colSpan="7" className="py-12 text-center text-slate-400">
                    Loading credit notes...
                  </td>
                </tr>
              ) : creditNotes.length === 0 ? (
                <tr>
                  <td colSpan="7" className="py-12 text-center text-slate-400">
                    No credit notes recorded yet. Credit notes can be issued against issued invoices from the Invoices table.
                  </td>
                </tr>
              ) : (
                creditNotes.map((cn) => (
                  <tr key={cn.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition">
                    <td className="py-3 px-4 font-mono font-bold text-[#6A00F4]">
                      {cn.creditNoteNo}
                    </td>
                    <td className="py-3 px-4 font-mono text-slate-700 dark:text-slate-300">
                      {cn.invoice?.invoiceNo}
                    </td>
                    <td className="py-3 px-4 font-semibold text-slate-900 dark:text-white">
                      {cn.invoice?.client?.companyName}
                    </td>
                    <td className="py-3 px-4 text-slate-600 dark:text-slate-400 max-w-xs truncate">
                      {cn.reason}
                    </td>
                    <td className="py-3 px-4 text-right font-bold text-amber-600">
                      - {formatINR(cn.amount)}
                    </td>
                    <td className="py-3 px-4 text-slate-500">
                      {cn.issuedBy ? `${cn.issuedBy.firstName} ${cn.issuedBy.lastName}` : 'System Admin'}
                    </td>
                    <td className="py-3 px-4 text-slate-500">
                      {new Date(cn.createdAt).toLocaleDateString('en-IN')}
                    </td>
                  </tr>
                ))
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
    </div>
  );
}

