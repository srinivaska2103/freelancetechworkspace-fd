'use client';

import { formatCurrency } from '@/utils';
import {
  TrendingUp,
  CreditCard,
  RotateCcw,
  Receipt,
  FileCheck2,
  IndianRupee,
  HelpCircle
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { extractCompanySlugFromPath } from '@/utils/companyHelper';

export function FinancialOverview({ stats }) {
  const pathname = usePathname();
  const companySlug = extractCompanySlugFromPath(pathname) || 'freelance-tech';
  const isCeo = pathname?.includes('/ceo');
  const isAdmin = pathname?.includes('/admin');
  const roleBase = isCeo ? 'ceo' : isAdmin ? 'admin' : 'ceo';

  const invoiceHref = isCeo
    ? `/${companySlug}/${roleBase}/accounting/invoices`
    : `/${companySlug}/${roleBase}/invoices`;

  const fin = stats?.finance || {};

  const cards = [
    {
      title: 'Total Signed Value',
      value: fin.totalProjectValue || 0,
      definition: 'Sum total contractual value of all signed projects in PostgreSQL.',
      icon: TrendingUp,
      color: 'blue',
      href: `/${companySlug}/${roleBase}/projects`
    },
    {
      title: 'Advance Received',
      value: fin.advanceRequired !== undefined ? fin.advanceRequired : (fin.advanceReceived || 0),
      definition: 'Initial mobilization advance payments collected from clients.',
      icon: FileCheck2,
      color: 'purple',
      href: `/${companySlug}/${roleBase}/payments`
    },
    {
      title: 'Net Payments Collected',
      value: fin.totalPaymentsCollected || 0,
      definition: 'Completed client payments minus total completed refund reversals.',
      icon: CreditCard,
      color: 'emerald',
      href: `/${companySlug}/${roleBase}/payments`
    },
    {
      title: 'Outstanding Receivables',
      value: fin.outstandingPayments || 0,
      definition: 'Total Project Value minus Total Completed Payments.',
      icon: IndianRupee,
      color: 'amber',
      href: invoiceHref
    },
    {
      title: 'Completed Refunds',
      value: fin.totalRefunds || 0,
      definition: 'Verified payment reversals executed with status REFUNDED.',
      icon: RotateCcw,
      color: 'rose',
      href: `/${companySlug}/${roleBase}/refunds`
    },
    {
      title: 'Monthly Expenses',
      value: fin.monthlyExpenses || 0,
      definition: 'Approved corporate and project expenditures recorded this month.',
      icon: Receipt,
      color: 'rose',
      href: `/${companySlug}/${roleBase}/expenses`
    },
    {
      title: 'Net Cash Surplus',
      value: fin.netCashSurplus || 0,
      definition: 'Monthly collected cash minus approved corporate expenses (Cash basis).',
      icon: TrendingUp,
      color: 'emerald',
      href: `/${companySlug}/${roleBase}/reports`
    }
  ];

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Financial Health & Liquidity
          </h2>
          <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
            CASH BASIS ONLY
          </span>
        </div>
        <span className="text-[11px] text-slate-400">Currency: INR (₹)</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-3">
        {cards.map((c, i) => {
          const Icon = c.icon;
          return (
            <Link
              key={i}
              href={c.href}
              className="p-4 rounded-xl bg-white border border-slate-200 shadow-2xs hover:border-[#6A00F4]/40 hover:shadow-sm transition flex flex-col justify-between group"
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold text-slate-500 truncate">{c.title}</span>
                <span title={c.definition} className="text-slate-400 hover:text-slate-600 cursor-help">
                  <HelpCircle className="w-3.5 h-3.5" />
                </span>
              </div>

              <div className="mt-3">
                <div className="text-lg font-bold font-mono tracking-tight text-slate-900">
                  {formatCurrency(c.value)}
                </div>
              </div>

              <div className="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-400">
                <span className="truncate">{c.definition.slice(0, 26)}...</span>
                <Icon className="w-3.5 h-3.5 shrink-0 text-slate-400 group-hover:text-[#6A00F4] transition" />
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

