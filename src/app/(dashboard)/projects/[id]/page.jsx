'use client';

import { use } from 'react';
import { useState } from 'react';
import { useProjects } from '@/features/projects/hooks/useProjects';
import { useCrm } from '@/features/crm/hooks/useCrm';
import Link from 'next/link';
import {
  FolderKanban,
  CheckCircle2,
  Clock,
  AlertCircle,
  Users,
  FileText,
  IndianRupee,
  Plus,
  ArrowLeft,
  Upload,
  Calendar,
  Building2,
  MessageSquare
} from 'lucide-react';
import { Modal } from '@/components/modals/Modal';
import axios from '@/lib/axios';
import { toast } from '@/components/common/Toast';
import { DatePicker } from '@/components/ui/DatePicker';
import { CustomSelect } from '@/components/ui/CustomSelect';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { extractCompanySlugFromPath } from '@/utils/companyHelper';

export default function ProjectWorkspaceDetailsPage({ params }) {
  const unwrappedParams = use(params);
  const projectId = unwrappedParams.id;
  const pathname = usePathname();
  const companySlug = extractCompanySlugFromPath(pathname) || 'freelance-tech';

  // Role detection
  const isEmployee = pathname?.includes('/employee');
  const isTl = pathname?.includes('/team-leader');
  const isPm = pathname?.includes('/project-manager');
  const isCeo = pathname?.includes('/ceo');
  const isAdmin = pathname?.includes('/admin');

  // Hide financials from non-executives (Team Leaders and Employees cannot view financial ledgers)
  const hideFinancials = isTl || isEmployee;

  // Determine back link based on current role path
  const { user } = useAuth();
  const userRole = (user?.role || '').toUpperCase();
  const canManageProject = (['CEO', 'ADMIN', 'PROJECT_MANAGER', 'TEAM_LEADER'].includes(userRole) || isCeo || isAdmin || isPm || isTl) && !isEmployee;
  
  // Team Leader ONLY can upload project documents (as requested)
  const canUploadDocument = userRole === 'TEAM_LEADER' || isTl;
  const backHref = isEmployee
    ? `/${companySlug}/employee/projects`
    : isTl
    ? `/${companySlug}/team-leader/projects`
    : isPm
    ? `/${companySlug}/project-manager/projects`
    : isCeo
    ? `/${companySlug}/ceo/projects`
    : isAdmin
    ? `/${companySlug}/admin/projects`
    : `/${companySlug}/projects/list`;

  const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'tasks' | 'milestones' | 'team' | 'financials' | 'documents'

  const {
    project,
    isProjectLoading,
    refetchProject,
    financials,
    isFinancialsLoading,
    updateProject,
    addMember,
    addMilestone,
    uploadDocument,
    isUploadingDocument,
    documents,
    refetchDocuments,
    createTask,
    updateTask
  } = useProjects({ projectId });

  const { employees } = useCrm();

  // Modals state
  const [isAddMemberModal, setIsAddMemberModal] = useState(false);
  const [selectedEmpId, setSelectedEmpId] = useState('');
  const [memberRole, setMemberRole] = useState('DEVELOPER');

  const [isMilestoneModal, setIsMilestoneModal] = useState(false);
  const [mTitle, setMTitle] = useState('');
  const [mDue, setMDue] = useState('');
  const [mDesc, setMDesc] = useState('');
  const [mAmount, setMAmount] = useState('');

  const [isTaskModal, setIsTaskModal] = useState(false);
  const [updatingProjStatus, setUpdatingProjStatus] = useState(false);
  const [isAssigneePickerOpen, setIsAssigneePickerOpen] = useState(false);
  const [assigneeSearch, setAssigneeSearch] = useState('');
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDesc, setTaskDesc] = useState('');
  const [taskAssignee, setTaskAssignee] = useState('');
  const [taskDue, setTaskDue] = useState('');
  const [taskPriority, setTaskPriority] = useState('MEDIUM');

  const [isDocModal, setIsDocModal] = useState(false);
  const [docTitle, setDocTitle] = useState('');
  const [docFile, setDocFile] = useState(null);

  if (isProjectLoading) {
    return <div className="py-20 text-center text-xs text-[#64748B]">Loading project workspace...</div>;
  }

  if (!project) {
    const canManageProjectStatus = isCeo || isAdmin || isPm || isTl;

  const handleProjectStatusChange = async (action, comment = '') => {
    setUpdatingProjStatus(true);
    try {
      await axios.post(`/projects/${project.id}/lifecycle`, { action, comment });
      toast.success(`Project ${action.toLowerCase().replace('_', ' ')} succeeded!`);
      window.location.reload();
    } catch (err) {
      toast.error(err.response?.data?.message || err.response?.data?.error || err.message || 'Failed to update project lifecycle.');
    } finally {
      setUpdatingProjStatus(false);
    }
  };

  return (
      <div className="p-8 text-center bg-white border border-[#E2E8F0] rounded-[16px]">
        <h2 className="text-base font-bold text-[#111827]">Project Not Found</h2>
        <p className="text-xs text-[#64748B] mt-1">The requested project does not exist or has been removed.</p>
        <Link href={backHref} className="inline-flex items-center gap-1.5 text-xs text-[#6A00F4] font-semibold mt-4">
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Projects</span>
        </Link>
      </div>
    );
  }

  // Calculate Progress from tasks
  const totalTasks = project.tasks?.length || 0;
  const completedTasks = project.tasks?.filter((t) => t.status === 'COMPLETED').length || 0;
  const progressPercent = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  // Handlers
  const handleAddMember = async (e) => {
    e.preventDefault();
    if (!selectedEmpId) return;
    try {
      await addMember({ id: project.id, memberData: { employeeId: selectedEmpId, role: memberRole } });
      setIsAddMemberModal(false);
      setSelectedEmpId('');
      refetchProject();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to assign team member');
    }
  };

  const handleAddMilestone = async (e) => {
    e.preventDefault();
    if (!mTitle) return;
    try {
      await addMilestone({
        id: project.id,
        milestoneData: { title: mTitle, description: mDesc, dueDate: mDue || undefined, amount: mAmount || undefined }
      });
      setIsMilestoneModal(false);
      setMTitle('');
      setMDesc('');
      setMDue('');
      setMAmount('');
      refetchProject();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to add milestone');
    }
  };

  const handleCreateTask = async (e) => {
    e.preventDefault();
    if (!taskTitle) return;
    try {
      await createTask({
        projectId: project.id,
        title: taskTitle,
        description: taskDesc || null,
        assignedToId: taskAssignee || null,
        dueDate: taskDue || null,
        priority: taskPriority
      });
      setIsTaskModal(false);
      setTaskTitle('');
      setTaskDesc('');
      setTaskAssignee('');
      refetchProject();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to create task');
    }
  };

  const handleUploadDoc = async (e) => {
    e.preventDefault();
    if (!docFile) return;
    const fd = new FormData();
    fd.append('file', docFile);
    fd.append('title', docTitle || docFile.name);
    try {
      await uploadDocument({ id: project.id, formData: fd });
      setIsDocModal(false);
      setDocTitle('');
      setDocFile(null);
      await Promise.all([refetchProject(), refetchDocuments()]);
    } catch (err) {
      alert(err.response?.data?.message || err.message || 'Failed to upload project document');
    }
  };

  const allDocuments = documents && documents.length > 0 ? documents : (project.documents || []);

  const canManageProjectStatus = isCeo || isAdmin || isPm || isTl;

  const handleProjectStatusChange = async (action, comment = '') => {
    setUpdatingProjStatus(true);
    try {
      await axios.post(`/projects/${project.id}/lifecycle`, { action, comment });
      toast.success(`Project ${action.toLowerCase().replace('_', ' ')} succeeded!`);
      window.location.reload();
    } catch (err) {
      toast.error(err.response?.data?.message || err.response?.data?.error || err.message || 'Failed to update project lifecycle.');
    } finally {
      setUpdatingProjStatus(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#E2E8F0]">
        <div>
          <Link href={backHref} className="inline-flex items-center gap-1 text-xs text-[#64748B] hover:text-[#111827] mb-1.5">
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>All Projects</span>
          </Link>
          <div className="flex items-center gap-2.5">
            <h1 className="text-xl font-bold tracking-tight text-[#111827]">{project.name}</h1>
            <span className="font-mono text-xs font-bold px-2.5 py-0.5 rounded-full bg-[#F2EAFE] text-[#5400C7] border border-[#E9D5FF]">
              {project.projectCode}
            </span>
            <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
              {project.status}
            </span>
          </div>
          <div className="text-xs text-[#64748B] mt-1">
            Client:{' '}
            <Link href={`/crm/clients/${project.clientId}`} className="font-semibold text-[#111827] hover:text-[#2563EB]">
              {project.client?.companyName}
            </Link>{' '}
            &bull; PM:{' '}
            <span className="font-semibold text-[#111827]">
              {project.projectManager ? `${project.projectManager.user?.firstName} ${project.projectManager.user?.lastName}` : 'Unassigned'}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {canManageProject && (
            <>
              <button
                onClick={() => setIsTaskModal(true)}
                className="px-3 py-2 text-xs font-semibold rounded-[10px] bg-white border border-[#E2E8F0] text-[#111827] hover:bg-[#F8FAFC] shadow-xs flex items-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Task</span>
              </button>
              <button
                onClick={() => setIsMilestoneModal(true)}
                className="px-3 py-2 text-xs font-semibold rounded-[10px] bg-white border border-[#E2E8F0] text-[#111827] hover:bg-[#F8FAFC] shadow-xs flex items-center gap-1.5"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Add Milestone</span>
              </button>
            </>
          )}
          {(isCeo || isAdmin || isTl) && project.status === 'NEW' && (
            <button
              type="button"
              disabled={updatingProjStatus}
              onClick={() => handleProjectStatusChange('ACCEPT')}
              className="px-3 py-2 text-xs font-semibold rounded-[10px] bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs flex items-center gap-1.5 disabled:opacity-50"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Accept Project</span>
            </button>
          )}
          {(isCeo || isAdmin || isTl) && (project.status === 'NEW' || project.status === 'PLANNING') && (
            <button
              type="button"
              disabled={updatingProjStatus}
              onClick={() => handleProjectStatusChange('START')}
              className="px-3 py-2 text-xs font-semibold rounded-[10px] bg-blue-600 hover:bg-blue-700 text-white shadow-xs flex items-center gap-1.5 disabled:opacity-50"
            >
              <Clock className="w-3.5 h-3.5" />
              <span>Start Project</span>
            </button>
          )}
          {canManageProjectStatus && project.status === 'IN_PROGRESS' && (
            <>
              <button
                type="button"
                disabled={updatingProjStatus}
                onClick={() => handleProjectStatusChange('PAUSE')}
                className="px-3 py-2 text-xs font-semibold rounded-[10px] bg-amber-500 hover:bg-amber-600 text-white shadow-xs flex items-center gap-1.5 disabled:opacity-50"
              >
                <Clock className="w-3.5 h-3.5" />
                <span>Pause Project</span>
              </button>
              <button
                type="button"
                disabled={updatingProjStatus}
                onClick={() => handleProjectStatusChange('SUBMIT')}
                className="px-3 py-2 text-xs font-semibold rounded-[10px] bg-purple-600 hover:bg-purple-700 text-white shadow-xs flex items-center gap-1.5 disabled:opacity-50"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Submit for Review</span>
              </button>
            </>
          )}
          {canManageProjectStatus && project.status === 'ON_HOLD' && (
            <button
              type="button"
              disabled={updatingProjStatus}
              onClick={() => handleProjectStatusChange('RESUME')}
              className="px-3 py-2 text-xs font-semibold rounded-[10px] bg-blue-600 hover:bg-blue-700 text-white shadow-xs flex items-center gap-1.5 disabled:opacity-50"
            >
              <Clock className="w-3.5 h-3.5" />
              <span>Resume Project</span>
            </button>
          )}
          {(isCeo || isAdmin || isPm) && project.status !== 'COMPLETED' && (
            <button
              type="button"
              disabled={updatingProjStatus}
              onClick={() => handleProjectStatusChange('APPROVE')}
              className="px-3 py-2 text-xs font-semibold rounded-[10px] bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs flex items-center gap-1.5 disabled:opacity-50"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Approve Project</span>
            </button>
          )}
          {(isCeo || isAdmin || isPm) && project.status === 'REVIEW' && (
            <button
              type="button"
              disabled={updatingProjStatus}
              onClick={() => handleProjectStatusChange('REQUEST_REVISION')}
              className="px-3 py-2 text-xs font-semibold rounded-[10px] bg-rose-600 hover:bg-rose-700 text-white shadow-xs flex items-center gap-1.5 disabled:opacity-50"
            >
              <Clock className="w-3.5 h-3.5" />
              <span>Request Revision</span>
            </button>
          )}
          {!canManageProjectStatus && !project.projectManagerId && (project.status === 'NEW' || project.status === 'PLANNING') && (
            <button
              type="button"
              disabled={updatingProjStatus}
              onClick={() => handleProjectStatusChange('START')}
              className="px-3 py-2 text-xs font-semibold rounded-[10px] bg-blue-600 hover:bg-blue-700 text-white shadow-xs flex items-center gap-1.5 disabled:opacity-50"
            >
              <Clock className="w-3.5 h-3.5" />
              <span>Start Project</span>
            </button>
          )}
          {!canManageProjectStatus && !project.projectManagerId && project.status !== 'COMPLETED' && (
            <button
              type="button"
              disabled={updatingProjStatus}
              onClick={() => handleProjectStatusChange('APPROVE')}
              className="px-3 py-2 text-xs font-semibold rounded-[10px] bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs flex items-center gap-1.5 disabled:opacity-50"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Complete Project</span>
            </button>
          )}
          {canUploadDocument && (
            <button
              onClick={() => setIsDocModal(true)}
              className="px-3 py-2 text-xs font-semibold rounded-[10px] bg-[#6A00F4] hover:bg-[#5400C7] text-white shadow-xs flex items-center gap-1.5"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Upload Document</span>
            </button>
          )}
        </div>
      </div>

      {/* Progress & KPI Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        <div className="p-4 rounded-[14px] bg-white border border-[#E2E8F0] shadow-xs">
          <span className="text-[10px] text-[#64748B] block">Delivery Progress</span>
          <div className="flex items-center gap-2 mt-1">
            <div className="w-full bg-slate-100 rounded-full h-2">
              <div className="bg-[#6A00F4] h-2 rounded-full" style={{ width: `${progressPercent}%` }} />
            </div>
            <span className="text-xs font-bold text-[#111827]">{progressPercent}%</span>
          </div>
          <span className="text-[10px] text-[#64748B] mt-1 block">
            {completedTasks} of {totalTasks} tasks finished
          </span>
        </div>

        {!hideFinancials ? (
          <div className="p-4 rounded-[14px] bg-white border border-[#E2E8F0] shadow-xs">
            <span className="text-[10px] text-[#64748B] block">Total Contract Value</span>
            <div className="text-base font-bold text-[#111827] mt-1 font-mono">
              ₹ {parseFloat(project.totalValue || project.budget || 0).toLocaleString('en-IN')}
            </div>
            <span className="text-[10px] text-[#64748B] mt-0.5 block">Budget allocation</span>
          </div>
        ) : (
          <div className="p-4 rounded-[14px] bg-white border border-[#E2E8F0] shadow-xs">
            <span className="text-[10px] text-[#64748B] block">Sprint Velocity</span>
            <div className="text-base font-bold text-[#111827] mt-1">
              {completedTasks} Done
            </div>
            <span className="text-[10px] text-[#64748B] mt-0.5 block">
              {totalTasks - completedTasks} pending milestones
            </span>
          </div>
        )}

        <div className="p-4 rounded-[14px] bg-white border border-[#E2E8F0] shadow-xs">
          <span className="text-[10px] text-[#64748B] block">Team Headcount</span>
          <div className="text-base font-bold text-[#111827] mt-1">
            {project.members?.length || 0} Members
          </div>
          <span className="text-[10px] text-[#64748B] mt-0.5 block">Assigned personnel</span>
        </div>

        <div className="p-4 rounded-[14px] bg-white border border-[#E2E8F0] shadow-xs">
          <span className="text-[10px] text-[#64748B] block">Target Delivery</span>
          <div className="text-base font-bold text-[#111827] mt-1">
            {project.endDate ? new Date(project.endDate).toLocaleDateString() : 'Ongoing'}
          </div>
          <span className="text-[10px] text-[#64748B] mt-0.5 block">
            Started: {project.startDate ? new Date(project.startDate).toLocaleDateString() : 'Active'}
          </span>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-[#E2E8F0]">
        <div className="flex gap-6 text-xs font-semibold">
          {[
            { id: 'overview', label: 'Overview' },
            { id: 'tasks', label: `Tasks (${project.tasks?.length || 0})` },
            { id: 'milestones', label: `Milestones (${project.milestones?.length || 0})` },
            { id: 'team', label: `Team (${project.members?.length || 0})` },
            ...(!hideFinancials ? [{ id: 'financials', label: 'Financials & Cash' }] : []),
            { id: 'documents', label: `Documents (${allDocuments?.length || 0})` }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`pb-3 border-b-2 transition ${
                activeTab === tab.id
                  ? 'border-[#2563EB] text-[#2563EB]'
                  : 'border-transparent text-[#64748B] hover:text-[#111827]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* TAB CONTENT: OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
          <div className="p-5 rounded-[16px] bg-white border border-[#E2E8F0] shadow-xs space-y-3">
            <h3 className="text-sm font-bold text-[#111827]">Scope &amp; Description</h3>
            <p className="text-[#64748B] leading-relaxed">
              {project.description || 'No detailed scope description provided.'}
            </p>
          </div>

          <div className="p-5 rounded-[16px] bg-white border border-[#E2E8F0] shadow-xs space-y-3">
            <h3 className="text-sm font-bold text-[#111827]">Delivery Architecture</h3>
            <div className="space-y-2">
              <div className="flex justify-between py-1 border-b border-[#E2E8F0]">
                <span className="text-[#64748B]">Type</span>
                <span className="font-semibold text-[#111827]">{project.type}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-[#E2E8F0]">
                <span className="text-[#64748B]">Priority</span>
                <span className="font-semibold text-[#111827]">{project.priority}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-[#E2E8F0]">
                <span className="text-[#64748B]">Source Quotation</span>
                <span className="font-semibold text-[#111827]">
                  {project.quotation ? project.quotation.quotationNo : 'Manual Project'}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB CONTENT: TASKS */}
      {activeTab === 'tasks' && (
        <div className="p-5 rounded-[16px] bg-white border border-[#E2E8F0] shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#111827]">Project Tasks</h3>
            {canManageProject && (
              <button
                onClick={() => setIsTaskModal(true)}
                className="px-3 py-1.5 rounded-[10px] bg-[#2563EB] text-white text-xs font-semibold flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Create Task</span>
              </button>
            )}
          </div>

          {(!project.tasks || project.tasks.length === 0) ? (
            <div className="py-12 text-center text-xs text-[#64748B]">No tasks assigned to this project yet.</div>
          ) : (
            <div className="divide-y divide-[#E2E8F0] text-xs">
              {project.tasks.map((t) => (
                <div key={t.id} className="py-3 flex items-center justify-between">
                  <div>
                    <div className="font-semibold text-[#111827]">{t.title}</div>
                    <div className="text-[10px] text-[#64748B] font-mono">
                      {t.taskCode} &bull; Due: {t.dueDate ? new Date(t.dueDate).toLocaleDateString() : 'Open'}
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-[11px] text-[#64748B]">
                      {t.assignedTo ? `${t.assignedTo.firstName} ${t.assignedTo.lastName}` : 'Unassigned'}
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-50 border border-slate-200">
                      {t.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB CONTENT: MILESTONES */}
      {activeTab === 'milestones' && (
        <div className="p-5 rounded-[16px] bg-white border border-[#E2E8F0] shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#111827]">Project Deliverable Milestones</h3>
            <button
              onClick={() => setIsMilestoneModal(true)}
              className="px-3 py-1.5 rounded-[10px] bg-[#2563EB] text-white text-xs font-semibold flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Milestone</span>
            </button>
          </div>

          {(!project.milestones || project.milestones.length === 0) ? (
            <div className="py-12 text-center text-xs text-[#64748B]">No milestones defined.</div>
          ) : (
            <div className="space-y-3">
              {project.milestones.map((m) => (
                <div key={m.id} className="p-3.5 rounded-[12px] bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-between text-xs">
                  <div>
                    <div className="font-semibold text-[#111827]">{m.title}</div>
                    <div className="text-[11px] text-[#64748B] mt-0.5">
                      Target Due: {m.dueDate ? new Date(m.dueDate).toLocaleDateString() : 'Unscheduled'}
                      {!hideFinancials && m.amount && ` | Value: ₹ ${parseFloat(m.amount).toLocaleString('en-IN')}`}
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                    {m.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB CONTENT: TEAM */}
      {activeTab === 'team' && (
        <div className="p-5 rounded-[16px] bg-white border border-[#E2E8F0] shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#111827]">Allocated Team Members</h3>
            <button
              onClick={() => setIsAddMemberModal(true)}
              className="px-3 py-1.5 rounded-[10px] bg-[#2563EB] text-white text-xs font-semibold flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Assign Member</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 text-xs">
            {project.members?.map((mem) => (
              <div key={mem.id} className="p-3.5 rounded-[12px] bg-[#F8FAFC] border border-[#E2E8F0]">
                <div className="font-semibold text-[#111827]">
                  {mem.employee?.user?.firstName} {mem.employee?.user?.lastName}
                </div>
                <div className="text-[10px] text-[#64748B] font-mono">{mem.employee?.employeeCode}</div>
                <div className="mt-2 text-[10px] font-semibold text-[#5400C7] bg-[#F2EAFE] px-2 py-0.5 rounded-full w-max border border-[#E9D5FF]">
                  {mem.role}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB CONTENT: FINANCIALS */}
      {!hideFinancials && activeTab === 'financials' && (
        <div className="p-5 rounded-[16px] bg-white border border-[#E2E8F0] shadow-xs space-y-4 text-xs">
          <h3 className="text-sm font-bold text-[#111827]">Project Financial Health &amp; Verified Balances</h3>

          {isFinancialsLoading ? (
            <div className="py-12 text-center text-[#64748B]">Loading PostgreSQL financial ledger...</div>
          ) : financials ? (
            <div className="space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3 rounded-[12px] bg-[#F8FAFC] border border-[#E2E8F0]">
                  <span className="text-[10px] text-[#64748B] block">Total Contract Value</span>
                  <span className="text-sm font-bold text-[#111827] font-mono">
                    ₹ {parseFloat(financials.totalProjectValue || 0).toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="p-3 rounded-[12px] bg-[#F8FAFC] border border-[#E2E8F0]">
                  <span className="text-[10px] text-[#64748B] block">Collected Payments</span>
                  <span className="text-sm font-bold text-emerald-600 font-mono">
                    ₹ {parseFloat(financials.totalCollected || 0).toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="p-3 rounded-[12px] bg-[#F8FAFC] border border-[#E2E8F0]">
                  <span className="text-[10px] text-[#64748B] block">Outstanding Balance</span>
                  <span className="text-sm font-bold text-pink-600 font-mono">
                    ₹ {parseFloat(financials.outstanding || 0).toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="p-3 rounded-[12px] bg-[#F8FAFC] border border-[#E2E8F0]">
                  <span className="text-[10px] text-[#64748B] block">Collection Ratio</span>
                  <span className="text-sm font-bold text-[#6A00F4]">
                    {financials.collectionPercentage || 0}%
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <div className="py-8 text-center text-[#64748B]">No financial allocations recorded.</div>
          )}
        </div>
      )}

      {/* TAB CONTENT: DOCUMENTS */}
      {activeTab === 'documents' && (
        <div className="p-5 rounded-[16px] bg-white border border-[#E2E8F0] shadow-xs space-y-4 text-xs">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-[#111827]">Project Files &amp; Vault</h3>
              <p className="text-[11px] text-[#64748B]">Shared specifications, architecture diagrams, and sprint assets.</p>
            </div>
            {(isCeo || isAdmin || isTl) && project.status === 'NEW' && (
            <button
              type="button"
              disabled={updatingProjStatus}
              onClick={() => handleProjectStatusChange('ACCEPT')}
              className="px-3 py-2 text-xs font-semibold rounded-[10px] bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs flex items-center gap-1.5 disabled:opacity-50"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Accept Project</span>
            </button>
          )}
          {(isCeo || isAdmin || isTl) && (project.status === 'NEW' || project.status === 'PLANNING') && (
            <button
              type="button"
              disabled={updatingProjStatus}
              onClick={() => handleProjectStatusChange('START')}
              className="px-3 py-2 text-xs font-semibold rounded-[10px] bg-blue-600 hover:bg-blue-700 text-white shadow-xs flex items-center gap-1.5 disabled:opacity-50"
            >
              <Clock className="w-3.5 h-3.5" />
              <span>Start Project</span>
            </button>
          )}
          {canManageProjectStatus && project.status === 'IN_PROGRESS' && (
            <>
              <button
                type="button"
                disabled={updatingProjStatus}
                onClick={() => handleProjectStatusChange('PAUSE')}
                className="px-3 py-2 text-xs font-semibold rounded-[10px] bg-amber-500 hover:bg-amber-600 text-white shadow-xs flex items-center gap-1.5 disabled:opacity-50"
              >
                <Clock className="w-3.5 h-3.5" />
                <span>Pause Project</span>
              </button>
              <button
                type="button"
                disabled={updatingProjStatus}
                onClick={() => handleProjectStatusChange('SUBMIT')}
                className="px-3 py-2 text-xs font-semibold rounded-[10px] bg-purple-600 hover:bg-purple-700 text-white shadow-xs flex items-center gap-1.5 disabled:opacity-50"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Submit for Review</span>
              </button>
            </>
          )}
          {canManageProjectStatus && project.status === 'ON_HOLD' && (
            <button
              type="button"
              disabled={updatingProjStatus}
              onClick={() => handleProjectStatusChange('RESUME')}
              className="px-3 py-2 text-xs font-semibold rounded-[10px] bg-blue-600 hover:bg-blue-700 text-white shadow-xs flex items-center gap-1.5 disabled:opacity-50"
            >
              <Clock className="w-3.5 h-3.5" />
              <span>Resume Project</span>
            </button>
          )}
          {(isCeo || isAdmin || isPm) && project.status !== 'COMPLETED' && (
            <button
              type="button"
              disabled={updatingProjStatus}
              onClick={() => handleProjectStatusChange('APPROVE')}
              className="px-3 py-2 text-xs font-semibold rounded-[10px] bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs flex items-center gap-1.5 disabled:opacity-50"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Approve Project</span>
            </button>
          )}
          {(isCeo || isAdmin || isPm) && project.status === 'REVIEW' && (
            <button
              type="button"
              disabled={updatingProjStatus}
              onClick={() => handleProjectStatusChange('REQUEST_REVISION')}
              className="px-3 py-2 text-xs font-semibold rounded-[10px] bg-rose-600 hover:bg-rose-700 text-white shadow-xs flex items-center gap-1.5 disabled:opacity-50"
            >
              <Clock className="w-3.5 h-3.5" />
              <span>Request Revision</span>
            </button>
          )}
          {!canManageProjectStatus && !project.projectManagerId && (project.status === 'NEW' || project.status === 'PLANNING') && (
            <button
              type="button"
              disabled={updatingProjStatus}
              onClick={() => handleProjectStatusChange('START')}
              className="px-3 py-2 text-xs font-semibold rounded-[10px] bg-blue-600 hover:bg-blue-700 text-white shadow-xs flex items-center gap-1.5 disabled:opacity-50"
            >
              <Clock className="w-3.5 h-3.5" />
              <span>Start Project</span>
            </button>
          )}
          {!canManageProjectStatus && !project.projectManagerId && project.status !== 'COMPLETED' && (
            <button
              type="button"
              disabled={updatingProjStatus}
              onClick={() => handleProjectStatusChange('APPROVE')}
              className="px-3 py-2 text-xs font-semibold rounded-[10px] bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs flex items-center gap-1.5 disabled:opacity-50"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Complete Project</span>
            </button>
          )}
          {canUploadDocument && (
              <button
                onClick={() => setIsDocModal(true)}
                className="px-3 py-1.5 rounded-[10px] bg-[#6A00F4] hover:bg-[#5400C7] text-white text-xs font-semibold flex items-center gap-1 transition"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Upload Document</span>
              </button>
            )}
          </div>

          {(!allDocuments || allDocuments.length === 0) ? (
            <div className="py-12 text-center text-[#64748B]">No documents attached to this project.</div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {allDocuments.map((d) => (
                <div key={d.id} className="p-3.5 rounded-[12px] bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-between hover:border-purple-300 transition-all">
                  <div className="truncate pr-2">
                    <div className="font-semibold text-[#111827] truncate flex items-center gap-1.5">
                      <FileText className="w-3.5 h-3.5 text-[#6A00F4] shrink-0" />
                      <span className="truncate">{d.title}</span>
                    </div>
                    <div className="text-[10px] text-[#64748B] mt-0.5">
                      {new Date(d.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                    </div>
                  </div>
                  <a
                    href={`http://localhost:5000${d.fileUrl}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-2.5 py-1 bg-white border border-[#E2E8F0] rounded-lg text-[#6A00F4] font-semibold hover:bg-purple-50 text-xs shrink-0"
                  >
                    View
                  </a>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Add Member Modal */}
      {isAddMemberModal && (
        <Modal title="Assign Team Member" isOpen={isAddMemberModal} onClose={() => setIsAddMemberModal(false)}>
          <form onSubmit={handleAddMember} className="space-y-4 text-xs">
            <CustomSelect
              label="Employee"
              value={selectedEmpId}
              onChange={(val) => setSelectedEmpId(val)}
              placeholder="-- Choose Employee --"
              options={[
                { value: '', label: '-- Choose Employee --' },
                ...employees.map((emp) => ({
                  value: emp.id,
                  label: `${emp.user?.firstName || ''} ${emp.user?.lastName || ''} (${emp.employeeCode || 'EMP'})`
                }))
              ]}
            />
            <CustomSelect
              label="Project Role"
              value={memberRole}
              onChange={(val) => setMemberRole(val)}
              options={[
                { value: 'DEVELOPER', label: 'Developer / Engineer' },
                { value: 'TECH_LEAD', label: 'Tech Lead' },
                { value: 'DESIGNER', label: 'UI/UX Designer' },
                { value: 'QA_ENGINEER', label: 'QA Specialist' }
              ]}
            />
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setIsAddMemberModal(false)} className="px-3 py-1.5 border rounded-[8px]">
                Cancel
              </button>
              <button type="submit" className="px-4 py-1.5 bg-[#2563EB] text-white font-semibold rounded-[8px]">
                Assign
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* Assignee Picker Pop-up Modal */}
      {isAssigneePickerOpen && (
        <Modal
          title="Select Task Assignee"
          isOpen={isAssigneePickerOpen}
          onClose={() => setIsAssigneePickerOpen(false)}
          maxWidth="max-w-md"
        >
          <div className="space-y-3 text-xs">
            <input
              type="text"
              value={assigneeSearch}
              onChange={(e) => setAssigneeSearch(e.target.value)}
              placeholder="Search employee by name or code..."
              autoFocus
              className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:outline-hidden focus:border-[#6A00F4]"
            />

            <div className="max-h-64 overflow-y-auto space-y-1.5 pr-1">
              <button
                type="button"
                onClick={() => {
                  setTaskAssignee('');
                  setIsAssigneePickerOpen(false);
                }}
                className={`w-full flex items-center justify-between p-2.5 rounded-xl border text-left transition ${
                  !taskAssignee
                    ? 'border-[#6A00F4] bg-purple-50 text-[#6A00F4] font-semibold'
                    : 'border-slate-100 hover:bg-slate-50 text-slate-600'
                }`}
              >
                <span>-- Unassigned --</span>
                {!taskAssignee && <CheckCircle2 className="w-4 h-4" />}
              </button>

              {employees
                .filter((emp) => {
                  const full = `${emp.user?.firstName || ''} ${emp.user?.lastName || ''} ${emp.employeeCode || ''}`.toLowerCase();
                  return full.includes(assigneeSearch.toLowerCase());
                })
                .map((emp) => {
                  const uid = emp.user?.id;
                  const isSelected = taskAssignee === uid;
                  const canManageProjectStatus = isCeo || isAdmin || isPm || isTl;

  const handleProjectStatusChange = async (action, comment = '') => {
    setUpdatingProjStatus(true);
    try {
      await axios.post(`/projects/${project.id}/lifecycle`, { action, comment });
      toast.success(`Project ${action.toLowerCase().replace('_', ' ')} succeeded!`);
      window.location.reload();
    } catch (err) {
      toast.error(err.response?.data?.message || err.response?.data?.error || err.message || 'Failed to update project lifecycle.');
    } finally {
      setUpdatingProjStatus(false);
    }
  };

  return (
                    <button
                      key={emp.id}
                      type="button"
                      onClick={() => {
                        setTaskAssignee(uid);
                        setIsAssigneePickerOpen(false);
                      }}
                      className={`w-full flex items-center justify-between p-2.5 rounded-xl border text-left transition ${
                        isSelected
                          ? 'border-[#6A00F4] bg-purple-50 text-[#6A00F4]'
                          : 'border-slate-100 hover:bg-slate-50 text-slate-800'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-lg bg-[#6A00F4] text-white font-bold text-[11px] flex items-center justify-center">
                          {emp.user?.firstName?.[0] || 'E'}
                        </div>
                        <div>
                          <div className="font-semibold">
                            {emp.user?.firstName} {emp.user?.lastName}
                          </div>
                          <div className="text-[10px] text-slate-400">
                            {emp.employeeCode} • {emp.designation?.title || emp.user?.role}
                          </div>
                        </div>
                      </div>
                      {isSelected && <CheckCircle2 className="w-4 h-4 text-[#6A00F4]" />}
                    </button>
                  );
                })}
            </div>
          </div>
        </Modal>
      )}

      {/* Add Milestone Modal */}
      {isMilestoneModal && (
        <Modal title="Add Project Milestone" isOpen={isMilestoneModal} onClose={() => setIsMilestoneModal(false)}>
          <form onSubmit={handleAddMilestone} className="space-y-4 text-xs">
            <div>
              <label className="block font-semibold text-[#111827] mb-1">Milestone Title</label>
              <input
                type="text"
                required
                value={mTitle}
                onChange={(e) => setMTitle(e.target.value)}
                className="w-full p-2 rounded-[8px] border border-[#E2E8F0] bg-[#F8FAFC]"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <DatePicker
                  label="Target Due Date"
                  value={mDue}
                  onChange={(val) => setMDue(val)}
                />
              </div>
              <div>
                <label className="block font-semibold text-[#111827] mb-1">Commercial Value (₹)</label>
                <input
                  type="number"
                  step="0.01"
                  value={mAmount}
                  onChange={(e) => setMAmount(e.target.value)}
                  className="w-full h-[44px] px-3.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC]"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setIsMilestoneModal(false)} className="px-3 py-1.5 border rounded-[8px]">
                Cancel
              </button>
              <button type="submit" className="px-4 py-1.5 bg-[#2563EB] text-white font-semibold rounded-[8px]">
                Save Milestone
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* Assignee Picker Pop-up Modal */}
      {isAssigneePickerOpen && (
        <Modal
          title="Select Task Assignee"
          isOpen={isAssigneePickerOpen}
          onClose={() => setIsAssigneePickerOpen(false)}
          maxWidth="max-w-md"
        >
          <div className="space-y-3 text-xs">
            <input
              type="text"
              value={assigneeSearch}
              onChange={(e) => setAssigneeSearch(e.target.value)}
              placeholder="Search employee by name or code..."
              autoFocus
              className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:outline-hidden focus:border-[#6A00F4]"
            />

            <div className="max-h-64 overflow-y-auto space-y-1.5 pr-1">
              <button
                type="button"
                onClick={() => {
                  setTaskAssignee('');
                  setIsAssigneePickerOpen(false);
                }}
                className={`w-full flex items-center justify-between p-2.5 rounded-xl border text-left transition ${
                  !taskAssignee
                    ? 'border-[#6A00F4] bg-purple-50 text-[#6A00F4] font-semibold'
                    : 'border-slate-100 hover:bg-slate-50 text-slate-600'
                }`}
              >
                <span>-- Unassigned --</span>
                {!taskAssignee && <CheckCircle2 className="w-4 h-4" />}
              </button>

              {employees
                .filter((emp) => {
                  const full = `${emp.user?.firstName || ''} ${emp.user?.lastName || ''} ${emp.employeeCode || ''}`.toLowerCase();
                  return full.includes(assigneeSearch.toLowerCase());
                })
                .map((emp) => {
                  const uid = emp.user?.id;
                  const isSelected = taskAssignee === uid;
                  const canManageProjectStatus = isCeo || isAdmin || isPm || isTl;

  const handleProjectStatusChange = async (action, comment = '') => {
    setUpdatingProjStatus(true);
    try {
      await axios.post(`/projects/${project.id}/lifecycle`, { action, comment });
      toast.success(`Project ${action.toLowerCase().replace('_', ' ')} succeeded!`);
      window.location.reload();
    } catch (err) {
      toast.error(err.response?.data?.message || err.response?.data?.error || err.message || 'Failed to update project lifecycle.');
    } finally {
      setUpdatingProjStatus(false);
    }
  };

  return (
                    <button
                      key={emp.id}
                      type="button"
                      onClick={() => {
                        setTaskAssignee(uid);
                        setIsAssigneePickerOpen(false);
                      }}
                      className={`w-full flex items-center justify-between p-2.5 rounded-xl border text-left transition ${
                        isSelected
                          ? 'border-[#6A00F4] bg-purple-50 text-[#6A00F4]'
                          : 'border-slate-100 hover:bg-slate-50 text-slate-800'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-lg bg-[#6A00F4] text-white font-bold text-[11px] flex items-center justify-center">
                          {emp.user?.firstName?.[0] || 'E'}
                        </div>
                        <div>
                          <div className="font-semibold">
                            {emp.user?.firstName} {emp.user?.lastName}
                          </div>
                          <div className="text-[10px] text-slate-400">
                            {emp.employeeCode} • {emp.designation?.title || emp.user?.role}
                          </div>
                        </div>
                      </div>
                      {isSelected && <CheckCircle2 className="w-4 h-4 text-[#6A00F4]" />}
                    </button>
                  );
                })}
            </div>
          </div>
        </Modal>
      )}

      {/* Create Task Modal */}
      {isTaskModal && (
        <Modal title="Create Project Task" isOpen={isTaskModal} onClose={() => setIsTaskModal(false)}>
          <form onSubmit={handleCreateTask} className="space-y-4 text-xs">
            <div>
              <label className="block font-semibold text-[#111827] mb-1">Task Title</label>
              <input
                type="text"
                required
                value={taskTitle}
                onChange={(e) => setTaskTitle(e.target.value)}
                className="w-full p-2 rounded-[8px] border border-[#E2E8F0] bg-[#F8FAFC]"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-[#111827] mb-1">Assignee</label>
                <button
                  type="button"
                  onClick={() => {
                    setAssigneeSearch('');
                    setIsAssigneePickerOpen(true);
                  }}
                  className="w-full p-2.5 rounded-[10px] border border-[#E2E8F0] bg-[#F8FAFC] hover:border-[#6A00F4] text-left flex items-center justify-between transition"
                >
                  <span className={taskAssignee ? 'text-[#111827] font-medium' : 'text-slate-400'}>
                    {(() => {
                      if (!taskAssignee) return '-- Unassigned --';
                      const found = employees.find((e) => e.user?.id === taskAssignee);
                      return found ? `${found.user?.firstName} ${found.user?.lastName}` : '-- Unassigned --';
                    })()}
                  </span>
                  <Users className="w-3.5 h-3.5 text-[#6A00F4]" />
                </button>
              </div>
              <div>
                <DatePicker
                  label="Due Date"
                  value={taskDue}
                  onChange={(val) => setTaskDue(val)}
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setIsTaskModal(false)} className="px-3 py-1.5 border rounded-[8px]">
                Cancel
              </button>
              <button type="submit" className="px-4 py-1.5 bg-[#2563EB] text-white font-semibold rounded-[8px]">
                Create Task
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* Assignee Picker Pop-up Modal */}
      {isAssigneePickerOpen && (
        <Modal
          title="Select Task Assignee"
          isOpen={isAssigneePickerOpen}
          onClose={() => setIsAssigneePickerOpen(false)}
          maxWidth="max-w-md"
        >
          <div className="space-y-3 text-xs">
            <input
              type="text"
              value={assigneeSearch}
              onChange={(e) => setAssigneeSearch(e.target.value)}
              placeholder="Search employee by name or code..."
              autoFocus
              className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:outline-hidden focus:border-[#6A00F4]"
            />

            <div className="max-h-64 overflow-y-auto space-y-1.5 pr-1">
              <button
                type="button"
                onClick={() => {
                  setTaskAssignee('');
                  setIsAssigneePickerOpen(false);
                }}
                className={`w-full flex items-center justify-between p-2.5 rounded-xl border text-left transition ${
                  !taskAssignee
                    ? 'border-[#6A00F4] bg-purple-50 text-[#6A00F4] font-semibold'
                    : 'border-slate-100 hover:bg-slate-50 text-slate-600'
                }`}
              >
                <span>-- Unassigned --</span>
                {!taskAssignee && <CheckCircle2 className="w-4 h-4" />}
              </button>

              {employees
                .filter((emp) => {
                  const full = `${emp.user?.firstName || ''} ${emp.user?.lastName || ''} ${emp.employeeCode || ''}`.toLowerCase();
                  return full.includes(assigneeSearch.toLowerCase());
                })
                .map((emp) => {
                  const uid = emp.user?.id;
                  const isSelected = taskAssignee === uid;
                  const canManageProjectStatus = isCeo || isAdmin || isPm || isTl;

  const handleProjectStatusChange = async (action, comment = '') => {
    setUpdatingProjStatus(true);
    try {
      await axios.post(`/projects/${project.id}/lifecycle`, { action, comment });
      toast.success(`Project ${action.toLowerCase().replace('_', ' ')} succeeded!`);
      window.location.reload();
    } catch (err) {
      toast.error(err.response?.data?.message || err.response?.data?.error || err.message || 'Failed to update project lifecycle.');
    } finally {
      setUpdatingProjStatus(false);
    }
  };

  return (
                    <button
                      key={emp.id}
                      type="button"
                      onClick={() => {
                        setTaskAssignee(uid);
                        setIsAssigneePickerOpen(false);
                      }}
                      className={`w-full flex items-center justify-between p-2.5 rounded-xl border text-left transition ${
                        isSelected
                          ? 'border-[#6A00F4] bg-purple-50 text-[#6A00F4]'
                          : 'border-slate-100 hover:bg-slate-50 text-slate-800'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-lg bg-[#6A00F4] text-white font-bold text-[11px] flex items-center justify-center">
                          {emp.user?.firstName?.[0] || 'E'}
                        </div>
                        <div>
                          <div className="font-semibold">
                            {emp.user?.firstName} {emp.user?.lastName}
                          </div>
                          <div className="text-[10px] text-slate-400">
                            {emp.employeeCode} • {emp.designation?.title || emp.user?.role}
                          </div>
                        </div>
                      </div>
                      {isSelected && <CheckCircle2 className="w-4 h-4 text-[#6A00F4]" />}
                    </button>
                  );
                })}
            </div>
          </div>
        </Modal>
      )}

      {/* Upload Document Modal */}
      {canUploadDocument && isDocModal && (
        <Modal title="Upload Project Document" isOpen={isDocModal} onClose={() => setIsDocModal(false)}>
          <form onSubmit={handleUploadDoc} className="space-y-4 text-xs">
            <div>
              <label className="block font-semibold text-[#111827] mb-1">Document Title</label>
              <input
                type="text"
                value={docTitle}
                onChange={(e) => setDocTitle(e.target.value)}
                placeholder="e.g. System Architecture Diagram"
                className="w-full p-2.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] text-slate-900 focus:ring-2 focus:ring-[#6A00F4]/20 focus:border-[#6A00F4] outline-hidden"
              />
            </div>
            <div>
              <label className="block font-semibold text-[#111827] mb-1">Choose File</label>
              <input
                type="file"
                required
                onChange={(e) => setDocFile(e.target.files?.[0] || null)}
                className="w-full text-xs text-[#64748B] p-2 border border-slate-200 rounded-xl bg-slate-50 cursor-pointer"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button 
                type="button" 
                onClick={() => setIsDocModal(false)} 
                className="px-3.5 py-2 border border-slate-200 rounded-xl text-slate-600 hover:bg-slate-50 font-semibold"
              >
                Cancel
              </button>
              <button 
                type="submit" 
                disabled={isUploadingDocument}
                className="px-4 py-2 bg-[#6A00F4] hover:bg-[#5400C7] text-white font-semibold rounded-xl shadow-xs disabled:opacity-50 flex items-center gap-1.5 transition"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>{isUploadingDocument ? 'Uploading...' : 'Upload File'}</span>
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* Assignee Picker Pop-up Modal */}
      {isAssigneePickerOpen && (
        <Modal
          title="Select Task Assignee"
          isOpen={isAssigneePickerOpen}
          onClose={() => setIsAssigneePickerOpen(false)}
          maxWidth="max-w-md"
        >
          <div className="space-y-3 text-xs">
            <input
              type="text"
              value={assigneeSearch}
              onChange={(e) => setAssigneeSearch(e.target.value)}
              placeholder="Search employee by name or code..."
              autoFocus
              className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:outline-hidden focus:border-[#6A00F4]"
            />

            <div className="max-h-64 overflow-y-auto space-y-1.5 pr-1">
              <button
                type="button"
                onClick={() => {
                  setTaskAssignee('');
                  setIsAssigneePickerOpen(false);
                }}
                className={`w-full flex items-center justify-between p-2.5 rounded-xl border text-left transition ${
                  !taskAssignee
                    ? 'border-[#6A00F4] bg-purple-50 text-[#6A00F4] font-semibold'
                    : 'border-slate-100 hover:bg-slate-50 text-slate-600'
                }`}
              >
                <span>-- Unassigned --</span>
                {!taskAssignee && <CheckCircle2 className="w-4 h-4" />}
              </button>

              {employees
                .filter((emp) => {
                  const full = `${emp.user?.firstName || ''} ${emp.user?.lastName || ''} ${emp.employeeCode || ''}`.toLowerCase();
                  return full.includes(assigneeSearch.toLowerCase());
                })
                .map((emp) => {
                  const uid = emp.user?.id;
                  const isSelected = taskAssignee === uid;
                  const canManageProjectStatus = isCeo || isAdmin || isPm || isTl;

  const handleProjectStatusChange = async (action, comment = '') => {
    setUpdatingProjStatus(true);
    try {
      await axios.post(`/projects/${project.id}/lifecycle`, { action, comment });
      toast.success(`Project ${action.toLowerCase().replace('_', ' ')} succeeded!`);
      window.location.reload();
    } catch (err) {
      toast.error(err.response?.data?.message || err.response?.data?.error || err.message || 'Failed to update project lifecycle.');
    } finally {
      setUpdatingProjStatus(false);
    }
  };

  return (
                    <button
                      key={emp.id}
                      type="button"
                      onClick={() => {
                        setTaskAssignee(uid);
                        setIsAssigneePickerOpen(false);
                      }}
                      className={`w-full flex items-center justify-between p-2.5 rounded-xl border text-left transition ${
                        isSelected
                          ? 'border-[#6A00F4] bg-purple-50 text-[#6A00F4]'
                          : 'border-slate-100 hover:bg-slate-50 text-slate-800'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-lg bg-[#6A00F4] text-white font-bold text-[11px] flex items-center justify-center">
                          {emp.user?.firstName?.[0] || 'E'}
                        </div>
                        <div>
                          <div className="font-semibold">
                            {emp.user?.firstName} {emp.user?.lastName}
                          </div>
                          <div className="text-[10px] text-slate-400">
                            {emp.employeeCode} • {emp.designation?.title || emp.user?.role}
                          </div>
                        </div>
                      </div>
                      {isSelected && <CheckCircle2 className="w-4 h-4 text-[#6A00F4]" />}
                    </button>
                  );
                })}
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}

