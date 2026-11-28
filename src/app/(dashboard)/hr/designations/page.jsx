'use client';

import { useState, useMemo } from 'react';
import { useDesignations, useDepartments, useHrMutations } from '@/features/hr/hooks/useHr';
import { useAuthStore } from '@/store/authStore';
import { toast } from '@/components/common/Toast';
import { confirmModal } from '@/components/common/ConfirmDialog';
import {
  Briefcase,
  Building2,
  Plus,
  RefreshCw,
  Users,
  Search,
  Pencil,
  Trash2,
  CheckCircle2,
  XCircle,
  X,
  Check
} from 'lucide-react';
import { ModernSelect } from '@/components/forms/ModernSelect';

export default function DesignationManagementPage() {
  const { user } = useAuthStore();
  const isCeoOrAdmin = user?.role === 'CEO' || user?.role === 'ADMIN';
  const canManage = isCeoOrAdmin || user?.role === 'HR_MANAGER';

  const [search, setSearch] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const { data: departments } = useDepartments();
  const { data: designations, isLoading, refetch, isFetching } = useDesignations({
    departmentId: departmentFilter || undefined,
    search: search || undefined,
    status: statusFilter || undefined
  });

  const {
    createDesignationMutation,
    updateDesignationMutation,
    deleteDesignationMutation
  } = useHrMutations();

  // Modal states
  const [modalOpen, setModalOpen] = useState(false);
  const [editingDesig, setEditingDesig] = useState(null);
  const [title, setTitle] = useState('');
  const [code, setCode] = useState('');
  const [departmentId, setDepartmentId] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState('ACTIVE');

  // View details modal
  const [viewDesig, setViewDesig] = useState(null);

  const handleOpenCreate = () => {
    setEditingDesig(null);
    setTitle('');
    setCode('');
    setDepartmentId(departmentFilter || (departments?.[0]?.id || ''));
    setDescription('');
    setStatus('ACTIVE');
    setModalOpen(true);
  };

  const handleOpenEdit = (desig) => {
    setEditingDesig(desig);
    setTitle(desig.title);
    setCode(desig.code);
    setDepartmentId(desig.departmentId);
    setDescription(desig.description || '');
    setStatus(desig.status || 'ACTIVE');
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) {
      toast.error('Designation title is required.');
      return;
    }
    if (!departmentId) {
      toast.error('Please select an associated department.');
      return;
    }

    try {
      if (editingDesig) {
        await updateDesignationMutation.mutateAsync({
          id: editingDesig.id,
          data: {
            title: title.trim(),
            departmentId,
            description: description.trim() || undefined,
            status
          }
        });
        toast.success(`Designation '${title}' updated successfully.`);
      } else {
        await createDesignationMutation.mutateAsync({
          title: title.trim(),
          code: code.trim() || undefined,
          departmentId,
          description: description.trim() || undefined,
          status
        });
        toast.success(`Designation '${title}' created successfully.`);
      }
      setModalOpen(false);
      refetch();
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || 'Operation failed.');
    }
  };

  const handleToggleStatus = async (desig) => {
    const newStatus = desig.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    try {
      await updateDesignationMutation.mutateAsync({
        id: desig.id,
        data: { status: newStatus }
      });
      toast.success(`Designation '${desig.title}' is now ${newStatus.toLowerCase()}.`);
      refetch();
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || 'Failed to update status.');
    }
  };

  const handleDelete = async (desig) => {
    if ((desig._count?.employees || 0) > 0) {
      toast.error(`Cannot delete: ${desig._count.employees} employees are currently assigned to this designation.`);
      return;
    }

    const confirmed = await confirmModal(
      `Are you sure you want to permanently delete designation '${desig.title}'? This action cannot be undone.`,
      {
        title: 'Delete Designation',
        confirmText: 'Delete Designation',
        type: 'danger'
      }
    );

    if (confirmed) {
      try {
        await deleteDesignationMutation.mutateAsync(desig.id);
        toast.success(`Designation '${desig.title}' deleted successfully.`);
        refetch();
      } catch (err) {
        toast.error(err.response?.data?.message || err.message || 'Failed to delete designation.');
      }
    }
  };

  const filteredDesignations = useMemo(() => {
    return (designations || []).filter((d) => {
      // If user is HR Manager (not CEO or Admin), hide CEO executive roles/designations
      if (!isCeoOrAdmin) {
        const titleLower = (d.title || '').toLowerCase();
        const codeLower = (d.code || '').toLowerCase();
        const deptLower = (d.department?.name || '').toLowerCase();
        if (
          codeLower === 'ceo' ||
          titleLower.includes('chief executive officer') ||
          titleLower === 'ceo' ||
          deptLower.includes('executive leadership')
        ) {
          return false;
        }
      }

      const matchesSearch = !search ||
        d.title.toLowerCase().includes(search.toLowerCase()) ||
        d.code.toLowerCase().includes(search.toLowerCase()) ||
        (d.department?.name && d.department.name.toLowerCase().includes(search.toLowerCase()));
      const matchesDept = !departmentFilter || d.departmentId === departmentFilter;
      const matchesStatus = !statusFilter || (d.status || 'ACTIVE') === statusFilter;
      return matchesSearch && matchesDept && matchesStatus;
    });
  }, [designations, search, departmentFilter, statusFilter, isCeoOrAdmin]);

  const departmentOptions = useMemo(() => {
    const list = (departments || []).filter((d) => {
      if (!isCeoOrAdmin) {
        const nameLower = (d.name || '').toLowerCase();
        if (nameLower.includes('executive leadership')) return false;
      }
      return true;
    });

    return [
      { value: '', label: 'All Departments' },
      ...list.map((d) => ({
        value: d.id,
        label: d.name
      }))
    ];
  }, [departments, isCeoOrAdmin]);

  const modalDepartmentOptions = useMemo(() => {
    return (departments || []).filter((d) => {
      if (!isCeoOrAdmin) {
        const nameLower = (d.name || '').toLowerCase();
        if (nameLower.includes('executive leadership')) return false;
      }
      return true;
    }).map((d) => ({
      value: d.id,
      label: d.name
    }));
  }, [departments, isCeoOrAdmin]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Designation Management
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Define corporate job titles, map them to parent departments, and oversee staff designation hierarchy.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => refetch()}
            disabled={isFetching}
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 transition cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isFetching ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>

          {canManage && (
            <button
              onClick={handleOpenCreate}
              className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-xl bg-[#6A00F4] hover:bg-[#5400C7] text-white shadow-md shadow-[#6A00F4]/20 transition cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Designation</span>
            </button>
          )}
        </div>
      </div>

      {/* Toolbar: Search, Department Filter, Status Filter */}
      <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs flex flex-col md:flex-row gap-3 items-center justify-between">
        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search designations..."
            className="w-full pl-10 pr-4 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#6A00F4]/15 focus:border-[#6A00F4] transition"
          />
        </div>

        <div className="flex flex-col sm:flex-row w-full md:w-auto gap-3 items-center">
          <div className="w-full sm:w-56">
            <ModernSelect
              value={departmentFilter}
              onChange={setDepartmentFilter}
              placeholder="All Departments"
              options={departmentOptions}
            />
          </div>

          <div className="w-full sm:w-44">
            <ModernSelect
              value={statusFilter}
              onChange={setStatusFilter}
              placeholder="All Statuses"
              options={[
                { value: '', label: 'All Statuses' },
                { value: 'ACTIVE', label: 'Active Only' },
                { value: 'INACTIVE', label: 'Inactive Only' }
              ]}
            />
          </div>
        </div>
      </div>

      {/* Designations Table */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-800/50 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                <th className="py-3 px-4">Designation Title</th>
                <th className="py-3 px-4">Code</th>
                <th className="py-3 px-4">Parent Department</th>
                <th className="py-3 px-4 text-center">Employees</th>
                <th className="py-3 px-4 text-center">Status</th>
                <th className="py-3 px-4">Created Date</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-xs text-slate-700 dark:text-slate-300">
              {isLoading ? (
                <tr>
                  <td colSpan="7" className="py-12 text-center text-slate-400">
                    Loading designations...
                  </td>
                </tr>
              ) : filteredDesignations.length === 0 ? (
                <tr>
                  <td colSpan="7" className="py-12 text-center text-slate-400">
                    No designations found matching criteria.
                  </td>
                </tr>
              ) : (
                filteredDesignations.map((desig) => {
                  const empCount = desig._count?.employees || 0;
                  const isActive = (desig.status || 'ACTIVE') === 'ACTIVE';

                  return (
                    <tr key={desig.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition">
                      <td className="py-3.5 px-4 font-semibold text-slate-900 dark:text-white">
                        <button
                          type="button"
                          onClick={() => setViewDesig(desig)}
                          className="hover:text-[#6A00F4] transition text-left cursor-pointer flex items-center gap-2.5"
                        >
                          <div className="w-7 h-7 rounded-lg bg-[#F2EAFE] text-[#6A00F4] flex items-center justify-center font-bold text-xs">
                            <Briefcase className="w-3.5 h-3.5" />
                          </div>
                          <span>{desig.title}</span>
                        </button>
                      </td>

                      <td className="py-3.5 px-4 font-mono font-bold text-[#6A00F4] text-[11px]">
                        {desig.code}
                      </td>

                      <td className="py-3.5 px-4">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200">
                          <Building2 className="w-3.5 h-3.5 text-slate-400" />
                          <span>{desig.department?.name || 'Unassigned'}</span>
                        </span>
                      </td>

                      <td className="py-3.5 px-4 text-center">
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                          <Users className="w-3 h-3 text-slate-400" />
                          <span>{empCount}</span>
                        </span>
                      </td>

                      <td className="py-3.5 px-4 text-center">
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-semibold border ${
                            isActive
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-400'
                              : 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/40 dark:text-rose-400'
                          }`}
                        >
                          {desig.status || 'ACTIVE'}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 text-slate-500 text-[11px]">
                        {new Date(desig.createdAt).toLocaleDateString('en-IN', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric'
                        })}
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {canManage && (
                            <>
                              <button
                                type="button"
                                onClick={() => handleOpenEdit(desig)}
                                className="p-1.5 rounded-lg text-slate-500 hover:text-[#6A00F4] hover:bg-[#F2EAFE] transition cursor-pointer"
                                title="Edit Designation"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                              </button>

                              <button
                                type="button"
                                onClick={() => handleToggleStatus(desig)}
                                className={`p-1.5 rounded-lg transition cursor-pointer ${
                                  isActive
                                    ? 'text-slate-400 hover:text-amber-600 hover:bg-amber-50'
                                    : 'text-slate-400 hover:text-emerald-600 hover:bg-emerald-50'
                                }`}
                                title={isActive ? 'Deactivate' : 'Activate'}
                              >
                                {isActive ? <XCircle className="w-3.5 h-3.5" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
                              </button>

                              <button
                                type="button"
                                onClick={() => handleDelete(desig)}
                                disabled={empCount > 0}
                                className={`p-1.5 rounded-lg transition ${
                                  empCount > 0
                                    ? 'opacity-30 cursor-not-allowed text-slate-300'
                                    : 'text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer'
                                }`}
                                title={empCount > 0 ? 'Cannot delete designation with active employees' : 'Delete Designation'}
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </>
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

      {/* Add / Edit Designation Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150">
          <div className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-[#F2EAFE] text-[#6A00F4] flex items-center justify-center font-bold">
                  <Briefcase className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    {editingDesig ? 'Edit Designation' : 'Add New Designation'}
                  </h3>
                  <p className="text-xs text-slate-500">Attach title to department and set operating status.</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="w-8 h-8 rounded-xl flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <ModernSelect
                  label="Parent Department"
                  required
                  value={departmentId}
                  onChange={setDepartmentId}
                  placeholder="Select a department"
                  options={modalDepartmentOptions}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Designation Title <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Senior Software Developer, HR Executive"
                  className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#6A00F4]/15 focus:border-[#6A00F4] transition"
                />
              </div>

              {!editingDesig && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Designation Code (Optional - auto-generated if blank)
                  </label>
                  <input
                    type="text"
                    value={code}
                    onChange={(e) => setCode(e.target.value.toUpperCase())}
                    placeholder="e.g. SRDEV, HREXEC"
                    className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-mono focus:outline-none focus:ring-2 focus:ring-[#6A00F4]/15 focus:border-[#6A00F4] transition"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Job Description / Scope
                </label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Summary of responsibilities and required competencies..."
                  className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#6A00F4]/15 focus:border-[#6A00F4] transition resize-none"
                />
              </div>

              <div>
                <ModernSelect
                  label="Status"
                  value={status}
                  onChange={setStatus}
                  options={[
                    { value: 'ACTIVE', label: 'Active' },
                    { value: 'INACTIVE', label: 'Inactive' }
                  ]}
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 text-xs font-medium rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createDesignationMutation.isPending || updateDesignationMutation.isPending}
                  className="px-5 py-2 text-xs font-semibold rounded-xl bg-[#6A00F4] hover:bg-[#5400C7] text-white transition flex items-center gap-1.5 shadow-md shadow-[#6A00F4]/20 cursor-pointer"
                >
                  {createDesignationMutation.isPending || updateDesignationMutation.isPending ? (
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Check className="w-3.5 h-3.5" />
                  )}
                  <span>{editingDesig ? 'Update Designation' : 'Create Designation'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Designation Details Modal */}
      {viewDesig && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150">
          <div className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-[#F2EAFE] text-[#6A00F4] flex items-center justify-center font-bold">
                  <Briefcase className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">{viewDesig.title}</h3>
                  <p className="text-xs font-mono text-[#6A00F4]">{viewDesig.code}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setViewDesig(null)}
                className="w-8 h-8 rounded-xl flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="flex justify-between py-2 border-b border-slate-100 dark:border-slate-800">
                <span className="text-slate-500">Designation ID:</span>
                <span className="font-mono text-slate-900 dark:text-white select-all">{viewDesig.id}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-slate-100 dark:border-slate-800">
                <span className="text-slate-500">Department:</span>
                <span className="font-semibold text-slate-900 dark:text-white">{viewDesig.department?.name || 'N/A'}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-slate-100 dark:border-slate-800">
                <span className="text-slate-500">Status:</span>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                  viewDesig.status === 'ACTIVE' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-rose-50 text-rose-700 border-rose-200'
                }`}>
                  {viewDesig.status || 'ACTIVE'}
                </span>
              </div>
              <div className="flex justify-between py-2 border-b border-slate-100 dark:border-slate-800">
                <span className="text-slate-500">Assigned Employees:</span>
                <span className="font-semibold text-slate-900 dark:text-white">{viewDesig._count?.employees || 0}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-slate-100 dark:border-slate-800">
                <span className="text-slate-500">Created Date:</span>
                <span className="text-slate-900 dark:text-white">
                  {new Date(viewDesig.createdAt).toLocaleDateString('en-IN', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  })}
                </span>
              </div>
              <div className="pt-2">
                <span className="text-slate-500 block mb-1">Description:</span>
                <p className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                  {viewDesig.description || 'No description provided for this designation.'}
                </p>
              </div>
            </div>

            <div className="flex justify-end pt-3">
              <button
                type="button"
                onClick={() => setViewDesig(null)}
                className="px-4 py-2 text-xs font-semibold rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200 transition cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
