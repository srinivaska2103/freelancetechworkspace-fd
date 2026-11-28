'use client';

import { Users, UserPlus, FolderKanban, CheckCircle2, Clock, UserCog, UserCheck, AlertTriangle } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { extractCompanySlugFromPath } from '@/utils/companyHelper';

export function BusinessOverview({ stats }) {
  const pathname = usePathname();
  const companySlug = extractCompanySlugFromPath(pathname) || 'freelance-tech';
  const isCeo = pathname?.includes('/ceo');
  const isAdmin = pathname?.includes('/admin');
  const roleBase = isCeo ? 'ceo' : isAdmin ? 'admin' : 'ceo';

  const biz = stats?.business || {};
  const emp = stats?.employees || {};

  const cards = [
    { label: 'Total Clients', value: biz.totalClients || 0, icon: Users, href: `/${companySlug}/${roleBase}/clients`, sub: 'Enterprise accounts' },
    { label: 'Active Clients', value: biz.activeClients || 0, icon: UserCheck, href: `/${companySlug}/${roleBase}/clients`, sub: 'Active contracts', color: 'text-emerald-600' },
    { label: 'New Clients This Month', value: biz.newClientsThisMonth || 0, icon: UserPlus, href: `/${companySlug}/${roleBase}/clients`, sub: 'First recorded this month', color: 'text-[#6A00F4]' },
    { label: 'Ongoing Projects', value: biz.ongoingProjects || 0, icon: FolderKanban, href: `/${companySlug}/${roleBase}/projects`, sub: 'In execution & review', color: 'text-[#6A00F4]' },
    { label: 'Completed Projects', value: biz.completedProjects || 0, icon: CheckCircle2, href: `/${companySlug}/${roleBase}/projects`, sub: 'Delivered successfully', color: 'text-emerald-600' },
    { label: 'Delayed Projects', value: biz.delayedProjects || 0, icon: AlertTriangle, href: `/${companySlug}/${roleBase}/projects`, sub: 'Target date exceeded', color: 'text-rose-600' },
    { label: 'Total Employees', value: emp.totalEmployees || 0, icon: UserCog, href: `/${companySlug}/${roleBase}/employees`, sub: 'Organization staff' },
    { label: 'Present Today', value: emp.presentToday || 0, icon: Clock, href: `/${companySlug}/${roleBase}/attendance`, sub: `${emp.employeesOnLeave || 0} on leave`, color: 'text-emerald-600' }
  ];

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
          Business & Operations Overview
        </h2>
        <span className="text-[11px] text-slate-400 font-mono">Actual PostgreSQL aggregates</span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
        {cards.map((c, i) => {
          const Icon = c.icon;
          return (
            <Link
              key={i}
              href={c.href}
              className="p-3.5 rounded-xl bg-white border border-slate-200 shadow-2xs hover:border-[#6A00F4]/40 hover:shadow-sm transition flex flex-col justify-between group"
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold text-slate-500 truncate">{c.label}</span>
                <Icon className={`w-3.5 h-3.5 text-slate-400 group-hover:text-[#6A00F4] transition`} />
              </div>
              <div className={`mt-2 text-xl font-bold font-mono tracking-tight text-slate-900 ${c.color || ''}`}>
                {c.value}
              </div>
              <div className="mt-1 text-[10px] text-slate-400 truncate">{c.sub}</div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

