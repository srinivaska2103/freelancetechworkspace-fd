'use client';

import { useState } from 'react';
import { useProjects } from '@/features/projects/hooks/useProjects';
import { useCrm } from '@/features/crm/hooks/useCrm';
import { ProjectCalendarSpreadsheet } from '@/features/projects/components/ProjectCalendarSpreadsheet';
import { usePathname } from 'next/navigation';
import { extractCompanySlugFromPath } from '@/utils/companyHelper';
import { useAuth } from '@/features/auth/hooks/useAuth';
import Link from 'next/link';
import {
  CalendarDays,
  Clock,
  CheckCircle2,
  FolderKanban,
  Filter,
  ArrowRight
} from 'lucide-react';

export default function ProjectCalendarPage() {
  const pathname = usePathname();
  const companySlug = extractCompanySlugFromPath(pathname) || 'freelance-tech';
  const { user } = useAuth();

  // Detect current role segment from path or fallback to user role
  const roles = ['employee', 'project-manager', 'team-leader', 'ceo', 'admin', 'hr', 'finance'];
  const matchedRole = roles.find((r) => pathname?.includes(`/${r}/`) || pathname?.endsWith(`/${r}`));
  const currentRole = matchedRole || (user?.role ? user.role.toLowerCase().replace(/_/g, '-') : 'employee');

  const [filterType, setFilterType] = useState('ALL'); // 'ALL' | 'PROJECTS' | 'MILESTONES' | 'TASKS'
  const { calendarEvents, isCalendarLoading, refetchCalendar, refetchTasks } = useProjects();
  const { employees } = useCrm();

  const { projects: rawProjects = [], milestones: rawMilestones = [], tasks: rawTasks = [] } = calendarEvents;

  const isEmployeeView = currentRole === 'employee' || user?.role === 'EMPLOYEE';
  const tasks = isEmployeeView && user?.id
    ? rawTasks.filter((t) => t.assignedToId === user.id || t.assignedTo?.id === user.id || (user.employeeId && t.assigneeId === user.employeeId))
    : rawTasks;
  const projects = isEmployeeView && user?.id
    ? rawProjects.filter((p) =>
        p.members?.some((m) => m.employeeId === user.employeeId || m.employee?.userId === user.id) ||
        tasks.some((t) => t.projectId === p.id || t.project?.id === p.id)
      )
    : rawProjects;
  const milestones = isEmployeeView && user?.id
    ? rawMilestones.filter((m) => projects.some((p) => p.id === m.projectId || p.id === m.project?.id))
    : rawMilestones;

  // Resolve role-scoped project detail link
  const getProjectLink = (projectId) => {
    if (!projectId) return `/${companySlug}/${currentRole}/projects`;
    return `/${companySlug}/${currentRole}/projects/${projectId}`;
  };

  // Resolve role-scoped task link
  const getTaskLink = (taskId) => {
    return `/${companySlug}/${currentRole}/tasks`;
  };

  // Aggregate items into unified calendar list
  const events = [
    ...projects.map((p) => ({
      id: `p-${p.id}`,
      type: 'PROJECT',
      title: `${p.name} (Deadline)`,
      date: p.endDate,
      projectCode: p.projectCode,
      status: p.status,
      link: getProjectLink(p.id),
      badgeColor: 'bg-[#F2EAFE] text-[#5400C7] border-[#E9D5FF]'
    })),
    ...milestones.map((m) => ({
      id: `m-${m.id}`,
      type: 'MILESTONE',
      title: `Milestone: ${m.title}`,
      date: m.dueDate,
      projectCode: m.project?.projectCode,
      status: m.status,
      link: getProjectLink(m.project?.id),
      badgeColor: 'bg-emerald-50 text-emerald-700 border-emerald-200'
    })),
    ...tasks.map((t) => ({
      id: `t-${t.id}`,
      type: 'TASK',
      title: `Task: ${t.title}`,
      date: t.dueDate,
      projectCode: t.project?.projectCode,
      status: t.status,
      link: getTaskLink(t.id),
      badgeColor: 'bg-purple-50 text-purple-700 border-purple-200'
    }))
  ]
    .filter((e) => e.date)
    .filter((e) => filterType === 'ALL' || e.type === filterType)
    .sort((a, b) => new Date(a.date) - new Date(b.date));

  if (pathname?.includes('/projects/calendar') || (!isEmployeeView && ['ceo', 'admin', 'project-manager', 'team-leader'].includes(currentRole))) {
    return (
      <ProjectCalendarSpreadsheet
        projects={projects}
        tasks={tasks}
        employees={employees || []}
        userRole={user?.role || currentRole.toUpperCase().replace(/-/g, '_')}
        onRefresh={() => {
          refetchCalendar?.();
          refetchTasks?.();
        }}
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-[#111827]">Project Delivery Calendar</h1>
          <p className="text-xs text-[#64748B] mt-0.5">
            Chronological delivery timeline for project contracts, milestones, and task deliverables.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {['ALL', 'PROJECTS', 'MILESTONES', 'TASKS'].map((t) => (
            <button
              key={t}
              onClick={() => setFilterType(t)}
              className={`px-3 py-1.5 rounded-[10px] text-xs font-semibold border transition ${
                filterType === t
                  ? 'bg-[#2563EB] text-white border-[#6A00F4] shadow-xs'
                  : 'bg-white text-[#64748B] border-[#E2E8F0] hover:text-[#111827]'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* Calendar List */}
      <div className="p-5 rounded-[16px] bg-white border border-[#E2E8F0] shadow-xs space-y-4">
        <h2 className="text-sm font-bold text-[#111827]">Upcoming Schedule &amp; Deadlines</h2>

        {isCalendarLoading ? (
          <div className="py-16 text-center text-xs text-[#64748B]">Loading timeline schedule...</div>
        ) : events.length === 0 ? (
          <div className="py-16 text-center text-xs text-[#64748B]">
            No schedule events recorded for the selected filter.
          </div>
        ) : (
          <div className="space-y-3">
            {events.map((evt) => {
              const eventDate = new Date(evt.date);
              const isPast = eventDate < new Date() && evt.status !== 'COMPLETED';
              if (pathname?.includes('/projects/calendar') || (!isEmployeeView && ['ceo', 'admin', 'project-manager', 'team-leader'].includes(currentRole))) {
    return (
      <ProjectCalendarSpreadsheet
        projects={projects}
        tasks={tasks}
        employees={employees || []}
        userRole={user?.role || currentRole.toUpperCase().replace(/-/g, '_')}
        onRefresh={() => {
          refetchCalendar?.();
          refetchTasks?.();
        }}
      />
    );
  }

  return (
                <div
                  key={evt.id}
                  className={`p-3.5 rounded-[12px] border text-xs flex items-center justify-between transition ${
                    isPast
                      ? 'bg-rose-50/50 border-rose-200'
                      : 'bg-[#F8FAFC] border-[#E2E8F0] hover:bg-slate-100/60'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-12 text-center shrink-0">
                      <div className="text-[10px] uppercase font-bold text-[#64748B]">
                        {eventDate.toLocaleString('default', { month: 'short' })}
                      </div>
                      <div className="text-base font-extrabold text-[#111827]">{eventDate.getDate()}</div>
                    </div>

                    <div>
                      <div className="flex items-center gap-2">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${evt.badgeColor}`}>
                          {evt.type}
                        </span>
                        <span className="font-semibold text-[#111827]">{evt.title}</span>
                      </div>
                      <div className="text-[11px] text-[#64748B] mt-0.5 font-mono">
                        Project: {evt.projectCode} &bull; Status: {evt.status}
                        {isPast && <span className="text-rose-600 font-bold ml-1.5">(OVERDUE)</span>}
                      </div>
                    </div>
                  </div>

                  <Link href={evt.link} className="text-xs font-semibold text-[#2563EB] hover:underline flex items-center gap-1">
                    <span>View</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

