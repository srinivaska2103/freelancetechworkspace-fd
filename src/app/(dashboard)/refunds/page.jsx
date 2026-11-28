'use client';

import { useState, useEffect } from 'react';
import apiClient from '@/services/api';
import { PageHeader } from '@/components/layout/PageHeader';
import { PrimaryButton, SecondaryButton } from '@/components/common/Buttons';
import { StatCard, StatusBadge } from '@/components/common/DisplayElements';
import { CustomSelect } from '@/components/ui/CustomSelect';
import { Modal } from '@/components/modals/Modal';
import { formatINR } from '@/utils';
import {
  RotateCcw,
  Plus,
  Search,
  Filter,
  CheckCircle2,
  XCircle,
  Clock,
  AlertCircle,
  IndianRupee,
  FileText
} from 'lucide-react';

export default function RefundsPage() {
  const [refunds, setRefunds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filters
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  // Request Refund Modal
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [clients, setClients] = useState([]);
  const [payments, setPayments] = useState([]);

  // Review / Decision Modal
  const [selectedRefund, setSelectedRefund] = useState(null);
  const [showDecisionModal, setShowDecisionModal] = useState(false);
  const [decisionNotes, setDecisionNotes] = useState('');
  const [decisionStatus, setDecisionStatus] = useState('APPROVED');

  // Form
  const [formData, setFormData] = useState({
    clientId: '',
    paymentId: '',
    amount: '',
    reason: '',
    requestedNotes: ''
  });

  const fetchRefunds = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await apiClient.get('/refunds', {
        params: {
          status: statusFilter || undefined
        }
      });
      const list = res.data?.data?.refunds || res.data?.data || [];
      setRefunds(Array.isArray(list) ? list : []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load refunds');
    } finally {
      setLoading(false);
    }
  };

  const fetchMetadata = async () => {
    try {
      const [cRes, pRes] = await Promise.all([
        apiClient.get('/clients?limit=100').catch(() => ({ data: { data: [] } })),
        apiClient.get('/finance/payments?limit=100').catch(() => ({ data: { data: [] } }))
      ]);
      setClients(cRes.data?.data?.clients || cRes.data?.data || []);
      setPayments(pRes.data?.data?.payments || pRes.data?.data || []);
    } catch (err) {
      console.error('Metadata error', err);
    }
  };

  useEffect(() => {
    fetchRefunds();
    fetchMetadata();
  }, [statusFilter]);

  const handleCreateRefund = async (e) => {
    e.preventDefault();
    if (!formData.clientId || !formData.amount || !formData.reason) {
      alert('Client, Amount, and Reason are mandatory.');
      return;
    }

    try {
      setSubmitting(true);
      await apiClient.post('/refunds', {
        ...formData,
        amount: Number(formData.amount)
      });
      setShowCreateModal(false);
      setFormData({
        clientId: '',
        paymentId: '',
        amount: '',
        reason: '',
        requestedNotes: ''
      });
      fetchRefunds();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to submit refund request');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDecision = async (e) => {
    e.preventDefault();
    if (!selectedRefund) return;
    try {
      setSubmitting(true);
      await apiClient.patch(`/refunds/${selectedRefund.id}/approve`, {
        status: decisionStatus,
        notes: decisionNotes
      });
      setShowDecisionModal(false);
      setSelectedRefund(null);
      fetchRefunds();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to record decision');
    } finally {
      setSubmitting(false);
    }
  };

  const filteredRefunds = refunds.filter((r) => {
    const q = search.toLowerCase();
    const cName = r.client?.companyName || r.client?.clientName || '';
    const reason = r.reason || '';
    return cName.toLowerCase().includes(q) || reason.toLowerCase().includes(q);
  });

  const totalRefunded = refunds
    .filter((r) => r.status === 'PROCESSED' || r.status === 'APPROVED')
    .reduce((sum, r) => sum + (Number(r.amount) || 0), 0);

  const pendingCount = refunds.filter((r) => r.status === 'REQUESTED' || r.status === 'UNDER_REVIEW').length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Refund Management & Approvals"
        description="6-stage auditable payment reversals with CEO approval guardrails and transaction reference logging."
        breadcrumbs={[
          { label: 'Finance', href: '/payments' },
          { label: 'Refunds' }
        ]}
        actions={
          <PrimaryButton icon={Plus} onClick={() => setShowCreateModal(true)}>
            Request Refund
          </PrimaryButton>
        }
      />

      {/* Stats Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          title="Total Reversals"
          value={formatINR(totalRefunded)}
          subtext="Approved / disbursed payouts"
          icon={IndianRupee}
        />
        <StatCard
          title="Pending Approvals"
          value={pendingCount}
          subtext="Awaiting CEO / Finance review"
          icon={Clock}
        />
        <StatCard
          title="Total Requests"
          value={refunds.length}
          subtext="Lifetime auditable refund logs"
          icon={RotateCcw}
        />
      </div>

      {/* Filter and Search Bar */}
      <div className="p-4 rounded-2xl bg-white dark:bg-[#14132B] border border-[#E8E6F0] dark:border-[#262447] shadow-sm flex flex-col md:flex-row gap-3 items-center justify-between">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-[#71718A] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by client or refund reason..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-xs rounded-xl border border-[#E8E6F0] dark:border-[#262447] bg-[#FAFAFC] dark:bg-[#1A1835] text-[#17172B] dark:text-white placeholder-[#71718A]/60 focus:outline-hidden focus:ring-1 focus:ring-[#6A00F4]"
          />
        </div>

        <div className="w-full md:w-48">
          <CustomSelect
            value={statusFilter}
            onChange={setStatusFilter}
            placeholder="All Statuses"
            options={[
              { value: '', label: 'All Statuses' },
              { value: 'REQUESTED', label: 'Requested' },
              { value: 'UNDER_REVIEW', label: 'Under Review' },
              { value: 'APPROVED', label: 'Approved' },
              { value: 'PROCESSED', label: 'Disbursed' },
              { value: 'REJECTED', label: 'Rejected' }
            ]}
          />
        </div>
      </div>

      {/* Refunds Table */}
      <div className="overflow-hidden bg-white dark:bg-[#14132B] border border-[#E8E6F0] dark:border-[#262447] rounded-3xl shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-[#17172B] dark:text-slate-200">
            <thead className="bg-[#F7F7FB] dark:bg-[#101025] border-b border-[#E8E6F0] dark:border-[#262447] text-[11px] font-semibold uppercase text-[#71718A] tracking-wider">
              <tr>
                <th className="px-5 py-3.5">Date</th>
                <th className="px-5 py-3.5">Client</th>
                <th className="px-5 py-3.5">Reason & Details</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Amount</th>
                <th className="px-5 py-3.5 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8E6F0]/60 dark:divide-[#262447]/60 font-sans">
              {loading ? (
                <tr>
                  <td colSpan="6" className="py-12 text-center text-[#71718A]">
                    <div className="w-6 h-6 border-2 border-[#6A00F4]/20 border-t-[#6A00F4] rounded-full animate-spin mx-auto mb-2" />
                    <span>Loading refund requests...</span>
                  </td>
                </tr>
              ) : filteredRefunds.length === 0 ? (
                <tr>
                  <td colSpan="6" className="py-12 text-center text-[#71718A]">
                    <RotateCcw className="w-8 h-8 text-[#71718A]/40 mx-auto mb-2" />
                    <p className="font-semibold text-sm text-[#17172B] dark:text-white">No refund records found</p>
                    <p className="text-xs text-[#71718A] mt-1">All payments are in good standing without disputes.</p>
                  </td>
                </tr>
              ) : (
                filteredRefunds.map((r) => (
                  <tr key={r.id} className="hover:bg-[#F2EAFE]/40 dark:hover:bg-[#21163B]/50 transition">
                    <td className="px-5 py-3.5 font-medium whitespace-nowrap">
                      {new Date(r.createdAt).toLocaleDateString('en-GB', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric'
                      })}
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="font-bold text-[#17172B] dark:text-white">
                        {r.client?.companyName || r.client?.clientName || 'General Client'}
                      </div>
                      <div className="text-[11px] text-[#71718A]">
                        {r.payment ? `Txn: ${r.payment.transactionRef || r.payment.id.slice(0, 8)}` : 'Standalone Request'}
                      </div>
                    </td>
                    <td className="px-5 py-3.5 max-w-xs">
                      <div className="font-semibold text-[#17172B] dark:text-white truncate">
                        {r.reason}
                      </div>
                      <div className="text-[11px] text-[#71718A] truncate">
                        {r.requestedNotes || 'No additional notes provided'}
                      </div>
                    </td>
                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <StatusBadge status={r.status} />
                    </td>
                    <td className="px-5 py-3.5 text-right font-extrabold text-[#DC2626] text-sm whitespace-nowrap">
                      {formatINR(r.amount)}
                    </td>
                    <td className="px-5 py-3.5 text-center">
                      {r.status === 'REQUESTED' || r.status === 'UNDER_REVIEW' ? (
                        <button
                          onClick={() => {
                            setSelectedRefund(r);
                            setShowDecisionModal(true);
                          }}
                          className="px-3 py-1.5 text-xs font-semibold rounded-xl bg-[#6A00F4] hover:bg-[#5400C7] text-white transition shadow-xs"
                        >
                          Review
                        </button>
                      ) : (
                        <span className="text-[11px] font-mono text-[#71718A]">Completed</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create Refund Request Modal */}
      <Modal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        title="Initiate Payment Reversal / Refund"
        maxWidth="max-w-md"
      >
        <form onSubmit={handleCreateRefund} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#17172B] dark:text-slate-200 mb-1">
              Client <span className="text-rose-500">*</span>
            </label>
            <CustomSelect
              value={formData.clientId}
              onChange={(val) => setFormData({ ...formData, clientId: val })}
              placeholder="Select client"
              searchable
              options={clients.map((c) => ({
                value: c.id,
                label: c.companyName ? `${c.companyName} (${c.clientName})` : c.clientName
              }))}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#17172B] dark:text-slate-200 mb-1">
              Linked Payment (Optional)
            </label>
            <CustomSelect
              value={formData.paymentId}
              onChange={(val) => setFormData({ ...formData, paymentId: val })}
              placeholder="Select source transaction"
              searchable
              options={[
                { value: '', label: '-- None / Direct Dispute --' },
                ...payments.map((p) => ({
                  value: p.id,
                  label: `${formatINR(p.amount)} - ${p.paymentType} (${p.transactionRef || p.id.slice(0, 8)})`
                }))
              ]}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#17172B] dark:text-slate-200 mb-1">
              Refund Amount (INR) <span className="text-rose-500">*</span>
            </label>
            <input
              type="number"
              step="0.01"
              required
              placeholder="e.g. 25000"
              value={formData.amount}
              onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
              className="w-full px-3.5 h-[44px] text-xs rounded-xl border border-[#E8E6F0] dark:border-[#262447] bg-[#FAFAFC] dark:bg-[#1A1835] text-[#17172B] dark:text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#17172B] dark:text-slate-200 mb-1">
              Primary Reason <span className="text-rose-500">*</span>
            </label>
            <CustomSelect
              value={formData.reason}
              onChange={(val) => setFormData({ ...formData, reason: val })}
              options={[
                { value: 'Scope Reduction', label: 'Scope Reduction / Milestone cancelled' },
                { value: 'Duplicate Payment', label: 'Duplicate / Excess payment by client' },
                { value: 'Quality Dispute', label: 'Quality Dispute / SLA non-compliance' },
                { value: 'Customer Cancellation', label: 'Customer termination before onboarding' },
                { value: 'Other', label: 'Other' }
              ]}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#17172B] dark:text-slate-200 mb-1">
              Auditable Request Notes
            </label>
            <textarea
              rows={2}
              placeholder="Detailed justification for CEO approval..."
              value={formData.requestedNotes}
              onChange={(e) => setFormData({ ...formData, requestedNotes: e.target.value })}
              className="w-full px-3.5 py-2 text-xs rounded-xl border border-[#E8E6F0] dark:border-[#262447] bg-[#FAFAFC] dark:bg-[#1A1835] text-[#17172B] dark:text-white"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#E8E6F0] dark:border-[#262447]">
            <SecondaryButton type="button" onClick={() => setShowCreateModal(false)}>
              Cancel
            </SecondaryButton>
            <PrimaryButton type="submit" isLoading={submitting}>
              Submit for Approval
            </PrimaryButton>
          </div>
        </form>
      </Modal>

      {/* CEO Decision Modal */}
      <Modal
        isOpen={showDecisionModal}
        onClose={() => setShowDecisionModal(false)}
        title="CEO Review & Authorization"
        maxWidth="max-w-md"
      >
        <form onSubmit={handleDecision} className="space-y-4">
          <div className="p-3.5 rounded-2xl bg-[#FAFAFC] dark:bg-[#101025] border border-[#E8E6F0] dark:border-[#262447]">
            <span className="text-[11px] text-[#71718A] block">Claimed Refund Amount</span>
            <span className="text-xl font-extrabold text-[#DC2626]">
              {formatINR(selectedRefund?.amount || 0)}
            </span>
            <div className="mt-1 text-xs text-[#17172B] dark:text-white font-medium">
              Client: {selectedRefund?.client?.companyName || selectedRefund?.client?.clientName}
            </div>
            <div className="text-[11px] text-[#71718A] mt-0.5">
              Reason: {selectedRefund?.reason}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#17172B] dark:text-slate-200 mb-1">
              Authorization Decision
            </label>
            <CustomSelect
              value={decisionStatus}
              onChange={setDecisionStatus}
              options={[
                { value: 'APPROVED', label: 'Approve Refund Request' },
                { value: 'REJECTED', label: 'Reject / Decline Request' }
              ]}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#17172B] dark:text-slate-200 mb-1">
              Decision Comments
            </label>
            <textarea
              rows={2}
              required
              placeholder="Explanation or disbursement instructions..."
              value={decisionNotes}
              onChange={(e) => setDecisionNotes(e.target.value)}
              className="w-full px-3.5 py-2 text-xs rounded-xl border border-[#E8E6F0] dark:border-[#262447] bg-[#FAFAFC] dark:bg-[#1A1835] text-[#17172B] dark:text-white"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#E8E6F0] dark:border-[#262447]">
            <SecondaryButton type="button" onClick={() => setShowDecisionModal(false)}>
              Cancel
            </SecondaryButton>
            <PrimaryButton type="submit" isLoading={submitting}>
              Confirm Decision
            </PrimaryButton>
          </div>
        </form>
      </Modal>
    </div>
  );
}
