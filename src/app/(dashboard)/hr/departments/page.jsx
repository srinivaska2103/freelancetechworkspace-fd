'use client';

import { useState, useMemo } from 'react';
import { useDepartments, useHrMutations } from '@/features/hr/hooks/useHr';
import { useAuthStore } from '@/store/authStore';
import { toast } from '@/components/common/Toast';
import { confirmModal } from '@/components/common/ConfirmDialog';
import {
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
  Check,
  Briefcase
} from 'lucide-react';
import { ModernSelect } from '@/components/forms/ModernSelect';

export default function DepartmentsManagementPage() {
  const { user } = useAuthStore();
  const isCeoOrAdmin = user?.role === 'CEO' || user?.role === 'ADMIN';
  const canManage = isCeoOrAdmin || user?.role === 'HR_MANAGER';

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const { data: departments, isLoading, refetch, isFetching } = useDepartments({
    search: search || undefined,
    status: statusFilter || undefined
  });

  const {
    createDepartmentMutation,
    updateDepartmentMutation,
    deleteDepartmentMutation
  } = useHrMutations();

  // Create & Edit Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [editingDept, setEditingDept] = useState(null);
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState('ACTIVE');

  // View Details Modal State
  const [viewDept, setViewDept] = useState(null);

  const handleOpenCreate = () => {
    setEditingDept(null);
    setName('');
    setCode('');
    setDescription('');
    setStatus('ACTIVE');
    setModalOpen(true);
  };

  const handleOpenEdit = (dept) => {
    setEditingDept(dept);
    setName(dept.name);
    setCode(dept.code);
    setDescription(dept.description || '');
    setStatus(dept.status || 'ACTIVE');
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error('Department name is required.');
      return;
    }

    try {
      if (editingDept) {
        await updateDepartmentMutation.mutateAsync({
          id: editingDept.id,
          data: {
            name: name.trim(),
            description: description.trim() || undefined,
            status
          }
        });
        toast.success(`Department '${name}' updated successfully.`);
      } else {
        await createDepartmentMutation.mutateAsync({
          name: name.trim(),
          code: code.trim() || undefined,
          description: description.trim() || undefined,
          status
        });
        toast.success(`Department '${name}' created successfully.`);
      }
      setModalOpen(false);
      refetch();
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || 'Operation failed.');
    }
  };

  const handleToggleStatus = async (dept) => {
    const newStatus = dept.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    try {
      await updateDepartmentMutation.mutateAsync({
        id: dept.id,
        data: { status: newStatus }
      });
      toast.success(`Department '${dept.name}' is now ${newStatus.toLowerCase()}.`);
      refetch();
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || 'Failed to update status.');
    }
  };

  const handleDelete = async (dept) => {
    if ((dept._count?.employees || 0) > 0) {
      toast.error(`Cannot delete: ${dept._count.employees} employees are currently assigned to this department.`);
      return;
    }

    const confirmed = await confirmModal(
      `Are you sure you want to permanently delete '${dept.name}'? This action cannot be undone.`,
      {
        title: 'Delete Department',
        confirmText: 'Delete Department',
        type: 'danger'
      }
    );

    if (confirmed) {
      try {
        await deleteDepartmentMutation.mutateAsync(dept.id);
        toast.success(`Department '${dept.name}' deleted successfully.`);
        refetch();
      } catch (err) {
        toast.error(err.response?.data?.message || err.message || 'Failed to delete department.');
      }
    }
  };

  const filteredDepartments = useMemo(() => {
    return (departments || []).filter((dept) => {
      const matchesSearch = !search ||
        dept.name.toLowerCase().includes(search.toLowerCase()) ||
        dept.code.toLowerCase().includes(search.toLowerCase()) ||
        (dept.description && dept.description.toLowerCase().includes(search.toLowerCase()));
      const matchesStatus = !statusFilter || (dept.status || 'ACTIVE') === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [departments, search, statusFilter]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Department Management
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Configure enterprise departments, monitor workforce distribution, and oversee departmental status.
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
              <span>Add Department</span>
            </button>
          )}
        </div>
      </div>

      {/* Search & Filter Toolbar */}
      <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs flex flex-col sm:flex-row gap-3 items-center justify-between">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search departments by name or code..."
            className="w-full pl-10 pr-4 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#6A00F4]/15 focus:border-[#6A00F4] transition"
          />
        </div>

        <div className="w-full sm:w-48">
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

      {/* Departments Table */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-800/50 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                <th className="py-3 px-4">Department Name & Code</th>
                <th className="py-3 px-4">Description</th>
                <th className="py-3 px-4 text-center">Employees</th>
                <th className="py-3 px-4 text-center">Designations</th>
                <th className="py-3 px-4 text-center">Status</th>
                <th className="py-3 px-4">Created Date</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-xs text-slate-700 dark:text-slate-300">
              {isLoading ? (
                <tr>
                  <td colSpan="7" className="py-12 text-center text-slate-400">
                    Loading departments...
                  </td>
                </tr>
              ) : filteredDepartments.length === 0 ? (
                <tr>
                  <td colSpan="7" className="py-12 text-center text-slate-400">
                    No departments found matching your criteria.
                  </td>
                </tr>
              ) : (
                filteredDepartments.map((dept) => {
                  const empCount = dept._count?.employees || 0;
                  const desigCount = (dept.designations || []).length;
                  const isActive = (dept.status || 'ACTIVE') === 'ACTIVE';

                  return (
                    <tr key={dept.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition">
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-xl bg-[#6A00F4]/10 text-[#6A00F4] font-bold flex items-center justify-center shrink-0">
                            <Building2 className="w-4 h-4" />
                          </div>
                          <div>
                            <button
                              type="button"
                              onClick={() => setViewDept(dept)}
                              className="font-semibold text-slate-900 dark:text-white hover:text-[#6A00F4] transition text-left cursor-pointer"
                            >
                              {dept.name}
                            </button>
                            <div className="text-[11px] font-mono text-[#6A00F4]">{dept.code}</div>
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-4 max-w-xs truncate text-slate-500">
                        {dept.description || 'No description provided.'}
                      </td>

                      <td className="py-3.5 px-4 text-center">
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                          <Users className="w-3 h-3 text-slate-400" />
                          <span>{empCount}</span>
                        </span>
                      </td>

                      <td className="py-3.5 px-4 text-center">
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300">
                          <Briefcase className="w-3 h-3 text-purple-400" />
                          <span>{desigCount}</span>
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
                          {dept.status || 'ACTIVE'}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 text-slate-500 text-[11px]">
                        {new Date(dept.createdAt).toLocaleDateString('en-IN', {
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
                                onClick={() => handleOpenEdit(dept)}
                                className="p-1.5 rounded-lg text-slate-500 hover:text-[#6A00F4] hover:bg-[#F2EAFE] transition cursor-pointer"
                                title="Edit Department"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                              </button>

                              <button
                                type="button"
                                onClick={() => handleToggleStatus(dept)}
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
                                onClick={() => handleDelete(dept)}
                                disabled={empCount > 0}
                                className={`p-1.5 rounded-lg transition ${
                                  empCount > 0
                                    ? 'opacity-30 cursor-not-allowed text-slate-300'
                                    : 'text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer'
                                }`}
                                title={empCount > 0 ? 'Cannot delete department with active employees' : 'Delete Department'}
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

      {/* Add / Edit Department Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150">
          <div className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-[#F2EAFE] dark:bg-purple-950/40 text-[#6A00F4] flex items-center justify-center font-bold">
                  <Building2 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    {editingDept ? 'Edit Department' : 'Add New Department'}
                  </h3>
                  <p className="text-xs text-slate-500">Provide department details and status.</p>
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
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Department Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Human Resources, Engineering"
                  className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#6A00F4]/15 focus:border-[#6A00F4] transition"
                />
              </div>

              {!editingDept && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Department Code (Optional - auto-generated if blank)
                  </label>
                  <input
                    type="text"
                    value={code}
                    onChange={(e) => setCode(e.target.value.toUpperCase())}
                    placeholder="e.g. HR, ENG, DESIGN"
                    className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-mono focus:outline-none focus:ring-2 focus:ring-[#6A00F4]/15 focus:border-[#6A00F4] transition"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Operational responsibilities, scope, and objectives..."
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
                  disabled={createDepartmentMutation.isPending || updateDepartmentMutation.isPending}
                  className="px-5 py-2 text-xs font-semibold rounded-xl bg-[#6A00F4] hover:bg-[#5400C7] text-white transition flex items-center gap-1.5 shadow-md shadow-[#6A00F4]/20 cursor-pointer"
                >
                  {createDepartmentMutation.isPending || updateDepartmentMutation.isPending ? (
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Check className="w-3.5 h-3.5" />
                  )}
                  <span>{editingDept ? 'Update Department' : 'Create Department'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Department Details Modal */}
      {viewDept && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150">
          <div className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-[#F2EAFE] text-[#6A00F4] flex items-center justify-center font-bold">
                  <Building2 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">{viewDept.name}</h3>
                  <p className="text-xs font-mono text-[#6A00F4]">{viewDept.code}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setViewDept(null)}
                className="w-8 h-8 rounded-xl flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="flex justify-between py-2 border-b border-slate-100 dark:border-slate-800">
                <span className="text-slate-500">Department ID:</span>
                <span className="font-mono text-slate-900 dark:text-white select-all">{viewDept.id}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-slate-100 dark:border-slate-800">
                <span className="text-slate-500">Status:</span>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                  viewDept.status === 'ACTIVE' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-rose-50 text-rose-700 border-rose-200'
                }`}>
                  {viewDept.status || 'ACTIVE'}
                </span>
              </div>
              <div className="flex justify-between py-2 border-b border-slate-100 dark:border-slate-800">
                <span className="text-slate-500">Assigned Employees:</span>
                <span className="font-semibold text-slate-900 dark:text-white">{viewDept._count?.employees || 0}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-slate-100 dark:border-slate-800">
                <span className="text-slate-500">Designations count:</span>
                <span className="font-semibold text-slate-900 dark:text-white">{(viewDept.designations || []).length}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-slate-100 dark:border-slate-800">
                <span className="text-slate-500">Created Date:</span>
                <span className="text-slate-900 dark:text-white">
                  {new Date(viewDept.createdAt).toLocaleDateString('en-IN', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  })}
                </span>
              </div>
              <div className="pt-2">
                <span className="text-slate-500 block mb-1">Description:</span>
                <p className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                  {viewDept.description || 'No description provided for this department.'}
                </p>
              </div>
            </div>

            <div className="flex justify-end pt-3">
              <button
                type="button"
                onClick={() => setViewDept(null)}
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
