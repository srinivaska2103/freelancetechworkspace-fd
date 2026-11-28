'use client';

import { useState, useEffect } from 'react';
import apiClient from '@/services/api';
import { getActiveAccessToken } from '@/utils/sessionStorageHelper';
import { PageHeader } from '@/components/layout/PageHeader';
import { PrimaryButton, SecondaryButton } from '@/components/common/Buttons';
import { StatCard } from '@/components/common/DisplayElements';
import { CustomSelect } from '@/components/ui/CustomSelect';
import { DatePicker } from '@/components/ui/DatePicker';
import { Modal } from '@/components/modals/Modal';
import { formatINR } from '@/utils';
import {
  CreditCard,
  Plus,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  Download,
  AlertCircle,
  IndianRupee,
  ReceiptText
} from 'lucide-react';

export default function PaymentsPage() {
  const [payments, setPayments] = useState([]);
  const [stats, setStats] = useState({ totalReceived: 0, count: 0, pendingAllocations: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filters
  const [search, setSearch] = useState('');
  const [methodFilter, setMethodFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');

  // Record Payment Modal State
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [clients, setClients] = useState([]);
  const [projects, setProjects] = useState([]);

  // Form
  const [formData, setFormData] = useState({
    clientId: '',
    projectId: '',
    amount: '',
    paymentType: 'ADVANCE',
    paymentMethod: 'BANK_TRANSFER',
    transactionRef: '',
    paymentDate: new Date().toISOString().split('T')[0],
    notes: ''
  });

  const fetchPayments = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await apiClient.get('/finance/payments', {
        params: {
          search: search || undefined,
          paymentMethod: methodFilter || undefined,
          paymentType: typeFilter || undefined
        }
      });

      const list = res.data?.data?.payments || res.data?.data || [];
      setPayments(Array.isArray(list) ? list : []);

      const total = list.reduce((acc, p) => acc + (Number(p.amount) || 0), 0);
      setStats({
        totalReceived: total,
        count: list.length,
        pendingAllocations: list.filter((p) => !p.isAllocated).length
      });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load payments data');
    } finally {
      setLoading(false);
    }
  };

  const fetchMetadata = async () => {
    try {
      const [cRes, pRes] = await Promise.all([
        apiClient.get('/clients?limit=100').catch(() => ({ data: { data: [] } })),
        apiClient.get('/projects?limit=100').catch(() => ({ data: { data: [] } }))
      ]);
      setClients(cRes.data?.data?.clients || cRes.data?.data || []);
      setProjects(pRes.data?.data?.projects || pRes.data?.data || []);
    } catch (err) {
      console.error('Metadata fetch error', err);
    }
  };

  useEffect(() => {
    fetchPayments();
    fetchMetadata();
  }, [methodFilter, typeFilter]);

  const handleCreatePayment = async (e) => {
    e.preventDefault();
    if (!formData.clientId || !formData.amount) {
      alert('Client and Amount are required.');
      return;
    }

    try {
      setSubmitting(true);
      await apiClient.post('/finance/payments', {
        ...formData,
        amount: Number(formData.amount)
      });
      setShowCreateModal(false);
      setFormData({
        clientId: '',
        projectId: '',
        amount: '',
        paymentType: 'ADVANCE',
        paymentMethod: 'BANK_TRANSFER',
        transactionRef: '',
        paymentDate: new Date().toISOString().split('T')[0],
        notes: ''
      });
      fetchPayments();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to record payment');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDownloadReceipt = async (paymentId, paymentNumber) => {
    try {
      const response = await apiClient.get(`/finance/payments/${paymentId}/receipt`, {
        responseType: 'blob'
      });
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `receipt-${paymentNumber || paymentId}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      // Fallback: direct window open with query token
      const token = getActiveAccessToken();
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1';
      window.open(`${apiUrl}/finance/payments/${paymentId}/receipt?token=${encodeURIComponent(token || '')}`, '_blank');
    }
  };

  const filteredPayments = payments.filter((p) => {
    const q = search.toLowerCase();
    const clientName = p.client?.companyName || p.client?.clientName || '';
    const ref = p.transactionRef || '';
    const invoiceNum = p.invoice?.invoiceNumber || '';
    return clientName.toLowerCase().includes(q) || ref.toLowerCase().includes(q) || invoiceNum.toLowerCase().includes(q);
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Finance & Payment Collections"
        description="Record client advances, milestone allocations, non-refundable guardrails, and download receipt PDFs."
        breadcrumbs={[
          { label: 'Finance', href: '/payments' },
          { label: 'Payments' }
        ]}
        actions={
          <PrimaryButton icon={Plus} onClick={() => setShowCreateModal(true)}>
            Record Payment
          </PrimaryButton>
        }
      />

      {/* Stats Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          title="Total Collected"
          value={formatINR(stats.totalReceived)}
          subtext={`${stats.count} processed transactions`}
          icon={IndianRupee}
        />
        <StatCard
          title="Total Transactions"
          value={stats.count}
          subtext="Verified client deposits"
          icon={CreditCard}
        />
        <StatCard
          title="Milestone Allocations"
          value={stats.count - stats.pendingAllocations}
          subtext={`${stats.pendingAllocations} unallocated advances`}
          icon={ReceiptText}
        />
      </div>

      {/* Filter and Search Bar */}
      <div className="p-4 rounded-2xl bg-white dark:bg-[#14132B] border border-[#E8E6F0] dark:border-[#262447] shadow-sm flex flex-col md:flex-row gap-3 items-center justify-between">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-[#71718A] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by client, reference, or invoice..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-xs rounded-xl border border-[#E8E6F0] dark:border-[#262447] bg-[#FAFAFC] dark:bg-[#1A1835] text-[#17172B] dark:text-white placeholder-[#71718A]/60 focus:outline-hidden focus:ring-1 focus:ring-[#6A00F4]"
          />
        </div>

        <div className="flex items-center gap-2.5 w-full md:w-auto">
          <div className="w-40">
            <CustomSelect
              value={methodFilter}
              onChange={setMethodFilter}
              placeholder="All Methods"
              options={[
                { value: '', label: 'All Methods' },
                { value: 'BANK_TRANSFER', label: 'Bank Transfer' },
                { value: 'UPI', label: 'UPI' },
                { value: 'CREDIT_CARD', label: 'Credit Card' },
                { value: 'CASH', label: 'Cash' },
                { value: 'CHEQUE', label: 'Cheque' }
              ]}
            />
          </div>

          <div className="w-40">
            <CustomSelect
              value={typeFilter}
              onChange={setTypeFilter}
              placeholder="All Types"
              options={[
                { value: '', label: 'All Types' },
                { value: 'ADVANCE', label: 'Advance' },
                { value: 'MILESTONE', label: 'Milestone' },
                { value: 'FINAL', label: 'Final' },
                { value: 'RECURRING', label: 'Recurring' }
              ]}
            />
          </div>
        </div>
      </div>

      {/* Payments Table */}
      <div className="overflow-hidden bg-white dark:bg-[#14132B] border border-[#E8E6F0] dark:border-[#262447] rounded-3xl shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-[#17172B] dark:text-slate-200">
            <thead className="bg-[#F7F7FB] dark:bg-[#101025] border-b border-[#E8E6F0] dark:border-[#262447] text-[11px] font-semibold uppercase text-[#71718A] tracking-wider">
              <tr>
                <th className="px-5 py-3.5">Payment Date</th>
                <th className="px-5 py-3.5">Client & Project</th>
                <th className="px-5 py-3.5">Type & Method</th>
                <th className="px-5 py-3.5">Txn Reference</th>
                <th className="px-5 py-3.5 text-right">Amount</th>
                <th className="px-5 py-3.5 text-center">Receipt</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8E6F0]/60 dark:divide-[#262447]/60 font-sans">
              {loading ? (
                <tr>
                  <td colSpan="6" className="py-12 text-center text-[#71718A]">
                    <div className="w-6 h-6 border-2 border-[#6A00F4]/20 border-t-[#6A00F4] rounded-full animate-spin mx-auto mb-2" />
                    <span>Loading payment transactions...</span>
                  </td>
                </tr>
              ) : filteredPayments.length === 0 ? (
                <tr>
                  <td colSpan="6" className="py-12 text-center text-[#71718A]">
                    <CreditCard className="w-8 h-8 text-[#71718A]/40 mx-auto mb-2" />
                    <p className="font-semibold text-sm text-[#17172B] dark:text-white">No payment transactions found</p>
                    <p className="text-xs text-[#71718A] mt-1">Record a client payment to begin tracking collections.</p>
                  </td>
                </tr>
              ) : (
                filteredPayments.map((p) => (
                  <tr key={p.id} className="hover:bg-[#F2EAFE]/40 dark:hover:bg-[#21163B]/50 transition">
                    <td className="px-5 py-3.5 font-medium whitespace-nowrap">
                      {new Date(p.paymentDate || p.createdAt).toLocaleDateString('en-GB', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric'
                      })}
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="font-bold text-[#17172B] dark:text-white">
                        {p.client?.companyName || p.client?.clientName || 'General Client'}
                      </div>
                      <div className="text-[11px] text-[#71718A]">
                        {p.project?.name || 'Unassigned / Direct Advance'}
                      </div>
                    </td>
                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#F2EAFE] text-[#6A00F4] border border-[#E9D5FF] mr-2">
                        {p.paymentType}
                      </span>
                      <span className="text-[11px] text-[#71718A] font-medium">
                        {p.paymentMethod?.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 font-mono text-[11px] text-[#71718A] whitespace-nowrap">
                      {p.transactionRef || 'N/A'}
                    </td>
                    <td className="px-5 py-3.5 text-right font-extrabold text-[#15803D] text-sm whitespace-nowrap">
                      {formatINR(p.amount)}
                    </td>
                    <td className="px-5 py-3.5 text-center">
                      <button
                        type="button"
                        onClick={() => handleDownloadReceipt(p.id, p.paymentNumber)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold rounded-xl bg-[#FAFAFC] dark:bg-[#1A1835] border border-[#E8E6F0] dark:border-[#262447] text-[#6A00F4] hover:bg-[#F2EAFE] transition"
                      >
                        <Download className="w-3.5 h-3.5" />
                        PDF
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Record Payment Modal */}
      <Modal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        title="Record Client Payment Collection"
        maxWidth="max-w-md"
      >
        <form onSubmit={handleCreatePayment} className="space-y-4">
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
              Project (Optional)
            </label>
            <CustomSelect
              value={formData.projectId}
              onChange={(val) => setFormData({ ...formData, projectId: val })}
              placeholder="Select project"
              searchable
              options={[
                { value: '', label: '-- None / Direct Advance --' },
                ...projects.map((pr) => ({ value: pr.id, label: pr.name }))
              ]}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#17172B] dark:text-slate-200 mb-1">
                Amount (INR) <span className="text-rose-500">*</span>
              </label>
              <input
                type="number"
                step="0.01"
                required
                placeholder="e.g. 50000"
                value={formData.amount}
                onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                className="w-full px-3.5 h-[44px] text-xs rounded-xl border border-[#E8E6F0] dark:border-[#262447] bg-[#FAFAFC] dark:bg-[#1A1835] text-[#17172B] dark:text-white"
              />
            </div>
            <div>
              <DatePicker
                label="Payment Date"
                value={formData.paymentDate}
                onChange={(val) => setFormData({ ...formData, paymentDate: val })}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#17172B] dark:text-slate-200 mb-1">
                Payment Type
              </label>
              <CustomSelect
                value={formData.paymentType}
                onChange={(val) => setFormData({ ...formData, paymentType: val })}
                options={[
                  { value: 'ADVANCE', label: 'Advance' },
                  { value: 'MILESTONE', label: 'Milestone' },
                  { value: 'FINAL', label: 'Final Settlement' },
                  { value: 'RECURRING', label: 'Recurring' }
                ]}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#17172B] dark:text-slate-200 mb-1">
                Payment Method
              </label>
              <CustomSelect
                value={formData.paymentMethod}
                onChange={(val) => setFormData({ ...formData, paymentMethod: val })}
                options={[
                  { value: 'BANK_TRANSFER', label: 'Bank Transfer' },
                  { value: 'UPI', label: 'UPI' },
                  { value: 'CREDIT_CARD', label: 'Credit Card' },
                  { value: 'CHEQUE', label: 'Cheque' },
                  { value: 'CASH', label: 'Cash' }
                ]}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#17172B] dark:text-slate-200 mb-1">
              Transaction Reference / UTR
            </label>
            <input
              type="text"
              placeholder="e.g. UTR-98214812"
              value={formData.transactionRef}
              onChange={(e) => setFormData({ ...formData, transactionRef: e.target.value })}
              className="w-full px-3.5 h-[44px] text-xs rounded-xl border border-[#E8E6F0] dark:border-[#262447] bg-[#FAFAFC] dark:bg-[#1A1835] text-[#17172B] dark:text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#17172B] dark:text-slate-200 mb-1">
              Internal Notes
            </label>
            <textarea
              rows={2}
              placeholder="Add optional payment details or allocation notes..."
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              className="w-full px-3.5 py-2 text-xs rounded-xl border border-[#E8E6F0] dark:border-[#262447] bg-[#FAFAFC] dark:bg-[#1A1835] text-[#17172B] dark:text-white"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#E8E6F0] dark:border-[#262447]">
            <SecondaryButton type="button" onClick={() => setShowCreateModal(false)}>
              Cancel
            </SecondaryButton>
            <PrimaryButton type="submit" isLoading={submitting}>
              Confirm & Save Payment
            </PrimaryButton>
          </div>
        </form>
      </Modal>
    </div>
  );
}
