'use client';

import { useAccountingOverview } from '@/features/accounting/hooks/useAccounting';
import {
  Receipt,
  TrendingUp,
  CreditCard,
  FileCheck2,
  Clock,
  RotateCcw,
  AlertTriangle,
  ArrowUpRight,
  Plus,
  RefreshCw,
  PieChart as PieChartIcon
} from 'lucide-react';
import Link from 'next/link';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell
} from 'recharts';

export default function AccountingOverviewPage() {
  const { data: stats, isLoading, refetch, isFetching } = useAccountingOverview();

  const invoices = stats?.invoices || {};
  const financials = stats?.financials || {};
  const expenses = stats?.expenses || {};

  // Formatter
  const formatINR = (val) =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 2
    }).format(val || 0);

  // Expense categories chart data
  const categoryData = Object.entries(expenses?.categoryBreakdown || {}).map(([key, val]) => ({
    name: key,
    value: val
  }));

  const COLORS = ['#2563EB', '#3B82F6', '#60A5FA', '#93C5FD', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6'];

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Accounting & Financial Control
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Authoritative accounts receivable, corporate expenditure, GST reconciliation, and audit logs.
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
            href="/accounting/expenses/new"
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 transition cursor-pointer shadow-xs"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Expense</span>
          </Link>

          <Link
            href="/accounting/invoices/new"
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl bg-[#6A00F4] hover:bg-[#5400C7] text-white shadow-md shadow-[#6A00F4]/20 transition cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Create Invoice</span>
          </Link>
        </div>
      </div>

      {/* KPI Section 1: Invoiced & Cash Realization */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
            <span>Total Invoiced</span>
            <Receipt className="w-4 h-4 text-[#6A00F4]" />
          </div>
          <p className="mt-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            {formatINR(financials.totalInvoicedAmount)}
          </p>
          <div className="mt-2 text-[11px] text-slate-500">
            {invoices.total || 0} total generated tax invoices
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
            <span>Cash Collected</span>
            <FileCheck2 className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl font-bold tracking-tight text-emerald-600">
            {formatINR(financials.totalAmountCollected)}
          </p>
          <div className="mt-2 text-[11px] text-slate-500">
            {invoices.paid || 0} fully paid · {invoices.partiallyPaid || 0} partially paid
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
            <span>Outstanding Receivable</span>
            <Clock className="w-4 h-4 text-amber-500" />
          </div>
          <p className="mt-2 text-2xl font-bold tracking-tight text-amber-600">
            {formatINR(financials.totalOutstanding)}
          </p>
          <div className="mt-2 text-[11px] text-rose-500 font-medium">
            {invoices.overdue || 0} overdue invoices require reminder
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
            <span>Corporate Expenses</span>
            <CreditCard className="w-4 h-4 text-rose-500" />
          </div>
          <p className="mt-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            {formatINR(expenses.totalExpenses)}
          </p>
          <div className="mt-2 text-[11px] text-slate-500">
            {formatINR(expenses.thisMonthExpenses)} approved this month
          </div>
        </div>
      </div>

      {/* Secondary Financial Indicators Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200/80 dark:border-slate-800/80">
        <div>
          <span className="text-[11px] font-medium text-slate-500 block">Total GST Collected</span>
          <span className="text-sm font-bold text-slate-900 dark:text-white">
            {formatINR(financials.totalTaxCollected)}
          </span>
        </div>
        <div>
          <span className="text-[11px] font-medium text-slate-500 block">Total Discounts</span>
          <span className="text-sm font-bold text-slate-900 dark:text-white">
            {formatINR(financials.totalDiscounts)}
          </span>
        </div>
        <div>
          <span className="text-[11px] font-medium text-slate-500 block">Credit Notes Issued</span>
          <span className="text-sm font-bold text-slate-900 dark:text-white">
            {formatINR(financials.totalCreditNotes)}
          </span>
        </div>
        <div>
          <span className="text-[11px] font-medium text-slate-500 block">Pending Expense Approvals</span>
          <span className="text-sm font-bold text-amber-600">
            {expenses.pendingApprovals || 0} awaiting CEO review
          </span>
        </div>
      </div>

      {/* Visual Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Invoice Status Distribution */}
        <div className="lg:col-span-2 p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">Invoice Portfolio Breakdown</h2>
              <p className="text-xs text-slate-500">Status counts across draft, issued, paid, and overdue invoices</p>
            </div>
            <Link
              href="/accounting/invoices"
              className="text-xs font-semibold text-[#6A00F4] hover:text-[#5400C7] flex items-center gap-1"
            >
              <span>Manage Invoices</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2">
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
              <span className="text-[11px] text-slate-500 block">Draft (Unissued)</span>
              <span className="text-lg font-bold text-slate-700 dark:text-slate-300">{invoices.draft || 0}</span>
            </div>
            <div className="p-3.5 rounded-xl bg-[#F2EAFE]/60 dark:bg-blue-950/20 border border-[#F2EAFE] dark:border-blue-900/30">
              <span className="text-[11px] text-[#5400C7] dark:text-purple-400 block">Sent / Issued</span>
              <span className="text-lg font-bold text-[#5400C7] dark:text-blue-300">{invoices.sent || 0}</span>
            </div>
            <div className="p-3.5 rounded-xl bg-amber-50/60 dark:bg-amber-950/20 border border-amber-100 dark:border-amber-900/30">
              <span className="text-[11px] text-amber-700 dark:text-amber-400 block">Partially Paid</span>
              <span className="text-lg font-bold text-amber-700 dark:text-amber-300">{invoices.partiallyPaid || 0}</span>
            </div>
            <div className="p-3.5 rounded-xl bg-emerald-50/60 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/30">
              <span className="text-[11px] text-emerald-700 dark:text-emerald-400 block">Fully Settled</span>
              <span className="text-lg font-bold text-emerald-700 dark:text-emerald-300">{invoices.paid || 0}</span>
            </div>
            <div className="p-3.5 rounded-xl bg-rose-50/60 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-900/30">
              <span className="text-[11px] text-rose-700 dark:text-rose-400 block">Overdue Alerts</span>
              <span className="text-lg font-bold text-rose-700 dark:text-rose-300">{invoices.overdue || 0}</span>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
              <span className="text-[11px] text-slate-500 block">Audited Cancellations</span>
              <span className="text-lg font-bold text-slate-500">{invoices.cancelled || 0}</span>
            </div>
          </div>
        </div>

        {/* Expense Category Breakdown */}
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">Expense Distribution</h2>
              <PieChartIcon className="w-4 h-4 text-slate-400" />
            </div>
            <p className="text-xs text-slate-500">Categorized corporate expenditures</p>

            {categoryData.length > 0 ? (
              <div className="h-48 mt-2">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={categoryData}
                      cx="50%"
                      cy="50%"
                      innerRadius={45}
                      outerRadius={75}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {categoryData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(val) => formatINR(val)}
                      contentStyle={{ borderRadius: '12px', fontSize: '12px' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="py-12 text-center text-xs text-slate-400">
                No categorized expenses recorded yet.
              </div>
            )}
          </div>

          <Link
            href="/accounting/expenses"
            className="mt-4 w-full py-2 text-center text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 block transition"
          >
            View Expense Ledger
          </Link>
        </div>
      </div>
    </div>
  );
}

