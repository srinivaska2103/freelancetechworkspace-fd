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
  FolderKanban,
  CheckCircle2,
  X,
  FileCheck
} from 'lucide-react';
import { Modal } from '@/components/modals/Modal';
import { CustomSelect } from '@/components/ui/CustomSelect';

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
          <CustomSelect
            value={projectIdFilter}
            onChange={(val) => setProjectIdFilter(val)}
            placeholder="All Projects"
            searchable={true}
            isClearable={true}
            options={projects.map((p) => ({
              value: p.id,
              label: `${p.name} (${p.projectCode})`
            }))}
            className="w-full sm:w-64"
          />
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
              <CustomSelect
                label="Target Project"
                required
                searchable={true}
                placeholder="-- Choose Project --"
                value={uploadProjectId}
                onChange={(val) => setUploadProjectId(val)}
                options={projects.map((p) => ({
                  value: p.id,
                  label: `${p.name} (${p.projectCode})`
                }))}
              />
            </div>

            <div>
              <label className="block font-semibold text-[#111827] mb-1.5">Document Title (Optional)</label>
              <input
                type="text"
                placeholder="e.g. Master Service Agreement (MSA)"
                value={docTitle}
                onChange={(e) => setDocTitle(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/50 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#6A00F4]/20 focus:border-[#6A00F4] transition-all"
              />
            </div>

            <div>
              <label className="block font-semibold text-[#111827] mb-1.5">Choose File *</label>
              <div className="relative border-2 border-dashed border-slate-200 hover:border-purple-400 rounded-2xl p-4 transition-all text-center bg-slate-50/50">
                <input
                  type="file"
                  required
                  id="projectDocFileInput"
                  onChange={(e) => setDocFile(e.target.files?.[0] || null)}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
                <div className="flex flex-col items-center justify-center gap-1.5">
                  <div className="w-10 h-10 rounded-xl bg-purple-50 text-[#6A00F4] flex items-center justify-center">
                    <Upload className="w-5 h-5" />
                  </div>
                  {docFile ? (
                    <div className="text-xs">
                      <span className="font-bold text-slate-900">{docFile.name}</span>
                      <span className="text-slate-400 block text-[11px]">({(docFile.size / 1024).toFixed(1)} KB)</span>
                    </div>
                  ) : (
                    <div className="text-xs text-slate-500">
                      <span className="font-semibold text-[#6A00F4]">Click to browse</span> or drag and drop
                      <span className="block text-[11px] text-slate-400 mt-0.5">PDF, DOCX, XLSX, PNG, JPG (up to 15MB)</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="flex justify-end items-center gap-2.5 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setIsUploadModal(false)}
                className="px-4 py-2 text-xs font-semibold rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isUploadingDocument}
                className="px-5 py-2 rounded-xl bg-[#6A00F4] hover:bg-[#5800CC] text-white text-xs font-bold transition shadow-sm cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isUploadingDocument ? 'Uploading Document...' : 'Upload File'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}

