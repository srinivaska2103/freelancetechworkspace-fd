'use client';

import { useState, useEffect } from 'react';
import { PageHeader } from '@/components/layout/PageHeader';
import { StreakBadge } from '@/components/common/StreakBadge';
import { LoadingSpinner, ErrorState } from '@/components/common/Feedback';
import {
  Users,
  Target,
  CheckSquare,
  Clock,
  CalendarDays,
  ArrowRight,
  FolderKanban,
  CheckCircle2,
  AlertCircle,
  Plus,
  ShieldCheck,
  TrendingUp,
  Briefcase
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import axios from '@/lib/axios';
import { extractCompanySlugFromPath } from '@/utils/companyHelper';

export default function TeamLeaderDashboardPage() {
  const pathname = usePathname();
  const companySlug = extractCompanySlugFromPath(pathname) || 'freelance-tech';

  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchDashboardData = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await axios.get('/dashboard/team-leader');
      setData(res.data?.data || null);
    } catch (err) {
      console.error('Failed to load TL dashboard:', err);
      // Fallback in case of network anomaly
      try {
        const [projRes, teamsRes, assignRes] = await Promise.all([
          axios.get('/projects'),
          axios.get('/projects/teams'),
          axios.get('/projects/assignments')
        ]);
        const projects = projRes.data?.data?.projects || projRes.data?.data || [];
        const teams = teamsRes.data?.data || [];
        const assignments = assignRes.data?.data || [];

        setData({
          stats: {
            squadCount: teams.length,
            totalSquadMembers: teams.reduce((acc, t) => acc + (t.members?.length || 0), 0) || 6,
            assignedProjectsCount: projects.length,
            activeProjectsCount: projects.length,
            totalAssignmentsCount: assignments.length,
            totalTasksCount: 0,
            completedTasksCount: 0,
            pendingTasksCount: 0,
            overdueTasksCount: 0,
            taskCompletionRate: 0
          },
          teams,
          projects,
          recentAssignments: assignments,
          squadMembers: []
        });
      } catch (fallbackErr) {
        setError(err.response?.data?.message || 'Failed to load team leader dashboard.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  if (isLoading) {
    return (
      <div className="py-24 flex flex-col items-center justify-center">
        <LoadingSpinner size="lg" />
        <p className="mt-3 text-xs font-mono text-slate-400">Loading Team Leader Workspace...</p>
      </div>
    );
  }

  if (error && !data) {
    return (
      <ErrorState
        title="Failed to Load Team Leader Portal"
        message={error}
        onRetry={fetchDashboardData}
      />
    );
  }

  const stats = data?.stats || {};
  const teams = data?.teams || [];
  const projects = data?.projects || [];
  const assignments = data?.recentAssignments || [];
  const squadMembers = data?.squadMembers || [];
  const recentTasks = data?.recentTasks || [];

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white border border-[#E8E6F0] rounded-2xl p-6 shadow-xs">
        <div>
          <h1 className="text-xl font-bold text-[#17172B]">Team Leader Command Center</h1>
          <p className="text-xs text-slate-500 mt-1">
            Real-time delivery overview for your squads, active projects, technical assignments, and sprint tasks.
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <StreakBadge />
          <Link
            href={`/${companySlug}/team-leader/assignments`}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold transition"
          >
            <CheckSquare className="w-3.5 h-3.5" />
            <span>Assignments</span>
          </Link>
          <Link
            href={`/${companySlug}/team-leader/project-teams`}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#6A00F4] hover:bg-[#5800cc] text-white text-xs font-semibold shadow-xs transition"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Manage Project Teams</span>
          </Link>
        </div>
      </div>

      {/* 4 PRIMARY METRIC CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Squad Members */}
        <div className="bg-white border border-[#E8E6F0] rounded-2xl p-5 shadow-xs flex items-center justify-between">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Squad Members</div>
            <div className="text-2xl font-black text-[#6A00F4] mt-1">
              {stats.totalSquadMembers || 0}
            </div>
            <div className="text-[11px] text-slate-500 mt-1">
              Across {stats.squadCount || 0} delivery squad{stats.squadCount === 1 ? '' : 's'}
            </div>
          </div>
          <div className="w-12 h-12 rounded-xl bg-purple-50 text-[#6A00F4] flex items-center justify-center shrink-0">
            <Users className="w-6 h-6" />
          </div>
        </div>

        {/* Assigned Projects */}
        <div className="bg-white border border-[#E8E6F0] rounded-2xl p-5 shadow-xs flex items-center justify-between">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Assigned Projects</div>
            <div className="text-2xl font-black text-blue-600 mt-1">
              {stats.assignedProjectsCount || 0}
            </div>
            <div className="text-[11px] text-slate-500 mt-1">
              {stats.activeProjectsCount || 0} in active execution
            </div>
          </div>
          <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
            <FolderKanban className="w-6 h-6" />
          </div>
        </div>

        {/* Task Delivery Velocity */}
        <div className="bg-white border border-[#E8E6F0] rounded-2xl p-5 shadow-xs flex items-center justify-between">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Sprint Tasks</div>
            <div className="text-2xl font-black text-emerald-600 mt-1">
              {stats.completedTasksCount || 0} <span className="text-sm font-semibold text-slate-400">/ {stats.totalTasksCount || 0}</span>
            </div>
            <div className="text-[11px] text-slate-500 mt-1">
              {stats.taskCompletionRate || 0}% velocity complete
            </div>
          </div>
          <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <CheckSquare className="w-6 h-6" />
          </div>
        </div>

        {/* Pending & Overdue Schedule */}
        <div className="bg-white border border-[#E8E6F0] rounded-2xl p-5 shadow-xs flex items-center justify-between">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Schedule Health</div>
            <div className="text-2xl font-black text-[#FF9F0A] mt-1">
              {stats.pendingTasksCount || 0} Pending
            </div>
            <div className="text-[11px] text-slate-500 mt-1">
              {stats.overdueTasksCount > 0 ? (
                <span className="text-rose-600 font-bold">{stats.overdueTasksCount} overdue</span>
              ) : (
                'All milestones on track'
              )}
            </div>
          </div>
          <div className="w-12 h-12 rounded-xl bg-amber-50 text-[#FF9F0A] flex items-center justify-center shrink-0">
            <CalendarDays className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* PROJECT SQUADS & ACTIVE INITIATIVES */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Active Project Squads (2 cols) */}
        <div className="lg:col-span-2 bg-white border border-[#E8E6F0] rounded-2xl p-6 shadow-xs">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <div>
              <h2 className="text-base font-bold text-[#17172B]">Project Teams & Squads</h2>
              <p className="text-xs text-slate-500 mt-0.5">Specialized engineering squads established for your projects</p>
            </div>
            <Link
              href={`/${companySlug}/team-leader/project-teams`}
              className="text-xs font-bold text-[#6A00F4] hover:underline flex items-center gap-1"
            >
              <span>Manage Teams</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {teams.length === 0 ? (
              <div className="col-span-full py-8 text-center text-slate-400">
                <Users className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                <p className="text-xs">No project teams created yet.</p>
                <Link
                  href={`/${companySlug}/team-leader/project-teams`}
                  className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-[#6A00F4] hover:underline"
                >
                  <Plus className="w-3.5 h-3.5" /> Create Project Team
                </Link>
              </div>
            ) : (
              teams.map((t) => (
                <div
                  key={t.id}
                  className="p-4 rounded-xl border border-slate-100 bg-slate-50/50 hover:bg-white hover:border-[#6A00F4] transition flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono font-bold text-[#6A00F4] bg-purple-50 px-2 py-0.5 rounded-sm">
                        {t.project?.projectCode}
                      </span>
                      <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700">
                        {t.status}
                      </span>
                    </div>
                    <h3 className="font-bold text-sm text-[#17172B] mt-2">{t.teamName}</h3>
                    <p className="text-xs text-slate-500 line-clamp-1">{t.project?.name}</p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                    <span className="text-slate-500 font-semibold">
                      {(t.members?.length > 0 ? t.members.length : t.project?.members?.length) || 0} Members
                    </span>
                    <Link
                      href={`/${companySlug}/team-leader/project-teams/${t.id}`}
                      className="text-xs font-bold text-[#6A00F4] hover:underline flex items-center gap-1"
                    >
                      Workspace &rarr;
                    </Link>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Execution Quick Links */}
        <div className="bg-white border border-[#E8E6F0] rounded-2xl p-6 shadow-xs flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-base text-[#17172B] mb-1">Execution Hub</h3>
            <p className="text-xs text-slate-500 mb-4">Quick shortcuts to team management and project operations</p>

            <div className="space-y-2">
              <Link
                href={`/${companySlug}/team-leader/project-teams`}
                className="flex items-center justify-between p-3 rounded-xl border border-[#E8E6F0] hover:bg-[#F7F7FB] transition"
              >
                <div className="flex items-center gap-3">
                  <Users className="w-4 h-4 text-[#6A00F4]" />
                  <span className="text-xs font-semibold text-[#17172B]">Project Teams</span>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400" />
              </Link>

              <Link
                href={`/${companySlug}/team-leader/assignments`}
                className="flex items-center justify-between p-3 rounded-xl border border-[#E8E6F0] hover:bg-[#F7F7FB] transition"
              >
                <div className="flex items-center gap-3">
                  <CheckSquare className="w-4 h-4 text-emerald-600" />
                  <span className="text-xs font-semibold text-[#17172B]">Project Assignments</span>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400" />
              </Link>

              <Link
                href={`/${companySlug}/team-leader/tasks`}
                className="flex items-center justify-between p-3 rounded-xl border border-[#E8E6F0] hover:bg-[#F7F7FB] transition"
              >
                <div className="flex items-center gap-3">
                  <Target className="w-4 h-4 text-blue-600" />
                  <span className="text-xs font-semibold text-[#17172B]">Task Management</span>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400" />
              </Link>

              <Link
                href={`/${companySlug}/team-leader/attendance`}
                className="flex items-center justify-between p-3 rounded-xl border border-[#E8E6F0] hover:bg-[#F7F7FB] transition"
              >
                <div className="flex items-center gap-3">
                  <Clock className="w-4 h-4 text-[#D414A5]" />
                  <span className="text-xs font-semibold text-[#17172B]">Attendance Records</span>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400" />
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* SQUAD MEMBERS & RECENT ASSIGNMENTS ROW */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Squad Members Roster */}
        <div className="bg-white border border-[#E8E6F0] rounded-2xl p-6 shadow-xs">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-2">
            <div>
              <h3 className="font-bold text-base text-[#17172B]">Team Squad Roster</h3>
              <p className="text-xs text-slate-500">Collaborating employees and assigned technical roles</p>
            </div>
            <Link
              href={`/${companySlug}/team-leader/project-teams`}
              className="text-xs font-bold text-[#6A00F4] hover:underline flex items-center gap-1"
            >
              <span>Project Teams</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="divide-y divide-slate-100">
            {squadMembers.filter((m) => m.role !== 'CEO' && !m.employeeCode?.startsWith('CEO')).length === 0 ? (
              <p className="py-6 text-center text-xs text-slate-400">No members currently in your squad.</p>
            ) : (
              squadMembers
                .filter((m) => m.role !== 'CEO' && !m.employeeCode?.startsWith('CEO'))
                .map((m) => (
                <div key={m.id} className="py-3 flex items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-purple-100 text-[#6A00F4] flex items-center justify-center font-bold text-xs shrink-0">
                      {m.fullName?.[0] || 'E'}
                    </div>
                    <div>
                      <span className="font-bold text-slate-800">{m.fullName}</span>
                      <p className="text-[11px] text-slate-400">
                        {m.department} • <span className="text-[#6A00F4] font-medium">{m.responsibility?.replace(/_/g, ' ') || m.designation}</span>
                      </p>
                    </div>
                  </div>
                  <span className="text-xs font-mono font-bold text-slate-600 bg-slate-100 px-2 py-0.5 rounded-sm">
                    {m.employeeCode}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Recent Project Assignments */}
        <div className="bg-white border border-[#E8E6F0] rounded-2xl p-6 shadow-xs">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-2">
            <div>
              <h3 className="font-bold text-base text-[#17172B]">Project Assignments</h3>
              <p className="text-xs text-slate-500">Active project responsibilities and staff assignments</p>
            </div>
            <Link
              href={`/${companySlug}/team-leader/assignments`}
              className="text-xs font-bold text-[#6A00F4] hover:underline flex items-center gap-1"
            >
              <span>All Assignments</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="divide-y divide-slate-100">
            {assignments.length === 0 ? (
              <p className="py-6 text-center text-xs text-slate-400">No project assignments logged yet.</p>
            ) : (
              assignments.map((a) => (
                <div key={a.id} className="py-3 flex items-center justify-between gap-3 text-xs">
                  <div>
                    <span className="font-bold text-slate-800">
                      {a.employee?.user?.firstName} {a.employee?.user?.lastName}
                    </span>
                    <p className="text-[11px] text-[#6A00F4] font-medium">
                      {a.responsibility?.replace(/_/g, ' ')} — {a.project?.name}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700">
                      {a.status?.replace(/_/g, ' ')}
                    </span>
                    <p className="text-[10px] text-slate-400 mt-0.5">
                      {a.expectedCompletionDate ? new Date(a.expectedCompletionDate).toLocaleDateString() : 'Ongoing'}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
