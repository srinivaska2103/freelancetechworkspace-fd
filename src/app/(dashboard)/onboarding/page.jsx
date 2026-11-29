'use client';

import { useOnboarding } from '@/features/onboarding/hooks/useOnboarding';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { getRoleScopedPath } from '@/utils/routeHelper';
import {
  UserCheck,
  Clock,
  FileCheck,
  CheckCircle2,
  XCircle,
  FileText,
  ArrowRight,
  Plus,
  RefreshCw,
  Building2,
  Calendar,
  AlertCircle,
  Trash2
} from 'lucide-react';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from 'recharts';

export default function OnboardingOverviewPage() {
  const pathname = usePathname();
  const { stats, isStatsLoading, onboardings, isOnboardingListLoading, refetchStats, refetchOnboardings, deleteOnboarding } = useOnboarding({
    limit: 6
  });

  const chartData = [
    { name: 'Pending Initial', value: stats.pending || 0, color: '#F59E0B' },
    { name: 'Documents Pending', value: stats.documentsPending || 0, color: '#3B82F6' },
    { name: 'Requirements Pending', value: stats.requirementsPending || 0, color: '#8B5CF6' },
    { name: 'Advance Pending', value: stats.advancePending || 0, color: '#EC4899' },
    { name: 'Completed', value: stats.completed || 0, color: '#10B981' },
    { name: 'Cancelled', value: stats.cancelled || 0, color: '#EF4444' }
  ].filter((d) => d.value > 0);

  const getStatusBadge = (status) => {
    const config = {
      PENDING: { label: 'Pending', bg: 'bg-amber-50 text-amber-700 border-amber-200' },
      DOCUMENTS_PENDING: { label: 'Docs Pending', bg: 'bg-[#F2EAFE] text-[#5400C7] border-[#E9D5FF]' },
      REQUIREMENTS_PENDING: { label: 'Requirements Pending', bg: 'bg-purple-50 text-purple-700 border-purple-200' },
      ADVANCE_PENDING: { label: 'Advance Pending', bg: 'bg-pink-50 text-pink-700 border-pink-200' },
      COMPLETED: { label: 'Completed', bg: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
      CANCELLED: { label: 'Cancelled', bg: 'bg-rose-50 text-rose-700 border-rose-200' }
    };
    const c = config[status] || { label: status, bg: 'bg-slate-50 text-slate-700 border-slate-200' };
    return (
      <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${c.bg}`}>
        {c.label}
      </span>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-[#111827]">Client Onboarding Overview</h1>
          <p className="text-xs text-[#64748B] mt-0.5">
            Monitor client agreement signings, requirements gathering, project manager handoffs, and advance disbursements.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            onClick={() => {
              refetchStats();
              refetchOnboardings();
            }}
            className="p-2 rounded-[10px] bg-white border border-[#E2E8F0] text-[#64748B] hover:text-[#111827] shadow-xs cursor-pointer transition"
            title="Refresh pipeline"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
          <Link
            href={getRoleScopedPath(pathname, 'onboarding/new')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[12px] bg-[#2563EB] hover:bg-[#5400C7] text-white text-xs font-semibold shadow-md shadow-[#6A00F4]/20 transition"
          >
            <Plus className="w-4 h-4" />
            <span>Start Client Onboarding</span>
          </Link>
        </div>
      </div>

      {/* KPI Metric Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3.5">
        <div className="p-4 rounded-[14px] bg-white border border-[#E2E8F0] shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-medium text-[#64748B]">Total Onboardings</span>
            <UserCheck className="w-4 h-4 text-[#6A00F4]" />
          </div>
          <div className="text-xl font-bold text-[#111827] mt-1.5">
            {isStatsLoading ? '...' : stats.total || 0}
          </div>
          <div className="text-[10px] text-[#64748B] mt-0.5">All accounts initiated</div>
        </div>

        <div className="p-4 rounded-[14px] bg-white border border-[#E2E8F0] shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-medium text-[#64748B]">Pending Initial</span>
            <Clock className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-xl font-bold text-[#111827] mt-1.5">
            {isStatsLoading ? '...' : stats.pending || 0}
          </div>
          <div className="text-[10px] text-[#64748B] mt-0.5">Awaiting setup steps</div>
        </div>

        <div className="p-4 rounded-[14px] bg-white border border-[#E2E8F0] shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-medium text-[#64748B]">Docs Pending</span>
            <FileText className="w-4 h-4 text-[#6A00F4]" />
          </div>
          <div className="text-xl font-bold text-[#111827] mt-1.5">
            {isStatsLoading ? '...' : stats.documentsPending || 0}
          </div>
          <div className="text-[10px] text-[#64748B] mt-0.5">Agreements missing</div>
        </div>

        <div className="p-4 rounded-[14px] bg-white border border-[#E2E8F0] shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-medium text-[#64748B]">Advance Due</span>
            <AlertCircle className="w-4 h-4 text-pink-500" />
          </div>
          <div className="text-xl font-bold text-[#111827] mt-1.5">
            {isStatsLoading ? '...' : stats.advancePending || 0}
          </div>
          <div className="text-[10px] text-[#64748B] mt-0.5">Mobilization payment</div>
        </div>

        <div className="p-4 rounded-[14px] bg-white border border-[#E2E8F0] shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-medium text-[#64748B]">Completed</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-xl font-bold text-[#111827] mt-1.5">
            {isStatsLoading ? '...' : stats.completed || 0}
          </div>
          <div className="text-[10px] text-[#64748B] mt-0.5">Ready for project build</div>
        </div>

        <div className="p-4 rounded-[14px] bg-white border border-[#E2E8F0] shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-medium text-[#64748B]">Cancelled</span>
            <XCircle className="w-4 h-4 text-rose-600" />
          </div>
          <div className="text-xl font-bold text-[#111827] mt-1.5">
            {isStatsLoading ? '...' : stats.cancelled || 0}
          </div>
          <div className="text-[10px] text-[#64748B] mt-0.5">Terminated workflows</div>
        </div>
      </div>

      {/* Analytics Chart & Pipeline Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Donut Chart */}
        <div className="p-5 rounded-[16px] bg-white border border-[#E2E8F0] shadow-xs flex flex-col">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-sm font-bold text-[#111827]">Onboarding Status Distribution</h2>
            <span className="text-[11px] text-[#64748B]">Live Funnel</span>
          </div>

          <div className="h-56 w-full flex items-center justify-center">
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={chartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={80}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      borderColor: '#E2E8F0',
                      borderRadius: '8px',
                      fontSize: '11px',
                      color: '#111827'
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="text-center text-xs text-[#64748B]">
                No onboarding active. Start an onboarding flow to see funnel distribution.
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#E2E8F0] text-[11px]">
            {chartData.map((d, i) => (
              <div key={i} className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: d.color }} />
                <span className="text-[#64748B] truncate">{d.name}:</span>
                <span className="font-semibold text-[#111827]">{d.value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Actionable Steps & Workflow Requirements */}
        <div className="lg:col-span-2 p-5 rounded-[16px] bg-white border border-[#E2E8F0] shadow-xs">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h2 className="text-sm font-bold text-[#111827]">5-Step Onboarding Architecture</h2>
              <p className="text-[11px] text-[#64748B]">Rigorous business safeguards enforced prior to project commencement.</p>
            </div>
            <Link
              href={getRoleScopedPath(pathname, 'onboarding/clients')}
              className="text-xs font-semibold text-[#2563EB] hover:underline flex items-center gap-1"
            >
              <span>View All</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="space-y-3">
            <div className="flex items-start gap-3 p-3 rounded-[12px] bg-[#F8FAFC] border border-[#E2E8F0]">
              <div className="w-7 h-7 rounded-full bg-blue-100 text-[#5400C7] font-bold text-xs flex items-center justify-center shrink-0">
                1
              </div>
              <div className="text-xs">
                <div className="font-semibold text-[#111827]">Client &amp; Quotation Binding</div>
                <div className="text-[#64748B] mt-0.5">Link an approved formal quotation or register brand-new enterprise business scope.</div>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3 rounded-[12px] bg-[#F8FAFC] border border-[#E2E8F0]">
              <div className="w-7 h-7 rounded-full bg-blue-100 text-[#5400C7] font-bold text-xs flex items-center justify-center shrink-0">
                2
              </div>
              <div className="text-xs">
                <div className="font-semibold text-[#111827]">Signed Agreement Execution</div>
                <div className="text-[#64748B] mt-0.5">Upload legally executed service level agreements (SLA) or NDA contracts.</div>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3 rounded-[12px] bg-[#F8FAFC] border border-[#E2E8F0]">
              <div className="w-7 h-7 rounded-full bg-blue-100 text-[#5400C7] font-bold text-xs flex items-center justify-center shrink-0">
                3
              </div>
              <div className="text-xs">
                <div className="font-semibold text-[#111827]">Technical Requirements Gathering</div>
                <div className="text-[#64748B] mt-0.5">Document architecture specifications, deliverables, reference credentials, and deadlines.</div>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3 rounded-[12px] bg-[#F8FAFC] border border-[#E2E8F0]">
              <div className="w-7 h-7 rounded-full bg-blue-100 text-[#5400C7] font-bold text-xs flex items-center justify-center shrink-0">
                4
              </div>
              <div className="text-xs">
                <div className="font-semibold text-[#111827]">Mobilization Advance Verification</div>
                <div className="text-[#64748B] mt-0.5">Enforce real completed payment confirmation before project execution kick-off.</div>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3 rounded-[12px] bg-[#F8FAFC] border border-[#E2E8F0]">
              <div className="w-7 h-7 rounded-full bg-emerald-100 text-emerald-700 font-bold text-xs flex items-center justify-center shrink-0">
                5
              </div>
              <div className="text-xs">
                <div className="font-semibold text-[#111827]">Project Manager Assignment &amp; Handoff</div>
                <div className="text-[#64748B] mt-0.5">Designate executive leadership and transition directly into active development.</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Onboarding Records */}
      <div className="p-5 rounded-[16px] bg-white border border-[#E2E8F0] shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-sm font-bold text-[#111827]">Recent Client Onboardings</h2>
            <p className="text-[11px] text-[#64748B]">Real-time pipeline progression from PostgreSQL.</p>
          </div>
          <Link
            href={getRoleScopedPath(pathname, 'onboarding/clients')}
            className="text-xs font-semibold text-[#2563EB] hover:underline flex items-center gap-1"
          >
            <span>View All Records</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {isOnboardingListLoading ? (
          <div className="py-12 text-center text-xs text-[#64748B]">Loading onboarding records...</div>
        ) : onboardings.length === 0 ? (
          <div className="py-12 text-center text-xs text-[#64748B]">
            No client onboarding records initialized yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="text-[11px] font-semibold text-[#64748B] bg-[#F8FAFC] border-b border-[#E2E8F0]">
                <tr>
                  <th className="py-2.5 px-3">Client</th>
                  <th className="py-2.5 px-3">Quotation Reference</th>
                  <th className="py-2.5 px-3">Project Manager</th>
                  <th className="py-2.5 px-3">Checklist Steps</th>
                  <th className="py-2.5 px-3">Advance Status</th>
                  <th className="py-2.5 px-3">Pipeline Status</th>
                  <th className="py-2.5 px-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {onboardings.map((item) => (
                  <tr key={item.id} className="hover:bg-[#F8FAFC] transition">
                    <td className="py-3 px-3">
                      <div className="font-semibold text-[#111827]">{item.client?.companyName}</div>
                      <div className="text-[10px] text-[#64748B] font-mono">{item.client?.clientCode}</div>
                    </td>
                    <td className="py-3 px-3">
                      {item.quotation ? (
                        <div>
                          <span className="font-semibold text-[#111827]">{item.quotation.quotationNo}</span>
                          <span className="text-[10px] text-[#64748B] block">₹ {parseFloat(item.quotation.totalAmount || 0).toLocaleString('en-IN')}</span>
                        </div>
                      ) : (
                        <span className="text-[#94A3B8] italic text-[11px]">Direct Onboarding</span>
                      )}
                    </td>
                    <td className="py-3 px-3">
                      {item.projectManager ? (
                        <span className="font-medium text-[#111827]">
                          {item.projectManager.user?.firstName} {item.projectManager.user?.lastName}
                        </span>
                      ) : (
                        <span className="text-amber-600 font-medium text-[11px]">Unassigned</span>
                      )}
                    </td>
                    <td className="py-3 px-3">
                      <div className="flex items-center gap-2">
                        <div className="w-20 bg-slate-100 rounded-full h-2 overflow-hidden">
                          <div
                            className="bg-[#6A00F4] h-2 rounded-full"
                            style={{ width: `${Math.round(((item.completedSteps || 0) / (item.totalSteps || 5)) * 100)}%` }}
                          />
                        </div>
                        <span className="text-[11px] font-semibold text-[#111827]">
                          {item.completedSteps || 0}/{item.totalSteps || 5}
                        </span>
                      </div>
                    </td>
                    <td className="py-3 px-3">
                      {item.isAdvanceReceived ? (
                        <span className="text-emerald-600 font-semibold text-[11px] flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Received</span>
                        </span>
                      ) : (
                        <span className="text-pink-600 font-semibold text-[11px]">
                          Pending (₹ {parseFloat(item.advanceRequired || 0).toLocaleString('en-IN')})
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-3">{getStatusBadge(item.status)}</td>
                    <td className="py-3 px-3 text-right">
                      <div className="flex items-center justify-end gap-2.5">
                        <Link
                          href={getRoleScopedPath(pathname, 'clients', item.clientId)}
                          className="text-xs font-semibold text-[#2563EB] hover:underline"
                        >
                          Manage
                        </Link>
                        <button
                          onClick={async () => {
                            const name = item.client?.companyName || 'this client';
                            if (window.confirm(`Are you sure you want to delete the onboarding record for "${name}"? This action cannot be undone.`)) {
                              try {
                                await deleteOnboarding(item.clientId);
                              } catch (err) {
                                alert(err?.response?.data?.message || 'Failed to delete onboarding record.');
                              }
                            }
                          }}
                          className="p-1 text-slate-400 hover:text-rose-600 transition cursor-pointer"
                          title="Delete Onboarding"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
