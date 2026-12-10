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
    <div className="p-5 rounded-xl bg-white border border-[#E9E5EF] flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between pb-3 border-b border-[#E9E5EF]">
          <h3 className="text-sm font-bold text-[#211B2C] flex items-center gap-2">
            <Activity className="w-4 h-4 text-[#873CE8]" />
            <span>Audit Trail</span>
          </h3>
          <Link href={`/${companySlug}/${roleBase}/reports`} className="text-xs font-semibold text-[#873CE8] hover:underline">
            View All Activities →
          </Link>
        </div>

        <div className="divide-y divide-[#E9E5EF] max-h-72 overflow-y-auto mt-1">
          {activities.length === 0 ? (
            <div className="py-10 text-center text-xs text-[#777281]">
              No recent audit activity records found.
            </div>
          ) : (
            activities.map((act) => (
              <div key={act.id} className="py-2.5 flex items-start gap-3 text-xs">
                <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-[#F0E5FF] text-[#702BC5] shrink-0 mt-0.5">
                  {act.module}
                </span>

                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-[#211B2C] truncate">
                    {act.action}
                  </div>
                  <div className="text-[11px] text-[#777281] truncate">
                    {act.user ? `${act.user.firstName} ${act.user.lastName}` : 'System'} ({act.user?.role || 'SYSTEM'})
                  </div>
                </div>

                <span className="text-[10px] text-[#8792A4] shrink-0">
                  {formatDate(act.createdAt)}
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

