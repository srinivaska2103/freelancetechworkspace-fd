'use client';

import {
  AlertCircle,
  FileQuestion,
  RotateCcw,
  Receipt,
  IndianRupee,
  UserCheck,
  ArrowRight
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { extractCompanySlugFromPath } from '@/utils/companyHelper';

export function PendingActions({ stats }) {
  const pathname = usePathname();
  const companySlug = extractCompanySlugFromPath(pathname) || 'freelance-tech';

  // Determine role base path
  const isCeo = pathname?.includes('/ceo');
  const isAdmin = pathname?.includes('/admin');
  const isFinance = pathname?.includes('/finance');
  const isPm = pathname?.includes('/project-manager');
  const isTeamLeader = pathname?.includes('/team-leader');
  const isHr = pathname?.includes('/hr');
  const isCrm = pathname?.includes('/crm');

  const roleBase = isCeo
    ? 'ceo'
    : isAdmin
    ? 'admin'
    : isFinance
    ? 'finance'
    : isPm
    ? 'project-manager'
    : isTeamLeader
    ? 'team-leader'
    : isHr
    ? 'hr'
    : isCrm
    ? 'crm'
    : 'ceo';

  const delayedProjects = stats?.business?.delayedProjects || 0;
  const pendingRefunds = stats?.finance?.pendingRefunds || 0;
  const pendingQuotations = stats?.business?.pendingQuotations || 0;
  const pendingExpenses = stats?.finance?.pendingExpenses || 0;

  const items = [
    {
      title: 'Delayed Projects',
      count: delayedProjects,
      desc: 'Target deadline passed without completion.',
      icon: AlertCircle,
      href: `/${companySlug}/${roleBase}/projects`
    },
    {
      title: 'Refund Requests',
      count: pendingRefunds,
      desc: 'Submitted refund requests awaiting review.',
      icon: RotateCcw,
      href: `/${companySlug}/${roleBase}/refunds`
    },
    {
      title: 'Quotation Approvals',
      count: pendingQuotations,
      desc: 'Draft proposals ready for pricing review.',
      icon: FileQuestion,
      href: `/${companySlug}/${roleBase}/quotations`
    },
    {
      title: 'Corporate Expenses',
      count: pendingExpenses,
      desc: 'Staff expense receipts awaiting sign-off.',
      icon: IndianRupee,
      href: `/${companySlug}/${roleBase}/expenses`
    }
  ];

  return (
    <div className="p-5 rounded-xl bg-white border border-[#E9E5EF] flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between pb-3 border-b border-[#E9E5EF]">
          <h3 className="text-sm font-bold text-[#211B2C]">
            Pending Approvals
          </h3>
          <span className="text-[10px] font-semibold text-[#702BC5] bg-[#F0E5FF] px-2 py-0.5 rounded-full">
            Live Queue
          </span>
        </div>

        <div className="space-y-2.5 mt-3">
          {items.map((item, idx) => {
            const Icon = item.icon;
            return (
              <Link
                key={idx}
                href={item.href}
                className="p-3 rounded-xl border border-slate-100 hover:border-purple-300 hover:bg-slate-50 transition flex items-center justify-between gap-3 group"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className={`p-2 rounded-lg shrink-0 border ${item.color}`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="font-semibold text-xs text-slate-900 truncate">
                      {item.title}
                    </div>
                    <div className="text-[11px] text-slate-500 truncate">{item.desc}</div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span className="font-mono font-bold text-xs px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                    {item.count}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#6A00F4] transition" />
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      <div className="pt-4 border-t border-slate-100 text-center">
        <Link href={`/${companySlug}/${roleBase}/reports`} className="text-xs font-semibold text-[#6A00F4] hover:underline">
          Review All Company Approvals →
        </Link>
      </div>
    </div>
  );
}


