'use client';

import { useState } from 'react';
import { formatCurrency, formatDate } from '@/utils';
import { StatusBadge } from '@/components/common/DisplayElements';
import { FolderKanban, Search, ChevronRight, CheckCircle2 } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { extractCompanySlugFromPath } from '@/utils/companyHelper';

export function ProjectAnalytics({ stats }) {
  const pathname = usePathname();
  const companySlug = extractCompanySlugFromPath(pathname) || 'freelance-tech';
  const isCeo = pathname?.includes('/ceo');
  const isAdmin = pathname?.includes('/admin');
  const roleBase = isCeo ? 'ceo' : isAdmin ? 'admin' : 'ceo';
  const [search, setSearch] = useState('');
  const projects = stats?.projects?.projectProgress || [];
  const deadlines = stats?.projects?.upcomingDeadlines || [];

  const filteredProjects = projects.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.projectCode.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Ongoing Projects Table (2 cols) */}
      <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs lg:col-span-2 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <FolderKanban className="w-4 h-4 text-[#6A00F4]" />
              <span>Project Execution & Profitability</span>
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Task completion progress vs collected revenues and incurred expenses
            </p>
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search projects..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white"
            />
          </div>
        </div>

        {filteredProjects.length === 0 ? (
          <div className="py-12 text-center text-xs text-slate-400">
            No matching projects found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-100 dark:border-slate-800 text-[10px] font-bold uppercase text-slate-400 font-mono">
                <tr>
                  <th className="pb-2.5">Code</th>
                  <th className="pb-2.5">Project Name</th>
                  <th className="pb-2.5">Progress</th>
                  <th className="pb-2.5">Contract Value</th>
                  <th className="pb-2.5">Collected</th>
                  <th className="pb-2.5">Expenses</th>
                  <th className="pb-2.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 font-sans">
                {filteredProjects.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition">
                    <td className="py-3 font-mono font-bold text-[#6A00F4]">{p.projectCode}</td>
                    <td className="py-3 font-semibold text-slate-900">
                      <Link href={`/${companySlug}/${roleBase}/projects`} className="hover:underline">
                        {p.name}
                      </Link>
                    </td>
                    <td className="py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-16 h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                          <div
                            className="h-full bg-[#6A00F4] rounded-full"
                            style={{ width: `${p.progressPercentage}%` }}
                          />
                        </div>
                        <span className="font-mono text-[11px] text-slate-600 dark:text-slate-400">
                          {p.progressPercentage}%
                        </span>
                      </div>
                    </td>
                    <td className="py-3 font-mono">{formatCurrency(p.totalValue)}</td>
                    <td className="py-3 font-mono text-emerald-600 font-semibold">
                      {formatCurrency(p.collectedPayments)}
                    </td>
                    <td className="py-3 font-mono text-rose-600">
                      {formatCurrency(p.expenses)}
                    </td>
                    <td className="py-3">
                      <StatusBadge status={p.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Upcoming Milestones & Deadlines (1 col) */}
      <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Upcoming Deadlines
            </h3>
            <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded bg-[#F2EAFE] text-[#6A00F4] border border-[#E9D5FF]">
              Next 30 Days
            </span>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-80 overflow-y-auto mt-2">
            {deadlines.length === 0 ? (
              <div className="py-12 text-center text-xs text-slate-400">
                No upcoming deadlines in the next 30 days.
              </div>
            ) : (
              deadlines.map((d) => (
                <div key={d.id} className="py-3 space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-900 dark:text-white truncate">
                      {d.name}
                    </span>
                    <span className="font-mono text-[11px] text-amber-600 font-semibold shrink-0">
                      {formatDate(d.endDate)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-slate-500">
                    <span className="font-mono text-[#6A00F4]">{d.projectCode}</span>
                    <span className="truncate">{d.client?.companyName}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="pt-4 border-t border-slate-100 text-center">
          <Link href={`/${companySlug}/${roleBase}/projects`} className="text-xs font-semibold text-[#6A00F4] hover:underline">
            View Project Portfolio & Milestones →
          </Link>
        </div>
      </div>
    </div>
  );
}

