'use client';

import { useState, useEffect } from 'react';
import { PageHeader } from '@/components/layout/PageHeader';
import { PrimaryButton } from '@/components/common/Buttons';
import { LoadingSpinner, ErrorState } from '@/components/common/Feedback';
import {
  CreditCard,
  RotateCcw,
  ReceiptIndianRupee,
  IndianRupee,
  TrendingUp,
  FileText,
  AlertCircle,
  ArrowRight
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { extractCompanySlugFromPath } from '@/utils/companyHelper';
import axios from '@/lib/axios';
import { formatCurrency } from '@/utils';

export default function FinanceDashboardPage() {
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
    : 'finance';

  const paymentsUrl = companySlug ? `/${companySlug}/${roleBase}/payments` : `/${roleBase}/payments`;
  const refundsUrl = companySlug ? `/${companySlug}/${roleBase}/refunds` : `/${roleBase}/refunds`;

  const [stats, setStats] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchFinanceMetrics = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [paymentsRes, refundsRes, invoicesRes, expensesRes] = await Promise.all([
        axios.get('/finance/payments').catch(() => ({ data: { data: [] } })),
        axios.get('/refunds').catch(() => ({ data: { data: [] } })),
        axios.get('/accounting/invoices').catch(() => ({ data: { data: [] } })),
        axios.get('/accounting/expenses').catch(() => ({ data: { data: [] } }))
      ]);

      const payments = paymentsRes.data?.data || [];
      const refunds = refundsRes.data?.data || [];
      const invoices = invoicesRes.data?.data || [];
      const expenses = expensesRes.data?.data || [];

      const totalCollected = payments.reduce((acc, p) => acc + (Number(p.amount) || 0), 0);
      const totalRefunded = refunds
        .filter((r) => r.status === 'COMPLETED' || r.status === 'APPROVED')
        .reduce((acc, r) => acc + (Number(r.amount) || 0), 0);
      const pendingRefunds = refunds.filter((r) => r.status === 'PENDING').length;

      const totalExpenses = expenses.reduce((acc, e) => acc + (Number(e.amount) || 0), 0);

      setStats({
        totalCollected,
        totalRefunded,
        pendingRefunds,
        totalExpenses,
        recentPayments: payments.slice(0, 5),
        recentRefunds: refunds.slice(0, 5)
      });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load financial overview.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchFinanceMetrics();
  }, []);

  if (isLoading) {
    return (
      <div className="py-20 flex flex-col items-center justify-center">
        <LoadingSpinner size="lg" />
        <p className="mt-3 text-xs font-mono text-slate-400">Loading Treasury & Finance Ledger...</p>
      </div>
    );
  }

  if (error) {
    return (
      <ErrorState
        title="Failed to Load Finance Portal"
        message={error}
        onRetry={fetchFinanceMetrics}
      />
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Finance & Treasury Portal"
        subtitle="Revenue ledger, client collections, refund approvals, and operational expense tracking."
      >
        <div className="flex gap-3">
          <Link href={paymentsUrl}>
            <PrimaryButton>Record Payment</PrimaryButton>
          </Link>
        </div>
      </PageHeader>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-white border border-[#E8E6F0] rounded-[16px] p-5 shadow-xs flex items-center justify-between">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-slate-400">Total Collections</div>
            <div className="text-2xl font-extrabold text-[#6A00F4] mt-1">
              {formatCurrency(stats?.totalCollected || 0)}
            </div>
            <div className="text-xs text-slate-500 mt-1">Gross receipts</div>
          </div>
          <div className="w-12 h-12 rounded-xl bg-purple-50 text-[#6A00F4] flex items-center justify-center">
            <CreditCard className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white border border-[#E8E6F0] rounded-[16px] p-5 shadow-xs flex items-center justify-between">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-slate-400">Total Expenses</div>
            <div className="text-2xl font-extrabold text-rose-600 mt-1">
              {formatCurrency(stats?.totalExpenses || 0)}
            </div>
            <div className="text-xs text-slate-500 mt-1">Operating disbursements</div>
          </div>
          <div className="w-12 h-12 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
            <IndianRupee className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white border border-[#E8E6F0] rounded-[16px] p-5 shadow-xs flex items-center justify-between">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-slate-400">Completed Refunds</div>
            <div className="text-2xl font-extrabold text-amber-600 mt-1">
              {formatCurrency(stats?.totalRefunded || 0)}
            </div>
            <div className="text-xs text-slate-500 mt-1">Approved clawbacks</div>
          </div>
          <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <RotateCcw className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white border border-[#E8E6F0] rounded-[16px] p-5 shadow-xs flex items-center justify-between">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-slate-400">Pending Refunds</div>
            <div className="text-2xl font-extrabold text-[#17172B] mt-1">
              {stats?.pendingRefunds || 0}
            </div>
            <div className="text-xs text-slate-500 mt-1">Awaiting CEO audit</div>
          </div>
          <div className="w-12 h-12 rounded-xl bg-purple-50 text-[#6A00F4] flex items-center justify-center">
            <AlertCircle className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Finance Ledger Tables */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Payments Summary */}
        <div className="bg-white border border-[#E8E6F0] rounded-[16px] p-6 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-base text-[#17172B]">Recent Payments Inflow</h3>
            <Link href={paymentsUrl} className="text-xs text-[#6A00F4] hover:underline flex items-center gap-1 font-semibold">
              View All <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="divide-y divide-[#E8E6F0]">
            {(stats?.recentPayments || []).length === 0 ? (
              <p className="text-xs text-slate-400 py-4 text-center">No recent payment records found.</p>
            ) : (
              (stats?.recentPayments || []).map((p) => (
                <div key={p.id} className="py-3 flex items-center justify-between">
                  <div>
                    <div className="font-semibold text-sm text-[#17172B]">
                      {p.referenceNumber || 'TRX-PAYMENT'}
                    </div>
                    <div className="text-xs text-slate-400">
                      Method: {p.paymentMethod || 'BANK_TRANSFER'}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-sm text-emerald-600">
                      +{formatCurrency(p.amount || 0)}
                    </div>
                    <div className="text-[10px] text-slate-400">
                      {p.paymentDate ? new Date(p.paymentDate).toLocaleDateString() : ''}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Refund Overview */}
        <div className="bg-white border border-[#E8E6F0] rounded-[16px] p-6 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-base text-[#17172B]">Refund Audit Trail</h3>
            <Link href={refundsUrl} className="text-xs text-[#6A00F4] hover:underline flex items-center gap-1 font-semibold">
              View All <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="divide-y divide-[#E8E6F0]">
            {(stats?.recentRefunds || []).length === 0 ? (
              <p className="text-xs text-slate-400 py-4 text-center">No refund claims recorded.</p>
            ) : (
              (stats?.recentRefunds || []).map((r) => (
                <div key={r.id} className="py-3 flex items-center justify-between">
                  <div>
                    <div className="font-semibold text-sm text-[#17172B]">
                      {r.refundNumber || 'REFUND'}
                    </div>
                    <div className="text-xs text-slate-400 truncate max-w-xs">
                      {r.reason || 'Client claim'}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-sm text-amber-600">
                      {formatCurrency(r.amount || 0)}
                    </div>
                    <span className="text-[10px] uppercase font-bold text-slate-500">
                      {r.status}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
