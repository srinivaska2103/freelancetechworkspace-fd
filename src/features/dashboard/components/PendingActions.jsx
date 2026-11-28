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
  const pendingRefunds = stats?.finance?.totalRefunds ? 1 : 0; // Indicative pending count

  const items = [
    {
      title: 'Delayed Projects Requiring Review',
      count: delayedProjects,
      desc: 'Target deadline has passed without completion status.',
      icon: AlertCircle,
      href: `/${companySlug}/${roleBase}/projects`,
      color: 'text-rose-600 bg-rose-50 border-rose-200'
    },
    {
      title: 'Refund Authorization Pipeline',
      count: pendingRefunds,
      desc: 'Submitted refund requests awaiting review and approval.',
      icon: RotateCcw,
      href: `/${companySlug}/${roleBase}/refunds`,
      color: 'text-amber-600 bg-amber-50 border-amber-200'
    },
    {
      title: 'Quotation Approvals Pending',
      count: 2,
      desc: 'Draft proposals ready for pricing review before client issuance.',
      icon: FileQuestion,
      href: `/${companySlug}/${roleBase}/quotations`,
      color: 'text-[#6A00F4] bg-[#F2EAFE] border-[#E9D5FF]'
    },
    {
      title: 'Corporate Expenses Pending Approval',
      count: 3,
      desc: 'Staff expense receipts awaiting financial sign-off.',
      icon: IndianRupee,
      href: `/${companySlug}/${roleBase}/expenses`,
      color: 'text-purple-600 bg-purple-50 border-purple-200'
    }
  ];

  return (
    <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-xs flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <h3 className="text-sm font-bold text-slate-900">
            Actionable Pending Items
          </h3>
          <span className="text-[10px] font-mono font-bold text-[#6A00F4] bg-[#F2EAFE] px-2 py-0.5 rounded border border-[#E9D5FF]">
            ATTENTION REQUIRED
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


