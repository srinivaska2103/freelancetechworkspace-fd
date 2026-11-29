'use client';

import { useState } from 'react';
import { useOnboarding } from '@/features/onboarding/hooks/useOnboarding';
import { useCrm } from '@/features/crm/hooks/useCrm';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { getRoleScopedPath } from '@/utils/routeHelper';
import {
  UserCheck,
  Search,
  Filter,
  Plus,
  ArrowRight,
  Upload,
  FileText,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  MoreVertical,
  Building2,
  Calendar,
  IndianRupee,
  Trash2
} from 'lucide-react';
import { Modal } from '@/components/modals/Modal';
import { confirmModal } from '@/components/common/ConfirmDialog';
import { toast } from '@/components/common/Toast';

export default function ClientOnboardingListPage() {
  const pathname = usePathname();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');

  const {
    onboardings,
    pagination,
    isOnboardingListLoading,
    refetchOnboardings,
    assignPm,
    isAssigningPm,
    uploadAgreement,
    isUploadingAgreement,
    collectRequirements,
    isCollectingRequirements,
    recordAdvance,
    isRecordingAdvance,
    completeOnboarding,
    isCompleting,
    cancelOnboarding,
    isCancelling,
    deleteOnboarding,
    isDeleting,
    updateOnboarding
  } = useOnboarding({ page, limit: 10, search, status });

  const { employees } = useCrm();

  // Modals state
  const [activeOnboarding, setActiveOnboarding] = useState(null);
  const [isAssignPmModal, setIsAssignPmModal] = useState(false);
  const [selectedPmId, setSelectedPmId] = useState('');

  const [isAgreementModal, setIsAgreementModal] = useState(false);
  const [agreementFile, setAgreementFile] = useState(null);

  const [isRequirementsModal, setIsRequirementsModal] = useState(false);
  const [reqNotes, setReqNotes] = useState('');
  const [reqFile, setReqFile] = useState(null);

  const [isAdvanceModal, setIsAdvanceModal] = useState(false);
  const [paymentId, setPaymentId] = useState('');

  const [isCancelModal, setIsCancelModal] = useState(false);
  const [cancelReason, setCancelReason] = useState('');

  // Handlers
  const handleAssignPm = async (e) => {
    e.preventDefault();
    if (!activeOnboarding || !selectedPmId) return;
    try {
      await assignPm({ clientId: activeOnboarding.clientId, projectManagerId: selectedPmId });
      setIsAssignPmModal(false);
      setActiveOnboarding(null);
      refetchOnboardings();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to assign Project Manager');
    }
  };

  const handleUploadAgreement = async (e) => {
    e.preventDefault();
    if (!activeOnboarding || !agreementFile) return;
    try {
      await uploadAgreement({ clientId: activeOnboarding.clientId, file: agreementFile });
      setIsAgreementModal(false);
      setAgreementFile(null);
      setActiveOnboarding(null);
      refetchOnboardings();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to upload agreement');
    }
  };

  const handleSaveRequirements = async (e) => {
    e.preventDefault();
    if (!activeOnboarding) return;
    try {
      await collectRequirements({
        clientId: activeOnboarding.clientId,
        data: { requirementsNotes: reqNotes, requirementsDoc: reqFile }
      });
      setIsRequirementsModal(false);
      setReqNotes('');
      setReqFile(null);
      setActiveOnboarding(null);
      refetchOnboardings();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to save requirements');
    }
  };

  const handleRecordAdvance = async (e) => {
    e.preventDefault();
    if (!activeOnboarding || !paymentId) return;
    try {
      await recordAdvance({ clientId: activeOnboarding.clientId, paymentId });
      setIsAdvanceModal(false);
      setPaymentId('');
      setActiveOnboarding(null);
      refetchOnboardings();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to record advance from payment');
    }
  };

  const handleComplete = async (clientId) => {
    const confirmed = await confirmModal('Are you sure you want to complete onboarding? Note: Advance payment must be validated.', {
      title: 'Complete Client Onboarding',
      confirmText: 'Yes, Complete Onboarding'
    });
    if (!confirmed) return;
    try {
      await completeOnboarding(clientId);
      toast.success('Client onboarding completed successfully.');
      refetchOnboardings();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to complete onboarding');
    }
  };

  const handleCancel = async (e) => {
    e.preventDefault();
    if (!activeOnboarding) return;
    try {
      await cancelOnboarding({ clientId: activeOnboarding.clientId, reason: cancelReason });
      setIsCancelModal(false);
      setCancelReason('');
      setActiveOnboarding(null);
      refetchOnboardings();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to cancel onboarding');
    }
  };

  const getStatusBadge = (s) => {
    const config = {
      PENDING: { label: 'Pending', bg: 'bg-amber-50 text-amber-700 border-amber-200' },
      DOCUMENTS_PENDING: { label: 'Docs Pending', bg: 'bg-[#F2EAFE] text-[#5400C7] border-[#E9D5FF]' },
      REQUIREMENTS_PENDING: { label: 'Requirements Pending', bg: 'bg-purple-50 text-purple-700 border-purple-200' },
      ADVANCE_PENDING: { label: 'Advance Pending', bg: 'bg-pink-50 text-pink-700 border-pink-200' },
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
          <h1 className="text-xl font-bold tracking-tight text-[#111827]">Client Onboarding Management</h1>
          <p className="text-xs text-[#64748B] mt-0.5">
            Full enterprise checklist tracking, agreement execution, PM assignments, and project mobilization.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <Link
            href="/onboarding/new"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[12px] bg-[#2563EB] hover:bg-[#5400C7] text-white text-xs font-semibold shadow-md shadow-[#6A00F4]/20 transition"
          >
            <Plus className="w-4 h-4" />
            <span>Start Onboarding</span>
          </Link>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="p-4 rounded-[16px] bg-white border border-[#E2E8F0] shadow-xs flex flex-col sm:flex-row gap-3 items-center justify-between">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search company, client code or quotation..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="w-full pl-9 pr-3.5 py-2 text-xs rounded-[10px] border border-[#E2E8F0] bg-[#F8FAFC] text-[#111827] focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:bg-white transition"
          />
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
            className="w-full sm:w-44 py-2 px-3 text-xs rounded-[10px] border border-[#E2E8F0] bg-[#F8FAFC] text-[#111827] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
          >
            <option value="">All Statuses</option>
            <option value="PENDING">Pending</option>
            <option value="DOCUMENTS_PENDING">Documents Pending</option>
            <option value="REQUIREMENTS_PENDING">Requirements Pending</option>
            <option value="ADVANCE_PENDING">Advance Pending</option>
            <option value="COMPLETED">Completed</option>
            <option value="CANCELLED">Cancelled</option>
          </select>
        </div>
      </div>

      {/* Onboarding Table */}
      <div className="rounded-[16px] bg-white border border-[#E2E8F0] shadow-xs overflow-hidden">
        {isOnboardingListLoading ? (
          <div className="py-16 text-center text-xs text-[#64748B]">Loading onboarding records...</div>
        ) : onboardings.length === 0 ? (
          <div className="py-16 text-center text-xs text-[#64748B]">
            No onboarding accounts match your filters.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="text-[11px] font-semibold text-[#64748B] bg-[#F8FAFC] border-b border-[#E2E8F0]">
                <tr>
                  <th className="py-3 px-4">Client</th>
                  <th className="py-3 px-4">Primary Contact</th>
                  <th className="py-3 px-4">Quotation Ref</th>
                  <th className="py-3 px-4">Assigned PM</th>
                  <th className="py-3 px-4">Checklist Progress</th>
                  <th className="py-3 px-4">Advance Verification</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Workflow Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {onboardings.map((ob) => (
                  <tr key={ob.id} className="hover:bg-[#F8FAFC] transition">
                    <td className="py-3 px-4">
                      <Link
                        href={getRoleScopedPath(pathname, 'clients', ob.clientId)}
                        className="font-semibold text-[#111827] hover:text-[#2563EB] transition"
                      >
                        {ob.client?.companyName}
                      </Link>
                      <div className="text-[10px] text-[#64748B] font-mono">{ob.client?.clientCode}</div>
                    </td>
                    <td className="py-3 px-4">
                      {ob.client?.contacts?.[0] ? (
                        <div>
                          <div className="font-medium text-[#111827]">{ob.client.contacts[0].name}</div>
                          <div className="text-[10px] text-[#64748B]">{ob.client.contacts[0].email}</div>
                        </div>
                      ) : (
                        <span className="text-[#94A3B8] text-[11px]">{ob.client?.email || 'N/A'}</span>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      {ob.quotation ? (
                        <div>
                          <span className="font-semibold text-[#111827]">{ob.quotation.quotationNo}</span>
                          <span className="text-[10px] text-[#64748B] block">
                            ₹ {parseFloat(ob.quotation.totalAmount || 0).toLocaleString('en-IN')}
                          </span>
                        </div>
                      ) : (
                        <span className="text-[#94A3B8] italic text-[11px]">Direct Onboarding</span>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      {ob.projectManager ? (
                        <span className="font-medium text-[#111827]">
                          {ob.projectManager.user?.firstName} {ob.projectManager.user?.lastName}
                        </span>
                      ) : (
                        <button
                          onClick={() => {
                            setActiveOnboarding(ob);
                            setIsAssignPmModal(true);
                          }}
                          className="text-[11px] font-semibold text-[#2563EB] hover:underline"
                        >
                          + Assign PM
                        </button>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <div className="w-20 bg-slate-100 rounded-full h-2 overflow-hidden">
                          <div
                            className="bg-[#6A00F4] h-2 rounded-full"
                            style={{
                              width: `${Math.round(((ob.completedSteps || 0) / (ob.totalSteps || 5)) * 100)}%`
                            }}
                          />
                        </div>
                        <span className="text-[11px] font-semibold text-[#111827]">
                          {ob.completedSteps || 0}/{ob.totalSteps || 5}
                        </span>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      {ob.isAdvanceReceived ? (
                        <span className="text-emerald-600 font-semibold text-[11px] flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Received (₹ {parseFloat(ob.advancePaid || 0).toLocaleString('en-IN')})</span>
                        </span>
                      ) : (
                        <button
                          onClick={() => {
                            setActiveOnboarding(ob);
                            setIsAdvanceModal(true);
                          }}
                          className="text-pink-600 hover:text-pink-700 font-semibold text-[11px] hover:underline"
                        >
                          Verify Advance (₹ {parseFloat(ob.advanceRequired || 0).toLocaleString('en-IN')})
                        </button>
                      )}
                    </td>
                    <td className="py-3 px-4">{getStatusBadge(ob.status)}</td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => {
                            setActiveOnboarding(ob);
                            setIsAgreementModal(true);
                          }}
                          className="p-1 text-[#64748B] hover:text-[#2563EB] transition"
                          title="Upload Signed Agreement"
                        >
                          <Upload className="w-3.5 h-3.5" />
                        </button>

                        <button
                          onClick={() => {
                            setActiveOnboarding(ob);
                            setReqNotes(ob.requirementsNotes || '');
                            setIsRequirementsModal(true);
                          }}
                          className="p-1 text-[#64748B] hover:text-[#2563EB] transition"
                          title="Record Requirements"
                        >
                          <FileText className="w-3.5 h-3.5" />
                        </button>

                        {ob.status !== 'COMPLETED' && ob.status !== 'CANCELLED' && (
                          <button
                            onClick={() => handleComplete(ob.clientId)}
                            className="text-[11px] font-semibold text-emerald-600 hover:text-emerald-700 transition"
                            title="Complete Onboarding"
                          >
                            Complete
                          </button>
                        )}

                        {ob.status !== 'CANCELLED' && (
                          <button
                            onClick={() => {
                              setActiveOnboarding(ob);
                              setIsCancelModal(true);
                            }}
                            className="p-1 text-[#64748B] hover:text-rose-600 transition"
                            title="Cancel Onboarding"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                          </button>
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
            Showing page {pagination.page} of {pagination.totalPages} ({pagination.total} records)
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

      {/* Assign PM Modal */}
      {isAssignPmModal && (
        <Modal
          title={`Assign Project Manager – ${activeOnboarding?.client?.companyName}`}
          isOpen={isAssignPmModal}
          onClose={() => setIsAssignPmModal(false)}
        >
          <form onSubmit={handleAssignPm} className="space-y-4 text-xs">
            <div>
              <label className="block font-semibold text-[#111827] mb-1">Select Project Manager</label>
              <select
                value={selectedPmId}
                onChange={(e) => setSelectedPmId(e.target.value)}
                required
                className="w-full py-2 px-3 rounded-[10px] border border-[#E2E8F0] bg-[#F8FAFC] text-[#111827]"
              >
                <option value="">-- Choose Employee --</option>
                {employees.map((emp) => (
                  <option key={emp.id} value={emp.id}>
                    {emp.user?.firstName} {emp.user?.lastName} ({emp.employeeCode}) – {emp.designation?.title || 'Staff'}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsAssignPmModal(false)}
                className="px-3 py-2 rounded-[10px] border border-[#E2E8F0] text-[#64748B]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isAssigningPm || !selectedPmId}
                className="px-4 py-2 rounded-[10px] bg-[#2563EB] text-white font-semibold disabled:opacity-50"
              >
                {isAssigningPm ? 'Assigning...' : 'Confirm PM Assignment'}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* Upload Agreement Modal */}
      {isAgreementModal && (
        <Modal
          title={`Upload Signed Agreement – ${activeOnboarding?.client?.companyName}`}
          isOpen={isAgreementModal}
          onClose={() => setIsAgreementModal(false)}
        >
          <form onSubmit={handleUploadAgreement} className="space-y-4 text-xs">
            <div>
              <label className="block font-semibold text-[#111827] mb-1">Select Document (PDF/Docx)</label>
              <input
                type="file"
                required
                onChange={(e) => setAgreementFile(e.target.files?.[0] || null)}
                className="w-full text-xs text-[#64748B] file:mr-3 file:py-1.5 file:px-3 file:rounded-[8px] file:border-0 file:text-xs file:font-semibold file:bg-[#F2EAFE] file:text-[#5400C7] hover:file:bg-blue-100"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsAgreementModal(false)}
                className="px-3 py-2 rounded-[10px] border border-[#E2E8F0] text-[#64748B]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isUploadingAgreement || !agreementFile}
                className="px-4 py-2 rounded-[10px] bg-[#2563EB] text-white font-semibold disabled:opacity-50"
              >
                {isUploadingAgreement ? 'Uploading...' : 'Upload Agreement'}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* Collect Requirements Modal */}
      {isRequirementsModal && (
        <Modal
          title={`Requirements & Specifications – ${activeOnboarding?.client?.companyName}`}
          isOpen={isRequirementsModal}
          onClose={() => setIsRequirementsModal(false)}
        >
          <form onSubmit={handleSaveRequirements} className="space-y-4 text-xs">
            <div>
              <label className="block font-semibold text-[#111827] mb-1">Architecture / Technical Notes</label>
              <textarea
                rows={4}
                value={reqNotes}
                onChange={(e) => setReqNotes(e.target.value)}
                placeholder="Scope items, integrations, tech stack, deliverables..."
                className="w-full p-2.5 rounded-[10px] border border-[#E2E8F0] bg-[#F8FAFC] text-[#111827]"
              />
            </div>
            <div>
              <label className="block font-semibold text-[#111827] mb-1">Attach Specification Document</label>
              <input
                type="file"
                onChange={(e) => setReqFile(e.target.files?.[0] || null)}
                className="w-full text-xs text-[#64748B] file:mr-3 file:py-1.5 file:px-3 file:rounded-[8px] file:border-0 file:text-xs file:font-semibold file:bg-[#F2EAFE] file:text-[#5400C7] hover:file:bg-blue-100"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsRequirementsModal(false)}
                className="px-3 py-2 rounded-[10px] border border-[#E2E8F0] text-[#64748B]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isCollectingRequirements}
                className="px-4 py-2 rounded-[10px] bg-[#2563EB] text-white font-semibold disabled:opacity-50"
              >
                {isCollectingRequirements ? 'Saving...' : 'Save Requirements'}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* Advance Verification Modal */}
      {isAdvanceModal && (
        <Modal
          title={`Validate Advance Payment – ${activeOnboarding?.client?.companyName}`}
          isOpen={isAdvanceModal}
          onClose={() => setIsAdvanceModal(false)}
        >
          <form onSubmit={handleRecordAdvance} className="space-y-4 text-xs">
            <div className="p-3 rounded-[10px] bg-[#F2EAFE] border border-[#E9D5FF] text-blue-800 text-[11px] leading-relaxed">
              <strong>Security Protocol:</strong> In accordance with financial safeguards, advances must correspond to a completed payment transaction record in PostgreSQL.
            </div>
            <div>
              <label className="block font-semibold text-[#111827] mb-1">Completed Payment Record ID</label>
              <input
                type="text"
                required
                placeholder="Enter Payment UUID from Payments module"
                value={paymentId}
                onChange={(e) => setPaymentId(e.target.value.trim())}
                className="w-full p-2.5 rounded-[10px] border border-[#E2E8F0] bg-[#F8FAFC] text-[#111827]"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsAdvanceModal(false)}
                className="px-3 py-2 rounded-[10px] border border-[#E2E8F0] text-[#64748B]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isRecordingAdvance || !paymentId}
                className="px-4 py-2 rounded-[10px] bg-[#2563EB] text-white font-semibold disabled:opacity-50"
              >
                {isRecordingAdvance ? 'Validating...' : 'Confirm & Validate Advance'}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* Cancel Onboarding Modal */}
      {isCancelModal && (
        <Modal
          title={`Cancel Onboarding – ${activeOnboarding?.client?.companyName}`}
          isOpen={isCancelModal}
          onClose={() => setIsCancelModal(false)}
        >
          <form onSubmit={handleCancel} className="space-y-4 text-xs">
            <div className="p-3 rounded-[10px] bg-rose-50 border border-rose-200 text-rose-800 text-[11px]">
              Are you sure you want to terminate this client onboarding process? This action will halt active pipeline progression.
            </div>
            <div>
              <label className="block font-semibold text-[#111827] mb-1">Reason for Cancellation</label>
              <textarea
                rows={3}
                required
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                placeholder="Provide cancellation justification for corporate audit logs..."
                className="w-full p-2.5 rounded-[10px] border border-[#E2E8F0] bg-[#F8FAFC] text-[#111827]"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsCancelModal(false)}
                className="px-3 py-2 rounded-[10px] border border-[#E2E8F0] text-[#64748B]"
              >
                Dismiss
              </button>
              <button
                type="submit"
                disabled={isCancelling || !cancelReason}
                className="px-4 py-2 rounded-[10px] bg-rose-600 text-white font-semibold disabled:opacity-50"
              >
                {isCancelling ? 'Cancelling...' : 'Confirm Cancellation'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}

