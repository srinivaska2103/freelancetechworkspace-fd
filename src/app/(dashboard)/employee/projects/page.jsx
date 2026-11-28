'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { extractCompanySlugFromPath } from '@/utils/companyHelper';
import { PageHeader } from '@/components/layout/PageHeader';
import { LoadingSpinner } from '@/components/common/Feedback';
import {
  FolderKanban,
  Calendar,
  Clock,
  CheckCircle,
  Users,
  Target,
  CheckSquare,
  AlertCircle,
  Briefcase,
  ArrowRight
} from 'lucide-react';
import axios from '@/lib/axios';

export default function EmployeeProjectsPage() {
  const pathname = usePathname();
  const companySlug = extractCompanySlugFromPath(pathname) || 'freelance-tech';

  const [projects, setProjects] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [myTasks, setMyTasks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const [projRes, assignRes, tasksRes] = await Promise.all([
          axios.get('/projects'),
          axios.get('/projects/assignments'),
          axios.get('/tasks')
        ]);

        setProjects(projRes.data?.data?.projects || projRes.data?.data || []);
        setAssignments(assignRes.data?.data || []);
        setMyTasks(tasksRes.data?.data?.tasks || tasksRes.data?.data || []);
      } catch (e) {
        console.error('Error fetching employee project dashboard:', e);
      } finally {
        setIsLoading(false);
      }
    }
    load();
  }, []);

  if (isLoading) {
    return (
      <div className="py-24 flex flex-col items-center justify-center">
        <LoadingSpinner size="lg" />
        <p className="mt-3 text-xs font-mono text-slate-400">Loading your project workspaces & assignments...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Projects & Assigned Squads"
        subtitle="Active technical initiatives, squad teams, project responsibilities, and deliverables assigned to you."
      />

      {/* Projects Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {projects.length === 0 ? (
          <div className="col-span-full bg-white dark:bg-[#14132B] border border-[#E8E6F0] dark:border-[#262447] rounded-2xl p-12 text-center text-slate-400">
            <FolderKanban className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
            <h3 className="text-sm font-bold text-slate-700 dark:text-slate-200">No Assigned Projects</h3>
            <p className="text-xs text-slate-400 dark:text-slate-500 mt-1 max-w-sm mx-auto">
              You are not currently assigned to any active client projects. Once your Team Leader establishes a team, your assignments will appear here.
            </p>
          </div>
        ) : (
          projects.map((p) => {
            // Find employee's assignment for this project
            const assignment = assignments.find((a) => a.projectId === p.id);
            // Tasks for this project assigned to employee
            const projectTasks = myTasks.filter((t) => t.projectId === p.id);
            const completedCount = projectTasks.filter((t) => t.status === 'COMPLETED').length;

            return (
              <div
                key={p.id}
                className="bg-white dark:bg-[#14132B] border border-[#E8E6F0] dark:border-[#262447] rounded-2xl p-5 shadow-xs hover:border-[#6A00F4] dark:hover:border-[#6A00F4] hover:shadow-md transition flex flex-col justify-between"
              >
                <div>
                  {/* Code and Status */}
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono font-bold text-[#6A00F4] dark:text-[#C499FF] bg-purple-50 dark:bg-purple-950/40 border border-purple-100 dark:border-purple-900/50 px-2 py-0.5 rounded-md">
                      {p.projectCode || p.code}
                    </span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                        p.status === 'IN_PROGRESS' || p.status === 'ACTIVE'
                          ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                          : 'bg-purple-50 dark:bg-purple-950/40 text-[#6A00F4] dark:text-[#C499FF]'
                      }`}
                    >
                      {p.status}
                    </span>
                  </div>

                  {/* Title & Client */}
                  <h3 className="font-bold text-base text-[#17172B] dark:text-white mt-2.5 leading-tight">{p.name}</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                    Client: {p.client?.companyName || 'Corporate Engagement'}
                  </p>

                  {/* Responsibility Badge */}
                  <div className="mt-3.5 p-3 rounded-xl bg-purple-50/50 dark:bg-[#1C1635] border border-purple-100/80 dark:border-[#2A1B4E]">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-purple-700 dark:text-purple-300 block">
                      Your Project Responsibility
                    </span>
                    <span className="text-xs font-bold text-[#6A00F4] dark:text-[#C499FF] mt-0.5 inline-block">
                      {assignment ? assignment.responsibility.replace(/_/g, ' ') : 'Project Contributor'}
                    </span>
                    {assignment?.projectTeam && (
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                        Squad: <strong className="text-slate-700 dark:text-slate-200">{assignment.projectTeam.teamName}</strong>
                      </p>
                    )}
                  </div>

                  {/* Description */}
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-3 line-clamp-2">
                    {p.description || 'Enterprise delivery initiative.'}
                  </p>
                </div>

                {/* Footer Metrics & Workspace Link */}
                <div className="mt-5 pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                    <CheckSquare className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                    <span>
                      {completedCount} of {projectTasks.length} tasks done
                    </span>
                  </div>

                  <Link
                    href={`/${companySlug}/employee/projects/${p.id}`}
                    className="inline-flex items-center gap-1 text-xs font-bold text-[#6A00F4] dark:text-[#C499FF] hover:text-[#5800cc] transition"
                  >
                    <span>Workspace</span>
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Assigned Tasks Feed */}
      <div className="bg-white dark:bg-[#14132B] border border-[#E8E6F0] dark:border-[#262447] rounded-2xl p-6 shadow-xs">
        <h2 className="text-base font-bold text-[#17172B] dark:text-white mb-1">My Active Tasks & Milestones</h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
          Deliverables specifically assigned to you across your active projects and squads.
        </p>

        {myTasks.length === 0 ? (
          <p className="text-center py-6 text-xs text-slate-400 dark:text-slate-500">No pending tasks assigned to you.</p>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {myTasks.slice(0, 10).map((t) => (
              <div key={t.id} className="py-3 flex items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 rounded-full bg-[#6A00F4]" />
                  <div>
                    <span className="font-bold text-slate-800 dark:text-slate-200">{t.title}</span>
                    <p className="text-[11px] text-slate-400 dark:text-slate-500">
                      Project: {t.project?.name || 'Assigned Initiative'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <span
                    className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                      t.priority === 'URGENT'
                        ? 'bg-rose-50 text-rose-700'
                        : t.priority === 'HIGH'
                        ? 'bg-amber-50 text-amber-700'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {t.priority}
                  </span>
                  <span
                    className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                      t.status === 'COMPLETED' ? 'bg-emerald-50 text-emerald-700' : 'bg-blue-50 text-blue-700'
                    }`}
                  >
                    {t.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
