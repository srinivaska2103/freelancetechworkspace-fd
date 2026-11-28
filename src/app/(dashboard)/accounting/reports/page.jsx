'use client';

import { useState } from 'react';
import { useAccountingOverview } from '@/features/accounting/hooks/useAccounting';
import {
  BarChart3,
  Download,
  Calendar,
  Filter,
  Receipt,
  FileCheck2,
  CreditCard,
  Building2,
  RefreshCw
} from 'lucide-react';

export default function AccountingReportsPage() {
  const { data: stats, isLoading, refetch, isFetching } = useAccountingOverview();
  const [reportType, setReportType] = useState('SUMMARY');

  const invoices = stats?.invoices || {};
  const financials = stats?.financials || {};
  const expenses = stats?.expenses || {};

  const formatINR = (val) =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 2
    }).format(val || 0);

  const handleExportCSV = () => {
    const csvContent =
      'data:text/csv;charset=utf-8,' +
      'Metric,Value\n' +
      `Total Invoiced Amount,${financials.totalInvoicedAmount || 0}\n` +
      `Total Amount Collected,${financials.totalAmountCollected || 0}\n` +
      `Total Outstanding Receivable,${financials.totalOutstanding || 0}\n` +
      `Total GST Collected,${financials.totalTaxCollected || 0}\n` +
      `Total Credit Notes,${financials.totalCreditNotes || 0}\n` +
      `Total Corporate Expenses,${expenses.totalExpenses || 0}\n` +
      `This Month Expenses,${expenses.thisMonthExpenses || 0}\n`;

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `VEXA_TECH_Financial_Report_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Financial & Tax Audit Reports
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Authoritative accounts receivable, corporate expenditure breakdown, GST summary, and audit statements.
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

          <button
            onClick={handleExportCSV}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl bg-[#6A00F4] hover:bg-[#5400C7] text-white shadow-md shadow-[#6A00F4]/20 transition cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Report Selection Tabs */}
      <div className="flex gap-2 border-b border-slate-200 dark:border-slate-800 pb-2">
        <button
          onClick={() => setReportType('SUMMARY')}
          className={`px-3 py-1.5 text-xs font-semibold rounded-xl transition ${
            reportType === 'SUMMARY'
              ? 'bg-[#F2EAFE] text-[#6A00F4] dark:bg-blue-950/40 dark:text-purple-400'
              : 'text-slate-500 hover:text-slate-900'
          }`}
        >
          Executive Summary
        </button>
        <button
          onClick={() => setReportType('GST')}
          className={`px-3 py-1.5 text-xs font-semibold rounded-xl transition ${
            reportType === 'GST'
              ? 'bg-[#F2EAFE] text-[#6A00F4] dark:bg-blue-950/40 dark:text-purple-400'
              : 'text-slate-500 hover:text-slate-900'
          }`}
        >
          GST Reconciliation
        </button>
        <button
          onClick={() => setReportType('EXPENSES')}
          className={`px-3 py-1.5 text-xs font-semibold rounded-xl transition ${
            reportType === 'EXPENSES'
              ? 'bg-[#F2EAFE] text-[#6A00F4] dark:bg-blue-950/40 dark:text-purple-400'
              : 'text-slate-500 hover:text-slate-900'
          }`}
        >
          Expenses Breakdown
        </button>
      </div>

      {/* Main Report View */}
      {reportType === 'SUMMARY' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Receipt className="w-4 h-4 text-[#6A00F4]" />
              <span>Accounts Receivable & Realization</span>
            </h2>
            <div className="space-y-3 text-xs">
              <div className="flex justify-between py-1.5 border-b border-slate-100 dark:border-slate-800">
                <span className="text-slate-500">Gross Invoiced Revenue</span>
                <span className="font-semibold text-slate-900 dark:text-white">{formatINR(financials.totalInvoicedAmount)}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-100 dark:border-slate-800">
                <span className="text-slate-500">Cash Actually Collected</span>
                <span className="font-semibold text-emerald-600">{formatINR(financials.totalAmountCollected)}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-100 dark:border-slate-800">
                <span className="text-slate-500">Credit Notes Issued</span>
                <span className="font-semibold text-amber-600">- {formatINR(financials.totalCreditNotes)}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-100 dark:border-slate-800 font-bold">
                <span className="text-slate-700 dark:text-slate-300">Net Outstanding Balance</span>
                <span className="text-rose-600">{formatINR(financials.totalOutstanding)}</span>
              </div>
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <CreditCard className="w-4 h-4 text-rose-500" />
              <span>Corporate Expenditure Position</span>
            </h2>
            <div className="space-y-3 text-xs">
              <div className="flex justify-between py-1.5 border-b border-slate-100 dark:border-slate-800">
                <span className="text-slate-500">Total Approved Corporate Expenses</span>
                <span className="font-semibold text-slate-900 dark:text-white">{formatINR(expenses.totalExpenses)}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-100 dark:border-slate-800">
                <span className="text-slate-500">Current Month Expenditure</span>
                <span className="font-semibold text-slate-900 dark:text-white">{formatINR(expenses.thisMonthExpenses)}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-100 dark:border-slate-800">
                <span className="text-slate-500">Pending Approvals</span>
                <span className="font-semibold text-amber-600">{expenses.pendingApprovals || 0} claims</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-100 dark:border-slate-800 font-bold">
                <span className="text-slate-700 dark:text-slate-300">Net Cash Collected Surplus</span>
                <span className="text-[#6A00F4]">{formatINR((financials.totalAmountCollected || 0) - (expenses.totalExpenses || 0))}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {reportType === 'GST' && (
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white">GST Summary Statement</h2>
          <p className="text-xs text-slate-500">
            Authoritative breakdown of output tax collected on client invoices.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
              <span className="text-xs text-slate-500 block">Total Output GST Collected</span>
              <span className="text-lg font-bold text-slate-900 dark:text-white">{formatINR(financials.totalTaxCollected)}</span>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
              <span className="text-xs text-slate-500 block">CGST Component (Intra-State)</span>
              <span className="text-lg font-bold text-slate-900 dark:text-white">{formatINR((financials.totalTaxCollected || 0) / 2)}</span>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
              <span className="text-xs text-slate-500 block">SGST Component (Intra-State)</span>
              <span className="text-lg font-bold text-slate-900 dark:text-white">{formatINR((financials.totalTaxCollected || 0) / 2)}</span>
            </div>
          </div>
        </div>
      )}

      {reportType === 'EXPENSES' && (
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white">Category-wise Expenditure Ledger</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 pt-2">
            {Object.entries(expenses?.categoryBreakdown || {}).map(([cat, amt]) => (
              <div key={cat} className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
                <span className="text-xs text-slate-500 block">{cat}</span>
                <span className="text-base font-bold text-slate-900 dark:text-white">{formatINR(amt)}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

