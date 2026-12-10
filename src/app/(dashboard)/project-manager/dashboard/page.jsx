'use client';

import { useState, useEffect } from 'react';
import { PageHeader } from '@/components/layout/PageHeader';
import { StreakBadge } from '@/components/common/StreakBadge';
import { PrimaryButton } from '@/components/common/Buttons';
import { LoadingSpinner, ErrorState } from '@/components/common/Feedback';
import {
  FolderKanban,
  Target,
  CheckSquare,
  Clock,
  CalendarDays,
  AlertTriangle,
  ArrowRight
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { extractCompanySlugFromPath } from '@/utils/companyHelper';
import axios from '@/lib/axios';

export default function ProjectManagerDashboardPage() {
  const pathname = usePathname();
  const companySlug = extractCompanySlugFromPath(pathname) || 'freelance-tech';

  const [stats, setStats] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchPmData = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await axios.get('/projects');
      const projects = res.data?.data?.projects || res.data?.data || [];

      const activeProjects = projects.filter((p) => p.status === 'IN_PROGRESS' || p.status === 'ACTIVE').length;
      const completedProjects = projects.filter((p) => p.status === 'COMPLETED').length;
      const onHoldProjects = projects.filter((p) => p.status === 'ON_HOLD').length;

      setStats({
        totalAssigned: projects.length,
        activeProjects,
        completedProjects,
        onHoldProjects,
        recentProjects: projects.slice(0, 5)
      });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load project metrics.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchPmData();
  }, []);

  if (isLoading) {
    return (
      <div className="py-20 flex flex-col items-center justify-center">
        <LoadingSpinner size="lg" />
        <p className="mt-3 text-xs font-mono text-slate-400">Loading PM Operations Workspace...</p>
      </div>
    );
  }

  if (error) {
    return (
      <ErrorState
        title="Failed to Load Project Manager Portal"
        message={error}
        onRetry={fetchPmData}
      />
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Project Manager Workspace"
        subtitle="Manage assigned client engagements, sprint tasks, team workloads, and milestone deadlines."
      >
        <div className="flex items-center gap-3">
          <StreakBadge />
          <Link href="/projects/new">
            <PrimaryButton>+ Initialize Project</PrimaryButton>
          </Link>
        </div>
      </PageHeader>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-white border border-[#E8E6F0] rounded-[16px] p-5 shadow-xs flex items-center justify-between">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-slate-400">Assigned Projects</div>
            <div className="text-2xl font-extrabold text-[#6A00F4] mt-1">
              {stats?.totalAssigned || 0}
            </div>
            <div className="text-xs text-[#737487] mt-1">Total engagements</div>
          </div>
          <div className="w-11 h-11 rounded-xl bg-[#F3EAFF] text-[#873CE8] flex items-center justify-center">
            <FolderKanban className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white border border-[#E8E8EF] rounded-2xl p-5 shadow-2xs flex items-center justify-between">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-[#8792A4]">In Active Sprint</div>
            <div className="text-[26px] font-extrabold text-[#873CE8] mt-1">
              {stats?.activeProjects || 0}
            </div>
            <div className="text-xs text-[#737487] mt-1">Execution phase</div>
          </div>
          <div className="w-11 h-11 rounded-xl bg-[#F3EAFF] text-[#873CE8] flex items-center justify-center">
            <Clock className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white border border-[#E8E8EF] rounded-2xl p-5 shadow-2xs flex items-center justify-between">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-[#8792A4]">Delivered</div>
            <div className="text-[26px] font-extrabold text-[#873CE8] mt-1">
              {stats?.completedProjects || 0}
            </div>
            <div className="text-xs text-[#737487] mt-1">Completed sign-offs</div>
          </div>
          <div className="w-11 h-11 rounded-xl bg-[#F3EAFF] text-[#873CE8] flex items-center justify-center">
            <CheckSquare className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white border border-[#E8E8EF] rounded-2xl p-5 shadow-2xs flex items-center justify-between">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-[#8792A4]">On Hold / Blocked</div>
            <div className="text-[26px] font-extrabold text-[#873CE8] mt-1">
              {stats?.onHoldProjects || 0}
            </div>
            <div className="text-xs text-[#737487] mt-1">Pending review</div>
          </div>
          <div className="w-11 h-11 rounded-xl bg-[#F3EAFF] text-[#873CE8] flex items-center justify-center">
            <AlertTriangle className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Projects List & Shortcuts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white border border-[#E8E6F0] rounded-[16px] p-6 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-base text-[#17172B]">Assigned Deliverables</h3>
            <Link href={`/${companySlug}/project-manager/projects`} className="text-xs text-[#6A00F4] hover:underline flex items-center gap-1 font-semibold">
              View All <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="divide-y divide-[#E8E6F0]">
            {(stats?.recentProjects || []).length === 0 ? (
              <p className="text-xs text-slate-400 py-4 text-center">No assigned projects yet.</p>
            ) : (
              (stats?.recentProjects || []).map((p) => (
                <div key={p.id} className="py-3 flex items-center justify-between">
                  <div>
                    <Link href={`/projects/${p.id}`} className="font-semibold text-sm text-[#17172B] hover:text-[#6A00F4]">
                      {p.name}
                    </Link>
                    <div className="text-xs text-slate-400">
                      Code: {p.code} &bull; Client: {p.client?.companyName || 'Enterprise'}
                    </div>
                  </div>
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-purple-50 text-[#6A00F4]">
                    {p.status}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="bg-white border border-[#E8E6F0] rounded-[16px] p-6 shadow-xs space-y-4">
          <h3 className="font-bold text-base text-[#17172B]">Project Controls</h3>
          <div className="space-y-2">
            <Link
              href={`/${companySlug}/project-manager/tasks`}
              className="flex items-center justify-between p-3 rounded-xl border border-[#E8E6F0] hover:bg-[#F7F7FB] transition"
            >
              <div className="flex items-center gap-3">
                <Target className="w-4 h-4 text-[#6A00F4]" />
                <span className="text-sm font-semibold text-[#17172B]">Task Board</span>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-400" />
            </Link>

            <Link
              href={`/${companySlug}/project-manager/projects/milestones`}
              className="flex items-center justify-between p-3 rounded-xl border border-[#E8E6F0] hover:bg-[#F7F7FB] transition"
            >
              <div className="flex items-center gap-3">
                <CheckSquare className="w-4 h-4 text-[#D414A5]" />
                <span className="text-sm font-semibold text-[#17172B]">Milestone Tracker</span>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-400" />
            </Link>

            <Link
              href={`/${companySlug}/project-manager/timesheets`}
              className="flex items-center justify-between p-3 rounded-xl border border-[#E8E6F0] hover:bg-[#F7F7FB] transition"
            >
              <div className="flex items-center gap-3">
                <CalendarDays className="w-4 h-4 text-[#FF4B35]" />
                <span className="text-sm font-semibold text-[#17172B]">Sprint Schedule</span>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-400" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
