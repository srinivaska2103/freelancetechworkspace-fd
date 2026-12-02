'use client';

import { useState } from 'react';
import { useCrm } from '@/features/crm/hooks/useCrm';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Users,
  Plus,
  Search,
  Filter,
  RefreshCw,
  Building2,
  Mail,
  Phone,
  ArrowRight,
  ExternalLink,
  ShieldCheck,
  FileText,
  Trash2,
  AlertTriangle,
  Pencil
} from 'lucide-react';
import { formatCurrency, formatDate } from '@/utils';
import { Modal } from '@/components/modals/Modal';
import { CustomSelect } from '@/components/ui/CustomSelect';
import { extractCompanySlugFromPath } from '@/utils/companyHelper';

const CLIENT_STATUSES = ['LEAD', 'PROSPECT', 'ACTIVE', 'COMPLETED', 'INACTIVE'];

export default function AllClientsPage() {
  const pathname = usePathname();
  const companySlug = extractCompanySlugFromPath(pathname);
  const isCeo = pathname?.includes('/ceo');
  const isAdmin = pathname?.includes('/admin');
  const isFinance = pathname?.includes('/finance');
  const isPm = pathname?.includes('/project-manager');
  const isHr = pathname?.includes('/hr');
  const isTeamLeader = pathname?.includes('/team-leader');

  const roleBase = isCeo
    ? 'ceo'
    : isAdmin
    ? 'admin'
    : isFinance
    ? 'finance'
    : isPm
    ? 'project-manager'
    : isHr
    ? 'hr'
    : isTeamLeader
    ? 'team-leader'
    : 'crm';

  const getClientProfileUrl = (id) => (companySlug ? `/${companySlug}/${roleBase}/clients/${id}` : `/${roleBase}/clients/${id}`);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);

  // Modal State
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [clientToDelete, setClientToDelete] = useState(null);
  const [deleteError, setDeleteError] = useState('');
  const [deleteSuccess, setDeleteSuccess] = useState('');
  const [clientToEdit, setClientToEdit] = useState(null);
  const [editFormData, setEditFormData] = useState({
    companyName: '',
    email: '',
    phone: '',
    website: '',
    taxNumber: '',
    city: '',
    address: '',
    status: 'ACTIVE'
  });
  const [editError, setEditError] = useState('');
  const [formData, setFormData] = useState({
    companyName: '',
    email: '',
    phone: '',
    alternatePhone: '',
    website: '',
    taxNumber: '',
    address: '',
    city: '',
    state: '',
    country: 'India',
    postalCode: '',
    status: 'ACTIVE',
    notes: '',
    primaryContact: {
      name: '',
      email: '',
      phone: '',
      designation: 'Managing Director'
    }
  });

  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');

  const {
    clients,
    clientPagination,
    isClientsLoading,
    refetchClients,
    createClient,
    isCreatingClient,
    updateClient,
    isUpdatingClient,
    deleteClient,
    isDeletingClient
  } = useCrm({
    clientParams: {
      page,
      limit: 15,
      search: search || undefined,
      status: statusFilter || undefined
    }
  });

  // Calculate statistics from real data
  const totalClients = clientPagination?.total || clients.length;
  const activeClients = clients.filter((c) => c.status === 'ACTIVE').length;
  const now = new Date();
  const newThisMonth = clients.filter((c) => {
    const d = new Date(c.createdAt);
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  }).length;
  const inactiveClients = clients.filter((c) => c.status === 'INACTIVE').length;

  const handleFormChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleContactChange = (e) => {
    setFormData({
      ...formData,
      primaryContact: { ...formData.primaryContact, [e.target.name]: e.target.value }
    });
  };

  const handleCreateClient = async (e) => {
    e.preventDefault();
    setFormError('');
    setFormSuccess('');

    if (!formData.companyName) {
      setFormError('Company name is required.');
      return;
    }

    try {
      await createClient({
        ...formData,
        primaryContact: formData.primaryContact.name ? formData.primaryContact : undefined
      });
      setFormSuccess('Client registered successfully in PostgreSQL!');
      setTimeout(() => {
        setIsAddModalOpen(false);
        setFormSuccess('');
        setFormData({
          companyName: '',
          email: '',
          phone: '',
          alternatePhone: '',
          website: '',
          taxNumber: '',
          address: '',
          city: '',
          state: '',
          country: 'India',
          postalCode: '',
          status: 'ACTIVE',
          notes: '',
          primaryContact: { name: '', email: '', phone: '', designation: 'Managing Director' }
        });
      }, 1000);
    } catch (err) {
      setFormError(err.response?.data?.message || err.message || 'Failed to register client.');
    }
  };

  const canDelete = isCeo || isAdmin || isPm || isHr;
  const canEdit = isCeo || isAdmin || isPm || isHr;

  const handleOpenEditClient = (client) => {
    setClientToEdit(client);
    setEditError('');
    setEditFormData({
      companyName: client.companyName || '',
      email: client.email || '',
      phone: client.phone || '',
      website: client.website || '',
      taxNumber: client.taxNumber || '',
      city: client.city || '',
      address: client.address || '',
      status: client.status || 'ACTIVE'
    });
  };

  const handleUpdateClient = async (e) => {
    e.preventDefault();
    if (!clientToEdit) return;
    if (!editFormData.companyName.trim()) {
      setEditError('Company name is required.');
      return;
    }
    setEditError('');
    try {
      await updateClient({
        id: clientToEdit.id,
        data: {
          ...editFormData,
          companyName: editFormData.companyName.trim(),
          email: editFormData.email?.trim() || null
        }
      });
      setClientToEdit(null);
      refetchClients();
    } catch (err) {
      setEditError(err.response?.data?.message || err.message || 'Failed to update client.');
    }
  };

  const handleDeleteClient = async () => {
    if (!clientToDelete) return;
    setDeleteError('');
    try {
      await deleteClient(clientToDelete.id);
      setDeleteSuccess(`Client "${clientToDelete.companyName}" was successfully deleted.`);
      setTimeout(() => {
        setClientToDelete(null);
        setDeleteSuccess('');
      }, 900);
    } catch (err) {
      setDeleteError(err.response?.data?.message || err.message || 'Failed to delete client.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Client CRM &amp; Enterprise Accounts
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Manage enterprise clients, financial ledgers, active contracts, and documents.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => refetchClients()}
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-50 shadow-2xs transition"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isClientsLoading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>

          {!isFinance && (
            <button
              onClick={() => setIsAddModalOpen(true)}
              className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl bg-[#6A00F4] text-white hover:bg-[#5400C7] shadow-sm transition"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Client</span>
            </button>
          )}
        </div>
      </div>

      {/* 4 Summary Stat Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xs">
          <span className="text-xs font-semibold text-slate-500">Total Clients</span>
          <div className="text-2xl font-bold font-mono text-slate-900 dark:text-white mt-1">{totalClients}</div>
          <span className="text-[10px] text-slate-400">Total enterprise records</span>
        </div>
        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xs">
          <span className="text-xs font-semibold text-slate-500">Active Clients</span>
          <div className="text-2xl font-bold font-mono text-emerald-600 mt-1">{activeClients}</div>
          <span className="text-[10px] text-slate-400">Active contractual status</span>
        </div>
        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xs">
          <span className="text-xs font-semibold text-slate-500">New This Month</span>
          <div className="text-2xl font-bold font-mono text-[#6A00F4] mt-1">{newThisMonth}</div>
          <span className="text-[10px] text-slate-400">First recorded this month</span>
        </div>
        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xs">
          <span className="text-xs font-semibold text-slate-500">Inactive / On-Hold</span>
          <div className="text-2xl font-bold font-mono text-slate-500 mt-1">{inactiveClients}</div>
          <span className="text-[10px] text-slate-400">Dormant accounts</span>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xs flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search by company, client code, email..."
            className="w-full pl-10 pr-4 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#6A00F4] transition"
          />
        </div>

        <div className="w-48">
          <CustomSelect
            value={statusFilter}
            onChange={(val) => {
              setStatusFilter(val);
              setPage(1);
            }}
            options={[
              { value: '', label: 'All Client Statuses' },
              ...CLIENT_STATUSES.map((st) => ({
                value: st,
                label: st
              }))
            ]}
            placeholder="All Client Statuses"
          />
        </div>
      </div>

      {/* Clients Table */}
      <div className="w-full overflow-hidden bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-600 dark:text-slate-300">
            <thead className="bg-slate-50 dark:bg-slate-950/60 border-b border-slate-200 dark:border-slate-800 text-[11px] font-semibold uppercase text-slate-500 tracking-wider">
              <tr>
                <th className="px-5 py-3.5">Client &amp; Code</th>
                <th className="px-5 py-3.5">Primary Contact</th>
                <th className="px-5 py-3.5">Location</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5">Registered Date</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
              {isClientsLoading ? (
                <tr>
                  <td colSpan={6} className="px-5 py-12 text-center text-slate-400">
                    Loading clients from database...
                  </td>
                </tr>
              ) : clients.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-12 text-center text-slate-400">
                    No clients found. Click "Add Client" to register an enterprise account.
                  </td>
                </tr>
              ) : (
                clients.map((client) => {
                  const primary = client.contacts?.find((c) => c.isPrimary) || client.contacts?.[0];
                  return (
                    <tr key={client.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition">
                      <td className="px-5 py-3.5 whitespace-nowrap">
                        <Link
                          href={getClientProfileUrl(client.id)}
                          className="font-semibold text-slate-900 dark:text-white hover:text-[#6A00F4] transition"
                        >
                          {client.companyName}
                        </Link>
                        <div className="text-[11px] font-mono text-[#6A00F4] mt-0.5">{client.clientCode}</div>
                      </td>

                      <td className="px-5 py-3.5 whitespace-nowrap">
                        <div className="font-medium text-slate-800 dark:text-slate-200">
                          {primary?.name || client.contactPerson || 'Unassigned'}
                        </div>
                        <div className="text-[11px] text-slate-400 flex items-center gap-1.5 mt-0.5">
                          <span>{client.email}</span>
                          {client.phone && <span>&bull; {client.phone}</span>}
                        </div>
                      </td>

                      <td className="px-5 py-3.5 whitespace-nowrap">
                        <div className="text-slate-700 dark:text-slate-300">
                          {client.city ? `${client.city}, ${client.country || 'India'}` : client.country || 'India'}
                        </div>
                        {client.taxNumber && <div className="text-[10px] text-slate-400 font-mono">GST: {client.taxNumber}</div>}
                      </td>

                      <td className="px-5 py-3.5 whitespace-nowrap">
                        <span
                          className={`text-[10px] font-bold font-mono px-2 py-0.5 rounded-full border ${
                            client.status === 'ACTIVE'
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : client.status === 'COMPLETED'
                              ? 'bg-[#F2EAFE] text-[#5400C7] border-[#E9D5FF]'
                              : 'bg-slate-100 text-slate-700 border-slate-200'
                          }`}
                        >
                          {client.status}
                        </span>
                      </td>

                      <td className="px-5 py-3.5 whitespace-nowrap text-slate-500 font-mono text-[11px]">
                        {formatDate(client.createdAt)}
                      </td>

                      <td className="px-5 py-3.5 whitespace-nowrap text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <Link
                            href={getClientProfileUrl(client.id)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:bg-[#6A00F4] hover:text-white transition"
                          >
                            <span>Profile</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </Link>
                          {canEdit && (
                            <button
                              onClick={() => handleOpenEditClient(client)}
                              title="Edit Client"
                              className="p-1.5 text-slate-400 hover:text-[#6A00F4] hover:bg-purple-50 dark:hover:bg-purple-950/40 rounded-xl transition"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                          )}
                          {canDelete && (
                            <button
                              onClick={() => {
                                setClientToDelete(client);
                                setDeleteError('');
                                setDeleteSuccess('');
                              }}
                              title="Delete Client"
                              className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-xl transition"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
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

        {/* Pagination Bar */}
        {clientPagination?.totalPages > 1 && (
          <div className="px-5 py-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500">
            <span>
              Showing page {clientPagination.page} of {clientPagination.totalPages} ({clientPagination.total} total clients)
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
                disabled={page >= clientPagination.totalPages}
                onClick={() => setPage(page + 1)}
                className="px-2.5 py-1 rounded border border-slate-200 disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ADD CLIENT MODAL */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Register New Enterprise Client"
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleCreateClient} className="space-y-4 text-xs">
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
              <label className="font-semibold text-slate-700 dark:text-slate-300">Company Name *</label>
              <input
                type="text"
                name="companyName"
                required
                value={formData.companyName}
                onChange={handleFormChange}
                placeholder="e.g. Nexus Technologies Ltd"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-[#6A00F4]"
              />
            </div>

            <div className="space-y-1">
              <label className="font-semibold text-slate-700 dark:text-slate-300">Official Email</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleFormChange}
                placeholder="contact@nexus.com (optional)"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-[#6A00F4]"
              />
            </div>

            <div className="space-y-1">
              <label className="font-semibold text-slate-700 dark:text-slate-300">Phone Number</label>
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleFormChange}
                placeholder="+91 80 1234 5678"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-[#6A00F4]"
              />
            </div>

            <div className="space-y-1">
              <label className="font-semibold text-slate-700 dark:text-slate-300">Website</label>
              <input
                type="url"
                name="website"
                value={formData.website}
                onChange={handleFormChange}
                placeholder="https://nexus.com"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-[#6A00F4]"
              />
            </div>

            <div className="space-y-1">
              <label className="font-semibold text-slate-700 dark:text-slate-300">Tax / GST Number</label>
              <input
                type="text"
                name="taxNumber"
                value={formData.taxNumber}
                onChange={handleFormChange}
                placeholder="29AAAAA0000A1Z5"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-[#6A00F4] font-mono uppercase"
              />
            </div>

            <div className="space-y-1">
              <label className="font-semibold text-slate-700 dark:text-slate-300">City</label>
              <input
                type="text"
                name="city"
                value={formData.city}
                onChange={handleFormChange}
                placeholder="Bangalore"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-[#6A00F4]"
              />
            </div>

            <div className="space-y-1 sm:col-span-2">
              <label className="font-semibold text-slate-700 dark:text-slate-300">Billing Street Address</label>
              <input
                type="text"
                name="address"
                value={formData.address}
                onChange={handleFormChange}
                placeholder="Tower B, Prestige Tech Park"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-[#6A00F4]"
              />
            </div>

            <div className="sm:col-span-2 pt-2 border-t border-slate-100 dark:border-slate-800 font-semibold text-slate-900 dark:text-white">
              Primary Contact Person (Optional)
            </div>

            <div className="space-y-1">
              <label className="font-semibold text-slate-700 dark:text-slate-300">Contact Name</label>
              <input
                type="text"
                name="name"
                value={formData.primaryContact.name}
                onChange={handleContactChange}
                placeholder="Sarah Connor"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-[#6A00F4]"
              />
            </div>

            <div className="space-y-1">
              <label className="font-semibold text-slate-700 dark:text-slate-300">Contact Email</label>
              <input
                type="email"
                name="email"
                value={formData.primaryContact.email}
                onChange={handleContactChange}
                placeholder="sarah@nexus.com"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-[#6A00F4]"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setIsAddModalOpen(false)}
              className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isCreatingClient}
              className="px-5 py-2 rounded-xl bg-[#6A00F4] text-white font-semibold hover:bg-[#5400C7] shadow-sm disabled:opacity-50"
            >
              {isCreatingClient ? 'Registering...' : 'Register Client'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Edit Client Modal */}
      <Modal
        isOpen={!!clientToEdit}
        onClose={() => !isUpdatingClient && setClientToEdit(null)}
        title={`Edit Client – ${clientToEdit?.clientCode || ''}`}
        maxWidth="max-w-xl"
      >
        <form onSubmit={handleUpdateClient} className="space-y-4 text-xs">
          {editError && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 font-medium">
              {editError}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="font-semibold text-slate-700 dark:text-slate-300">Company Name *</label>
              <input
                type="text"
                required
                value={editFormData.companyName}
                onChange={(e) => setEditFormData({ ...editFormData, companyName: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-[#6A00F4]"
              />
            </div>

            <div className="space-y-1">
              <label className="font-semibold text-slate-700 dark:text-slate-300">Official Email</label>
              <input
                type="email"
                value={editFormData.email}
                onChange={(e) => setEditFormData({ ...editFormData, email: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-[#6A00F4]"
              />
            </div>

            <div className="space-y-1">
              <label className="font-semibold text-slate-700 dark:text-slate-300">Phone Number</label>
              <input
                type="text"
                value={editFormData.phone}
                onChange={(e) => setEditFormData({ ...editFormData, phone: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-[#6A00F4]"
              />
            </div>

            <div className="space-y-1">
              <label className="font-semibold text-slate-700 dark:text-slate-300">Status</label>
              <CustomSelect
                value={editFormData.status}
                onChange={(val) => setEditFormData({ ...editFormData, status: val })}
                options={CLIENT_STATUSES.map((st) => ({ value: st, label: st }))}
              />
            </div>

            <div className="space-y-1">
              <label className="font-semibold text-slate-700 dark:text-slate-300">Website</label>
              <input
                type="text"
                value={editFormData.website}
                onChange={(e) => setEditFormData({ ...editFormData, website: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-[#6A00F4]"
              />
            </div>

            <div className="space-y-1">
              <label className="font-semibold text-slate-700 dark:text-slate-300">City</label>
              <input
                type="text"
                value={editFormData.city}
                onChange={(e) => setEditFormData({ ...editFormData, city: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-[#6A00F4]"
              />
            </div>

            <div className="sm:col-span-2 space-y-1">
              <label className="font-semibold text-slate-700 dark:text-slate-300">Billing Street Address</label>
              <input
                type="text"
                value={editFormData.address}
                onChange={(e) => setEditFormData({ ...editFormData, address: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-[#6A00F4]"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              disabled={isUpdatingClient}
              onClick={() => setClientToEdit(null)}
              className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isUpdatingClient}
              className="px-5 py-2 rounded-xl bg-[#6A00F4] text-white font-semibold hover:bg-[#5400C7] shadow-sm disabled:opacity-50"
            >
              {isUpdatingClient ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={!!clientToDelete}
        onClose={() => {
          if (!isDeletingClient) {
            setClientToDelete(null);
            setDeleteError('');
            setDeleteSuccess('');
          }
        }}
        title="Delete Client"
        maxWidth="max-w-md"
      >
        <div className="space-y-4">
          <div className="flex items-start gap-3 p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/40 text-rose-800 dark:text-rose-300">
            <AlertTriangle className="w-5 h-5 flex-shrink-0 mt-0.5 text-rose-600 dark:text-rose-400" />
            <div className="text-xs space-y-1">
              <p className="font-semibold text-rose-900 dark:text-rose-200">
                Are you sure you want to delete this client?
              </p>
              <p className="text-slate-600 dark:text-slate-400">
                This action will permanently delete <span className="font-bold text-slate-900 dark:text-white">{clientToDelete?.companyName}</span> ({clientToDelete?.clientCode}) and all linked records including invoices, contracts, quotations, tasks, onboarding, and documents.
              </p>
            </div>
          </div>

          {deleteError && (
            <div className="p-3 text-xs rounded-xl bg-rose-50 border border-rose-200 text-rose-700">
              {deleteError}
            </div>
          )}

          {deleteSuccess && (
            <div className="p-3 text-xs rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700">
              {deleteSuccess}
            </div>
          )}

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              disabled={isDeletingClient}
              onClick={() => setClientToDelete(null)}
              className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-medium"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={isDeletingClient}
              onClick={handleDeleteClient}
              className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold shadow-sm disabled:opacity-50 flex items-center gap-1.5"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>{isDeletingClient ? 'Deleting...' : 'Delete Client'}</span>
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

