'use client';

import { useState } from 'react';
import { useCrm } from '@/features/crm/hooks/useCrm';
import Link from 'next/link';
import {
  UserCheck,
  Plus,
  Search,
  Filter,
  RefreshCw,
  Building2,
  Mail,
  Phone,
  ArrowRight
} from 'lucide-react';
import { Modal } from '@/components/modals/Modal';

export default function ClientContactsPage() {
  const [search, setSearch] = useState('');
  const [selectedClientId, setSelectedClientId] = useState('');

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [contactData, setContactData] = useState({
    clientId: '',
    name: '',
    email: '',
    phone: '',
    designation: '',
    isPrimary: false
  });

  const {
    clients,
    isClientsLoading,
    refetchClients,
    addContact,
    isAddingContact
  } = useCrm({
    clientParams: { limit: 100 }
  });

  // Flatten contacts from all clients
  const allContacts = [];
  clients.forEach((c) => {
    (c.contacts || []).forEach((ct) => {
      allContacts.push({
        ...ct,
        companyName: c.companyName,
        clientCode: c.clientCode,
        clientId: c.id
      });
    });
  });

  // Filter contacts
  const filteredContacts = allContacts.filter((ct) => {
    const matchesSearch =
      !search ||
      ct.name.toLowerCase().includes(search.toLowerCase()) ||
      ct.email.toLowerCase().includes(search.toLowerCase()) ||
      ct.companyName.toLowerCase().includes(search.toLowerCase());

    const matchesClient = !selectedClientId || ct.clientId === selectedClientId;

    return matchesSearch && matchesClient;
  });

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    if (!contactData.clientId || !contactData.name || !contactData.email) {
      alert('Client, contact name, and email are required.');
      return;
    }

    try {
      await addContact({
        clientId: contactData.clientId,
        contactData: {
          name: contactData.name,
          email: contactData.email,
          phone: contactData.phone,
          designation: contactData.designation,
          isPrimary: contactData.isPrimary
        }
      });
      setIsAddModalOpen(false);
      setContactData({ clientId: '', name: '', email: '', phone: '', designation: '', isPrimary: false });
      refetchClients();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to add contact');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Client Contacts Directory
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Directory of corporate stakeholders, project liaisons, and billing representatives across all enterprise clients.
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

          <button
            onClick={() => setIsAddModalOpen(true)}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl bg-[#6A00F4] text-white hover:bg-[#5400C7] shadow-sm transition"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Contact</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xs flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search contacts by name, email, company..."
            className="w-full pl-10 pr-4 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#6A00F4] transition"
          />
        </div>

        <select
          value={selectedClientId}
          onChange={(e) => setSelectedClientId(e.target.value)}
          className="text-xs px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 focus:outline-none w-full sm:w-auto"
        >
          <option value="">All Enterprise Clients</option>
          {clients.map((c) => (
            <option key={c.id} value={c.id}>
              {c.companyName} ({c.clientCode})
            </option>
          ))}
        </select>
      </div>

      {/* Contacts Table */}
      <div className="w-full overflow-hidden bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-600 dark:text-slate-300">
            <thead className="bg-slate-50 dark:bg-slate-950/60 border-b border-slate-200 dark:border-slate-800 text-[11px] font-semibold uppercase text-slate-500 tracking-wider">
              <tr>
                <th className="px-5 py-3.5">Contact Name</th>
                <th className="px-5 py-3.5">Enterprise Client</th>
                <th className="px-5 py-3.5">Designation</th>
                <th className="px-5 py-3.5">Email &amp; Phone</th>
                <th className="px-5 py-3.5">Role Type</th>
                <th className="px-5 py-3.5 text-right">Profile</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
              {isClientsLoading ? (
                <tr>
                  <td colSpan={6} className="px-5 py-12 text-center text-slate-400">
                    Loading contacts directory...
                  </td>
                </tr>
              ) : filteredContacts.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-12 text-center text-slate-400">
                    No contacts recorded yet. Click "Add Contact" to associate a stakeholder with a client.
                  </td>
                </tr>
              ) : (
                filteredContacts.map((contact) => (
                  <tr key={contact.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition">
                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <div className="font-semibold text-slate-900 dark:text-white">{contact.name}</div>
                    </td>

                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <Link
                        href={`/crm/clients/${contact.clientId}`}
                        className="font-medium text-slate-800 dark:text-slate-200 hover:text-[#6A00F4] transition"
                      >
                        {contact.companyName}
                      </Link>
                      <div className="text-[10px] text-[#6A00F4] font-mono">{contact.clientCode}</div>
                    </td>

                    <td className="px-5 py-3.5 whitespace-nowrap text-slate-600 dark:text-slate-400">
                      {contact.designation || 'Representative'}
                    </td>

                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <div className="font-mono text-slate-800 dark:text-slate-200">{contact.email}</div>
                      {contact.phone && <div className="text-[11px] text-slate-400 font-mono mt-0.5">{contact.phone}</div>}
                    </td>

                    <td className="px-5 py-3.5 whitespace-nowrap">
                      {contact.isPrimary ? (
                        <span className="text-[10px] font-bold font-mono px-2 py-0.5 rounded-full bg-[#F2EAFE] text-[#5400C7] border border-[#E9D5FF]">
                          PRIMARY
                        </span>
                      ) : (
                        <span className="text-[10px] font-medium text-slate-400">Secondary</span>
                      )}
                    </td>

                    <td className="px-5 py-3.5 whitespace-nowrap text-right">
                      <Link
                        href={`/crm/clients/${contact.clientId}`}
                        className="inline-flex items-center gap-1 px-3 py-1 text-xs font-semibold rounded-lg bg-slate-100 hover:bg-[#6A00F4] hover:text-white transition"
                      >
                        <span>Client</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ADD CONTACT MODAL */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Add Client Contact Person"
        maxWidth="max-w-md"
      >
        <form onSubmit={handleAddSubmit} className="space-y-3 text-xs">
          <div>
            <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">Select Enterprise Client *</label>
            <select
              required
              value={contactData.clientId}
              onChange={(e) => setContactData({ ...contactData, clientId: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-[#6A00F4]"
            >
              <option value="">-- Choose Client --</option>
              {clients.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.companyName} ({c.clientCode})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">Full Name *</label>
            <input
              type="text"
              required
              value={contactData.name}
              onChange={(e) => setContactData({ ...contactData, name: e.target.value })}
              placeholder="e.g. Johnathan Smith"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-[#6A00F4]"
            />
          </div>

          <div>
            <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">Official Email *</label>
            <input
              type="email"
              required
              value={contactData.email}
              onChange={(e) => setContactData({ ...contactData, email: e.target.value })}
              placeholder="johnathan@company.com"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-[#6A00F4]"
            />
          </div>

          <div>
            <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">Phone Number</label>
            <input
              type="tel"
              value={contactData.phone}
              onChange={(e) => setContactData({ ...contactData, phone: e.target.value })}
              placeholder="+91 98765 43210"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-[#6A00F4]"
            />
          </div>

          <div>
            <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">Designation</label>
            <input
              type="text"
              value={contactData.designation}
              onChange={(e) => setContactData({ ...contactData, designation: e.target.value })}
              placeholder="e.g. Chief Technology Officer"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-[#6A00F4]"
            />
          </div>

          <div className="flex items-center gap-2 pt-1">
            <input
              type="checkbox"
              id="isPrimaryModal"
              checked={contactData.isPrimary}
              onChange={(e) => setContactData({ ...contactData, isPrimary: e.target.checked })}
              className="rounded text-[#6A00F4]"
            />
            <label htmlFor="isPrimaryModal" className="text-slate-600 cursor-pointer">Set as Primary Client Contact</label>
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t">
            <button type="button" onClick={() => setIsAddModalOpen(false)} className="px-3.5 py-1.5 rounded-xl border">Cancel</button>
            <button type="submit" disabled={isAddingContact} className="px-4 py-1.5 rounded-xl bg-[#6A00F4] text-white font-semibold">
              {isAddingContact ? 'Saving...' : 'Add Contact'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

