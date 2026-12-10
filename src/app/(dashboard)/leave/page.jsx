'use client';

import { useState } from 'react';
import { useLeaves, useLeaveTypes, useHrmMutations, useLeaveBalance } from '@/features/hrm/hooks/useHrm';
import { useAuthStore } from '@/store/authStore';
import {
  CalendarDays,
  Plus,
  CheckCircle2,
  XCircle,
  RefreshCw,
  Search,
  Filter,
  Ban,
  Clock,
  ShieldAlert,
  User,
  Users,
  MessageSquare
} from 'lucide-react';
import { CustomSelect } from '@/components/ui/CustomSelect';
import { DatePicker } from '@/components/ui/DatePicker';
import { confirmModal } from '@/components/common/ConfirmDialog';
import { toast } from '@/components/common/Toast';

export default function LeaveManagementPage() {
  const { user } = useAuthStore();
  const userRole = user?.role;
  const isCeoOrAdmin = userRole === 'CEO' || userRole === 'ADMIN';
  const isHr = userRole === 'HR_MANAGER';
  const isRegularEmployee = !isCeoOrAdmin && !isHr;

  // Tabs for HR: 'EMPLOYEE_LEAVES' | 'MY_PERSONAL_LEAVE'
  // Tabs for CEO: 'ALL_LEAVES' | 'HR_LEAVES' | 'EMPLOYEE_LEAVES'
  const [activeTab, setActiveTab] = useState(
    isCeoOrAdmin ? 'ALL_LEAVES' : isHr ? 'EMPLOYEE_LEAVES' : 'MY_PERSONAL_LEAVE'
  );

  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');

  // Determine query parameters based on role and active tab
  let employeeIdFilter = undefined;
  let roleFilter = undefined;

  if (isRegularEmployee) {
    employeeIdFilter = user?.employee?.id || undefined;
  } else if (isHr) {
    if (activeTab === 'MY_PERSONAL_LEAVE') {
      employeeIdFilter = user?.employee?.id || undefined;
    }
  } else if (isCeoOrAdmin) {
    if (activeTab === 'HR_LEAVES') {
      roleFilter = 'HR_MANAGER';
    }
  }

  const { data, isLoading, refetch, isFetching } = useLeaves({
    page,
    limit: 15,
    status: statusFilter || undefined,
    employeeId: employeeIdFilter,
    roleFilter: roleFilter
  });

  const { data: leaveTypes } = useLeaveTypes();
  const { data: balanceData } = useLeaveBalance(user?.employee?.id);
  const { requestLeaveMutation, updateLeaveStatusMutation, cancelLeaveMutation } = useHrmMutations();

  const rawLeaveTypes = leaveTypes?.data || leaveTypes || [];
  const normalizedLeaveTypes = Array.isArray(rawLeaveTypes) ? rawLeaveTypes : [];

  let leaves = data?.leaves || data?.data?.leaves || data?.data || [];
  if (!Array.isArray(leaves)) leaves = [];

  // Client-side safety filter for HR personal vs employee leaves
  if (isHr && activeTab === 'EMPLOYEE_LEAVES') {
    leaves = leaves.filter(l => l.employeeId !== user?.employee?.id);
  }

  const pagination = data?.pagination || {};

  // Request modal
  const [modalOpen, setModalOpen] = useState(false);
  const [leaveTypeId, setLeaveTypeId] = useState('');
  const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [endDate, setEndDate] = useState(new Date().toISOString().split('T')[0]);
  const [totalDays, setTotalDays] = useState(1);
  const [reason, setReason] = useState('');

  // Review & Remarks Modal
  const [remarksModalOpen, setRemarksModalOpen] = useState(false);
  const [selectedLeaveId, setSelectedLeaveId] = useState(null);
  const [selectedStatus, setSelectedStatus] = useState(null);
  const [remarks, setRemarks] = useState('');

  const handleApplyLeave = async (e) => {
    e.preventDefault();
    if (!leaveTypeId || !reason.trim()) {
      toast.error('Please select a leave category and provide a reason.');
      return;
    }

    try {
      await requestLeaveMutation.mutateAsync({
        leaveTypeId,
        startDate,
        endDate,
        totalDays: parseFloat(totalDays) || 1,
        reason: reason.trim()
      });
      toast.success(
        isHr
          ? 'Personal leave submitted directly to CEO for approval.'
          : 'Leave application submitted successfully.'
      );
      setModalOpen(false);
      setReason('');
      refetch();
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || 'Failed to submit leave.');
    }
  };

  const openDecisionModal = (id, status) => {
    setSelectedLeaveId(id);
    setSelectedStatus(status);
    setRemarks('');
    setRemarksModalOpen(true);
  };

  const submitDecision = async () => {
    if (!selectedLeaveId || !selectedStatus) return;
    try {
      await updateLeaveStatusMutation.mutateAsync({
        id: selectedLeaveId,
        status: selectedStatus,
        remarks: remarks.trim() || undefined
      });
      toast.success(`Leave request successfully marked as ${selectedStatus}.`);
      setRemarksModalOpen(false);
      refetch();
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || `Failed to update status to ${selectedStatus}.`);
    }
  };

  const handleCancelLeave = async (id) => {
    const confirmed = await confirmModal('Are you sure you want to cancel this pending leave request?', {
      title: 'Cancel Leave Request',
      confirmText: 'Yes, Cancel',
      type: 'danger'
    });

    if (confirmed) {
      try {
        await cancelLeaveMutation.mutateAsync(id);
        toast.success('Leave request cancelled successfully.');
        refetch();
      } catch (err) {
        toast.error(err.response?.data?.message || err.message || 'Failed to cancel leave request.');
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Leave Management & Absence Ledger
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            {isCeoOrAdmin
              ? 'Executive Leave Suite — Final approval authority over HR & employee absence requests.'
              : isHr
              ? 'HR Portal — Manage employee absence requests and submit your personal leave to CEO.'
              : 'Apply for leave, track departmental quotas, and review your leave history.'}
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => refetch()}
            disabled={isFetching}
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 text-slate-700 dark:text-slate-200 transition"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isFetching ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>

          <button
            onClick={() => setModalOpen(true)}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl bg-[#6A00F4] hover:bg-[#5400C7] text-white shadow-md shadow-[#6A00F4]/20 transition cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{isHr ? 'Apply Personal Leave' : 'Apply Leave'}</span>
          </button>
        </div>
      </div>

      {/* Tabs Section for CEO & HR */}
      {(isCeoOrAdmin || isHr) && (
        <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-2">
          {isCeoOrAdmin && (
            <>
              <button
                onClick={() => { setActiveTab('ALL_LEAVES'); setPage(1); }}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition ${
                  activeTab === 'ALL_LEAVES'
                    ? 'bg-[#6A00F4] text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                All Requests
              </button>
              <button
                onClick={() => { setActiveTab('HR_LEAVES'); setPage(1); }}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition flex items-center gap-1.5 ${
                  activeTab === 'HR_LEAVES'
                    ? 'bg-[#6A00F4] text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <span>HR Personal Leaves</span>
                <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-amber-400/20 text-amber-600 font-bold">CEO Only</span>
              </button>
            </>
          )}

          {isHr && (
            <>
              <button
                onClick={() => { setActiveTab('EMPLOYEE_LEAVES'); setPage(1); }}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition flex items-center gap-1.5 ${
                  activeTab === 'EMPLOYEE_LEAVES'
                    ? 'bg-[#6A00F4] text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <Users className="w-3.5 h-3.5" />
                <span>Employee Requests</span>
              </button>
              <button
                onClick={() => { setActiveTab('MY_PERSONAL_LEAVE'); setPage(1); }}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition flex items-center gap-1.5 ${
                  activeTab === 'MY_PERSONAL_LEAVE'
                    ? 'bg-[#6A00F4] text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <User className="w-3.5 h-3.5" />
                <span>My Personal Leave (Submitted to CEO)</span>
              </button>
            </>
          )}
        </div>
      )}

      {/* Filter Bar */}
      <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs flex items-center justify-between">
        <CustomSelect
          value={statusFilter}
          onChange={(val) => setStatusFilter(val)}
          placeholder="All Statuses"
          className="w-44"
          options={[
            { value: '', label: 'All Statuses' },
            { value: 'PENDING', label: 'Pending Review' },
            { value: 'APPROVED', label: 'Approved' },
            { value: 'REJECTED', label: 'Rejected' },
            { value: 'CANCELLED', label: 'Cancelled' }
          ]}
        />
        <div className="text-xs text-slate-400 font-mono">
          Showing {leaves.length} records
        </div>
      </div>

      {/* Leave Table */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                <th className="py-3 px-4">Leave ID</th>
                {(isCeoOrAdmin || (isHr && activeTab === 'EMPLOYEE_LEAVES')) && (
                  <th className="py-3 px-4">Employee / Role</th>
                )}
                <th className="py-3 px-4">Leave Type</th>
                <th className="py-3 px-4">Duration</th>
                <th className="py-3 px-4 text-center">Days</th>
                <th className="py-3 px-4">Reason & Remarks</th>
                <th className="py-3 px-4 text-center">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-xs text-slate-700 dark:text-slate-300">
              {isLoading ? (
                <tr>
                  <td colSpan="8" className="py-12 text-center text-slate-400">Loading leave records...</td>
                </tr>
              ) : leaves.length === 0 ? (
                <tr>
                  <td colSpan="8" className="py-12 text-center text-slate-400">No leave requests found in this view.</td>
                </tr>
              ) : (
                leaves.map((l) => {
                  const uniqueLeaveId = `LV-${(l.id || '').slice(0, 8).toUpperCase()}`;
                  const isOwnLeave = l.employeeId === user?.employee?.id;
                  const isRequesterHr = l.employee?.user?.role === 'HR_MANAGER';

                  // Hierarchical Approval Permissions:
                  // 1. You can NEVER approve your own leave.
                  // 2. If it's HR's personal leave, ONLY CEO or ADMIN can approve/reject.
                  // 3. For any other employee leave, CEO, ADMIN, or HR can approve.
                  let canReviewThisLeave = false;
                  if (!isOwnLeave && l.status === 'PENDING') {
                    if (isRequesterHr) {
                      canReviewThisLeave = isCeoOrAdmin;
                    } else {
                      canReviewThisLeave = isCeoOrAdmin || isHr;
                    }
                  }

                  const canCancelThisLeave = isOwnLeave && l.status === 'PENDING';

                  return (
                    <tr key={l.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition">
                      <td className="py-3 px-4">
                        <span className="font-mono text-[11px] font-bold text-[#6A00F4] bg-[#F2EAFE] dark:bg-purple-950/50 px-2 py-0.5 rounded-md">
                          {uniqueLeaveId}
                        </span>
                      </td>

                      {(isCeoOrAdmin || (isHr && activeTab === 'EMPLOYEE_LEAVES')) && (
                        <td className="py-3 px-4">
                          <div className="font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                            <span>{l.employee?.user?.firstName} {l.employee?.user?.lastName}</span>
                            {isRequesterHr && (
                              <span className="text-[10px] bg-purple-100 text-purple-700 font-bold px-1.5 py-0.2 rounded">
                                HR
                              </span>
                            )}
                          </div>
                          <div className="text-[10px] font-mono text-slate-400">{l.employee?.employeeCode} &bull; {l.employee?.user?.role || 'EMPLOYEE'}</div>
                        </td>
                      )}

                      <td className="py-3 px-4">
                        <span className="px-2 py-0.5 rounded-md bg-[#F2EAFE] text-[#5400C7] text-[11px] font-medium">
                          {l.leaveType?.name}
                        </span>
                      </td>

                      <td className="py-3 px-4 text-slate-600 dark:text-slate-400">
                        {new Date(l.startDate).toLocaleDateString()} to {new Date(l.endDate).toLocaleDateString()}
                      </td>

                      <td className="py-3 px-4 text-center font-bold text-slate-900 dark:text-white whitespace-nowrap">
                        {Number(l.totalDays) === 0.25
                          ? 'Permission (0.25d)'
                          : Number(l.totalDays) === 0.5
                          ? 'Half Day (0.5d)'
                          : Number(l.totalDays) === 1
                          ? 'Full Day (1d)'
                          : `${l.totalDays} Days`}
                      </td>

                      <td className="py-3 px-4 max-w-xs">
                        <div className="text-slate-700 dark:text-slate-300 truncate font-medium">{l.reason}</div>
                        {l.approvalRemarks && (
                          <div className="text-[10px] text-purple-600 dark:text-purple-400 mt-0.5 italic flex items-center gap-1">
                            <MessageSquare className="w-2.5 h-2.5" />
                            <span>Remarks: {l.approvalRemarks}</span>
                          </div>
                        )}
                      </td>

                      <td className="py-3 px-4 text-center">
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-semibold border ${
                            l.status === 'APPROVED'
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : l.status === 'REJECTED'
                              ? 'bg-rose-50 text-rose-700 border-rose-200'
                              : l.status === 'CANCELLED'
                              ? 'bg-gray-100 text-gray-500 border-gray-200'
                              : 'bg-amber-50 text-amber-700 border-amber-200'
                          }`}
                        >
                          {l.status}
                        </span>
                        {l.approvedBy && (
                          <div className="text-[9px] text-slate-400 mt-0.5">
                            by {l.approvedBy.firstName || l.approvedBy.role}
                          </div>
                        )}
                      </td>

                      <td className="py-3 px-4 text-right">
                        {canReviewThisLeave && (
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => openDecisionModal(l.id, 'APPROVED')}
                              className="p-1 rounded-lg text-emerald-600 hover:bg-emerald-50 transition cursor-pointer"
                              title="Approve Leave"
                            >
                              <CheckCircle2 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => openDecisionModal(l.id, 'REJECTED')}
                              className="p-1 rounded-lg text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                              title="Reject Leave"
                            >
                              <XCircle className="w-4 h-4" />
                            </button>
                          </div>
                        )}

                        {canCancelThisLeave && (
                          <button
                            onClick={() => handleCancelLeave(l.id)}
                            className="px-2 py-1 rounded-lg text-rose-600 bg-rose-50 hover:bg-rose-100 text-[11px] font-semibold transition cursor-pointer"
                          >
                            Cancel
                          </button>
                        )}

                        {!canReviewThisLeave && !canCancelThisLeave && (
                          <span className="text-slate-400 text-[11px]">&mdash;</span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Decision with Remarks Modal */}
      {remarksModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-800 p-6 space-y-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              {selectedStatus === 'APPROVED' ? 'Approve Leave Request' : 'Reject Leave Request'}
            </h3>
            <p className="text-xs text-slate-500">
              Please enter your supervisory remarks or justification for this decision.
            </p>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Decision Remarks
              </label>
              <textarea
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                placeholder="Optional decision notes (e.g., 'Approved as per leave balance' or 'Coverage required')..."
                className="w-full text-xs p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-[#6A00F4]"
                rows={3}
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setRemarksModalOpen(false)}
                className="px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-xl transition"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={submitDecision}
                className={`px-4 py-2 text-xs font-semibold text-white rounded-xl transition ${
                  selectedStatus === 'APPROVED'
                    ? 'bg-emerald-600 hover:bg-emerald-700'
                    : 'bg-rose-600 hover:bg-rose-700'
                }`}
              >
                Confirm {selectedStatus === 'APPROVED' ? 'Approval' : 'Rejection'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Apply Leave Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl w-full max-w-lg p-6 space-y-5 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div>
                <h3 className="font-bold text-slate-900 dark:text-white text-base">
                  {isHr ? 'Apply for HR Personal Leave' : 'Apply for Leave'}
                </h3>
                {isHr && (
                  <p className="text-[11px] text-[#6A00F4] font-medium mt-0.5">
                    Notice: HR personal leave is submitted directly to the CEO for approval.
                  </p>
                )}
              </div>
              <button
                onClick={() => setModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleApplyLeave} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Leave Type <span className="text-rose-500">*</span>
                </label>
                <CustomSelect
                  value={leaveTypeId}
                  onChange={(val) => setLeaveTypeId(val)}
                  placeholder="-- Choose Leave Category --"
                  options={normalizedLeaveTypes.map((lt) => ({
                    value: lt.id,
                    label: `${lt.name} (${lt.daysAllowed} days allowed)`
                  }))}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <DatePicker
                  label="Start Date"
                  value={startDate}
                  onChange={(val) => setStartDate(val)}
                  required
                />
                <DatePicker
                  label="End Date"
                  value={endDate}
                  onChange={(val) => setEndDate(val)}
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Leave Duration
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { label: 'Full Day', daysVal: 1 },
                    { label: 'Half Day', daysVal: 0.5 },
                    { label: 'Permission', daysVal: 0.25 }
                  ].map((opt) => (
                    <button
                      key={opt.label}
                      type="button"
                      onClick={() => setTotalDays(opt.daysVal)}
                      className={`py-2 px-3 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                        Number(totalDays) === opt.daysVal
                          ? 'bg-[#F0E5FF] text-[#702BC5] border-[#873CE8]'
                          : 'bg-white text-[#777281] border-[#E9E5EF] hover:bg-[#F8F7FC]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Total Working Days <span className="text-rose-500">*</span>
                </label>
                <input
                  type="number"
                  step="0.25"
                  min="0.25"
                  value={totalDays}
                  onChange={(e) => setTotalDays(e.target.value)}
                  className="w-full text-xs p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Reason & Notes <span className="text-rose-500">*</span>
                </label>
                <textarea
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Explain reason for absence..."
                  className="w-full text-xs p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none"
                  rows={3}
                  required
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-3.5 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-xl transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={requestLeaveMutation.isPending}
                  className="px-4 py-2 text-xs font-semibold text-white bg-[#6A00F4] hover:bg-[#5400C7] rounded-xl shadow-md transition"
                >
                  {requestLeaveMutation.isPending ? 'Submitting...' : 'Submit Application'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
