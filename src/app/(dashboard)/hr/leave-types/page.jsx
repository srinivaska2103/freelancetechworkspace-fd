'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  FileText, 
  Plus, 
  CheckCircle2, 
  XCircle, 
  AlertCircle, 
  Calendar, 
  HelpCircle,
  Clock,
  Layers
} from 'lucide-react';
import { hrmService } from '@/features/hrm/services/hrm.service';
import { Spinner } from '@/components/common/Feedback';

export default function LeaveTypesPage() {
  const queryClient = useQueryClient();
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    code: '',
    daysAllowed: 12,
    isPaid: true,
    requiresApproval: true,
    description: ''
  });
  const [errorMsg, setErrorMsg] = useState('');

  const { data: leaveTypes = [], isLoading } = useQuery({
    queryKey: ['leave-types'],
    queryFn: () => hrmService.listLeaveTypes()
  });

  const createMutation = useMutation({
    mutationFn: (data) => hrmService.createLeaveType(data),
    onSuccess: () => {
      queryClient.invalidateQueries(['leave-types']);
      setShowModal(false);
      setFormData({
        name: '',
        code: '',
        daysAllowed: 12,
        isPaid: true,
        requiresApproval: true,
        description: ''
      });
      setErrorMsg('');
    },
    onError: (err) => {
      setErrorMsg(err.response?.data?.message || err.message || 'Failed to create leave type');
    }
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.code.trim()) {
      setErrorMsg('Name and Code are required');
      return;
    }
    createMutation.mutate({
      ...formData,
      daysAllowed: Number(formData.daysAllowed)
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Leave Categories & Policies</h1>
          <p className="text-xs text-slate-500 mt-1">Configure annual leave quotas, paid leave policies, and approval workflows.</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="inline-flex items-center gap-2 px-4 py-2 bg-[#6A00F4] hover:bg-[#5400C7] text-white text-xs font-semibold rounded-xl shadow-xs transition-colors"
        >
          <Plus className="w-4 h-4" />
          Add Leave Type
        </button>
      </div>

      {isLoading ? (
        <div className="flex justify-center p-12">
          <Spinner />
        </div>
      ) : leaveTypes.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
          <Layers className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-sm font-semibold text-slate-800">No Leave Types Defined</h3>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            Set up standard leave policies like Casual Leave (CL), Sick Leave (SL), and Earned Leave (EL).
          </p>
          <button
            onClick={() => setShowModal(true)}
            className="mt-4 px-4 py-2 bg-[#6A00F4] text-white text-xs font-medium rounded-xl hover:bg-[#5400C7]"
          >
            Create Initial Leave Type
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {leaveTypes.map((type) => (
            <div 
              key={type.id} 
              className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs hover:border-[#E9D5FF] transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="px-2.5 py-1 text-xs font-bold rounded-lg bg-[#F2EAFE] text-[#5400C7] border border-[#E9D5FF]">
                    {type.code}
                  </span>
                  <span className={`px-2.5 py-0.5 text-[11px] font-semibold rounded-full ${
                    type.isPaid ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-amber-50 text-amber-700 border border-amber-200'
                  }`}>
                    {type.isPaid ? 'Paid Leave' : 'Unpaid Leave'}
                  </span>
                </div>
                <h3 className="text-base font-bold text-slate-900">{type.name}</h3>
                <p className="text-xs text-slate-500 mt-1 line-clamp-2">
                  {type.description || 'Standard corporate leave allocation for eligible personnel.'}
                </p>
              </div>

              <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600">
                <div className="flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-slate-400" />
                  <span className="font-semibold text-slate-800">{type.daysAllowed} Days</span>
                  <span className="text-slate-400">/ year</span>
                </div>
                <div className="flex items-center gap-1">
                  {type.requiresApproval ? (
                    <span className="text-slate-500 text-[11px]">Approval Required</span>
                  ) : (
                    <span className="text-emerald-600 text-[11px]">Auto-approved</span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-slate-200 animate-in fade-in zoom-in-95">
            <h3 className="text-base font-bold text-slate-900 mb-1">Create Leave Type</h3>
            <p className="text-xs text-slate-500 mb-4">Define a new category of employee leave and quota.</p>

            {errorMsg && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-600 rounded-xl text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Leave Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Casual Leave"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-[#6A00F4]/20 focus:border-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Code *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. CL"
                    value={formData.code}
                    onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl uppercase focus:outline-hidden focus:ring-2 focus:ring-[#6A00F4]/20 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Annual Quota (Days) *</label>
                  <input
                    type="number"
                    min="1"
                    max="365"
                    required
                    value={formData.daysAllowed}
                    onChange={(e) => setFormData({ ...formData, daysAllowed: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-[#6A00F4]/20 focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="space-y-2 pt-1">
                <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.isPaid}
                    onChange={(e) => setFormData({ ...formData, isPaid: e.target.checked })}
                    className="w-4 h-4 rounded text-[#6A00F4] border-slate-300 focus:ring-[#6A00F4]"
                  />
                  <span>Is Paid Leave (no salary deduction)</span>
                </label>
                <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.requiresApproval}
                    onChange={(e) => setFormData({ ...formData, requiresApproval: e.target.checked })}
                    className="w-4 h-4 rounded text-[#6A00F4] border-slate-300 focus:ring-[#6A00F4]"
                  />
                  <span>Requires Manager / HR Approval</span>
                </label>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Description</label>
                <textarea
                  rows="2"
                  placeholder="Terms and conditions for this leave..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-[#6A00F4]/20 focus:border-blue-500"
                ></textarea>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 border border-slate-200 text-slate-600 rounded-xl text-xs hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createMutation.isPending}
                  className="px-4 py-2 bg-[#6A00F4] hover:bg-[#5400C7] text-white rounded-xl text-xs font-semibold shadow-xs disabled:opacity-50 transition-colors"
                >
                  {createMutation.isPending ? 'Saving...' : 'Create Leave Type'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

