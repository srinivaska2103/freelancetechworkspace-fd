'use client';

import { useState } from 'react';
import { useCrm } from '@/features/crm/hooks/useCrm';
import Link from 'next/link';
import {
  FileText,
  Upload,
  Search,
  RefreshCw,
  Building2,
  Calendar,
  Download,
  FileCheck2,
  ShieldAlert
} from 'lucide-react';
import { formatDate } from '@/utils';
import { Modal } from '@/components/modals/Modal';

export default function ClientDocumentsPage() {
  const [search, setSearch] = useState('');
  const [selectedClientId, setSelectedClientId] = useState('');

  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [uploadData, setUploadData] = useState({
    clientId: '',
    title: ''
  });
  const [file, setFile] = useState(null);

  const {
    clients,
    isClientsLoading,
    refetchClients,
    uploadDocument,
    isUploadingDocument
  } = useCrm({
    clientParams: { limit: 100 }
  });

  // Collect all documents across all clients
  const allDocuments = [];
  clients.forEach((c) => {
    (c.documents || []).forEach((doc) => {
      allDocuments.push({
        ...doc,
        companyName: c.companyName,
        clientCode: c.clientCode,
        clientId: c.id
      });
    });
  });

  const filteredDocs = allDocuments.filter((doc) => {
    const matchesSearch =
      !search ||
      doc.title.toLowerCase().includes(search.toLowerCase()) ||
      doc.companyName.toLowerCase().includes(search.toLowerCase());

    const matchesClient = !selectedClientId || doc.clientId === selectedClientId;
    return matchesSearch && matchesClient;
  });

  const handleUploadSubmit = async (e) => {
    e.preventDefault();
    if (!uploadData.clientId || !file) {
      alert('Please select a client and choose a file');
      return;
    }

    const formData = new FormData();
    formData.append('document', file);
    if (uploadData.title) formData.append('title', uploadData.title);

    try {
      await uploadDocument({ clientId: uploadData.clientId, formData });
      setIsUploadModalOpen(false);
      setUploadData({ clientId: '', title: '' });
      setFile(null);
      refetchClients();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to upload document');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Client Documents &amp; Contract Vault
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Secure enterprise repository for signed NDAs, Master Service Agreements (MSAs), SOWs, and compliance files.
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
            onClick={() => setIsUploadModalOpen(true)}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl bg-[#6A00F4] text-white hover:bg-[#5400C7] shadow-sm transition"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Upload Document</span>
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
            placeholder="Search documents by title or client name..."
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

      {/* Documents Grid / Table */}
      <div className="w-full overflow-hidden bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-600 dark:text-slate-300">
            <thead className="bg-slate-50 dark:bg-slate-950/60 border-b border-slate-200 dark:border-slate-800 text-[11px] font-semibold uppercase text-slate-500 tracking-wider">
              <tr>
                <th className="px-5 py-3.5">Document Title</th>
                <th className="px-5 py-3.5">Associated Client</th>
                <th className="px-5 py-3.5">File Format</th>
                <th className="px-5 py-3.5">Date Uploaded</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
              {isClientsLoading ? (
                <tr>
                  <td colSpan={5} className="px-5 py-12 text-center text-slate-400">
                    Loading contract vault from PostgreSQL...
                  </td>
                </tr>
              ) : filteredDocs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-12 text-center text-slate-400">
                    No documents uploaded yet. Click "Upload Document" to archive an agreement.
                  </td>
                </tr>
              ) : (
                filteredDocs.map((doc) => (
                  <tr key={doc.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition">
                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <div className="flex items-center gap-2.5">
                        <FileText className="w-4 h-4 text-[#6A00F4] shrink-0" />
                        <span className="font-semibold text-slate-900 dark:text-white">{doc.title}</span>
                      </div>
                    </td>

                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <Link
                        href={`/crm/clients/${doc.clientId}`}
                        className="font-medium text-slate-800 dark:text-slate-200 hover:text-[#6A00F4] transition"
                      >
                        {doc.companyName}
                      </Link>
                      <div className="text-[10px] text-[#6A00F4] font-mono">{doc.clientCode}</div>
                    </td>

                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                        {doc.fileType || 'PDF / Document'}
                      </span>
                    </td>

                    <td className="px-5 py-3.5 whitespace-nowrap text-slate-500 font-mono text-[11px]">
                      {formatDate(doc.createdAt)}
                    </td>

                    <td className="px-5 py-3.5 whitespace-nowrap text-right">
                      <a
                        href={`http://localhost:5000${doc.fileUrl}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl bg-[#F2EAFE] text-[#5400C7] hover:bg-[#6A00F4] hover:text-white transition"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Download</span>
                      </a>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* UPLOAD DOCUMENT MODAL */}
      <Modal
        isOpen={isUploadModalOpen}
        onClose={() => setIsUploadModalOpen(false)}
        title="Upload Client Document"
        maxWidth="max-w-md"
      >
        <form onSubmit={handleUploadSubmit} className="space-y-4 text-xs">
          <div>
            <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">Select Enterprise Client *</label>
            <select
              required
              value={uploadData.clientId}
              onChange={(e) => setUploadData({ ...uploadData, clientId: e.target.value })}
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
            <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">Document Title (e.g. Master Services Agreement)</label>
            <input
              type="text"
              value={uploadData.title}
              onChange={(e) => setUploadData({ ...uploadData, title: e.target.value })}
              placeholder="e.g. Signed Service Agreement 2026"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-[#6A00F4]"
            />
          </div>

          <div>
            <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">Select File (PDF, DOCX, PNG) *</label>
            <input
              type="file"
              required
              onChange={(e) => setFile(e.target.files[0])}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-600 file:mr-3 file:py-1 file:px-3 file:rounded-lg file:border-0 file:bg-[#F2EAFE] file:text-[#5400C7] file:font-semibold"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t">
            <button type="button" onClick={() => setIsUploadModalOpen(false)} className="px-3.5 py-1.5 rounded-xl border">Cancel</button>
            <button type="submit" disabled={isUploadingDocument} className="px-4 py-1.5 rounded-xl bg-[#6A00F4] text-white font-semibold">
              {isUploadingDocument ? 'Uploading...' : 'Upload File'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

