'use client';

import { Activity, Clock, ShieldCheck } from 'lucide-react';
import { formatDate } from '@/utils';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { extractCompanySlugFromPath } from '@/utils/companyHelper';

export function RecentActivities({ activities = [] }) {
  const pathname = usePathname();
  const companySlug = extractCompanySlugFromPath(pathname) || 'freelance-tech';
  const isCeo = pathname?.includes('/ceo');
  const isAdmin = pathname?.includes('/admin');
  const roleBase = isCeo ? 'ceo' : isAdmin ? 'admin' : 'ceo';

  const getBadgeColor = (module) => {
    switch (module) {
      case 'AUTH': return 'text-purple-600 bg-purple-50 border-purple-200';
      case 'FINANCE': return 'text-emerald-600 bg-emerald-50 border-emerald-200';
      case 'PROJECT': return 'text-[#6A00F4] bg-[#F2EAFE] border-[#E9D5FF]';
      default: return 'text-slate-600 bg-slate-50 border-slate-200';
    }
  };

  return (
    <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-xs flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <Activity className="w-4 h-4 text-[#6A00F4]" />
            <span>Audit Trail & Recent System Activities</span>
          </h3>
          <span className="text-[10px] font-mono text-slate-400">PostgreSQL ActivityLog</span>
        </div>

        <div className="divide-y divide-slate-100 max-h-80 overflow-y-auto mt-2">
          {activities.length === 0 ? (
            <div className="py-12 text-center text-xs text-slate-400">
              No recent audit activity records found.
            </div>
          ) : (
            activities.map((act) => (
              <div key={act.id} className="py-3 flex items-start gap-3 text-xs">
                <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold border shrink-0 mt-0.5 ${getBadgeColor(act.module)}`}>
                  {act.module}
                </span>

                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-slate-900 truncate">
                    {act.action}
                  </div>
                  <div className="text-[11px] text-slate-500 truncate">
                    Performed by: {act.user ? `${act.user.firstName} ${act.user.lastName}` : 'System'} ({act.user?.role || 'SYSTEM'})
                  </div>
                </div>

                <span className="text-[10px] font-mono text-slate-400 shrink-0">
                  {formatDate(act.createdAt)}
                </span>
              </div>
            ))
          )}
        </div>
      </div>

      <div className="pt-4 border-t border-slate-100 text-center">
        <Link href={`/${companySlug}/${roleBase}/reports`} className="text-xs font-semibold text-[#6A00F4] hover:underline">
          View Complete Compliance Audit Logs →
        </Link>
      </div>
    </div>
  );
}

