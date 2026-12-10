'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { 
  BarChart3, 
  TrendingUp, 
  IndianRupee, 
  Users, 
  FolderKanban, 
  CreditCard, 
  RotateCcw, 
  Clock, 
  AlertCircle,
  Calendar,
  ArrowUpRight,
  ShieldAlert,
  Layers,
  ChevronRight,
  Receipt
} from 'lucide-react';
import { reportService } from '@/features/reports/services/report.service';
import { Spinner } from '@/components/common/Feedback';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { extractCompanySlugFromPath } from '@/utils/companyHelper';
import { useAuth } from '@/features/auth/hooks/useAuth';

const DATE_RANGES = [
  { label: 'Today', key: 'today' },
  { label: 'This Week', key: 'week' },
  { label: 'This Month', key: 'month' },
  { label: 'This Quarter', key: 'quarter' },
  { label: 'This Year', key: 'year' },
  { label: 'All Time', key: 'all' }
];

export default function ReportsOverviewPage() {
  const pathname = usePathname();
  const companySlug = extractCompanySlugFromPath(pathname) || 'freelance-tech';
  const { user } = useAuth();

  // Detect current role segment from path or fallback to user role
  let rolePrefix = 'reports';
  const roles = ['hr', 'finance', 'project-manager', 'team-leader', 'ceo', 'admin', 'employee'];
  const matchedRole = roles.find((r) => pathname?.includes(`/${r}/`) || pathname?.endsWith(`/${r}`));
  if (matchedRole) {
    rolePrefix = `${matchedRole}/reports`;
  } else if (user?.role) {
    const roleSlugMap = {
      CEO: 'ceo/reports',
      HR_MANAGER: 'hr/reports',
      FINANCE_MANAGER: 'finance/reports',
      PROJECT_MANAGER: 'project-manager/reports',
      TEAM_LEADER: 'team-leader/reports',
      EMPLOYEE: 'employee/reports',
      ADMIN: 'admin/reports'
    };
    rolePrefix = roleSlugMap[user.role.toUpperCase()] || 'reports';
  }

  const [selectedRange, setSelectedRange] = useState('all');

  const getDateFilterParams = () => {
    const now = new Date();
    if (selectedRange === 'today') {
      const todayStr = now.toISOString().split('T')[0];
      return { startDate: todayStr, endDate: todayStr };
    }
    if (selectedRange === 'week') {
      const first = new Date(now.setDate(now.getDate() - now.getDay()));
      return { startDate: first.toISOString().split('T')[0], endDate: new Date().toISOString().split('T')[0] };
    }
    if (selectedRange === 'month') {
      const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);
      return { startDate: firstDay.toISOString().split('T')[0], endDate: new Date().toISOString().split('T')[0] };
    }
    if (selectedRange === 'year') {
      const firstDayYear = new Date(now.getFullYear(), 0, 1);
      return { startDate: firstDayYear.toISOString().split('T')[0], endDate: new Date().toISOString().split('T')[0] };
    }
    return {};
  };

  const { data, isLoading } = useQuery({
    queryKey: ['reports-overview', selectedRange],
    queryFn: () => reportService.getOverview(getDateFilterParams())
  });

  const kpis = data?.kpis || {};
  const pendingActions = data?.pendingActions || {};

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-[#211B2C]">Executive Analytics &amp; Reports</h1>
          <p className="text-xs text-[#777281] mt-0.5">
            Enterprise business intelligence, cash flow trajectories, project health, and operational performance.
          </p>
        </div>

        {/* Date Filter Pills */}
        <div className="flex flex-wrap items-center gap-1 bg-white p-1 rounded-xl border border-[#E9E5EF]">
          {DATE_RANGES.map((r) => (
            <button
              key={r.key}
              onClick={() => setSelectedRange(r.key)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                selectedRange === r.key 
                  ? 'bg-[#873CE8] text-white' 
                  : 'text-[#777281] hover:text-[#702BC5] hover:bg-[#FAF7FF]'
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center p-12">
          <Spinner />
        </div>
      ) : (
        <>
          {/* Executive Liquidity & Net Cash Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white rounded-2xl border border-[#E9E5EF] p-5 hover:border-[#873CE8]/40 transition">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold text-[#8792A4] uppercase tracking-wider">Invoiced Revenue</span>
                <span className="w-8 h-8 rounded-xl bg-[#F0E5FF] flex items-center justify-center">
                  <IndianRupee className="w-4 h-4 text-[#873CE8]" />
                </span>
              </div>
              <div className="text-2xl font-bold text-[#873CE8] mt-2">
                ₹{Number(kpis.totalInvoiced || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </div>
              <div className="text-[11px] text-[#777281] mt-1">Issued client billings</div>
            </div>

            <div className="bg-white rounded-2xl border border-[#E9E5EF] p-5 hover:border-[#873CE8]/40 transition">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold text-[#8792A4] uppercase tracking-wider">Payments Collected</span>
                <span className="w-8 h-8 rounded-xl bg-[#F0E5FF] flex items-center justify-center">
                  <IndianRupee className="w-4 h-4 text-[#873CE8]" />
                </span>
              </div>
              <div className="text-2xl font-bold text-[#873CE8] mt-2">
                ₹{Number(kpis.totalPaymentsReceived || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </div>
              <div className="text-[11px] text-[#777281] mt-1">Realized liquid inflows</div>
            </div>

            <div className="bg-white rounded-2xl border border-[#E9E5EF] p-5 hover:border-[#873CE8]/40 transition">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold text-[#8792A4] uppercase tracking-wider">Outstanding Receivables</span>
                <span className="w-8 h-8 rounded-xl bg-[#F0E5FF] flex items-center justify-center">
                  <Clock className="w-4 h-4 text-[#873CE8]" />
                </span>
              </div>
              <div className="text-2xl font-bold text-[#873CE8] mt-2">
                ₹{Number(kpis.outstandingAmount || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </div>
              <div className="text-[11px] text-[#777281] mt-1">Invoiced but unpaid</div>
            </div>

            <div className="bg-white rounded-2xl border border-[#E9E5EF] p-5 hover:border-[#873CE8]/40 transition">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold text-[#8792A4] uppercase tracking-wider">Net Cash Position</span>
                <span className="w-8 h-8 rounded-xl bg-[#F0E5FF] flex items-center justify-center">
                  <TrendingUp className="w-4 h-4 text-[#873CE8]" />
                </span>
              </div>
              <div className={`text-2xl font-bold mt-2 ${Number(kpis.netCashPosition || 0) >= 0 ? 'text-[#873CE8]' : 'text-rose-600'}`}>
                ₹{Number(kpis.netCashPosition || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </div>
              <div className="text-[11px] text-[#777281] mt-1">Net collected − Approved expenses</div>
            </div>
          </div>

          {/* Secondary KPIs */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            <div className="bg-white rounded-xl border border-[#E9E5EF] p-3.5">
              <div className="text-[11px] font-semibold text-[#777281]">Active Clients</div>
              <div className="text-lg font-bold text-[#873CE8] mt-1">{kpis.activeClients || 0} / {kpis.totalClients || 0}</div>
            </div>
            <div className="bg-white rounded-xl border border-[#E9E5EF] p-3.5">
              <div className="text-[11px] font-semibold text-[#777281]">Active Projects</div>
              <div className="text-lg font-bold text-[#873CE8] mt-1">{kpis.activeProjects || 0}</div>
            </div>
            <div className="bg-white rounded-xl border border-[#E9E5EF] p-3.5">
              <div className="text-[11px] font-semibold text-[#777281]">Completed Projects</div>
              <div className="text-lg font-bold text-[#873CE8] mt-1">{kpis.completedProjects || 0}</div>
            </div>
            <div className="bg-white rounded-xl border border-[#E9E5EF] p-3.5">
              <div className="text-[11px] font-semibold text-[#777281]">Approved Quotes</div>
              <div className="text-lg font-bold text-[#873CE8] mt-1">{kpis.approvedQuotations || 0} / {kpis.totalQuotations || 0}</div>
            </div>
            <div className="bg-white rounded-xl border border-[#E9E5EF] p-3.5">
              <div className="text-[11px] font-semibold text-[#777281]">Total Refunds</div>
              <div className="text-lg font-bold text-[#873CE8] mt-1">₹{Number(kpis.totalRefunds || 0).toLocaleString('en-IN')}</div>
            </div>
            <div className="bg-white rounded-xl border border-[#E9E5EF] p-3.5">
              <div className="text-[11px] font-semibold text-[#777281]">Corporate Expenses</div>
              <div className="text-lg font-bold text-[#873CE8] mt-1">₹{Number(kpis.totalExpenses || 0).toLocaleString('en-IN')}</div>
            </div>
          </div>

          {/* Quick Nav Report Links */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Link 
              href={`/${companySlug}/${rolePrefix}/finance`}
              className="bg-white rounded-2xl border border-[#E9E5EF] p-5 hover:border-[#873CE8]/50 hover:bg-[#FAF7FF]/40 transition-all group flex flex-col justify-between"
            >
              <div>
                <div className="w-10 h-10 rounded-xl bg-[#F0E5FF] text-[#873CE8] flex items-center justify-center font-bold mb-3 group-hover:scale-105 transition-transform">
                  <CreditCard className="w-5 h-5" />
                </div>
                <h3 className="text-sm font-bold text-[#211B2C]">Financial &amp; Cash Reports</h3>
                <p className="text-xs text-[#777281] mt-1">
                  Reconciliation of payment gateways, bank transfers, credit notes, and outstanding invoices.
                </p>
              </div>
              <div className="flex items-center gap-1 text-xs font-semibold text-[#873CE8] mt-4">
                <span>View Full Finance Report</span>
                <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>

            <Link 
              href={`/${companySlug}/${rolePrefix}/projects`}
              className="bg-white rounded-2xl border border-[#E9E5EF] p-5 hover:border-[#873CE8]/50 hover:bg-[#FAF7FF]/40 transition-all group flex flex-col justify-between"
            >
              <div>
                <div className="w-10 h-10 rounded-xl bg-[#F0E5FF] text-[#873CE8] flex items-center justify-center font-bold mb-3 group-hover:scale-105 transition-transform">
                  <FolderKanban className="w-5 h-5" />
                </div>
                <h3 className="text-sm font-bold text-[#211B2C]">Project Performance &amp; Delivery</h3>
                <p className="text-xs text-[#777281] mt-1">
                  Budget utilization, milestone completions, delay warnings, and project profitability.
                </p>
              </div>
              <div className="flex items-center gap-1 text-xs font-semibold text-[#873CE8] mt-4">
                <span>View Project Metrics</span>
                <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>

            <Link 
              href={`/${companySlug}/${rolePrefix}/custom`}
              className="bg-white rounded-2xl border border-[#E9E5EF] p-5 hover:border-[#873CE8]/50 hover:bg-[#FAF7FF]/40 transition-all group flex flex-col justify-between"
            >
              <div>
                <div className="w-10 h-10 rounded-xl bg-[#F0E5FF] text-[#873CE8] flex items-center justify-center font-bold mb-3 group-hover:scale-105 transition-transform">
                  <Layers className="w-5 h-5" />
                </div>
                <h3 className="text-sm font-bold text-[#211B2C]">Custom Report Generator</h3>
                <p className="text-xs text-[#777281] mt-1">
                  Design bespoke reports with custom filters, group-by parameters, and export to CSV or PDF.
                </p>
              </div>
              <div className="flex items-center gap-1 text-xs font-semibold text-[#873CE8] mt-4">
                <span>Configure Report</span>
                <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>
          </div>

          {/* Pending Alerts Banner */}
          {(pendingActions.pendingExpenses > 0 || pendingActions.pendingRefunds > 0 || pendingActions.delayedProjects > 0) && (
            <div className="bg-amber-50 rounded-2xl border border-amber-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-amber-900">
              <div className="flex items-center gap-3">
                <AlertCircle className="w-5 h-5 text-amber-600 shrink-0" />
                <div>
                  <span className="font-bold">Attention Required: </span>
                  <span>{pendingActions.pendingExpenses || 0} expenses pending approval, </span>
                  <span>{pendingActions.pendingRefunds || 0} refunds queued, </span>
                  <span>{pendingActions.delayedProjects || 0} projects behind schedule.</span>
                </div>
              </div>
              <Link 
                href={`/${companySlug}/${matchedRole ? matchedRole : 'accounting'}/claims`}
                className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-xl font-semibold text-[11px] self-start sm:self-auto transition-colors"
              >
                Review Items
              </Link>
            </div>
          )}
        </>
      )}
    </div>
  );
}
