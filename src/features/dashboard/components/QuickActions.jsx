'use client';

import {
  UserPlus,
  FolderPlus,
  FilePlus,
  CreditCard,
  IndianRupee,
  UserCheck,
  BarChart3
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { extractCompanySlugFromPath } from '@/utils/companyHelper';

export function QuickActions() {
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

  // Invoice path resolution: ceo has accounting/invoices, admin/finance have invoices directly
  const invoiceHref = isCeo
    ? `/${companySlug}/${roleBase}/accounting/invoices`
    : `/${companySlug}/${roleBase}/invoices`;

  const actions = [
    { label: 'Register Client', href: `/${companySlug}/${roleBase}/clients`, icon: UserPlus, color: 'text-[#6A00F4] bg-[#F2EAFE]' },
    { label: 'Create Project', href: `/${companySlug}/${roleBase}/projects`, icon: FolderPlus, color: 'text-purple-600 bg-purple-50' },
    { label: 'Draft Quotation', href: `/${companySlug}/${roleBase}/quotations`, icon: FilePlus, color: 'text-emerald-600 bg-emerald-50' },
    { label: 'Record Payment', href: `/${companySlug}/${roleBase}/payments`, icon: CreditCard, color: 'text-amber-600 bg-amber-50' },
    { label: 'Issue Invoice', href: invoiceHref, icon: IndianRupee, color: 'text-[#6A00F4] bg-[#F2EAFE]' },
    { label: 'Add Employee', href: `/${companySlug}/${roleBase}/employees`, icon: UserCheck, color: 'text-indigo-600 bg-indigo-50' },
    { label: 'View Reports', href: `/${companySlug}/${roleBase}/reports`, icon: BarChart3, color: 'text-emerald-600 bg-emerald-50' }
  ];

  return (
    <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-4">
      <div className="flex items-center justify-between pb-3 border-b border-slate-100">
        <h3 className="text-sm font-bold text-slate-900">
          CEO Executive Quick Actions
        </h3>
        <span className="text-[11px] text-slate-400">Direct Module Navigation</span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 xl:grid-cols-7 gap-2.5">
        {actions.map((act, idx) => {
          const Icon = act.icon;
          return (
            <Link
              key={idx}
              href={act.href}
              className="p-3 rounded-xl border border-slate-200 hover:border-[#6A00F4]/40 hover:bg-slate-50 transition flex flex-col items-center text-center gap-1.5 group"
            >
              <div className={`p-2 rounded-xl ${act.color} transition group-hover:scale-105`}>
                <Icon className="w-4 h-4" />
              </div>
              <span className="font-semibold text-[11px] leading-tight text-slate-800">
                {act.label}
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}


