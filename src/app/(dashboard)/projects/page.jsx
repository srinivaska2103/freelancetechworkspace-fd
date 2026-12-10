'use client';

import { useProjects } from '@/features/projects/hooks/useProjects';
import Link from 'next/link';
import {
  FolderKanban,
  CheckCircle2,
  Clock,
  AlertCircle,
  XCircle,
  TrendingUp,
  CreditCard,
  IndianRupee,
  Plus,
  RefreshCw,
  ArrowRight,
  UserCheck,
  CalendarDays,
  FileText
} from 'lucide-react';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from 'recharts';
import { usePathname } from 'next/navigation';
import { extractCompanySlugFromPath } from '@/utils/companyHelper';

export default function ProjectOverviewPage() {
  const pathname = usePathname();
  const companySlug = extractCompanySlugFromPath(pathname) || 'freelance-tech';
  const isTl = pathname?.includes('/team-leader');
  const isPm = pathname?.includes('/project-manager');
  const isCeo = pathname?.includes('/ceo');
  const isAdmin = pathname?.includes('/admin');
  const isEmployee = pathname?.includes('/employee');

  const roleBase = isEmployee
    ? 'employee'
    : isTl
    ? 'team-leader'
    : isPm
    ? 'project-manager'
    : isCeo
    ? 'ceo'
    : isAdmin
    ? 'admin'
    : null;

  const getProjectWorkspaceHref = (id) => {
    return roleBase ? `/${companySlug}/${roleBase}/projects/${id}` : `/${companySlug}/projects/${id}`;
  };

  const getSubsystemHref = (subPath) => {
    return roleBase ? `/${companySlug}/${roleBase}/projects/${subPath}` : `/${companySlug}/projects/${subPath}`;
  };

  const projectsListHref = roleBase ? `/${companySlug}/${roleBase}/projects` : `/${companySlug}/projects/list`;

  // Role-appropriate create project link
  const createProjectHref = isTl
    ? `/${companySlug}/team-leader/projects/new`
    : isPm
    ? `/${companySlug}/project-manager/projects/new`
    : isCeo
    ? `/${companySlug}/ceo/projects/new`
    : isAdmin
    ? `/${companySlug}/admin/projects/new`
    : `/${companySlug}/projects/new`;

  const { stats, isStatsLoading, projects, isProjectListLoading, refetchStats, refetchProjects } = useProjects({
    limit: 6
  });

  const chartData = [
    { name: 'Not Started', value: stats.notStarted || 0, color: '#94A3B8' },
    { name: 'Active / In Progress', value: stats.activeProjects || 0, color: '#3B82F6' },
    { name: 'On Hold', value: stats.onHold || 0, color: '#F59E0B' },
    { name: 'Completed', value: stats.completed || 0, color: '#10B981' },
    { name: 'Delayed', value: stats.delayed || 0, color: '#EF4444' },
    { name: 'Cancelled', value: stats.cancelled || 0, color: '#64748B' }
  ].filter((d) => d.value > 0);

  const fin = stats.financials || {};

  const getStatusBadge = (s) => {
    const config = {
      NEW: { label: 'New', bg: 'bg-slate-50 text-slate-700 border-slate-200' },
      PLANNING: { label: 'Planning', bg: 'bg-purple-50 text-purple-700 border-purple-200' },
      IN_PROGRESS: { label: 'In Progress', bg: 'bg-[#F2EAFE] text-[#5400C7] border-[#E9D5FF]' },
      REVIEW: { label: 'In Review', bg: 'bg-amber-50 text-amber-700 border-amber-200' },
      CLIENT_APPROVAL: { label: 'Client Approval', bg: 'bg-cyan-50 text-cyan-700 border-cyan-200' },
      ON_HOLD: { label: 'On Hold', bg: 'bg-amber-50 text-amber-700 border-amber-200' },
      COMPLETED: { label: 'Completed', bg: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
      CANCELLED: { label: 'Cancelled', bg: 'bg-rose-50 text-rose-700 border-rose-200' }
    };
    const c = config[s] || { label: s, bg: 'bg-slate-50 text-slate-700 border-slate-200' };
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
          <h1 className="text-xl font-bold tracking-tight text-[#111827]">Project Management Overview</h1>
          <p className="text-xs text-[#64748B] mt-0.5">
            Real-time delivery progress, milestone deadlines, task execution velocity, and contract cashflow balances.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            onClick={() => {
              refetchStats();
              refetchProjects();
            }}
            className="p-2 rounded-[10px] bg-white border border-[#E2E8F0] text-[#64748B] hover:text-[#111827] shadow-xs cursor-pointer transition"
            title="Refresh statistics"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
          <Link
            href={createProjectHref}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#873CE8] hover:bg-[#742BD0] text-white text-xs font-semibold transition"
          >
            <Plus className="w-4 h-4" />
            <span>Create Project</span>
          </Link>
        </div>
      </div>

      {/* KPI Count Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-3">
        <div className="p-3.5 rounded-2xl bg-white border border-[#E9E5EF]">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-[#8792A4]">Total Projects</span>
          <div className="text-lg font-bold text-[#873CE8] mt-1">{stats.total || 0}</div>
        </div>
        <div className="p-3.5 rounded-2xl bg-white border border-[#E9E5EF]">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-[#8792A4]">Active Delivery</span>
          <div className="text-lg font-bold text-[#873CE8] mt-1">{stats.activeProjects || 0}</div>
        </div>
        <div className="p-3.5 rounded-2xl bg-white border border-[#E9E5EF]">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-[#8792A4]">Not Started</span>
          <div className="text-lg font-bold text-[#873CE8] mt-1">{stats.notStarted || 0}</div>
        </div>
        <div className="p-3.5 rounded-2xl bg-white border border-[#E9E5EF]">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-[#8792A4]">In Progress</span>
          <div className="text-lg font-bold text-[#873CE8] mt-1">{stats.inProgress || 0}</div>
        </div>
        <div className="p-3.5 rounded-2xl bg-white border border-[#E9E5EF]">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-[#8792A4]">On Hold</span>
          <div className="text-lg font-bold text-[#873CE8] mt-1">{stats.onHold || 0}</div>
        </div>
        <div className="p-3.5 rounded-2xl bg-white border border-[#E9E5EF]">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-[#8792A4]">Completed</span>
          <div className="text-lg font-bold text-[#873CE8] mt-1">{stats.completed || 0}</div>
        </div>
        <div className="p-3.5 rounded-2xl bg-white border border-[#E9E5EF]">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-[#8792A4]">Delayed</span>
          <div className="text-lg font-bold text-[#873CE8] mt-1">{stats.delayed || 0}</div>
        </div>
        <div className="p-3.5 rounded-2xl bg-white border border-[#E9E5EF]">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-[#8792A4]">Cancelled</span>
          <div className="text-lg font-bold text-[#873CE8] mt-1">{stats.cancelled || 0}</div>
        </div>
      </div>

      {/* Financial Health Row (Hidden for Team Leader, visible for CEO / PM / Finance) */}
      {!isTl && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
          <div className="p-4 rounded-2xl bg-white border border-[#E9E5EF]">
            <span className="text-[11px] font-semibold text-[#777281]">Total Contract Value</span>
            <div className="text-base font-bold text-[#873CE8] mt-1 font-mono truncate">
              ₹ {(fin.totalProjectValue || 0).toLocaleString('en-IN')}
            </div>
            <span className="text-[10px] text-[#8792A4] block mt-0.5">Approved budgets</span>
          </div>

          <div className="p-4 rounded-2xl bg-white border border-[#E9E5EF]">
            <span className="text-[11px] font-semibold text-[#777281]">Advance Received</span>
            <div className="text-base font-bold text-[#873CE8] mt-1 font-mono truncate">
              ₹ {(fin.totalAdvanceReceived || 0).toLocaleString('en-IN')}
            </div>
            <span className="text-[10px] text-[#8792A4] block mt-0.5">Mobilization capital</span>
          </div>

          <div className="p-4 rounded-2xl bg-white border border-[#E9E5EF]">
            <span className="text-[11px] font-semibold text-[#777281]">Payments Collected</span>
            <div className="text-base font-bold text-[#873CE8] mt-1 font-mono truncate">
              ₹ {(fin.totalPaymentsReceived || 0).toLocaleString('en-IN')}
            </div>
            <span className="text-[10px] text-[#8792A4] block mt-0.5">Real verified cash</span>
          </div>

          <div className="p-4 rounded-2xl bg-white border border-[#E9E5EF]">
            <span className="text-[11px] font-semibold text-[#777281]">Outstanding Dues</span>
            <div className="text-base font-bold text-[#873CE8] mt-1 font-mono truncate">
              ₹ {(fin.outstandingAmount || 0).toLocaleString('en-IN')}
            </div>
            <span className="text-[10px] text-[#8792A4] block mt-0.5">Contract balance</span>
          </div>

          <div className="p-4 rounded-2xl bg-white border border-[#E9E5EF]">
            <span className="text-[11px] font-semibold text-[#777281]">Project Expenses</span>
            <div className="text-base font-bold text-[#873CE8] mt-1 font-mono truncate">
              ₹ {(fin.totalExpenses || 0).toLocaleString('en-IN')}
            </div>
            <span className="text-[10px] text-[#8792A4] block mt-0.5">Recorded expenditures</span>
          </div>

          <div className="p-4 rounded-2xl bg-white border border-[#E9E5EF]">
            <span className="text-[11px] font-semibold text-[#777281]">Net Cash Position</span>
            <div className="text-base font-bold text-[#873CE8] mt-1 font-mono truncate">
              ₹ {(fin.netCashPosition || 0).toLocaleString('en-IN')}
            </div>
            <span className="text-[10px] text-[#8792A4] block mt-0.5">Collections minus expenses</span>
          </div>
        </div>
      )}

      {/* Analytics Charts & Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Status Distribution */}
        <div className="p-5 rounded-[16px] bg-white border border-[#E2E8F0] shadow-xs flex flex-col">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-sm font-bold text-[#111827]">Delivery Pipeline Distribution</h2>
            <span className="text-[11px] text-[#64748B]">Live PostgreSQL</span>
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
              <div className="text-center text-xs text-[#64748B]">No project records active.</div>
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

        {/* Quick Operations Matrix */}
        <div className="lg:col-span-2 p-5 rounded-[16px] bg-white border border-[#E2E8F0] shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-[#111827]">Delivery Modules &amp; Subsystems</h2>
              <p className="text-[11px] text-[#64748B]">Direct access to project execution operations.</p>
            </div>
            <Link
              href={projectsListHref}
              className="text-xs font-semibold text-[#2563EB] hover:underline flex items-center gap-1"
            >
              <span>View All Projects</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <Link
              href={getSubsystemHref('calendar')}
              className="p-4 rounded-[12px] bg-[#F8FAFC] border border-[#E2E8F0] hover:border-blue-300 transition block group"
            >
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-[10px] bg-blue-100 text-[#5400C7] flex items-center justify-center font-bold">
                  <CalendarDays className="w-4 h-4" />
                </div>
                <div>
                  <div className="font-semibold text-xs text-[#111827] group-hover:text-[#6A00F4] transition">
                    Project Calendar &amp; Deadlines
                  </div>
                  <div className="text-[11px] text-[#64748B]">Timeline agenda across projects, sprints &amp; tasks</div>
                </div>
              </div>
            </Link>

            <Link
              href={getSubsystemHref('milestones')}
              className="p-4 rounded-[12px] bg-[#F8FAFC] border border-[#E2E8F0] hover:border-blue-300 transition block group"
            >
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-[10px] bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
                  <CheckCircle2 className="w-4 h-4" />
                </div>
                <div>
                  <div className="font-semibold text-xs text-[#111827] group-hover:text-[#6A00F4] transition">
                    Milestone Tracking &amp; Deliverables
                  </div>
                  <div className="text-[11px] text-[#64748B]">Track target deliverable dates and client acceptances</div>
                </div>
              </div>
            </Link>

            <Link
              href={roleBase ? `/${companySlug}/${roleBase}/tasks` : `/${companySlug}/projects/tasks`}
              className="p-4 rounded-[12px] bg-[#F8FAFC] border border-[#E2E8F0] hover:border-blue-300 transition block group"
            >
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-[10px] bg-purple-100 text-purple-700 flex items-center justify-center font-bold">
                  <FolderKanban className="w-4 h-4" />
                </div>
                <div>
                  <div className="font-semibold text-xs text-[#111827] group-hover:text-[#6A00F4] transition">
                    Task Boards &amp; Workload
                  </div>
                  <div className="text-[11px] text-[#64748B]">Kanban &amp; list views with employee task assignments</div>
                </div>
              </div>
            </Link>

            <Link
              href={getSubsystemHref('documents')}
              className="p-4 rounded-[12px] bg-[#F8FAFC] border border-[#E2E8F0] hover:border-blue-300 transition block group"
            >
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-[10px] bg-amber-100 text-amber-700 flex items-center justify-center font-bold">
                  <FileText className="w-4 h-4" />
                </div>
                <div>
                  <div className="font-semibold text-xs text-[#111827] group-hover:text-[#6A00F4] transition">
                    Project Documents Vault
                  </div>
                  <div className="text-[11px] text-[#64748B]">Central repository for client specs, contracts &amp; assets</div>
                </div>
              </div>
            </Link>
          </div>
        </div>
      </div>

      {/* Recently Active Projects Table */}
      <div className="p-5 rounded-[16px] bg-white border border-[#E2E8F0] shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-sm font-bold text-[#111827]">Recently Updated Projects</h2>
            <p className="text-[11px] text-[#64748B]">Live delivery tracking from PostgreSQL database.</p>
          </div>
          <Link
            href={projectsListHref}
            className="text-xs font-semibold text-[#2563EB] hover:underline flex items-center gap-1"
          >
            <span>Open All Projects Table</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {isProjectListLoading ? (
          <div className="py-12 text-center text-xs text-[#64748B]">Loading project records...</div>
        ) : projects.length === 0 ? (
          <div className="py-12 text-center text-xs text-[#64748B]">
            No projects registered yet.{' '}
            <Link href={createProjectHref} className="text-[#6A00F4] font-semibold hover:underline">
              Create your first project
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="text-[11px] font-semibold text-[#64748B] bg-[#F8FAFC] border-b border-[#E2E8F0]">
                <tr>
                  <th className="py-3 px-3">Project</th>
                  <th className="py-3 px-3">Client</th>
                  <th className="py-3 px-3">Project Manager</th>
                  <th className="py-3 px-3">Timeline</th>
                  {!isTl && <th className="py-3 px-3">Budget</th>}
                  <th className="py-3 px-3">Tasks / Milestones</th>
                  <th className="py-3 px-3">Status</th>
                  <th className="py-3 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {projects.map((p) => (
                  <tr key={p.id} className="hover:bg-[#F8FAFC] transition">
                    <td className="py-3 px-3">
                      <Link
                        href={getProjectWorkspaceHref(p.id)}
                        className="font-bold text-[#111827] hover:text-[#2563EB] transition"
                      >
                        {p.name}
                      </Link>
                      <div className="text-[10px] text-[#64748B] font-mono">{p.projectCode}</div>
                    </td>
                    <td className="py-3 px-3">
                      <div className="font-semibold text-[#111827]">{p.client?.companyName}</div>
                      <div className="text-[10px] text-[#64748B] font-mono">{p.client?.clientCode}</div>
                    </td>
                    <td className="py-3 px-3">
                      {p.projectManager ? (
                        <span className="font-medium text-[#111827]">
                          {p.projectManager.user?.firstName} {p.projectManager.user?.lastName}
                        </span>
                      ) : (
                        <span className="text-amber-600 font-medium text-[11px]">Unassigned</span>
                      )}
                    </td>
                    <td className="py-3 px-3 text-[11px]">
                      <div>{p.startDate ? new Date(p.startDate).toLocaleDateString() : 'Immediate'}</div>
                      <div className="text-[#64748B]">
                        Due: {p.endDate ? new Date(p.endDate).toLocaleDateString() : 'TBD'}
                      </div>
                    </td>
                    {!isTl && (
                      <td className="py-3 px-3 font-mono font-semibold text-[#111827]">
                        ₹ {parseFloat(p.totalValue || p.budget || 0).toLocaleString('en-IN')}
                      </td>
                    )}
                    <td className="py-3 px-3 text-[#64748B]">
                      {p._count?.tasks || 0} tasks &bull; {p._count?.milestones || 0} milestones
                    </td>
                    <td className="py-3 px-3">{getStatusBadge(p.status)}</td>
                    <td className="py-3 px-3 text-right">
                      <Link
                        href={getProjectWorkspaceHref(p.id)}
                        className="text-xs font-semibold text-[#2563EB] hover:underline"
                      >
                        Workspace &rarr;
                      </Link>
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
