'use client';

import { useState } from 'react';
import { useProjects } from '@/features/projects/hooks/useProjects';
import { useCrm } from '@/features/crm/hooks/useCrm';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import axios from '@/lib/axios';
import { toast } from '@/components/common/Toast';
import {
  FolderKanban,
  CheckCircle2,
  Clock,
  Plus,
  Search,
  Filter,
  Columns3,
  ListFilter,
  AlertCircle,
  Calendar,
  User,
  ArrowRight,
  MoreVertical,
  Flag,
  Sparkles,
  Layers,
  ArrowLeftRight,
  ChevronRight,
  Check
} from 'lucide-react';
import { Modal } from '@/components/modals/Modal';
import { DatePicker } from '@/components/ui/DatePicker';
import { CustomSelect } from '@/components/ui/CustomSelect';
import { extractCompanySlugFromPath } from '@/utils/companyHelper';

const KANBAN_COLUMNS = [
  {
    id: 'TODO',
    title: 'To Do',
    accent: 'bg-slate-500',
    headerBg: 'bg-slate-50 dark:bg-slate-900/50',
    badge: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
  },
  {
    id: 'IN_PROGRESS',
    title: 'In Progress',
    accent: 'bg-[#6A00F4]',
    headerBg: 'bg-purple-50/50 dark:bg-[#1C1635]',
    badge: 'bg-[#F2EAFE] text-[#6A00F4] dark:bg-[#2A1B4E] dark:text-[#C499FF]'
  },
  {
    id: 'IN_REVIEW',
    title: 'In Review',
    accent: 'bg-blue-500',
    headerBg: 'bg-blue-50/50 dark:bg-blue-950/30',
    badge: 'bg-blue-50 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300'
  },
  {
    id: 'COMPLETED',
    title: 'Completed',
    accent: 'bg-emerald-500',
    headerBg: 'bg-emerald-50/50 dark:bg-emerald-950/30',
    badge: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300'
  },
  {
    id: 'CANCELLED',
    title: 'Blocked / Cancelled',
    accent: 'bg-rose-500',
    headerBg: 'bg-rose-50/50 dark:bg-rose-950/30',
    badge: 'bg-rose-50 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300'
  }
];

const PRIORITY_STYLES = {
  LOW: {
    bg: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300 border-slate-200',
    dot: 'bg-slate-400'
  },
  MEDIUM: {
    bg: 'bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300 border-blue-200',
    dot: 'bg-blue-500'
  },
  HIGH: {
    bg: 'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300 border-amber-200',
    dot: 'bg-amber-500'
  },
  URGENT: {
    bg: 'bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300 border-rose-200',
    dot: 'bg-rose-500'
  }
};

export default function ProjectTasksPage() {
  const pathname = usePathname();
  const companySlug = extractCompanySlugFromPath(pathname);

  const [viewMode, setViewMode] = useState('kanban'); // 'kanban' | 'table'
  const [projectIdFilter, setProjectIdFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  const { user } = useAuth();
  const userRole = (user?.role || '').toUpperCase();
  const isEmployeePath = pathname?.includes('/employee/');
  const canCreateTask = ['CEO', 'ADMIN', 'PROJECT_MANAGER', 'TEAM_LEADER'].includes(userRole) && !isEmployeePath;

  const {
    tasks,
    isTasksLoading,
    refetchTasks,
    projects,
    createTask,
    isCreatingTask,
    updateTask
  } = useProjects({
    projectId: projectIdFilter || undefined,
    priority: priorityFilter || undefined
  });

  const { employees } = useCrm();
  const [openMenuTaskId, setOpenMenuTaskId] = useState(null);
  const [draggedTaskId, setDraggedTaskId] = useState(null);
  const [editModalTask, setEditModalTask] = useState(null);
  const [editModalTitle, setEditModalTitle] = useState('');
  const [deleteModalTask, setDeleteModalTask] = useState(null);

  // Create Task Modal State
  const [isTaskModal, setIsTaskModal] = useState(false);
  const [selectedProjectId, setSelectedProjectId] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [assignedToId, setAssignedToId] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [priority, setPriority] = useState('MEDIUM');

  // Quick move status handler
  const handleMoveStatus = async (taskId, nextStatus) => {
    try {
      await updateTask({ id: taskId, taskData: { status: nextStatus } });
      refetchTasks();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update task status');
    }
  };

  const handleCreateTask = async (e) => {
    e.preventDefault();
    if (!title.trim() || !selectedProjectId) {
      alert('Target Project and Task Title are required.');
      return;
    }
    try {
      await createTask({
        projectId: selectedProjectId,
        title: title.trim(),
        description: description || null,
        assignedToId: assignedToId || null,
        dueDate: dueDate || null,
        priority
      });
      setIsTaskModal(false);
      setTitle('');
      setDescription('');
      setSelectedProjectId('');
      setAssignedToId('');
      setDueDate('');
      setPriority('MEDIUM');
      refetchTasks();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to create task');
    }
  };

  // Filter tasks locally by search query as well
  const filteredTasks = tasks.filter((t) => {
    if (!searchQuery.trim()) return true;
    const query = searchQuery.toLowerCase();
    return (
      t.title?.toLowerCase().includes(query) ||
      t.project?.name?.toLowerCase().includes(query) ||
      t.assignedTo?.firstName?.toLowerCase().includes(query) ||
      t.assignedTo?.lastName?.toLowerCase().includes(query)
    );
  });

  return (
    <div className="space-y-6 pb-12">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs text-[#6A00F4] font-semibold mb-1">
            <Sparkles className="w-4 h-4" />
            <span>Agile Workload &amp; Sprints</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Project Tasks &amp; Workload
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Deliverable execution backlog across engineering, design, and operations sprints.
          </p>
        </div>

        {/* View Switcher & Action Buttons */}
        <div className="flex items-center gap-3 self-start sm:self-auto">
          <div className="flex items-center p-1 rounded-xl bg-slate-100 dark:bg-[#1A1835] border border-slate-200 dark:border-[#262447] shadow-xs">
            <button
              onClick={() => setViewMode('kanban')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                viewMode === 'kanban'
                  ? 'bg-white dark:bg-[#251E45] text-[#6A00F4] shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
            >
              <Columns3 className="w-3.5 h-3.5" />
              <span>Board</span>
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                viewMode === 'table'
                  ? 'bg-white dark:bg-[#251E45] text-[#6A00F4] shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
            >
              <ListFilter className="w-3.5 h-3.5" />
              <span>List</span>
            </button>
          </div>

          {canCreateTask && (
            <button
              onClick={() => setIsTaskModal(true)}
              className="px-4 py-2.5 rounded-xl bg-linear-to-r from-[#6A00F4] to-[#5400C7] hover:from-[#5400C7] hover:to-[#400099] text-white text-xs font-semibold flex items-center gap-2 shadow-lg shadow-[#6A00F4]/20 transition cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Create Task</span>
            </button>
          )}
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="p-4 rounded-2xl bg-white dark:bg-[#14132B] border border-slate-200 dark:border-[#262447] shadow-xs flex flex-col md:flex-row gap-3.5 items-stretch md:items-center justify-between text-xs">
        <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3">
          {/* Quick Search */}
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search tasks, projects, staff..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3.5 h-[44px] text-xs rounded-xl border border-slate-200 dark:border-[#262447] bg-slate-50/50 dark:bg-[#1A1835] text-slate-900 dark:text-white placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-[#6A00F4]/20 focus:border-[#6A00F4] transition"
            />
          </div>

          {/* Project Filter */}
          <div className="w-full sm:w-56">
            <CustomSelect
              value={projectIdFilter}
              onChange={(val) => setProjectIdFilter(val)}
              options={[
                { value: '', label: 'All Projects' },
                ...projects.map((p) => ({
                  value: p.id,
                  label: `${p.name} (${p.projectCode})`
                }))
              ]}
              placeholder="All Projects"
              searchable
            />
          </div>

          {/* Priority Filter */}
          <div className="w-full sm:w-40">
            <CustomSelect
              value={priorityFilter}
              onChange={(val) => setPriorityFilter(val)}
              options={[
                { value: '', label: 'All Priorities' },
                { value: 'LOW', label: 'Low Priority' },
                { value: 'MEDIUM', label: 'Medium Priority' },
                { value: 'HIGH', label: 'High Priority' },
                { value: 'URGENT', label: 'Urgent Priority' }
              ]}
              placeholder="All Priorities"
            />
          </div>
        </div>

        <div className="flex items-center justify-between sm:justify-end gap-3 text-slate-400 text-xs">
          <span>
            <strong className="text-slate-800 dark:text-slate-200 font-bold">{filteredTasks.length}</strong> active task{filteredTasks.length === 1 ? '' : 's'}
          </span>
          {(projectIdFilter || priorityFilter || searchQuery) && (
            <button
              onClick={() => {
                setProjectIdFilter('');
                setPriorityFilter('');
                setSearchQuery('');
              }}
              className="text-xs text-[#6A00F4] hover:underline font-semibold cursor-pointer"
            >
              Reset Filters
            </button>
          )}
        </div>
      </div>

      {/* KANBAN BOARD VIEW */}
      {viewMode === 'kanban' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 items-start overflow-x-auto pb-4">
          {KANBAN_COLUMNS.map((col) => {
            const colTasks = filteredTasks.filter((t) => t.status === col.id);
            return (
              <div
                key={col.id}
                className="flex flex-col rounded-2xl bg-slate-50/70 dark:bg-[#14132B]/60 border border-slate-200/80 dark:border-[#262447] overflow-hidden min-h-[520px] transition-all shadow-xs"
              >
                {/* Column Header */}
                <div className={`p-3.5 border-b border-slate-200/80 dark:border-[#262447] ${col.headerBg} flex items-center justify-between select-none`}>
                  <div className="flex items-center gap-2">
                    <span className={`w-2.5 h-2.5 rounded-full ${col.accent}`} />
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200">{col.title}</span>
                  </div>
                  <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${col.badge}`}>
                    {colTasks.length}
                  </span>
                </div>

                {/* Column Tasks Container */}
                <div className="p-3 space-y-3 flex-1 overflow-y-auto max-h-[640px]">
                  {colTasks.length === 0 ? (
                    <div className="py-12 px-3 text-center rounded-xl border border-dashed border-slate-200 dark:border-[#262447] text-slate-400 text-xs select-none">
                      No tasks in {col.title.toLowerCase()}
                    </div>
                  ) : (
                    colTasks.map((task) => {
                      const priorityMeta = PRIORITY_STYLES[task.priority] || PRIORITY_STYLES.MEDIUM;
                      return (
                        <div
                          key={task.id}
                          draggable
                          onDragStart={() => setDraggedTaskId(task.id)}
                          onDragEnd={() => setDraggedTaskId(null)}
                          className="group relative p-3.5 rounded-xl bg-white dark:bg-[#1A1835] border border-[#E9E5EF] dark:border-[#262447] shadow-2xs hover:border-[#873CE8]/50 hover:shadow-sm transition-all duration-150 space-y-2.5 cursor-grab active:cursor-grabbing"
                        >
                          {/* Priority and Three-Dot Menu */}
                          <div className="flex items-center justify-between gap-2">
                            <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[10px] font-bold border ${priorityMeta.bg}`}>
                              <span className={`w-1.5 h-1.5 rounded-full ${priorityMeta.dot}`} />
                              <span>{task.priority || 'MEDIUM'}</span>
                            </span>

                            {canCreateTask && (
                              <div className="relative">
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setOpenMenuTaskId(openMenuTaskId === task.id ? null : task.id);
                                  }}
                                  className="p-1 rounded-lg text-[#777281] hover:text-[#211B2C] hover:bg-[#F5F3FA] transition cursor-pointer"
                                  title="Task actions"
                                >
                                  <MoreVertical className="w-3.5 h-3.5" />
                                </button>
                                {openMenuTaskId === task.id && (
                                  <div className="absolute right-0 top-full mt-1 w-28 bg-white rounded-xl shadow-lg border border-[#E9E5EF] py-1 z-30 text-xs">
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setOpenMenuTaskId(null);
                                        setEditModalTask(task);
                                        setEditModalTitle(task.title || '');
                                      }}
                                      className="w-full px-3 py-1.5 text-left hover:bg-[#F5F3FA] text-[#211B2C] font-medium"
                                    >
                                      Edit
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setOpenMenuTaskId(null);
                                        setDeleteModalTask(task);
                                      }}
                                      className="w-full px-3 py-1.5 text-left hover:bg-rose-50 text-[#E05252] font-medium"
                                    >
                                      Delete
                                    </button>
                                  </div>
                                )}
                              </div>
                            )}
                          </div>

                          {/* Title & Project */}
                          <div>
                            <div className="font-semibold text-[#211B2C] dark:text-white text-xs leading-snug">
                              {task.title}
                            </div>
                            {task.project && (
                              <div className="text-[11px] text-[#777281] truncate mt-0.5">
                                {task.project.name || task.project.projectCode}
                              </div>
                            )}
                          </div>

                          {/* Assignee & Due Date Footer */}
                          <div className="pt-2 border-t border-[#F0EDF5] dark:border-[#262447] flex items-center justify-between text-[11px] text-[#777281]">
                            <div className="flex items-center gap-1.5 min-w-0">
                              <div className="w-5 h-5 rounded-full bg-[#F0E5FF] text-[#873CE8] font-bold text-[9px] flex items-center justify-center shrink-0">
                                {task.assignedTo ? task.assignedTo.firstName?.[0]?.toUpperCase() : '?'}
                              </div>
                              <span className="truncate">
                                {task.assignedTo ? `${task.assignedTo.firstName}` : 'Unassigned'}
                              </span>
                            </div>

                            <div className="flex items-center gap-1 text-[10px] font-mono shrink-0">
                              <Clock className="w-3 h-3 text-[#9B96A5]" />
                              <span>{task.dueDate ? new Date(task.dueDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }) : 'No due'}</span>
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* MODERN LIST / TABLE VIEW */
        <div className="rounded-2xl bg-white dark:bg-[#14132B] border border-slate-200 dark:border-[#262447] shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="text-[11px] font-bold uppercase tracking-wider text-slate-400 bg-slate-50/70 dark:bg-[#1A1835] border-b border-slate-200 dark:border-[#262447]">
                <tr>
                  <th className="py-3.5 px-5">Task Details</th>
                  <th className="py-3.5 px-5">Project</th>
                  <th className="py-3.5 px-5">Assignee</th>
                  <th className="py-3.5 px-5">Priority</th>
                  <th className="py-3.5 px-5">Due Date</th>
                  <th className="py-3.5 px-5">Workflow State</th>
                  <th className="py-3.5 px-5 text-right">Quick Transition</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredTasks.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-slate-400 text-xs">
                      No matching tasks found.
                    </td>
                  </tr>
                ) : (
                  filteredTasks.map((task) => {
                    const priorityMeta = PRIORITY_STYLES[task.priority] || PRIORITY_STYLES.MEDIUM;
                    return (
                      <tr key={task.id} className="hover:bg-slate-50/60 dark:hover:bg-[#1A1835]/50 transition">
                        <td className="py-3.5 px-5">
                          <div className="font-semibold text-slate-900 dark:text-white">{task.title}</div>
                          {task.description && (
                            <div className="text-[11px] text-slate-400 truncate max-w-sm mt-0.5">
                              {task.description}
                            </div>
                          )}
                        </td>

                        <td className="py-3.5 px-5 whitespace-nowrap">
                          <span className="font-medium text-slate-700 dark:text-slate-300">
                            {task.project?.name || 'Unassigned Project'}
                          </span>
                        </td>

                        <td className="py-3.5 px-5 whitespace-nowrap">
                          <div className="flex items-center gap-2">
                            <div className="w-6 h-6 rounded-full bg-[#F2EAFE] text-[#6A00F4] font-bold text-[10px] flex items-center justify-center">
                              {task.assignedTo ? task.assignedTo.firstName?.[0]?.toUpperCase() : '?'}
                            </div>
                            <span className="text-slate-700 dark:text-slate-300">
                              {task.assignedTo ? `${task.assignedTo.firstName} ${task.assignedTo.lastName}` : 'Unassigned'}
                            </span>
                          </div>
                        </td>

                        <td className="py-3.5 px-5 whitespace-nowrap">
                          <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${priorityMeta.bg}`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${priorityMeta.dot}`} />
                            <span>{task.priority || 'MEDIUM'}</span>
                          </span>
                        </td>

                        <td className="py-3.5 px-5 whitespace-nowrap text-slate-500 font-mono text-[11px]">
                          {task.dueDate ? new Date(task.dueDate).toLocaleDateString('en-IN') : '—'}
                        </td>

                        <td className="py-3.5 px-5 whitespace-nowrap">
                          <span className="inline-block px-2.5 py-0.5 rounded-full font-mono font-bold text-[10px] bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                            {task.status}
                          </span>
                        </td>

                        <td className="py-3.5 px-5 whitespace-nowrap text-right">
                          <div className="inline-flex items-center gap-1">
                            {task.status !== 'IN_PROGRESS' && (
                              <button
                                onClick={() => handleMoveStatus(task.id, 'IN_PROGRESS')}
                                className="px-2 py-1 rounded-lg bg-[#F2EAFE] text-[#6A00F4] hover:bg-[#E9D5FF] text-[10px] font-semibold transition cursor-pointer"
                              >
                                In Progress
                              </button>
                            )}
                            {task.status !== 'COMPLETED' && (
                              <button
                                onClick={() => handleMoveStatus(task.id, 'COMPLETED')}
                                className="px-2 py-1 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 text-[10px] font-semibold transition cursor-pointer"
                              >
                                Complete &check;
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* CREATE NEW TASK MODAL */}
      {canCreateTask && isTaskModal && (
        <Modal
          title="Create New Sprint Task"
          isOpen={isTaskModal}
          onClose={() => setIsTaskModal(false)}
          maxWidth="max-w-xl"
        >
          <form onSubmit={handleCreateTask} className="space-y-4 text-xs">
            <div>
              <CustomSelect
                label="Target Project"
                required
                searchable
                value={selectedProjectId}
                onChange={(val) => setSelectedProjectId(val)}
                options={[
                  { value: '', label: '-- Choose Project Account --' },
                  ...projects.map((p) => ({
                    value: p.id,
                    label: `${p.name} (${p.projectCode})`
                  }))
                ]}
                placeholder="-- Choose Project Account --"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Task Title <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Implement OAuth JWT Cookie Security and Refresh Flow"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-[#262447] bg-slate-50/50 dark:bg-[#1A1835] text-slate-900 dark:text-white placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-[#6A00F4]/20 focus:border-[#6A00F4] transition"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <CustomSelect
                  label="Designated Assignee"
                  searchable
                  value={assignedToId}
                  onChange={(val) => setAssignedToId(val)}
                  options={[
                    { value: '', label: '-- Unassigned --' },
                    ...employees.map((emp) => ({
                      value: emp.user?.id || emp.id,
                      label: `${emp.user?.firstName || ''} ${emp.user?.lastName || ''} (${emp.employeeCode || 'EMP'})`
                    }))
                  ]}
                  placeholder="-- Unassigned --"
                />
              </div>

              <div>
                <CustomSelect
                  label="Execution Priority"
                  value={priority}
                  onChange={(val) => setPriority(val)}
                  options={[
                    { value: 'LOW', label: 'Low Priority' },
                    { value: 'MEDIUM', label: 'Medium Priority' },
                    { value: 'HIGH', label: 'High Priority' },
                    { value: 'URGENT', label: 'Urgent Priority' }
                  ]}
                  placeholder="Select Priority"
                />
              </div>
            </div>

            <div>
              <DatePicker
                label="Target Due Date"
                value={dueDate}
                onChange={(val) => setDueDate(val)}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Task Description &amp; Technical Notes
              </label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Detail acceptance criteria, sprint scope, architecture notes..."
                className="w-full p-3.5 text-xs rounded-xl border border-slate-200 dark:border-[#262447] bg-slate-50/50 dark:bg-[#1A1835] text-slate-900 dark:text-white placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-[#6A00F4]/20 focus:border-[#6A00F4] transition"
              />
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100 dark:border-[#262447]">
              <button
                type="button"
                onClick={() => setIsTaskModal(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 dark:border-[#262447] text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 font-semibold transition"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isCreatingTask}
                className="px-5 py-2 rounded-xl bg-linear-to-r from-[#6A00F4] to-[#5400C7] hover:from-[#5400C7] hover:to-[#400099] text-white font-semibold shadow-md shadow-[#6A00F4]/20 transition disabled:opacity-50 cursor-pointer"
              >
                {isCreatingTask ? 'Creating...' : 'Create Sprint Task'}
              </button>
            </div>
          </form>
        </Modal>
      )}
      {editModalTask && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-sm rounded-2xl shadow-xl border border-[#E9E5EF] p-5 space-y-4">
            <h3 className="text-sm font-bold text-[#211B2C]">Edit Task</h3>
            <input
              type="text"
              autoFocus
              value={editModalTitle}
              onChange={(e) => setEditModalTitle(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-xl border border-[#E9E5EF] focus:outline-none focus:ring-2 focus:ring-[#873CE8]"
              placeholder="Task title..."
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditModalTask(null)}
                className="px-3 py-2 text-xs font-semibold rounded-xl border border-[#E9E5EF] text-[#777281]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={async () => {
                  if (!editModalTitle.trim()) return;
                  try {
                    await updateTask({ id: editModalTask.id, data: { title: editModalTitle.trim() } });
                    toast.success('Task updated');
                    setEditModalTask(null);
                    refetchTasks();
                  } catch (err) {
                    toast.error(err?.response?.data?.message || 'Failed to update task');
                  }
                }}
                className="px-4 py-2 text-xs font-semibold rounded-xl bg-[#873CE8] hover:bg-[#742BD0] text-white"
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}

      {deleteModalTask && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-sm rounded-2xl shadow-xl border border-[#E9E5EF] p-5 space-y-4">
            <h3 className="text-sm font-bold text-[#211B2C]">Delete Task</h3>
            <p className="text-xs text-[#777281]">
              Are you sure you want to delete <strong className="text-[#211B2C]">{deleteModalTask.title}</strong>?
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteModalTask(null)}
                className="px-3 py-2 text-xs font-semibold rounded-xl border border-[#E9E5EF] text-[#777281]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={async () => {
                  try {
                    await axios.delete(`/tasks/${deleteModalTask.id}`);
                    toast.success('Task deleted');
                    setDeleteModalTask(null);
                    refetchTasks();
                  } catch (err) {
                    toast.error(err?.response?.data?.message || 'Failed to delete task');
                  }
                }}
                className="px-4 py-2 text-xs font-semibold rounded-xl bg-[#E05252] text-white"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
