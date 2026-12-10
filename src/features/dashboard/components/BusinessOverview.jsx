'use client';

import { Users, FolderKanban, UserCheck, CheckSquare } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { extractCompanySlugFromPath } from '@/utils/companyHelper';

export function BusinessOverview({ stats }) {
  const pathname = usePathname();
  const companySlug = extractCompanySlugFromPath(pathname) || 'freelance-tech';
  const isAdmin = pathname?.includes('/admin');
  const roleBase = isAdmin ? 'admin' : 'ceo';

  const biz = stats?.business || {};
  const emp = stats?.employees || {};
  const proj = stats?.projects || {};

  const totalTasks = proj.totalTasks ?? (proj.completedTasks || 0) + (proj.pendingTasks || 0);
  const completedTasks = proj.completedTasks || 0;
  const pendingTasks = proj.pendingTasks ?? Math.max(0, totalTasks - completedTasks);

  const cards = [
    {
      label: 'Clients',
      value: biz.totalClients || 0,
      icon: Users,
      iconBg: 'bg-[#F0E5FF] text-[#873CE8]',
      href: `/${companySlug}/${roleBase}/clients`,
      metrics: [
        { label: 'Active', value: biz.activeClients || 0 },
        { label: 'New', value: biz.newClientsThisMonth || 0 }
      ]
    },
    {
      label: 'Projects',
      value: biz.ongoingProjects || 0,
      icon: FolderKanban,
      iconBg: 'bg-[#EEF4FF] text-[#4B83D5]',
      href: `/${companySlug}/${roleBase}/projects`,
      metrics: [
        { label: 'Completed', value: biz.completedProjects || 0 },
        { label: 'Delayed', value: biz.delayedProjects || 0 }
      ]
    },
    {
      label: 'Employees',
      value: emp.totalEmployees || 0,
      icon: UserCheck,
      iconBg: 'bg-[#ECFDF5] text-[#16A085]',
      href: `/${companySlug}/${roleBase}/employees`,
      metrics: [
        { label: 'Present Today', value: emp.presentToday || 0 },
        { label: 'On Leave', value: emp.employeesOnLeave || 0 }
      ]
    },
    {
      label: 'Task Performance',
      value: totalTasks,
      icon: CheckSquare,
      iconBg: 'bg-[#FEF6E7] text-[#E9A23B]',
      href: `/${companySlug}/${roleBase}/projects/tasks`,
      metrics: [
        { label: 'Completed', value: completedTasks },
        { label: 'Pending', value: pendingTasks }
      ]
    }
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((c) => {
        const Icon = c.icon;
        return (
          <Link
            key={c.label}
            href={c.href}
            className="p-5 rounded-2xl bg-white border border-[#E9E5EF] shadow-2xs hover:border-[#873CE8]/40 transition flex flex-col justify-between gap-4"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#777281]">{c.label}</span>
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${c.iconBg}`}>
                <Icon className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl font-bold text-[#211B2C] tracking-tight">{c.value}</div>
            <div className="flex items-center justify-between pt-3 border-t border-[#F0EDF5] text-[11px] text-[#777281]">
              {c.metrics.map((m) => (
                <span key={m.label}>
                  {m.label}: <strong className="text-[#211B2C] font-semibold">{m.value}</strong>
                </span>
              ))}
            </div>
          </Link>
        );
      })}
    </div>
  );
}
