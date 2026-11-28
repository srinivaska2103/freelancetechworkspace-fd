'use client';

import { use, useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import axios from '@/lib/axios';
import { Modal } from '@/components/modals/Modal';
import { CustomSelect } from '@/components/ui/CustomSelect';
import { DatePicker } from '@/components/ui/DatePicker';
import { toast } from '@/components/common/Toast';
import { LoadingSpinner } from '@/components/common/Feedback';
import { extractCompanySlugFromPath } from '@/utils/companyHelper';
import {
  Users,
  Plus,
  FolderKanban,
  Calendar,
  CheckCircle2,
  Clock,
  ArrowLeft,
  ShieldCheck,
  Briefcase,
  AlertCircle,
  Search,
  CheckSquare,
  FileText,
  UserPlus,
  Trash2,
  Edit2,
  Target
} from 'lucide-react';

const RESPONSIBILITY_OPTIONS = [
  { value: 'FRONTEND_DEVELOPER', label: 'Frontend Developer' },
  { value: 'BACKEND_DEVELOPER', label: 'Backend Developer' },
  { value: 'FULLSTACK_DEVELOPER', label: 'Fullstack Developer' },
  { value: 'UI_UX_DESIGNER', label: 'UI/UX Designer' },
  { value: 'QA_TESTER', label: 'QA Tester' },
  { value: 'PROJECT_COORDINATOR', label: 'Project Coordinator' },
  { value: 'DEVOPS_ENGINEER', label: 'DevOps Engineer' },
  { value: 'CONTENT_DEVELOPER', label: 'Content Developer' },
  { value: 'OTHER', label: 'Other' }
];

export default function ProjectTeamDetailsPage({ params }) {
  const unwrappedParams = use(params);
  const teamId = unwrappedParams.teamId;

  const pathname = usePathname();
  const router = useRouter();
  const companySlug = extractCompanySlugFromPath(pathname) || 'freelance-tech';
  const isPm = pathname?.includes('/project-manager');
  const roleBase = isPm ? 'project-manager' : 'team-leader';
  const backTeamsHref = `/${companySlug}/${roleBase}/project-teams`;

  const [team, setTeam] = useState(null);
  const [candidates, setCandidates] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // Modals
  const [isAddMemberModal, setIsAddMemberModal] = useState(false);
  const [selectedEmpId, setSelectedEmpId] = useState('');
  const [memberResp, setMemberResp] = useState('FULLSTACK_DEVELOPER');
  const [isAddingMember, setIsAddingMember] = useState(false);

  // Create Task Modal for Team
  const [isTaskModal, setIsTaskModal] = useState(false);
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDesc, setTaskDesc] = useState('');
  const [taskPriority, setTaskPriority] = useState('MEDIUM');
  const [taskAssigneeId, setTaskAssigneeId] = useState('');
  const [taskDue, setTaskDue] = useState('');
  const [isCreatingTask, setIsCreatingTask] = useState(false);

  // Edit Team Details
  const [isEditTeamModal, setIsEditTeamModal] = useState(false);
  const [editName, setEditName] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [editStatus, setEditStatus] = useState('ACTIVE');
  const [isUpdatingTeam, setIsUpdatingTeam] = useState(false);

  const loadTeamData = async () => {
    setIsLoading(true);
    try {
      const [teamRes, candRes] = await Promise.all([
        axios.get(`/projects/teams/${teamId}`),
        axios.get('/projects/teams/candidates')
      ]);

      const teamData = teamRes.data?.data;
      setTeam(teamData);
      setCandidates(candRes.data?.data || []);

      if (teamData) {
        setEditName(teamData.teamName);
        setEditDesc(teamData.description || '');
        setEditStatus(teamData.status);
      }
    } catch (err) {
      console.error('Error loading team details:', err);
      toast.error(err.response?.data?.message || 'Failed to load project team.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (teamId) loadTeamData();
  }, [teamId]);

  // Handle Add Member
  const handleAddMember = async (e) => {
    e.preventDefault();
    if (!selectedEmpId) {
      toast.error('Please choose an employee.');
      return;
    }

    setIsAddingMember(true);
    try {
      await axios.post(`/projects/teams/${teamId}/members`, {
        employeeId: selectedEmpId,
        responsibility: memberResp
      });

      toast.success('Member successfully added to project team!');
      setIsAddMemberModal(false);
      setSelectedEmpId('');
      loadTeamData();
    } catch (err) {
      console.error('Add member error:', err);
      toast.error(err.response?.data?.message || 'Failed to add member to team.');
    } finally {
      setIsAddingMember(false);
    }
  };

  // Handle Remove Member
  const handleRemoveMember = async (memberId, memberName) => {
    if (!confirm(`Are you sure you want to remove ${memberName} from this project team?`)) {
      return;
    }

    try {
      await axios.delete(`/projects/teams/${teamId}/members/${memberId}`);
      toast.success('Member removed from team.');
      loadTeamData();
    } catch (err) {
      console.error('Remove member error:', err);
      toast.error(err.response?.data?.message || 'Failed to remove member.');
    }
  };

  // Handle Update Team Member Responsibility
  const handleUpdateResponsibility = async (memberId, newResp) => {
    try {
      await axios.patch(`/projects/teams/${teamId}/members/${memberId}`, {
        responsibility: newResp
      });
      toast.success('Member responsibility updated!');
      loadTeamData();
    } catch (err) {
      console.error('Update resp error:', err);
      toast.error(err.response?.data?.message || 'Failed to update responsibility.');
    }
  };

  // Handle Create Task for Team Member
  const handleCreateTask = async (e) => {
    e.preventDefault();
    if (!taskTitle.trim()) {
      toast.error('Task title is required.');
      return;
    }

    setIsCreatingTask(true);
    try {
      await axios.post(`/projects/${team.projectId}/tasks`, {
        title: taskTitle.trim(),
        description: taskDesc.trim() || undefined,
        priority: taskPriority,
        dueDate: taskDue || undefined,
        assignedToId: taskAssigneeId || undefined
      });

      toast.success('Task successfully created and assigned!');
      setIsTaskModal(false);
      setTaskTitle('');
      setTaskDesc('');
      setTaskDue('');
      setTaskAssigneeId('');
      loadTeamData();
    } catch (err) {
      console.error('Task create error:', err);
      toast.error(err.response?.data?.message || 'Failed to create task.');
    } finally {
      setIsCreatingTask(false);
    }
  };

  // Handle Edit Team
  const handleEditTeam = async (e) => {
    e.preventDefault();
    setIsUpdatingTeam(true);
    try {
      await axios.put(`/projects/teams/${teamId}`, {
        teamName: editName.trim(),
        description: editDesc.trim(),
        status: editStatus
      });
      toast.success('Team details updated successfully!');
      setIsEditTeamModal(false);
      loadTeamData();
    } catch (err) {
      console.error('Edit team error:', err);
      toast.error(err.response?.data?.message || 'Failed to update team details.');
    } finally {
      setIsUpdatingTeam(false);
    }
  };

  // Handle Delete Team
  const [isDeletingTeam, setIsDeletingTeam] = useState(false);
  const handleDeleteTeam = async () => {
    if (!confirm(`Are you sure you want to delete squad "${team?.teamName}"? This will permanently remove the squad and cannot be undone.`)) {
      return;
    }

    setIsDeletingTeam(true);
    try {
      await axios.delete(`/projects/teams/${teamId}`);
      toast.success(`Project Team "${team?.teamName}" deleted successfully.`);
      router.push(backTeamsHref);
    } catch (err) {
      console.error('Delete team error:', err);
      toast.error(err.response?.data?.message || 'Failed to delete project team.');
      setIsDeletingTeam(false);
    }
  };

  if (isLoading) {
    return (
      <div className="py-24 flex flex-col items-center justify-center">
        <LoadingSpinner size="lg" />
        <p className="mt-3 text-xs font-mono text-slate-400">Loading project team workspace...</p>
      </div>
    );
  }

  if (!team) {
    return (
      <div className="p-8 bg-white border border-[#E8E6F0] rounded-2xl text-center">
        <AlertCircle className="w-12 h-12 text-rose-400 mx-auto mb-2" />
        <h3 className="text-base font-bold text-slate-800">Project Team Not Found</h3>
        <p className="text-xs text-slate-500 mt-1">This squad may have been archived or moved.</p>
        <Link
          href={backTeamsHref}
          className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#6A00F4] text-white text-xs font-semibold"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Project Teams</span>
        </Link>
      </div>
    );
  }

  // Filter candidates who are not already on the team
  const availableCandidates = candidates.filter(
    (c) => !team.members.some((m) => m.employeeId === c.id)
  );

  return (
    <div className="space-y-6">
      {/* Top Breadcrumb & Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <Link
          href={backTeamsHref}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-[#6A00F4] transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to All Project Teams</span>
        </Link>

        <div className="flex items-center gap-2">
          <button
            onClick={handleDeleteTeam}
            disabled={isDeletingTeam}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-rose-200 bg-rose-50/60 hover:bg-rose-100/80 text-rose-600 text-xs font-semibold transition disabled:opacity-50"
            title="Delete this squad"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Delete Team</span>
          </button>
          <button
            onClick={() => setIsEditTeamModal(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold transition"
          >
            <Edit2 className="w-3.5 h-3.5" />
            <span>Edit Team</span>
          </button>
          <button
            onClick={() => setIsTaskModal(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-purple-50 hover:bg-purple-100 text-[#6A00F4] text-xs font-semibold transition"
          >
            <Plus className="w-4 h-4" />
            <span>Create Task</span>
          </button>
          <button
            onClick={() => setIsAddMemberModal(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#6A00F4] hover:bg-[#5800cc] text-white text-xs font-semibold shadow-xs transition"
          >
            <UserPlus className="w-4 h-4" />
            <span>Add Member</span>
          </button>
        </div>
      </div>

      {/* TEAM OVERVIEW CARD */}
      <div className="bg-white border border-[#E8E6F0] rounded-2xl p-6 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-6 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-bold text-[#6A00F4] bg-purple-50 border border-purple-100 px-2.5 py-0.5 rounded-md">
                {team.project?.projectCode}
              </span>
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                  team.status === 'ACTIVE'
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    : 'bg-slate-100 text-slate-600'
                }`}
              >
                {team.status}
              </span>
            </div>
            <h1 className="text-2xl font-black text-[#17172B] mt-2">{team.teamName}</h1>
            <p className="text-sm font-semibold text-slate-600 mt-0.5">
              Project: <span className="text-[#6A00F4]">{team.project?.name}</span> ({team.project?.client?.companyName})
            </p>
            <p className="text-xs text-slate-500 mt-2 max-w-2xl leading-relaxed">
              {team.description || 'Dedicated project delivery team for agile sprint milestones and tasks.'}
            </p>
          </div>

          {/* Quick Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 shrink-0">
            <div className="p-3 bg-purple-50/50 rounded-xl border border-purple-100 text-center min-w-[100px]">
              <span className="text-[10px] font-bold uppercase text-purple-700">Team Size</span>
              <p className="text-xl font-black text-[#6A00F4] mt-0.5">{team.stats?.totalMembers || 0}</p>
              <span className="text-[10px] text-slate-500">{team.stats?.activeMembers || 0} active</span>
            </div>
            <div className="p-3 bg-emerald-50/50 rounded-xl border border-emerald-100 text-center min-w-[100px]">
              <span className="text-[10px] font-bold uppercase text-emerald-700">Completed</span>
              <p className="text-xl font-black text-emerald-600 mt-0.5">{team.stats?.completedTasks || 0}</p>
              <span className="text-[10px] text-slate-500">of {team.stats?.totalTasks || 0} tasks</span>
            </div>
            <div className="p-3 bg-amber-50/50 rounded-xl border border-amber-100 text-center min-w-[100px]">
              <span className="text-[10px] font-bold uppercase text-amber-700">Pending</span>
              <p className="text-xl font-black text-amber-600 mt-0.5">{team.stats?.pendingTasks || 0}</p>
              <span className="text-[10px] text-slate-500">In sprint</span>
            </div>
            <div className="p-3 bg-blue-50/50 rounded-xl border border-blue-100 text-center min-w-[100px]">
              <span className="text-[10px] font-bold uppercase text-blue-700">Progress</span>
              <p className="text-xl font-black text-blue-600 mt-0.5">{team.stats?.projectProgress || 0}%</p>
              <span className="text-[10px] text-slate-500">completion</span>
            </div>
          </div>
        </div>

        {/* Team Leader & Key Personnel Bar */}
        <div className="pt-4 flex flex-wrap items-center justify-between gap-4 text-xs">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-[#6A00F4] to-[#D414A5] text-white flex items-center justify-center font-bold text-xs shrink-0">
              {team.teamLeader?.user?.firstName?.[0] || 'L'}
            </div>
            <div>
              <span className="text-[10px] text-slate-400 font-bold uppercase">Team Leader / Owner</span>
              <p className="font-bold text-slate-800">
                {team.teamLeader?.user?.firstName} {team.teamLeader?.user?.lastName} ({team.teamLeader?.department?.name || 'Lead'})
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 text-slate-500">
            <span>
              <strong className="text-slate-700">Client Contact:</strong> {team.project?.client?.companyName}
            </span>
            {team.startDate && (
              <span>
                <strong className="text-slate-700">Start:</strong> {new Date(team.startDate).toLocaleDateString()}
              </span>
            )}
            {team.endDate && (
              <span>
                <strong className="text-slate-700">Target End:</strong> {new Date(team.endDate).toLocaleDateString()}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* TEAM MEMBERS TABLE */}
      <div className="bg-white border border-[#E8E6F0] rounded-2xl overflow-hidden shadow-xs">
        <div className="p-5 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-[#17172B]">Squad Roster & Member Workloads</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Assigned project responsibilities, task completion metrics, and individual workloads.
            </p>
          </div>
          <button
            onClick={() => setIsAddMemberModal(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-purple-50 text-[#6A00F4] hover:bg-purple-100 text-xs font-semibold transition"
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>Add Member</span>
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="py-3 px-4">Employee</th>
                <th className="py-3 px-4">Code</th>
                <th className="py-3 px-4">Department</th>
                <th className="py-3 px-4">Project Responsibility</th>
                <th className="py-3 px-4 text-center">Tasks (Done / Total)</th>
                <th className="py-3 px-4 text-center">Workload</th>
                <th className="py-3 px-4 text-center">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {team.members?.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-slate-400">
                    No members added to this squad yet. Click &quot;Add Member&quot; to assign employees.
                  </td>
                </tr>
              ) : (
                team.members.map((m) => {
                  const emp = m.employee;
                  const usr = emp?.user;

                  return (
                    <tr key={m.id} className="hover:bg-slate-50/50 transition">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2.5">
                          <div className="w-7 h-7 rounded-lg bg-purple-100 text-[#6A00F4] flex items-center justify-center font-bold text-xs shrink-0">
                            {usr?.firstName?.[0] || 'E'}
                          </div>
                          <div>
                            <span className="font-bold text-slate-800">
                              {usr?.firstName} {usr?.lastName}
                            </span>
                            <p className="text-[10px] text-slate-400">{usr?.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4 font-mono font-bold text-[#6A00F4]">{emp?.employeeCode}</td>
                      <td className="py-3 px-4 text-slate-600">{emp?.department?.name || 'Engineering'}</td>
                      <td className="py-3 px-4">
                        <div className="w-48">
                          <CustomSelect
                            value={m.responsibility}
                            onChange={(newResp) => handleUpdateResponsibility(m.id, newResp)}
                            options={RESPONSIBILITY_OPTIONS}
                          />
                        </div>
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span className="font-bold text-emerald-600">{m.completedTasksCount || 0}</span>
                        <span className="text-slate-400"> / {m.assignedTasksCount || 0}</span>
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            m.workloadLevel === 'Light'
                              ? 'bg-emerald-50 text-emerald-700'
                              : m.workloadLevel === 'Optimal'
                              ? 'bg-purple-50 text-[#6A00F4]'
                              : 'bg-rose-50 text-rose-700'
                          }`}
                        >
                          {m.workloadLevel} ({m.pendingTasksCount || 0} pending)
                        </span>
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700">
                          {m.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          onClick={() => handleRemoveMember(m.id, `${usr?.firstName} ${usr?.lastName}`)}
                          title="Remove from Team"
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* RECENT ASSIGNMENTS & SPRINT TASKS SECTION */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Project Tasks */}
        <div className="bg-white border border-[#E8E6F0] rounded-2xl p-5 shadow-xs">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <h3 className="font-bold text-sm text-[#17172B]">Project Tasks & Work Items</h3>
            <button
              onClick={() => setIsTaskModal(true)}
              className="text-xs font-bold text-[#6A00F4] hover:underline"
            >
              + Add Task
            </button>
          </div>
          <div className="mt-4 space-y-2.5 max-h-80 overflow-y-auto">
            {team.project?.tasks?.length === 0 ? (
              <p className="text-center py-6 text-xs text-slate-400">No tasks created yet for this project.</p>
            ) : (
              team.project?.tasks?.map((t) => (
                <div
                  key={t.id}
                  className="p-3 rounded-xl border border-slate-100 bg-slate-50/50 hover:bg-white hover:border-[#E8E6F0] transition flex items-center justify-between gap-3 text-xs"
                >
                  <div>
                    <span className="font-bold text-slate-800">{t.title}</span>
                    <p className="text-[11px] text-slate-400">
                      Assigned to: {t.assignedTo ? `${t.assignedTo.firstName} ${t.assignedTo.lastName}` : 'Unassigned'}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-200/60 text-slate-700">
                      {t.priority}
                    </span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                        t.status === 'COMPLETED'
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-amber-50 text-amber-700'
                      }`}
                    >
                      {t.status}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Project Assignments */}
        <div className="bg-white border border-[#E8E6F0] rounded-2xl p-5 shadow-xs">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <h3 className="font-bold text-sm text-[#17172B]">Team Assignments History</h3>
            <Link
              href={`/${companySlug}/team-leader/assignments`}
              className="text-xs font-bold text-[#6A00F4] hover:underline"
            >
              View All &rarr;
            </Link>
          </div>
          <div className="mt-4 space-y-2.5 max-h-80 overflow-y-auto">
            {team.assignments?.length === 0 ? (
              <p className="text-center py-6 text-xs text-slate-400">No formal assignments logged yet.</p>
            ) : (
              team.assignments?.map((a) => (
                <div
                  key={a.id}
                  className="p-3 rounded-xl border border-slate-100 bg-slate-50/50 flex items-center justify-between gap-3 text-xs"
                >
                  <div>
                    <span className="font-bold text-slate-800">
                      {a.employee?.user?.firstName} {a.employee?.user?.lastName}
                    </span>
                    <p className="text-[11px] text-[#6A00F4] font-medium">
                      {a.responsibility.replace(/_/g, ' ')}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-purple-50 text-[#6A00F4]">
                      {a.status}
                    </span>
                    <p className="text-[10px] text-slate-400 mt-1">
                      {new Date(a.assignedAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* ADD MEMBER MODAL */}
      <Modal
        isOpen={isAddMemberModal}
        onClose={() => setIsAddMemberModal(false)}
        title="Add Team Member"
        subtitle={`Select an employee from the workforce to join ${team.teamName}.`}
        size="lg"
      >
        <form onSubmit={handleAddMember} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Select Employee *
            </label>
            <CustomSelect
              value={selectedEmpId}
              onChange={setSelectedEmpId}
              options={[
                { value: '', label: '-- Choose Employee --' },
                ...availableCandidates.map((c) => ({
                  value: c.id,
                  label: `${c.fullName} (${c.employeeCode} - ${c.department}) [${c.availability} Availability]`
                }))
              ]}
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Project Responsibility *
            </label>
            <CustomSelect
              value={memberResp}
              onChange={setMemberResp}
              options={RESPONSIBILITY_OPTIONS}
            />
            <p className="text-[11px] text-slate-400 mt-1">
              Project-specific responsibility only. This does not modify their system role or department.
            </p>
          </div>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={() => setIsAddMemberModal(false)}
              className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 text-xs font-semibold hover:bg-slate-50 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isAddingMember || !selectedEmpId}
              className="px-5 py-2.5 rounded-xl bg-[#6A00F4] hover:bg-[#5800cc] text-white text-xs font-semibold shadow-xs disabled:opacity-50 transition"
            >
              {isAddingMember ? 'Adding Member...' : 'Add to Team'}
            </button>
          </div>
        </form>
      </Modal>

      {/* CREATE TASK MODAL */}
      <Modal
        isOpen={isTaskModal}
        onClose={() => setIsTaskModal(false)}
        title="Create & Assign Project Task"
        subtitle={`Add a deliverable under project ${team.project?.name}.`}
        size="lg"
      >
        <form onSubmit={handleCreateTask} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Task Title *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Implement OAuth Flow, Design Landing Page"
                value={taskTitle}
                onChange={(e) => setTaskTitle(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-[#E8E6F0] bg-slate-50 focus:bg-white focus:outline-hidden focus:border-[#6A00F4] transition"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Assign to Squad Member
              </label>
              <CustomSelect
                value={taskAssigneeId}
                onChange={setTaskAssigneeId}
                options={[
                  { value: '', label: '-- Unassigned (Pool) --' },
                  ...team.members.map((m) => ({
                    value: m.employee?.user?.id,
                    label: `${m.employee?.user?.firstName} ${m.employee?.user?.lastName} (${m.responsibility.replace(/_/g, ' ')})`
                  }))
                ]}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Priority
              </label>
              <CustomSelect
                value={taskPriority}
                onChange={setTaskPriority}
                options={[
                  { value: 'LOW', label: 'Low' },
                  { value: 'MEDIUM', label: 'Medium' },
                  { value: 'HIGH', label: 'High' },
                  { value: 'URGENT', label: 'Urgent' }
                ]}
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Due Date
              </label>
              <DatePicker value={taskDue} onChange={setTaskDue} placeholder="Select deadline" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Task Details / Requirements
            </label>
            <textarea
              rows={3}
              placeholder="Provide implementation guidelines or acceptance criteria..."
              value={taskDesc}
              onChange={(e) => setTaskDesc(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-xl border border-[#E8E6F0] bg-slate-50 focus:bg-white focus:outline-hidden focus:border-[#6A00F4] transition resize-none"
            />
          </div>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={() => setIsTaskModal(false)}
              className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 text-xs font-semibold hover:bg-slate-50 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isCreatingTask}
              className="px-5 py-2.5 rounded-xl bg-[#6A00F4] hover:bg-[#5800cc] text-white text-xs font-semibold shadow-xs disabled:opacity-50 transition"
            >
              {isCreatingTask ? 'Creating...' : 'Assign Task'}
            </button>
          </div>
        </form>
      </Modal>

      {/* EDIT TEAM MODAL */}
      <Modal
        isOpen={isEditTeamModal}
        onClose={() => setIsEditTeamModal(false)}
        title="Edit Team Details"
        subtitle="Update team name, scope or operational status."
        size="md"
      >
        <form onSubmit={handleEditTeam} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Team Name *
            </label>
            <input
              type="text"
              required
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-xl border border-[#E8E6F0] bg-slate-50 focus:bg-white focus:outline-hidden focus:border-[#6A00F4] transition"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Status
            </label>
            <CustomSelect
              value={editStatus}
              onChange={setEditStatus}
              options={[
                { value: 'ACTIVE', label: 'Active Delivery' },
                { value: 'INACTIVE', label: 'Inactive' },
                { value: 'ARCHIVED', label: 'Archived' }
              ]}
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Description / Notes
            </label>
            <textarea
              rows={3}
              value={editDesc}
              onChange={(e) => setEditDesc(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-xl border border-[#E8E6F0] bg-slate-50 focus:bg-white focus:outline-hidden focus:border-[#6A00F4] transition resize-none"
            />
          </div>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setIsEditTeamModal(false)}
              className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 text-xs font-semibold hover:bg-slate-50 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isUpdatingTeam}
              className="px-5 py-2 rounded-xl bg-[#6A00F4] hover:bg-[#5800cc] text-white text-xs font-semibold shadow-xs disabled:opacity-50 transition"
            >
              {isUpdatingTeam ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
