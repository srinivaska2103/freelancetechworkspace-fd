'use client';

import { useState } from 'react';
import { useCrm } from '@/features/crm/hooks/useCrm';
import {
  Target,
  Plus,
  Search,
  Filter,
  RefreshCw,
  Phone,
  Mail,
  Building,
  User,
  ArrowRight,
  TrendingUp,
  UserCheck,
  CheckCircle2,
  Calendar,
  IndianRupee
} from 'lucide-react';
import { formatCurrency, formatDate } from '@/utils';
import { Modal } from '@/components/modals/Modal';
import { CustomSelect } from '@/components/ui/CustomSelect';
import { DatePicker } from '@/components/ui/DatePicker';

const LEAD_STATUSES = ['NEW', 'CONTACTED', 'QUALIFIED', 'PROPOSAL_SENT', 'WON', 'LOST'];
const LEAD_SOURCES = ['Website', 'Referral', 'LinkedIn', 'Cold Call', 'Google Ads', 'Email Campaign', 'Event'];

export default function LeadsPage() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [sourceFilter, setSourceFilter] = useState('');
  const [page, setPage] = useState(1);

  // Modals state
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isConvertModalOpen, setIsConvertModalOpen] = useState(false);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [selectedLead, setSelectedLead] = useState(null);

  // New Lead Form state
  const [formData, setFormData] = useState({
    title: '',
    companyName: '',
    contactName: '',
    email: '',
    phone: '',
    alternatePhone: '',
    source: 'Website',
    estimatedValue: '',
    notes: '',
    followUpDate: '',
    assignedToId: ''
  });

  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');

  const {
    leads,
    leadPagination,
    isLeadsLoading,
    refetchLeads,
    createLead,
    isCreatingLead,
    updateLead,
    convertLead,
    isConvertingLead,
    employees
  } = useCrm({
    leadParams: {
      page,
      limit: 15,
      search: search || undefined,
      status: statusFilter || undefined,
      source: sourceFilter || undefined
    },
    enableEmployees: true
  });

  // Handle Form Change
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // Submit New Lead
  const handleCreateLead = async (e) => {
    e.preventDefault();
    setFormError('');
    setFormSuccess('');

    if (!formData.title || !formData.contactName || !formData.email) {
      setFormError('Title, contact person, and email are required.');
      return;
    }

    try {
      await createLead({
        ...formData,
        estimatedValue: formData.estimatedValue ? parseFloat(formData.estimatedValue) : undefined,
        assignedToId: formData.assignedToId || undefined,
        followUpDate: formData.followUpDate ? new Date(formData.followUpDate).toISOString() : undefined
      });
      setFormSuccess('Lead successfully registered!');
      setTimeout(() => {
        setIsCreateModalOpen(false);
        setFormSuccess('');
        setFormData({
          title: '',
          companyName: '',
          contactName: '',
          email: '',
          phone: '',
          alternatePhone: '',
          source: 'Website',
          estimatedValue: '',
          notes: '',
          followUpDate: '',
          assignedToId: ''
        });
      }, 1000);
    } catch (err) {
      setFormError(err.response?.data?.message || err.message || 'Failed to create lead.');
    }
  };

  // Quick Status Update
  const handleStatusChange = async (leadId, newStatus) => {
    try {
      await updateLead({ id: leadId, data: { status: newStatus } });
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update status');
    }
  };

  // Handle Convert Lead into Client
  const handleConvertLead = async () => {
    if (!selectedLead) return;
    try {
      await convertLead({
        id: selectedLead.id,
        clientData: {
          companyName: selectedLead.companyName || selectedLead.contactName,
          email: selectedLead.email,
          phone: selectedLead.phone
        }
      });
      alert(`Lead "${selectedLead.title}" converted into active Client!`);
      setIsConvertModalOpen(false);
      setSelectedLead(null);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to convert lead.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Lead Management &amp; Sales Funnel
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Capture, qualify, and convert sales prospects into paying enterprise clients.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => refetchLeads()}
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-50 shadow-2xs transition"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLeadsLoading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>

          <button
            onClick={() => setIsCreateModalOpen(true)}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl bg-[#6A00F4] text-white hover:bg-[#5400C7] shadow-sm transition"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Create Lead</span>
          </button>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xs flex flex-col md:flex-row items-center justify-between gap-3">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search leads by title, contact, company..."
            className="w-full pl-10 pr-4 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#6A00F4] transition"
          />
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto">
          {/* Status Filter */}
          <CustomSelect
            value={statusFilter}
            onChange={(val) => {
              setStatusFilter(val);
              setPage(1);
            }}
            placeholder="All Statuses"
            className="w-36"
            options={[
              { value: '', label: 'All Statuses' },
              ...LEAD_STATUSES.map((st) => ({ value: st, label: st }))
            ]}
          />

          {/* Source Filter */}
          <CustomSelect
            value={sourceFilter}
            onChange={(val) => {
              setSourceFilter(val);
              setPage(1);
            }}
            placeholder="All Sources"
            className="w-36"
            options={[
              { value: '', label: 'All Sources' },
              ...LEAD_SOURCES.map((src) => ({ value: src, label: src }))
            ]}
          />
        </div>
      </div>

      {/* Leads Table */}
      <div className="w-full overflow-hidden bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-600 dark:text-slate-300">
            <thead className="bg-slate-50 dark:bg-slate-950/60 border-b border-slate-200 dark:border-slate-800 text-[11px] font-semibold uppercase text-slate-500 tracking-wider">
              <tr>
                <th className="px-5 py-3.5">Lead Info</th>
                <th className="px-5 py-3.5">Contact Person</th>
                <th className="px-5 py-3.5">Source &amp; Value</th>
                <th className="px-5 py-3.5">Assigned To</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5">Next Follow-up</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
              {isLeadsLoading ? (
                <tr>
                  <td colSpan={7} className="px-5 py-12 text-center text-slate-400">
                    Loading sales leads from database...
                  </td>
                </tr>
              ) : leads.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-12 text-center text-slate-400">
                    No leads found matching current filters.
                  </td>
                </tr>
              ) : (
                leads.map((lead) => (
                  <tr key={lead.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition">
                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <div className="font-semibold text-slate-900 dark:text-white">{lead.title}</div>
                      <div className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5">
                        <Building className="w-3 h-3" />
                        <span>{lead.companyName || 'Individual / SMB'}</span>
                      </div>
                    </td>

                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <div className="font-medium text-slate-800 dark:text-slate-200">{lead.contactName}</div>
                      <div className="text-[11px] text-slate-400 flex items-center gap-1.5 mt-0.5">
                        <span>{lead.email}</span>
                        {lead.phone && <span>&bull; {lead.phone}</span>}
                      </div>
                    </td>

                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <div className="text-slate-700 dark:text-slate-300 font-medium">
                        {lead.estimatedValue ? formatCurrency(lead.estimatedValue) : 'Not specified'}
                      </div>
                      <div className="text-[11px] text-slate-400">{lead.source || 'Direct'}</div>
                    </td>

                    <td className="px-5 py-3.5 whitespace-nowrap">
                      {lead.assignedTo?.user ? (
                        <div className="flex items-center gap-1.5">
                          <div className="w-5 h-5 rounded-full bg-blue-100 text-[#5400C7] font-bold text-[10px] flex items-center justify-center">
                            {lead.assignedTo.user.firstName?.[0]}
                          </div>
                          <span className="text-xs">
                            {lead.assignedTo.user.firstName} {lead.assignedTo.user.lastName}
                          </span>
                        </div>
                      ) : (
                        <span className="text-slate-400 italic text-[11px]">Unassigned</span>
                      )}
                    </td>

                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <div className="w-36">
                        <CustomSelect
                          value={lead.status}
                          onChange={(val) => handleStatusChange(lead.id, val)}
                          options={LEAD_STATUSES.map((st) => ({
                            value: st,
                            label: st
                          }))}
                          className="text-[11px]"
                        />
                      </div>
                    </td>

                    <td className="px-5 py-3.5 whitespace-nowrap">
                      {lead.followUpDate ? (
                        <div className="flex items-center gap-1 text-[11px] text-slate-600 dark:text-slate-400">
                          <Calendar className="w-3.5 h-3.5 text-purple-600" />
                          <span>{formatDate(lead.followUpDate)}</span>
                        </div>
                      ) : (
                        <span className="text-slate-400 text-[11px]">&mdash;</span>
                      )}
                    </td>

                    <td className="px-5 py-3.5 whitespace-nowrap text-right space-x-2">
                      {lead.convertedClientId ? (
                        <span className="text-[11px] text-emerald-600 font-semibold px-2 py-0.5 rounded bg-emerald-50 border border-emerald-200">
                          Converted Client
                        </span>
                      ) : (
                        <button
                          onClick={() => {
                            setSelectedLead(lead);
                            setIsConvertModalOpen(true);
                          }}
                          className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white shadow-2xs transition"
                          title="Convert to Client"
                        >
                          Convert
                        </button>
                      )}

                      <button
                        onClick={() => {
                          setSelectedLead(lead);
                          setIsDetailModalOpen(true);
                        }}
                        className="px-2.5 py-1 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 transition"
                      >
                        Details
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Bar */}
        {leadPagination?.totalPages > 1 && (
          <div className="px-5 py-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500">
            <span>
              Showing page {leadPagination.page} of {leadPagination.totalPages} ({leadPagination.total} total leads)
            </span>
            <div className="flex items-center gap-1">
              <button
                disabled={page <= 1}
                onClick={() => setPage(page - 1)}
                className="px-2.5 py-1 rounded border border-slate-200 disabled:opacity-40"
              >
                Prev
              </button>
              <button
                disabled={page >= leadPagination.totalPages}
                onClick={() => setPage(page + 1)}
                className="px-2.5 py-1 rounded border border-slate-200 disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* CREATE LEAD MODAL */}
      <Modal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        title="Create New Sales Lead"
        maxWidth="max-w-xl"
      >
        <form onSubmit={handleCreateLead} className="space-y-4 text-xs">
          {formError && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 font-medium">
              {formError}
            </div>
          )}
          {formSuccess && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 font-medium">
              {formSuccess}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="font-semibold text-slate-700 dark:text-slate-300">Lead Title / Requirement *</label>
              <input
                type="text"
                name="title"
                required
                value={formData.title}
                onChange={handleChange}
                placeholder="e.g. Enterprise Cloud ERP Migration"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-[#6A00F4]"
              />
            </div>

            <div className="space-y-1">
              <label className="font-semibold text-slate-700 dark:text-slate-300">Company Name</label>
              <input
                type="text"
                name="companyName"
                value={formData.companyName}
                onChange={handleChange}
                placeholder="e.g. Acme Global Logistics"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-[#6A00F4]"
              />
            </div>

            <div className="space-y-1">
              <label className="font-semibold text-slate-700 dark:text-slate-300">Contact Person Name *</label>
              <input
                type="text"
                name="contactName"
                required
                value={formData.contactName}
                onChange={handleChange}
                placeholder="e.g. John Doe"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-[#6A00F4]"
              />
            </div>

            <div className="space-y-1">
              <label className="font-semibold text-slate-700 dark:text-slate-300">Email Address *</label>
              <input
                type="email"
                name="email"
                required
                value={formData.email}
                onChange={handleChange}
                placeholder="john@example.com"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-[#6A00F4]"
              />
            </div>

            <div className="space-y-1">
              <label className="font-semibold text-slate-700 dark:text-slate-300">Phone Number</label>
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                placeholder="+91 98765 43210"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-[#6A00F4]"
              />
            </div>

            <CustomSelect
              label="Lead Source"
              value={formData.source}
              onChange={(val) => setFormData({ ...formData, source: val })}
              options={LEAD_SOURCES.map((src) => ({ value: src, label: src }))}
            />

            <div className="space-y-1">
              <label className="font-semibold text-slate-700 dark:text-slate-300">Estimated Budget (INR)</label>
              <input
                type="number"
                name="estimatedValue"
                value={formData.estimatedValue}
                onChange={handleChange}
                placeholder="250000"
                className="w-full px-3.5 h-[42px] text-xs rounded-xl border border-slate-200/90 bg-white focus:outline-hidden focus:ring-2 focus:ring-[#6A00F4]"
              />
            </div>

            <DatePicker
              label="Next Follow-up Date"
              value={formData.followUpDate}
              onChange={(val) => setFormData({ ...formData, followUpDate: val })}
            />

            <div className="sm:col-span-2">
              <CustomSelect
                label="Assign to Sales Employee"
                searchable
                value={formData.assignedToId}
                onChange={(val) => setFormData({ ...formData, assignedToId: val })}
                placeholder="-- Choose Employee --"
                options={[
                  { value: '', label: '-- Choose Employee --' },
                  ...employees.map((emp) => ({
                    value: emp.id,
                    label: `${emp.user?.firstName || ''} ${emp.user?.lastName || ''} (${emp.employeeCode || 'EMP'})`
                  }))
                ]}
              />
            </div>

            <div className="space-y-1 sm:col-span-2">
              <label className="font-semibold text-slate-700 dark:text-slate-300">Notes &amp; Requirements</label>
              <textarea
                name="notes"
                rows={3}
                value={formData.notes}
                onChange={handleChange}
                placeholder="Client requirements, timeline expectations, budget constraints..."
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-[#6A00F4]"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setIsCreateModalOpen(false)}
              className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isCreatingLead}
              className="px-5 py-2 rounded-xl bg-[#6A00F4] text-white font-semibold hover:bg-[#5400C7] shadow-sm disabled:opacity-50"
            >
              {isCreatingLead ? 'Creating Lead...' : 'Register Lead'}
            </button>
          </div>
        </form>
      </Modal>

      {/* CONVERT LEAD CONFIRMATION MODAL */}
      <Modal
        isOpen={isConvertModalOpen}
        onClose={() => setIsConvertModalOpen(false)}
        title="Convert Lead into Client"
        maxWidth="max-w-md"
      >
        <div className="space-y-4 text-xs">
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
            Converting lead <strong>"{selectedLead?.title}"</strong> will automatically:
          </p>
          <ul className="list-disc pl-5 space-y-1 text-slate-500">
            <li>Generate a unique enterprise Client Code (`CLI-XXXX`).</li>
            <li>Create an active Client record in PostgreSQL.</li>
            <li>Add <strong>{selectedLead?.contactName}</strong> as the primary contact.</li>
            <li>Initialize the 5-step Client Onboarding pipeline.</li>
            <li>Set this lead status to <strong>WON</strong>.</li>
          </ul>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setIsConvertModalOpen(false)}
              className="px-3.5 py-1.5 rounded-xl border border-slate-200"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={isConvertingLead}
              onClick={handleConvertLead}
              className="px-4 py-1.5 rounded-xl bg-emerald-600 text-white font-semibold hover:bg-emerald-700 disabled:opacity-50"
            >
              {isConvertingLead ? 'Converting...' : 'Confirm & Convert'}
            </button>
          </div>
        </div>
      </Modal>

      {/* LEAD DETAILS MODAL */}
      <Modal
        isOpen={isDetailModalOpen}
        onClose={() => setIsDetailModalOpen(false)}
        title="Lead Overview"
        maxWidth="max-w-lg"
      >
        {selectedLead && (
          <div className="space-y-3 text-xs">
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 space-y-1.5">
              <div className="text-sm font-bold text-slate-900 dark:text-white">{selectedLead.title}</div>
              <div className="text-slate-500 font-medium">Company: {selectedLead.companyName || 'N/A'}</div>
            </div>

            <div className="grid grid-cols-2 gap-2 text-slate-600 dark:text-slate-300">
              <div><strong>Contact:</strong> {selectedLead.contactName}</div>
              <div><strong>Email:</strong> {selectedLead.email}</div>
              <div><strong>Phone:</strong> {selectedLead.phone || 'N/A'}</div>
              <div><strong>Source:</strong> {selectedLead.source}</div>
              <div><strong>Budget:</strong> {selectedLead.estimatedValue ? formatCurrency(selectedLead.estimatedValue) : 'N/A'}</div>
              <div><strong>Status:</strong> {selectedLead.status}</div>
              <div className="col-span-2">
                <strong>Follow-up Date:</strong> {selectedLead.followUpDate ? formatDate(selectedLead.followUpDate) : 'Not scheduled'}
              </div>
            </div>

            {selectedLead.notes && (
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800">
                <span className="font-semibold block mb-1">Notes:</span>
                <p className="text-slate-500">{selectedLead.notes}</p>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}

