'use client';

import { useState, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import axios from '@/lib/axios';
import { TeamNavigationTabs } from '@/components/team/TeamNavigationTabs';
import { Modal } from '@/components/modals/Modal';
import { CustomSelect } from '@/components/ui/CustomSelect';
import { DatePicker } from '@/components/ui/DatePicker';
import { toast } from '@/components/common/Toast';
import { LoadingSpinner } from '@/components/common/Feedback';
import { extractCompanySlugFromPath } from '@/utils/companyHelper';
import {
  CheckSquare,
  Plus,
  FolderKanban,
  Users,
  Clock,
  CheckCircle2,
  AlertCircle,
  Search,
  Filter,
  Trash2,
  Edit2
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

const STATUS_OPTIONS = [
  { value: 'ASSIGNED', label: 'Assigned' },
  { value: 'IN_PROGRESS', label: 'In Progress' },
  { value: 'ON_HOLD', label: 'On Hold' },
  { value: 'COMPLETED', label: 'Completed' },
  { value: 'CANCELLED', label: 'Cancelled' }
];

const PRIORITY_OPTIONS = [
  { value: 'LOW', label: 'Low' },
  { value: 'MEDIUM', label: 'Medium' },
  { value: 'HIGH', label: 'High' },
  { value: 'URGENT', label: 'Urgent' }
];

export default function ProjectAssignmentsPage() {
  const pathname = usePathname();
  const companySlug = extractCompanySlugFromPath(pathname) || 'freelance-tech';

  const [assignments, setAssignments] = useState([]);
  const [authorizedProjects, setAuthorizedProjects] = useState([]);
  const [candidates, setCandidates] = useState([]);
  const [teams, setTeams] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  // Create Assignment Modal
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedProjectId, setSelectedProjectId] = useState('');
  const [selectedTeamId, setSelectedTeamId] = useState('');
  const [selectedEmpId, setSelectedEmpId] = useState('');
  const [responsibility, setResponsibility] = useState('FULLSTACK_DEVELOPER');
  const [priority, setPriority] = useState('MEDIUM');
  const [expectedDate, setExpectedDate] = useState('');
  const [description, setDescription] = useState('');

  // Edit Assignment Modal
  const [editingAssignment, setEditingAssignment] = useState(null);
  const [editStatus, setEditStatus] = useState('ASSIGNED');
  const [editResp, setEditResp] = useState('OTHER');
  const [editPriority, setEditPriority] = useState('MEDIUM');
  const [isEditing, setIsEditing] = useState(false);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [assignRes, projRes, candRes, teamsRes] = await Promise.all([
        axios.get('/projects/assignments'),
        axios.get('/projects/teams/authorized-projects'),
        axios.get('/projects/teams/candidates'),
        axios.get('/projects/teams')
      ]);

      setAssignments(assignRes.data?.data || []);
      setAuthorizedProjects(projRes.data?.data || []);
      setCandidates(candRes.data?.data || []);
      setTeams(teamsRes.data?.data || []);
    } catch (err) {
      console.error('Error loading assignments:', err);
      toast.error(err.response?.data?.message || 'Failed to load project assignments.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Filtered teams based on selected project in creation modal
  const projectTeams = teams.filter((t) => t.projectId === selectedProjectId);

  const handleCreateAssignment = async (e) => {
    e.preventDefault();
    if (!selectedProjectId || !selectedEmpId) {
      toast.error('Project and Employee are required.');
      return;
    }

    setIsSubmitting(true);
    try {
      await axios.post('/projects/assignments', {
        projectId: selectedProjectId,
        projectTeamId: selectedTeamId || undefined,
        employeeId: selectedEmpId,
        responsibility,
        priority,
        expectedCompletionDate: expectedDate || undefined,
        description: description.trim() || undefined
      });

      toast.success('Employee successfully assigned to project!');
      setIsCreateModalOpen(false);
      // Reset form
      setSelectedProjectId('');
      setSelectedTeamId('');
      setSelectedEmpId('');
      setExpectedDate('');
      setDescription('');
      loadData();
    } catch (err) {
      console.error('Assignment error:', err);
      toast.error(err.response?.data?.message || 'Failed to assign project.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdateAssignment = async (e) => {
    e.preventDefault();
    if (!editingAssignment) return;

    setIsEditing(true);
    try {
      await axios.put(`/projects/assignments/${editingAssignment.id}`, {
        status: editStatus,
        responsibility: editResp,
        priority: editPriority
      });

      toast.success('Assignment updated successfully!');
      setEditingAssignment(null);
      loadData();
    } catch (err) {
      console.error('Update assignment error:', err);
      toast.error(err.response?.data?.message || 'Failed to update assignment.');
    } finally {
      setIsEditing(false);
    }
  };

  const handleDeleteAssignment = async (id, empName) => {
    if (!confirm(`Are you sure you want to remove assignment for ${empName}?`)) return;

    try {
      await axios.delete(`/projects/assignments/${id}`);
      toast.success('Assignment removed.');
      loadData();
    } catch (err) {
      console.error('Delete assignment error:', err);
      toast.error(err.response?.data?.message || 'Failed to remove assignment.');
    }
  };

  const filteredAssignments = assignments.filter((a) => {
    const matchesSearch =
      a.employee?.user?.firstName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.employee?.user?.lastName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.project?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.project?.projectCode?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.responsibility?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'ALL' || a.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      <TeamNavigationTabs activeTab="assignments" />

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white border border-[#E8E6F0] rounded-2xl p-6 shadow-xs">
        <div>
          <h1 className="text-xl font-bold text-[#17172B]">Project Assignments & Roles</h1>
          <p className="text-xs text-slate-500 mt-1">
            Assign staff to client projects, define technical responsibilities, and monitor completion timelines.
          </p>
        </div>
        <button
          onClick={() => setIsCreateModalOpen(true)}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#6A00F4] hover:bg-[#5800cc] text-white text-xs font-semibold shadow-xs transition shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Assign Project</span>
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row items-center gap-3 bg-white border border-[#E8E6F0] rounded-xl p-3">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search employee, project, role..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-xs rounded-lg border border-[#E8E6F0] bg-slate-50/50 focus:bg-white focus:outline-hidden focus:border-[#6A00F4] transition"
          />
        </div>
        <div className="w-full sm:w-48 shrink-0">
          <CustomSelect
            value={statusFilter}
            onChange={setStatusFilter}
            options={[{ value: 'ALL', label: 'All Statuses' }, ...STATUS_OPTIONS]}
          />
        </div>
      </div>

      {/* Table */}
      <div className="bg-white border border-[#E8E6F0] rounded-2xl overflow-hidden shadow-xs">
        {isLoading ? (
          <div className="py-20 flex flex-col items-center justify-center">
            <LoadingSpinner size="lg" />
            <p className="mt-3 text-xs font-mono text-slate-400">Loading assignments...</p>
          </div>
        ) : filteredAssignments.length === 0 ? (
          <div className="p-12 text-center">
            <CheckSquare className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <h3 className="text-sm font-bold text-slate-700">No Project Assignments Found</h3>
            <p className="text-xs text-slate-400 mt-1 max-w-md mx-auto">
              Assign staff to authorized corporate projects to coordinate deliverables and track progress.
            </p>
            <button
              onClick={() => setIsCreateModalOpen(true)}
              className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-purple-50 text-[#6A00F4] hover:bg-purple-100 text-xs font-semibold transition"
            >
              <Plus className="w-4 h-4" />
              <span>Assign Project</span>
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="py-3 px-4">Employee</th>
                  <th className="py-3 px-4">Assigned Project</th>
                  <th className="py-3 px-4">Squad / Team</th>
                  <th className="py-3 px-4">Project Responsibility</th>
                  <th className="py-3 px-4 text-center">Priority</th>
                  <th className="py-3 px-4 text-center">Status</th>
                  <th className="py-3 px-4">Target Date</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {filteredAssignments.map((a) => {
                  const emp = a.employee;
                  const usr = emp?.user;

                  return (
                    <tr key={a.id} className="hover:bg-slate-50/50 transition">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2.5">
                          <div className="w-7 h-7 rounded-lg bg-purple-100 text-[#6A00F4] flex items-center justify-center font-bold text-xs shrink-0">
                            {usr?.firstName?.[0] || 'E'}
                          </div>
                          <div>
                            <span className="font-bold text-slate-800">
                              {usr?.firstName} {usr?.lastName}
                            </span>
                            <p className="text-[10px] text-slate-400 font-mono">{emp?.employeeCode}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono text-[10px] font-bold text-[#6A00F4] bg-purple-50 px-1.5 py-0.5 rounded-sm">
                            {a.project?.projectCode}
                          </span>
                          <span className="font-semibold text-slate-800">{a.project?.name}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-slate-600">
                        {a.projectTeam?.teamName || <span className="text-slate-400 italic">Individual Assignment</span>}
                      </td>
                      <td className="py-3 px-4">
                        <span className="inline-block px-2.5 py-0.5 rounded-md text-[11px] font-semibold bg-purple-50 text-purple-700 border border-purple-100">
                          {a.responsibility.replace(/_/g, ' ')}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            a.priority === 'URGENT'
                              ? 'bg-rose-50 text-rose-700 border border-rose-200'
                              : a.priority === 'HIGH'
                              ? 'bg-amber-50 text-amber-700 border border-amber-200'
                              : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {a.priority}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span
                          className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                            a.status === 'COMPLETED'
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : a.status === 'IN_PROGRESS'
                              ? 'bg-blue-50 text-blue-700 border border-blue-200'
                              : a.status === 'ON_HOLD'
                              ? 'bg-amber-50 text-amber-700 border border-amber-200'
                              : 'bg-purple-50 text-[#6A00F4] border border-purple-200'
                          }`}
                        >
                          {a.status.replace(/_/g, ' ')}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-slate-600">
                        {a.expectedCompletionDate
                          ? new Date(a.expectedCompletionDate).toLocaleDateString()
                          : 'Ongoing'}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => {
                              setEditingAssignment(a);
                              setEditStatus(a.status);
                              setEditResp(a.responsibility);
                              setEditPriority(a.priority);
                            }}
                            title="Edit Assignment"
                            className="p-1.5 rounded-lg text-slate-400 hover:text-[#6A00F4] hover:bg-purple-50 transition"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDeleteAssignment(a.id, `${usr?.firstName} ${usr?.lastName}`)}
                            title="Delete Assignment"
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* CREATE ASSIGNMENT MODAL */}
      <Modal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        title="Assign Project to Employee"
        subtitle="Authorize an employee to deliver technical responsibilities under an active project."
        size="lg"
      >
        <form onSubmit={handleCreateAssignment} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Select Authorized Project *
              </label>
              <CustomSelect
                value={selectedProjectId}
                onChange={(val) => {
                  setSelectedProjectId(val);
                  setSelectedTeamId('');
                }}
                options={[
                  { value: '', label: '-- Choose Project --' },
                  ...authorizedProjects.map((p) => ({
                    value: p.id,
                    label: `${p.projectCode} — ${p.name}`
                  }))
                ]}
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Attach to Squad / Team
              </label>
              <CustomSelect
                value={selectedTeamId}
                onChange={setSelectedTeamId}
                options={[
                  { value: '', label: '-- Direct Project Assignment --' },
                  ...projectTeams.map((t) => ({
                    value: t.id,
                    label: `${t.teamName} (${t.members?.length || 0} members)`
                  }))
                ]}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Select Employee *
            </label>
            <CustomSelect
              value={selectedEmpId}
              onChange={setSelectedEmpId}
              options={[
                { value: '', label: '-- Choose Staff Member --' },
                ...candidates.map((c) => ({
                  value: c.id,
                  label: `${c.fullName} (${c.employeeCode} - ${c.department}) [${c.availability} Availability - ${c.activeAssignmentsCount} projects]`
                }))
              ]}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Project Responsibility *
              </label>
              <CustomSelect
                value={responsibility}
                onChange={setResponsibility}
                options={RESPONSIBILITY_OPTIONS}
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Priority
              </label>
              <CustomSelect
                value={priority}
                onChange={setPriority}
                options={PRIORITY_OPTIONS}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Target Completion Date
            </label>
            <DatePicker
              value={expectedDate}
              onChange={setExpectedDate}
              placeholder="Select expected milestone date"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Assignment Scope / Notes
            </label>
            <textarea
              rows={2}
              placeholder="Outline specific component, API endpoints or UI modules to be delivered..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-xl border border-[#E8E6F0] bg-slate-50 focus:bg-white focus:outline-hidden focus:border-[#6A00F4] transition resize-none"
            />
          </div>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={() => setIsCreateModalOpen(false)}
              className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 text-xs font-semibold hover:bg-slate-50 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || !selectedProjectId || !selectedEmpId}
              className="px-5 py-2.5 rounded-xl bg-[#6A00F4] hover:bg-[#5800cc] text-white text-xs font-semibold shadow-xs disabled:opacity-50 transition flex items-center gap-2"
            >
              {isSubmitting ? 'Assigning...' : 'Assign Employee'}
            </button>
          </div>
        </form>
      </Modal>

      {/* EDIT ASSIGNMENT MODAL */}
      <Modal
        isOpen={!!editingAssignment}
        onClose={() => setEditingAssignment(null)}
        title="Update Project Assignment"
        subtitle={`Modify responsibility or status for ${editingAssignment?.employee?.user?.firstName} ${editingAssignment?.employee?.user?.lastName}.`}
        size="md"
      >
        <form onSubmit={handleUpdateAssignment} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Assignment Status
            </label>
            <CustomSelect
              value={editStatus}
              onChange={setEditStatus}
              options={STATUS_OPTIONS}
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Project Responsibility
            </label>
            <CustomSelect
              value={editResp}
              onChange={setEditResp}
              options={RESPONSIBILITY_OPTIONS}
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Priority
            </label>
            <CustomSelect
              value={editPriority}
              onChange={setEditPriority}
              options={PRIORITY_OPTIONS}
            />
          </div>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setEditingAssignment(null)}
              className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 text-xs font-semibold hover:bg-slate-50 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isEditing}
              className="px-5 py-2 rounded-xl bg-[#6A00F4] hover:bg-[#5800cc] text-white text-xs font-semibold shadow-xs disabled:opacity-50 transition"
            >
              {isEditing ? 'Updating...' : 'Update Assignment'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
