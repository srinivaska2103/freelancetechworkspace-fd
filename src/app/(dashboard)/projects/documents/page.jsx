'use client';

import { useState } from 'react';
import { useProjects } from '@/features/projects/hooks/useProjects';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import {
  FileText,
  Search,
  Filter,
  Download,
  Upload,
  Building2,
  FolderKanban
} from 'lucide-react';
import { Modal } from '@/components/modals/Modal';

export default function ProjectDocumentsPage() {
  const pathname = usePathname();
  const { user } = useAuth();
  const userRole = (user?.role || '').toUpperCase();
  const isEmployee = pathname?.includes('/employee') || userRole === 'EMPLOYEE';
  const canUpload = ['CEO', 'ADMIN', 'PROJECT_MANAGER', 'TEAM_LEADER'].includes(userRole) && !isEmployee;

  const [search, setSearch] = useState('');
  const [projectIdFilter, setProjectIdFilter] = useState('');

  const {
    documents,
    isDocumentsLoading,
    refetchDocuments,
    projects,
    uploadDocument,
    isUploadingDocument
  } = useProjects({
    projectId: projectIdFilter || undefined,
    search
  });

  const [isUploadModal, setIsUploadModal] = useState(false);
  const [uploadProjectId, setUploadProjectId] = useState('');
  const [docTitle, setDocTitle] = useState('');
  const [docFile, setDocFile] = useState(null);

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!uploadProjectId || !docFile) {
      alert('Project and file are required.');
      return;
    }
    const fd = new FormData();
    fd.append('file', docFile);
    fd.append('title', docTitle || docFile.name);
    try {
      await uploadDocument({ id: uploadProjectId, formData: fd });
      setIsUploadModal(false);
      setUploadProjectId('');
      setDocTitle('');
      setDocFile(null);
      refetchDocuments();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to upload document');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-[#111827]">Project Documents Vault</h1>
          <p className="text-xs text-[#64748B] mt-0.5">
            Centralized document repository for project agreements, architecture specs, designs, and deliverables.
          </p>
        </div>

        {canUpload && (
          <button
            onClick={() => setIsUploadModal(true)}
            className="px-3.5 py-2 rounded-[12px] bg-[#2563EB] hover:bg-[#5400C7] text-white text-xs font-semibold flex items-center gap-1.5 shadow-md shadow-[#6A00F4]/20"
          >
            <Upload className="w-4 h-4" />
            <span>Upload Document</span>
          </button>
        )}
      </div>

      {/* Filter and Search Bar */}
      <div className="p-4 rounded-[16px] bg-white border border-[#E2E8F0] shadow-xs flex flex-col sm:flex-row gap-3 items-center justify-between">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search document title..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3.5 py-2 text-xs rounded-[10px] border border-[#E2E8F0] bg-[#F8FAFC] text-[#111827] focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:bg-white transition"
          />
        </div>

        <div className="w-full sm:w-auto text-xs">
          <select
            value={projectIdFilter}
            onChange={(e) => setProjectIdFilter(e.target.value)}
            className="w-full sm:w-60 py-2 px-3 rounded-[10px] border border-[#E2E8F0] bg-[#F8FAFC] text-[#111827]"
          >
            <option value="">All Projects</option>
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} ({p.projectCode})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Documents Grid */}
      <div className="p-5 rounded-[16px] bg-white border border-[#E2E8F0] shadow-xs">
        {isDocumentsLoading ? (
          <div className="py-16 text-center text-xs text-[#64748B]">Loading document vault...</div>
        ) : documents.length === 0 ? (
          <div className="py-16 text-center text-xs text-[#64748B]">No project documents found.</div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 text-xs">
            {documents.map((doc) => (
              <div
                key={doc.id}
                className="p-4 rounded-[12px] bg-[#F8FAFC] border border-[#E2E8F0] hover:border-blue-300 transition flex items-center justify-between"
              >
                <div className="flex items-center gap-3 truncate">
                  <div className="w-9 h-9 rounded-[10px] bg-blue-100 text-[#5400C7] flex items-center justify-center shrink-0">
                    <FileText className="w-4 h-4" />
                  </div>
                  <div className="truncate">
                    <div className="font-semibold text-[#111827] truncate">{doc.title}</div>
                    <div className="text-[10px] text-[#64748B] font-mono truncate">
                      {doc.project?.name} ({doc.project?.projectCode})
                    </div>
                    <div className="text-[10px] text-[#94A3B8]">{new Date(doc.createdAt).toLocaleDateString()}</div>
                  </div>
                </div>

                <a
                  href={`http://localhost:5000${doc.fileUrl}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 text-[#64748B] hover:text-[#2563EB] transition"
                  title="Download / View"
                >
                  <Download className="w-4 h-4" />
                </a>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Upload Document Modal */}
      {canUpload && isUploadModal && (
        <Modal title="Upload Project Document" isOpen={isUploadModal} onClose={() => setIsUploadModal(false)}>
          <form onSubmit={handleUpload} className="space-y-4 text-xs">
            <div>
              <label className="block font-semibold text-[#111827] mb-1">Target Project *</label>
              <select
                required
                value={uploadProjectId}
                onChange={(e) => setUploadProjectId(e.target.value)}
                className="w-full p-2.5 rounded-[10px] border border-[#E2E8F0] bg-[#F8FAFC]"
              >
                <option value="">-- Choose Project --</option>
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.projectCode})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-semibold text-[#111827] mb-1">Document Title</label>
              <input
                type="text"
                placeholder="e.g. Master Service Agreement (MSA)"
                value={docTitle}
                onChange={(e) => setDocTitle(e.target.value)}
                className="w-full p-2.5 rounded-[10px] border border-[#E2E8F0] bg-[#F8FAFC]"
              />
            </div>

            <div>
              <label className="block font-semibold text-[#111827] mb-1">Choose File *</label>
              <input
                type="file"
                required
                onChange={(e) => setDocFile(e.target.files?.[0] || null)}
                className="w-full text-xs text-[#64748B]"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setIsUploadModal(false)} className="px-3 py-2 border rounded-[10px]">
                Cancel
              </button>
              <button
                type="submit"
                disabled={isUploadingDocument}
                className="px-4 py-2 bg-[#2563EB] text-white font-semibold rounded-[10px]"
              >
                {isUploadingDocument ? 'Uploading...' : 'Upload File'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}

