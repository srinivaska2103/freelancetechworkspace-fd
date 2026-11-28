'use client';

import { useState } from 'react';
import { useEmployeeRequests, useEmployees, useHrMutations } from '@/features/hr/hooks/useHr';
import { Clock, Plus, CheckCircle2, XCircle, RefreshCw, MessageSquare } from 'lucide-react';

export default function EmployeeRequestsPage() {
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [page, setPage] = useState(1);

  const { data, isLoading, refetch, isFetching } = useEmployeeRequests({
    page,
    limit: 10,
    status: statusFilter
  });

  const { data: employeesData } = useEmployees({ limit: 100, status: 'ACTIVE' });
  const { submitRequestMutation, reviewRequestMutation } = useHrMutations();

  const requests = data?.data || [];
  const pagination = data?.pagination || {};
  const employees = employeesData?.data?.employees || employeesData?.data || [];

  // Modals
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [employeeId, setEmployeeId] = useState('');
  const [type, setType] = useState('Work From Home Request');
  const [description, setDescription] = useState('');

  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [selectedReq, setSelectedReq] = useState(null);
  const [reviewStatus, setReviewStatus] = useState('APPROVED');
  const [reviewerComments, setReviewerComments] = useState('');

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!employeeId || !description.trim()) return;

    await submitRequestMutation.mutateAsync({
      employeeId,
      type,
      description: description.trim()
    });

    setCreateModalOpen(false);
    setEmployeeId('');
    setDescription('');
    refetch();
  };

  const handleReview = async (e) => {
    e.preventDefault();
    if (!selectedReq) return;

    await reviewRequestMutation.mutateAsync({
      id: selectedReq.id,
      data: {
        status: reviewStatus,
        comments: reviewerComments
      }
    });

    setReviewModalOpen(false);
    setSelectedReq(null);
    setReviewerComments('');
    refetch();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Employee HR Requests & Service Desk
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Review staff requests for work from home, profile adjustments, document issuance, and equipment allocation.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => refetch()}
            disabled={isFetching}
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 text-slate-700 transition"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isFetching ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>

          <button
            onClick={() => setCreateModalOpen(true)}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl bg-[#6A00F4] hover:bg-[#5400C7] text-white shadow-md shadow-[#6A00F4]/20 transition cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Submit Request</span>
          </button>
        </div>
      </div>

      {/* Requests Table */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                <th className="py-3 px-4">Request No</th>
                <th className="py-3 px-4">Employee</th>
                <th className="py-3 px-4">Request Type</th>
                <th className="py-3 px-4">Description</th>
                <th className="py-3 px-4">Submitted Date</th>
                <th className="py-3 px-4 text-center">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-xs text-slate-700 dark:text-slate-300">
              {isLoading ? (
                <tr>
                  <td colSpan="7" className="py-12 text-center text-slate-400">Loading requests...</td>
                </tr>
              ) : requests.length === 0 ? (
                <tr>
                  <td colSpan="7" className="py-12 text-center text-slate-400">No requests submitted yet.</td>
                </tr>
              ) : (
                requests.map((req) => (
                  <tr key={req.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition">
                    <td className="py-3 px-4 font-mono font-bold text-[#6A00F4]">{req.requestNo}</td>
                    <td className="py-3 px-4 font-semibold text-slate-900 dark:text-white">
                      {req.employee?.user?.firstName} {req.employee?.user?.lastName}
                    </td>
                    <td className="py-3 px-4 font-medium text-slate-800 dark:text-slate-200">{req.type}</td>
                    <td className="py-3 px-4 text-slate-500 max-w-xs truncate">{req.description}</td>
                    <td className="py-3 px-4 text-slate-500">{new Date(req.createdAt).toLocaleDateString('en-IN')}</td>
                    <td className="py-3 px-4 text-center">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-semibold border ${
                          req.status === 'APPROVED'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : req.status === 'REJECTED'
                            ? 'bg-rose-50 text-rose-700 border-rose-200'
                            : 'bg-amber-50 text-amber-700 border-amber-200'
                        }`}
                      >
                        {req.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      {req.status === 'PENDING' && (
                        <button
                          onClick={() => {
                            setSelectedReq(req);
                            setReviewModalOpen(true);
                          }}
                          className="px-2.5 py-1 text-[11px] font-semibold rounded-lg bg-[#F2EAFE] text-[#6A00F4] hover:bg-[#E9D5FF] transition"
                        >
                          Review
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create Modal */}
      {createModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-xl space-y-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">Submit HR Service Request</h3>
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Employee *
                </label>
                <select
                  required
                  value={employeeId}
                  onChange={(e) => setEmployeeId(e.target.value)}
                  className="w-full p-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                >
                  <option value="">-- Choose Employee --</option>
                  {employees.map((emp) => (
                    <option key={emp.id} value={emp.id}>
                      {emp.user?.firstName} {emp.user?.lastName} ({emp.employeeCode})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Request Type *
                </label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value)}
                  className="w-full p-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                >
                  <option value="Work From Home Request">Work From Home Request</option>
                  <option value="Equipment & Hardware Request">Equipment & Hardware Request</option>
                  <option value="Document / Certificate Request">Document / Certificate Request</option>
                  <option value="Profile Information Update">Profile Information Update</option>
                  <option value="General HR Query">General HR Query</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Description & Justification *
                </label>
                <textarea
                  required
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Provide specific details for this request..."
                  className="w-full p-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setCreateModalOpen(false)}
                  className="px-4 py-2 text-xs rounded-xl border border-slate-200 text-slate-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitRequestMutation.isPending}
                  className="px-4 py-2 text-xs rounded-xl bg-[#6A00F4] text-white font-semibold"
                >
                  Submit
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Review Modal */}
      {reviewModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-xl space-y-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Review Request {selectedReq?.requestNo}
            </h3>
            <p className="text-xs text-slate-500">
              Submitted by {selectedReq?.employee?.user?.firstName} {selectedReq?.employee?.user?.lastName}: &ldquo;{selectedReq?.description}&rdquo;
            </p>
            <form onSubmit={handleReview} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Decision *
                </label>
                <select
                  value={reviewStatus}
                  onChange={(e) => setReviewStatus(e.target.value)}
                  className="w-full p-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                >
                  <option value="APPROVED">Approve Request</option>
                  <option value="REJECTED">Reject Request</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Reviewer Comments
                </label>
                <textarea
                  rows={2}
                  value={reviewerComments}
                  onChange={(e) => setReviewerComments(e.target.value)}
                  placeholder="Notes explaining approval or rejection reason..."
                  className="w-full p-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setReviewModalOpen(false)}
                  className="px-4 py-2 text-xs rounded-xl border border-slate-200 text-slate-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={reviewRequestMutation.isPending}
                  className="px-4 py-2 text-xs rounded-xl bg-[#6A00F4] text-white font-semibold"
                >
                  Confirm Decision
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

