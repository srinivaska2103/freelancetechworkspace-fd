'use client';

import { useState } from 'react';
import { useProjects } from '@/features/projects/hooks/useProjects';
import { useCrm } from '@/features/crm/hooks/useCrm';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { extractCompanySlugFromPath } from '@/utils/companyHelper';
import {
  FolderKanban,
  Search,
  Filter,
  Plus,
  ArrowRight,
  Download,
  Calendar,
  Building2,
  Users,
  CheckCircle2,
  Clock,
  RefreshCw,
  Trash2,
  AlertTriangle,
  Pencil
} from 'lucide-react';
import { Modal } from '@/components/modals/Modal';
import { CustomSelect } from '@/components/ui/CustomSelect';
import { ModernDatePicker } from '@/components/forms/ModernDatePicker';
import axios from '@/lib/axios';
import { toast } from '@/components/common/Toast';

export default function AllProjectsListPage() {
  const pathname = usePathname();
  const companySlug = extractCompanySlugFromPath(pathname);
  const isCeo = pathname?.includes('/ceo');
  const isAdmin = pathname?.includes('/admin');
  const isPm = pathname?.includes('/project-manager');
  const isTl = pathname?.includes('/team-leader');
  const isEmployee = pathname?.includes('/employee');
  const roleBase = isCeo ? 'ceo' : isAdmin ? 'admin' : isPm ? 'project-manager' : isTl ? 'team-leader' : isEmployee ? 'employee' : 'projects';
  const getProjectHref = (id) => (roleBase === 'projects' ? `/${companySlug}/projects/${id}` : `/${companySlug}/${roleBase}/projects/${id}`);
  const newProjectHref = companySlug
    ? (roleBase === 'projects' ? `/${companySlug}/projects/new` : `/${companySlug}/${roleBase}/projects/new`)
    : (roleBase === 'projects' ? `/projects/new` : `/${roleBase}/projects/new`);

  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [type, setType] = useState('');
  const [priority, setPriority] = useState('');
  const [projectToDelete, setProjectToDelete] = useState(null);
  const [isDeletingProject, setIsDeletingProject] = useState(false);
  const [projectToEdit, setProjectToEdit] = useState(null);
  const [isEditingProject, setIsEditingProject] = useState(false);
  const [editForm, setEditForm] = useState({
    name: '',
    type: 'FIXED',
    priority: 'MEDIUM',
    projectManagerId: '',
    totalValue: '',
    startDate: '',
    endDate: '',
    description: ''
  });

  const canDelete = isCeo || isAdmin || isPm;

  const handleOpenEdit = (p) => {
    setProjectToEdit(p);
    setEditForm({
      name: p.name || '',
      type: p.type || 'FIXED',
      priority: p.priority || 'MEDIUM',
      projectManagerId: p.projectManagerId || p.projectManager?.id || '',
      totalValue: p.totalValue ?? p.budget ?? '',
      startDate: p.startDate ? new Date(p.startDate).toISOString().split('T')[0] : '',
      endDate: p.endDate ? new Date(p.endDate).toISOString().split('T')[0] : '',
      description: p.description || ''
    });
  };

  const handleEditProject = async (e) => {
    e.preventDefault();
    if (!projectToEdit) return;
    if (!editForm.name.trim()) {
      toast.error('Project name is required.');
      return;
    }
    setIsEditingProject(true);
    try {
      await axios.put(`/projects/${projectToEdit.id}`, {
        name: editForm.name.trim(),
        type: editForm.type,
        priority: editForm.priority,
        projectManagerId: editForm.projectManagerId || null,
        totalValue: editForm.totalValue !== '' ? parseFloat(editForm.totalValue) : undefined,
        budget: editForm.totalValue !== '' ? parseFloat(editForm.totalValue) : undefined,
        startDate: editForm.startDate || null,
        endDate: editForm.endDate || null,
        description: editForm.description
      });
      toast.success(`Project "${editForm.name.trim()}" updated successfully.`);
      setProjectToEdit(null);
      refetchProjects();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update project.');
    } finally {
      setIsEditingProject(false);
    }
  };

  const handleDeleteProject = async () => {
    if (!projectToDelete) return;
    setIsDeletingProject(true);
    try {
      await axios.delete(`/projects/${projectToDelete.id}`);
      toast.success(`Project "${projectToDelete.name}" deleted successfully.`);
      setProjectToDelete(null);
      refetchProjects();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete project.');
    } finally {
      setIsDeletingProject(false);
    }
  };

  const {
    projects,
    pagination,
    isProjectListLoading,
    refetchProjects,
    updateProject,
    isUpdatingProject
  } = useProjects({ page, limit: 10, search, status, type, priority });

  const { employees } = useCrm();

  // Status modal
  const [activeProject, setActiveProject] = useState(null);
  const [isStatusModal, setIsStatusModal] = useState(false);
  const [newStatus, setNewStatus] = useState('IN_PROGRESS');

  const handleStatusSubmit = async (e) => {
    e.preventDefault();
    if (!activeProject) return;
    try {
      await updateProject({ id: activeProject.id, payload: { status: newStatus } });
      setIsStatusModal(false);
      setActiveProject(null);
      refetchProjects();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update project status');
    }
  };

  const exportCSV = () => {
    if (projects.length === 0) return;
    const headers = ['Project Code', 'Project Name', 'Client', 'Type', 'Priority', 'Status', 'Start Date', 'End Date', 'Total Value'];
    const rows = projects.map((p) => [
      p.projectCode,
      `"${p.name.replace(/"/g, '""')}"`,
      `"${(p.client?.companyName || '').replace(/"/g, '""')}"`,
      p.type,
      p.priority,
      p.status,
      p.startDate ? new Date(p.startDate).toISOString().slice(0, 10) : '',
      p.endDate ? new Date(p.endDate).toISOString().slice(0, 10) : '',
      p.totalValue || p.budget || 0
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `vexa_projects_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const getStatusBadge = (s) => {
    const config = {
      NEW: { label: 'New', bg: 'bg-slate-50 text-slate-700 border-slate-200' },
      PLANNING: { label: 'Planning', bg: 'bg-purple-50 text-purple-700 border-purple-200' },
      IN_PROGRESS: { label: 'In Progress', bg: 'bg-[#F2EAFE] text-[#5400C7] border-[#E9D5FF]' },
      REVIEW: { label: 'Review', bg: 'bg-amber-50 text-amber-700 border-amber-200' },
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
          <h1 className="text-xl font-bold tracking-tight text-[#111827]">All Projects Directory</h1>
          <p className="text-xs text-[#64748B] mt-0.5">
            Master registry of active, planned, and completed client delivery contracts in PostgreSQL.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            onClick={exportCSV}
            className="px-3 py-2 rounded-[10px] bg-white border border-[#E2E8F0] text-[#64748B] hover:text-[#111827] text-xs font-semibold shadow-xs flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
          <Link
            href={newProjectHref}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[12px] bg-[#2563EB] hover:bg-[#5400C7] text-white text-xs font-semibold shadow-md shadow-[#6A00F4]/20 transition"
          >
            <Plus className="w-4 h-4" />
            <span>Create Project</span>
          </Link>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="p-4 rounded-[16px] bg-white border border-[#E2E8F0] shadow-xs flex flex-col sm:flex-row gap-3 items-center justify-between">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search project name, code or client..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="w-full pl-9 pr-3.5 py-2 text-xs rounded-[10px] border border-[#E2E8F0] bg-[#F8FAFC] text-[#111827] focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:bg-white transition"
          />
        </div>

        <div className="grid grid-cols-3 gap-2 w-full sm:w-auto text-xs">
          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
            className="py-2 px-3 rounded-[10px] border border-[#E2E8F0] bg-[#F8FAFC] text-[#111827] focus:ring-[#2563EB]"
          >
            <option value="">All Statuses</option>
            <option value="NEW">New</option>
            <option value="PLANNING">Planning</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="REVIEW">Review</option>
            <option value="CLIENT_APPROVAL">Client Approval</option>
            <option value="ON_HOLD">On Hold</option>
            <option value="COMPLETED">Completed</option>
            <option value="CANCELLED">Cancelled</option>
          </select>

          <select
            value={type}
            onChange={(e) => {
              setType(e.target.value);
              setPage(1);
            }}
            className="py-2 px-3 rounded-[10px] border border-[#E2E8F0] bg-[#F8FAFC] text-[#111827]"
          >
            <option value="">All Types</option>
            <option value="FIXED">Fixed Scope</option>
            <option value="HOURLY">Hourly</option>
            <option value="RETAINER">Retainer</option>
          </select>

          <select
            value={priority}
            onChange={(e) => {
              setPriority(e.target.value);
              setPage(1);
            }}
            className="py-2 px-3 rounded-[10px] border border-[#E2E8F0] bg-[#F8FAFC] text-[#111827]"
          >
            <option value="">All Priorities</option>
            <option value="LOW">Low</option>
            <option value="MEDIUM">Medium</option>
            <option value="HIGH">High</option>
            <option value="URGENT">Urgent</option>
          </select>
        </div>
      </div>

      {/* Projects Master Table */}
      <div className="rounded-[16px] bg-white border border-[#E2E8F0] shadow-xs overflow-hidden">
        {isProjectListLoading ? (
          <div className="py-16 text-center text-xs text-[#64748B]">Loading project master list...</div>
        ) : projects.length === 0 ? (
          <div className="py-16 text-center text-xs text-[#64748B]">
            No projects found matching the specified filters.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="text-[11px] font-semibold text-[#64748B] bg-[#F8FAFC] border-b border-[#E2E8F0]">
                <tr>
                  <th className="py-3 px-4">Project</th>
                  <th className="py-3 px-4">Client</th>
                  <th className="py-3 px-4">Project Manager</th>
                  {!isTl && <th className="py-3 px-4">Contract Value</th>}
                  <th className="py-3 px-4">Priority</th>
                  <th className="py-3 px-4">Schedule</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {projects.map((p) => (
                  <tr key={p.id} className="hover:bg-[#F8FAFC] transition">
                    <td className="py-3 px-4">
                      <Link
                        href={getProjectHref(p.id)}
                        className="font-bold text-[#111827] hover:text-[#2563EB] transition"
                      >
                        {p.name}
                      </Link>
                      <div className="text-[10px] text-[#64748B] font-mono">{p.projectCode} &bull; {p.type}</div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-semibold text-[#111827]">{p.client?.companyName}</div>
                      <div className="text-[10px] text-[#64748B] font-mono">{p.client?.clientCode}</div>
                    </td>
                    <td className="py-3 px-4">
                      {p.projectManager ? (
                        <span className="font-medium text-[#111827]">
                          {p.projectManager.user?.firstName} {p.projectManager.user?.lastName}
                        </span>
                      ) : (
                        <span className="text-amber-600 font-medium text-[11px]">Unassigned</span>
                      )}
                    </td>
                    {!isTl && (
                      <td className="py-3 px-4 font-mono font-semibold text-[#111827]">
                        ₹ {parseFloat(p.totalValue || p.budget || 0).toLocaleString('en-IN')}
                      </td>
                    )}
                    <td className="py-3 px-4">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                        p.priority === 'URGENT' || p.priority === 'HIGH'
                          ? 'bg-rose-50 text-rose-700 border-rose-200'
                          : 'bg-slate-50 text-slate-700 border-slate-200'
                      }`}>
                        {p.priority}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-[11px]">
                      <div>{p.startDate ? new Date(p.startDate).toLocaleDateString() : 'Immediate'}</div>
                      <div className="text-[#64748B]">
                        Due: {p.endDate ? new Date(p.endDate).toLocaleDateString() : 'Open'}
                      </div>
                    </td>
                    <td className="py-3 px-4">{getStatusBadge(p.status)}</td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => {
                            setActiveProject(p);
                            setNewStatus(p.status);
                            setIsStatusModal(true);
                          }}
                          className="text-[11px] font-semibold text-[#2563EB] hover:underline"
                        >
                          Status
                        </button>
                        <Link
                          href={getProjectHref(p.id)}
                          className="px-2.5 py-1 rounded-[8px] bg-[#F2EAFE] text-[#5400C7] hover:bg-[#E9D5FF] font-semibold text-[11px] transition"
                        >
                          Workspace &rarr;
                        </Link>
                        {canDelete && (
                          <>
                            <button
                              onClick={() => handleOpenEdit(p)}
                              title="Edit Project"
                              className="p-1.5 text-slate-400 hover:text-[#6A00F4] hover:bg-purple-50 rounded-lg transition"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => setProjectToDelete(p)}
                              title="Delete Project"
                              className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Pagination */}
      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-between text-xs text-[#64748B]">
          <span>
            Showing page {pagination.page} of {pagination.totalPages} ({pagination.total} projects)
          </span>
          <div className="flex items-center gap-1.5">
            <button
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="px-3 py-1.5 rounded-[8px] bg-white border border-[#E2E8F0] disabled:opacity-50 cursor-pointer"
            >
              Previous
            </button>
            <button
              disabled={page >= pagination.totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="px-3 py-1.5 rounded-[8px] bg-white border border-[#E2E8F0] disabled:opacity-50 cursor-pointer"
            >
              Next
            </button>
          </div>
        </div>
      )}

      {/* Status Modal */}
      {isStatusModal && (
        <Modal
          title={`Update Status – ${activeProject?.name}`}
          isOpen={isStatusModal}
          onClose={() => setIsStatusModal(false)}
        >
          <form onSubmit={handleStatusSubmit} className="space-y-4 text-xs">
            <div>
              <label className="block font-semibold text-[#111827] mb-1">Project Status</label>
              <select
                value={newStatus}
                onChange={(e) => setNewStatus(e.target.value)}
                className="w-full py-2 px-3 rounded-[10px] border border-[#E2E8F0] bg-[#F8FAFC] text-[#111827]"
              >
                <option value="NEW">New</option>
                <option value="PLANNING">Planning</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="REVIEW">Review</option>
                <option value="CLIENT_APPROVAL">Client Approval</option>
                <option value="ON_HOLD">On Hold</option>
                <option value="COMPLETED">Completed</option>
                <option value="CANCELLED">Cancelled</option>
              </select>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsStatusModal(false)}
                className="px-3 py-2 rounded-[10px] border border-[#E2E8F0] text-[#64748B]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isUpdatingProject}
                className="px-4 py-2 rounded-[10px] bg-[#2563EB] text-white font-semibold disabled:opacity-50"
              >
                {isUpdatingProject ? 'Saving...' : 'Update Status'}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* Edit Project Modal */}
      {projectToEdit && (
        <Modal
          title={`Edit Project – ${projectToEdit.projectCode}`}
          isOpen={Boolean(projectToEdit)}
          onClose={() => !isEditingProject && setProjectToEdit(null)}
        >
          <form onSubmit={handleEditProject} className="space-y-4 text-xs">
            <div>
              <label className="block font-semibold text-[#111827] mb-1">Project Name *</label>
              <input
                type="text"
                required
                value={editForm.name}
                onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                className="w-full p-2.5 rounded-[10px] border border-[#E2E8F0] bg-[#F8FAFC] text-[#111827]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <CustomSelect
                label="Type"
                value={editForm.type}
                onChange={(val) => setEditForm({ ...editForm, type: val })}
                options={[
                  { value: 'FIXED', label: 'Fixed' },
                  { value: 'MILESTONE', label: 'Milestone' },
                  { value: 'RETAINER', label: 'Retainer' },
                  { value: 'HOURLY', label: 'Hourly' }
                ]}
              />
              <CustomSelect
                label="Priority"
                value={editForm.priority}
                onChange={(val) => setEditForm({ ...editForm, priority: val })}
                options={[
                  { value: 'LOW', label: 'Low' },
                  { value: 'MEDIUM', label: 'Medium' },
                  { value: 'HIGH', label: 'High' },
                  { value: 'URGENT', label: 'Urgent' }
                ]}
              />
            </div>

            <CustomSelect
              label="Assigned Project Manager"
              value={editForm.projectManagerId}
              onChange={(val) => setEditForm({ ...editForm, projectManagerId: val })}
              placeholder="-- Unassigned --"
              options={[
                { value: '', label: '-- Unassigned --' },
                ...(employees || []).map((emp) => ({
                  value: emp.id,
                  label: `${emp.user?.firstName || ''} ${emp.user?.lastName || ''} (${emp.employeeCode || 'EMP'})`
                }))
              ]}
            />

            <div>
              <label className="block font-semibold text-[#111827] mb-1">Contract Value (₹)</label>
              <input
                type="number"
                step="0.01"
                value={editForm.totalValue}
                onChange={(e) => setEditForm({ ...editForm, totalValue: e.target.value })}
                className="w-full p-2.5 rounded-[10px] border border-[#E2E8F0] bg-[#F8FAFC] text-[#111827]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <ModernDatePicker
                label="Start Date"
                value={editForm.startDate}
                onChange={(val) => setEditForm({ ...editForm, startDate: val })}
              />
              <ModernDatePicker
                label="Due Date"
                value={editForm.endDate}
                onChange={(val) => setEditForm({ ...editForm, endDate: val })}
              />
            </div>

            <div>
              <label className="block font-semibold text-[#111827] mb-1">Description</label>
              <textarea
                rows={3}
                value={editForm.description}
                onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                className="w-full p-2.5 rounded-[10px] border border-[#E2E8F0] bg-[#F8FAFC] text-[#111827]"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                disabled={isEditingProject}
                onClick={() => setProjectToEdit(null)}
                className="px-3 py-2 rounded-[10px] border border-[#E2E8F0] text-[#64748B]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isEditingProject}
                className="px-4 py-2 rounded-[10px] bg-[#6A00F4] hover:bg-[#5400C7] text-white font-semibold disabled:opacity-50"
              >
                {isEditingProject ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* Delete Confirmation Modal */}
      {projectToDelete && (
        <Modal
          title="Delete Project"
          isOpen={Boolean(projectToDelete)}
          onClose={() => !isDeletingProject && setProjectToDelete(null)}
        >
          <div className="space-y-4 text-xs">
            <div className="flex items-start gap-3 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800">
              <AlertTriangle className="w-5 h-5 flex-shrink-0 mt-0.5 text-rose-600" />
              <div className="space-y-1">
                <p className="font-semibold text-rose-900">
                  Are you sure you want to delete this project?
                </p>
                <p className="text-slate-600">
                  Project <span className="font-bold text-slate-900">{projectToDelete.name}</span> ({projectToDelete.projectCode}) and all its tasks, teams, milestones, and documents will be permanently removed.
                </p>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                disabled={isDeletingProject}
                onClick={() => setProjectToDelete(null)}
                className="px-3 py-2 rounded-[10px] border border-[#E2E8F0] text-[#64748B]"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isDeletingProject}
                onClick={handleDeleteProject}
                className="px-4 py-2 rounded-[10px] bg-rose-600 hover:bg-rose-700 text-white font-semibold disabled:opacity-50 flex items-center gap-1.5"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{isDeletingProject ? 'Deleting...' : 'Delete Project'}</span>
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}

