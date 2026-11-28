'use client';

import { useState, useEffect } from 'react';
import { PageHeader } from '@/components/layout/PageHeader';
import {
  FileText,
  Plus,
  IndianRupee,
  Clock,
  CheckCircle2,
  AlertCircle,
  Calendar,
  XCircle,
  ShieldCheck,
  Building2,
  Search,
  Filter,
  UserCheck
} from 'lucide-react';
import { useAuthStore } from '@/store';
import { formatCurrency } from '@/utils';
import { CustomSelect } from '@/components/ui/CustomSelect';
import { Modal } from '@/components/modals/Modal';
import { ModernDatePicker } from '@/components/forms/ModernDatePicker';
import { toast } from '@/components/common/Toast';
import { LoadingSpinner } from '@/components/common/Feedback';
import axios from '@/lib/axios';

const CLAIM_CATEGORIES = [
  { value: 'TRAVEL', label: 'Client Site Travel' },
  { value: 'EQUIPMENT', label: 'Hardware / Tools / Stationeries' },
  { value: 'COMMUNICATION', label: 'Internet & Phone Expense' },
  { value: 'MEALS', label: 'Official Team Meals' },
  { value: 'TRAINING', label: 'Certifications & Training' },
  { value: 'MISCELLANEOUS', label: 'Other Business Expense' }
];

export default function UniversalExpenseClaimsView({ portalRole = 'EMPLOYEE' }) {
  const { user } = useAuthStore();
  const currentRole = user?.role || portalRole;

  const isHr = currentRole === 'HR_MANAGER';
  const isCeo = currentRole === 'CEO' || currentRole === 'ADMIN';
  const isFinance = currentRole === 'FINANCE_MANAGER';
  const canApproveClaims = isHr || isCeo || isFinance;

  const [activeTab, setActiveTab] = useState(canApproveClaims ? 'approvals' : 'my_claims');
  const [claims, setClaims] = useState([]);
  const [myClaims, setMyClaims] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  // Submit Modal
  const [isSubmitModalOpen, setIsSubmitModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('TRAVEL');
  const [amount, setAmount] = useState('');
  const [expenseDate, setExpenseDate] = useState(new Date().toISOString().split('T')[0]);
  const [description, setDescription] = useState('');

  // Review Modal (Approve / Reject)
  const [selectedClaim, setSelectedClaim] = useState(null);
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [isProcessingStatus, setIsProcessingStatus] = useState(false);

  const fetchClaims = async () => {
    setIsLoading(true);
    try {
      if (canApproveClaims) {
        const [allRes, myRes] = await Promise.all([
          axios.get('/finance/expenses?limit=100'),
          axios.get('/finance/expenses?myClaimsOnly=true&limit=100')
        ]);
        setClaims(allRes.data?.data || []);
        setMyClaims(myRes.data?.data || []);
      } else {
        const myRes = await axios.get('/finance/expenses?myClaimsOnly=true&limit=100');
        setMyClaims(myRes.data?.data || []);
        setClaims(myRes.data?.data || []);
      }
    } catch (err) {
      console.error('Error fetching expense claims:', err);
      toast.error(err.response?.data?.message || 'Failed to fetch expense claims.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchClaims();
  }, [user]);

  const handleSubmitClaim = async (e) => {
    e.preventDefault();
    if (!title.trim()) {
      toast.error('Please enter a claim title.');
      return;
    }
    const numAmount = parseFloat(amount);
    if (!numAmount || numAmount <= 0) {
      toast.error('Please enter a valid amount.');
      return;
    }

    setIsSubmitting(true);
    try {
      await axios.post('/finance/expenses', {
        title: title.trim(),
        category,
        amount: numAmount,
        expenseDate,
        description: description.trim() || undefined
      });

      toast.success('Expense claim submitted for approval!');
      setIsSubmitModalOpen(false);
      setTitle('');
      setAmount('');
      setDescription('');
      fetchClaims();
    } catch (err) {
      console.error('Submit claim error:', err);
      toast.error(err.response?.data?.message || 'Failed to submit claim.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdateStatus = async (newStatus) => {
    if (!selectedClaim) return;
    setIsProcessingStatus(true);
    try {
      await axios.patch(`/finance/expenses/${selectedClaim.id}/status`, {
        status: newStatus
      });

      toast.success(`Claim status updated to ${newStatus}.`);
      setIsReviewModalOpen(false);
      setSelectedClaim(null);
      fetchClaims();
    } catch (err) {
      console.error('Update status error:', err);
      toast.error(err.response?.data?.message || 'Failed to update claim status.');
    } finally {
      setIsProcessingStatus(false);
    }
  };

  // Determine which list to display
  const activeList = canApproveClaims && activeTab === 'approvals' ? claims : myClaims;

  const filteredList = activeList.filter((c) => {
    const matchesSearch =
      c.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.expenseNo?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.createdBy?.firstName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.category?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'ALL' || c.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const totalAmount = activeList.reduce((s, c) => s + Number(c.amount || 0), 0);
  const approvedTotal = activeList.filter((c) => c.status === 'APPROVED' || c.status === 'REIMBURSED').reduce((s, c) => s + Number(c.amount || 0), 0);
  const pendingTotal = activeList.filter((c) => c.status === 'PENDING').reduce((s, c) => s + Number(c.amount || 0), 0);

  // Check if current user can approve the specific claim
  const canUserApproveThisClaim = (claim) => {
    if (!claim) return false;
    const isClaimFromHr = claim.createdBy?.role === 'HR_MANAGER';
    if (isClaimFromHr) {
      // Must be approved by CEO or Admin
      return isCeo;
    }
    // General staff claim: can be approved by HR, Finance, or CEO
    return isHr || isCeo || isFinance;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <PageHeader
          title="Expense Claims &amp; Reimbursements"
          subtitle="Submit personal expenditure claims, track reimbursement workflows, and approve business claims."
        />
        <button
          onClick={() => setIsSubmitModalOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#6A00F4] hover:bg-[#5400C7] text-white text-xs font-semibold rounded-xl shadow-xs transition-colors shrink-0"
        >
          <Plus className="w-4 h-4" />
          Submit New Claim
        </button>
      </div>

      {/* Approver View Tabs */}
      {canApproveClaims && (
        <div className="flex items-center gap-3 border-b border-slate-200 pb-3">
          <button
            onClick={() => setActiveTab('approvals')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition ${
              activeTab === 'approvals'
                ? 'bg-[#6A00F4] text-white shadow-xs'
                : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200'
            }`}
          >
            Claims Approval Queue ({claims.filter((c) => c.status === 'PENDING').length} Pending)
          </button>
          <button
            onClick={() => setActiveTab('my_claims')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition ${
              activeTab === 'my_claims'
                ? 'bg-[#6A00F4] text-white shadow-xs'
                : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200'
            }`}
          >
            My Submitted Claims ({myClaims.length})
          </button>
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
          <div className="text-xs font-medium text-slate-500">Total Claimed Value</div>
          <div className="text-xl font-bold text-slate-900 mt-1 font-mono">
            ₹{totalAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">{activeList.length} total claims recorded</div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
          <div className="text-xs font-medium text-slate-500">Approved &amp; Settled</div>
          <div className="text-xl font-bold text-emerald-600 mt-1 font-mono">
            ₹{approvedTotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">Verified for disbursement</div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
          <div className="text-xs font-medium text-slate-500">Pending Authorization</div>
          <div className="text-xl font-bold text-amber-600 mt-1 font-mono">
            ₹{pendingTotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            {activeList.filter((c) => c.status === 'PENDING').length} claims awaiting review
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-center gap-3 bg-white border border-slate-200 rounded-xl p-3">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search claim ID, employee, title, or category..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-xs rounded-lg border border-slate-200 bg-slate-50/50 focus:bg-white focus:outline-hidden focus:border-[#6A00F4] transition"
          />
        </div>
        <div className="w-full sm:w-48 shrink-0">
          <CustomSelect
            value={statusFilter}
            onChange={setStatusFilter}
            options={[
              { value: 'ALL', label: 'All Statuses' },
              { value: 'PENDING', label: 'Pending Review' },
              { value: 'APPROVED', label: 'Approved' },
              { value: 'REJECTED', label: 'Rejected' },
              { value: 'REIMBURSED', label: 'Settled / Reimbursed' }
            ]}
          />
        </div>
      </div>

      {/* Claims Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <h3 className="font-semibold text-slate-900 text-sm">
            {canApproveClaims && activeTab === 'approvals'
              ? 'Organization Expense Claims Review Queue'
              : 'My Submitted Reimbursements'}
          </h3>
          <span className="text-xs text-slate-400 font-medium">{filteredList.length} records</span>
        </div>

        {isLoading ? (
          <div className="py-20 flex flex-col items-center justify-center">
            <LoadingSpinner size="lg" />
            <p className="mt-3 text-xs font-mono text-slate-400">Loading expense claims...</p>
          </div>
        ) : filteredList.length === 0 ? (
          <div className="py-16 text-center text-xs text-slate-400">
            <FileText className="w-10 h-10 text-slate-300 mx-auto mb-2" />
            <p className="font-semibold text-slate-600">No expense claims found.</p>
            <p className="mt-0.5">Submit an expenditure claim to track reimbursements.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold uppercase tracking-wider text-[11px]">
                <tr>
                  <th className="px-5 py-3">Claim ID &amp; Title</th>
                  <th className="px-4 py-3">Submitted By</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Expense Date</th>
                  <th className="px-4 py-3 font-mono">Amount</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Approval Route</th>
                  <th className="px-5 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredList.map((claim) => {
                  const isHrClaim = claim.createdBy?.role === 'HR_MANAGER';
                  const userCanApprove = canUserApproveThisClaim(claim);

                  return (
                    <tr key={claim.id} className="hover:bg-slate-50/70 transition">
                      <td className="px-5 py-3.5">
                        <div className="font-bold text-slate-900">{claim.title}</div>
                        <div className="text-[10px] text-slate-400 font-mono mt-0.5">{claim.expenseNo}</div>
                      </td>

                      <td className="px-4 py-3.5">
                        <div className="font-semibold text-slate-800">
                          {claim.createdBy?.firstName} {claim.createdBy?.lastName}
                        </div>
                        <div className="text-[10px] text-slate-400 font-medium">
                          {claim.createdBy?.role ? claim.createdBy.role.replace(/_/g, ' ') : 'Staff Member'}
                        </div>
                      </td>

                      <td className="px-4 py-3.5">
                        <span className="text-slate-600 font-medium">{claim.category}</span>
                      </td>

                      <td className="px-4 py-3.5 text-slate-500 text-[11px]">
                        {claim.expenseDate ? new Date(claim.expenseDate).toLocaleDateString() : 'N/A'}
                      </td>

                      <td className="px-4 py-3.5 font-mono font-bold text-slate-900">
                        ₹{Number(claim.amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </td>

                      <td className="px-4 py-3.5">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                            claim.status === 'APPROVED' || claim.status === 'REIMBURSED'
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : claim.status === 'PENDING'
                              ? 'bg-amber-50 text-amber-700 border-amber-200'
                              : 'bg-rose-50 text-rose-700 border-rose-200'
                          }`}
                        >
                          {claim.status}
                        </span>
                      </td>

                      <td className="px-4 py-3.5">
                        {isHrClaim ? (
                          <span className="text-[10px] font-bold text-purple-700 bg-purple-50 border border-purple-200 px-2 py-0.5 rounded-md">
                            CEO Approval Required
                          </span>
                        ) : (
                          <span className="text-[10px] font-semibold text-slate-600 bg-slate-100 px-2 py-0.5 rounded-md">
                            HR / Finance Approval
                          </span>
                        )}
                        {claim.approvedBy && (
                          <p className="text-[10px] text-slate-400 mt-1">
                            By: {claim.approvedBy.firstName} ({claim.approvedBy.role})
                          </p>
                        )}
                      </td>

                      <td className="px-5 py-3.5 text-right">
                        {claim.status === 'PENDING' && userCanApprove ? (
                          <button
                            onClick={() => {
                              setSelectedClaim(claim);
                              setIsReviewModalOpen(true);
                            }}
                            className="px-3 py-1.5 rounded-lg bg-[#6A00F4] hover:bg-[#5800cc] text-white text-xs font-semibold shadow-xs transition"
                          >
                            Review &amp; Approve
                          </button>
                        ) : (
                          <span className="text-[11px] text-slate-400">
                            {claim.status === 'PENDING' ? 'Awaiting Authority' : 'Processed'}
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* SUBMIT CLAIM MODAL */}
      <Modal
        isOpen={isSubmitModalOpen}
        onClose={() => setIsSubmitModalOpen(false)}
        title="Submit Reimbursement Claim"
        subtitle="Attach receipts and verify official business expenditure before submission."
        size="md"
      >
        <form onSubmit={handleSubmitClaim} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Claim Title *
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Client Site Visit Travel, AWS Tool License"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-hidden focus:border-[#6A00F4]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Claim Category *
              </label>
              <CustomSelect
                value={category}
                onChange={setCategory}
                options={CLAIM_CATEGORIES}
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Amount (₹) *
              </label>
              <input
                type="number"
                step="0.01"
                required
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-hidden focus:border-[#6A00F4] font-mono"
              />
            </div>
          </div>

          <div>
            <ModernDatePicker
              label="Expense Incurred Date"
              required
              value={expenseDate}
              onChange={(val) => setExpenseDate(val)}
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Explanation &amp; Justification
            </label>
            <textarea
              rows={3}
              placeholder="Explain business justification for expenditure..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-hidden focus:border-[#6A00F4]"
            />
          </div>

          {currentRole === 'HR_MANAGER' && (
            <div className="p-3 bg-purple-50 border border-purple-100 rounded-xl text-xs text-purple-800">
              <strong className="block font-bold">Policy Note:</strong>
              As an HR Manager, your reimbursement claim will be automatically routed to the <strong>CEO</strong> for executive verification and approval.
            </div>
          )}

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setIsSubmitModalOpen(false)}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2 rounded-xl bg-[#6A00F4] hover:bg-[#5400C7] text-white text-xs font-semibold disabled:opacity-50"
            >
              {isSubmitting ? 'Submitting...' : 'Submit Claim'}
            </button>
          </div>
        </form>
      </Modal>

      {/* REVIEW & APPROVE MODAL */}
      <Modal
        isOpen={isReviewModalOpen}
        onClose={() => setIsReviewModalOpen(false)}
        title="Review Reimbursement Claim"
        subtitle="Verify business expenditure before granting official approval or rejection."
        size="md"
      >
        {selectedClaim && (
          <div className="space-y-4 text-xs">
            <div className="p-4 bg-slate-50 border border-slate-100 rounded-xl space-y-2">
              <div className="flex justify-between">
                <span className="text-slate-400">Claim ID:</span>
                <span className="font-mono font-bold text-slate-800">{selectedClaim.expenseNo}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Claimant:</span>
                <span className="font-semibold text-slate-800">
                  {selectedClaim.createdBy?.firstName} {selectedClaim.createdBy?.lastName} ({selectedClaim.createdBy?.role})
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Category:</span>
                <span className="font-medium text-slate-800">{selectedClaim.category}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Amount:</span>
                <span className="font-mono font-bold text-emerald-600 text-sm">
                  ₹{Number(selectedClaim.amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Expense Date:</span>
                <span className="font-medium text-slate-800">
                  {new Date(selectedClaim.expenseDate).toLocaleDateString()}
                </span>
              </div>
            </div>

            {selectedClaim.description && (
              <div>
                <span className="text-[11px] font-bold text-slate-500 uppercase block mb-1">
                  Claimant Explanation:
                </span>
                <p className="text-slate-700 bg-slate-50 p-3 rounded-xl border border-slate-100 leading-relaxed">
                  {selectedClaim.description}
                </p>
              </div>
            )}

            {selectedClaim.createdBy?.role === 'HR_MANAGER' && !isCeo && (
              <div className="p-3 bg-rose-50 border border-rose-100 rounded-xl text-rose-700 font-medium">
                Notice: Expense claims submitted by HR Manager must be approved by the CEO.
              </div>
            )}

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setIsReviewModalOpen(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
              >
                Close
              </button>

              <button
                type="button"
                disabled={isProcessingStatus}
                onClick={() => handleUpdateStatus('REJECTED')}
                className="px-4 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold disabled:opacity-50"
              >
                Reject Claim
              </button>

              <button
                type="button"
                disabled={isProcessingStatus}
                onClick={() => handleUpdateStatus('APPROVED')}
                className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold disabled:opacity-50 shadow-xs"
              >
                {isProcessingStatus ? 'Processing...' : 'Approve Claim'}
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
