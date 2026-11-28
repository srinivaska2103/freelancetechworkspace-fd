'use client';

import { useState } from 'react';
import { useProjects } from '@/features/projects/hooks/useProjects';
import { usePathname } from 'next/navigation';
import { extractCompanySlugFromPath } from '@/utils/companyHelper';
import { useAuth } from '@/features/auth/hooks/useAuth';
import Link from 'next/link';
import {
  CheckCircle2,
  Clock,
  AlertCircle,
  Plus,
  Search,
  Filter,
  ArrowRight,
  Calendar,
  Building2
} from 'lucide-react';
import { Modal } from '@/components/modals/Modal';

export default function ProjectMilestonesPage() {
  const pathname = usePathname();
  const companySlug = extractCompanySlugFromPath(pathname) || 'freelance-tech';
  const { user } = useAuth();
  const roles = ['employee', 'project-manager', 'team-leader', 'ceo', 'admin', 'hr', 'finance'];
  const matchedRole = roles.find((r) => pathname?.includes(`/${r}/`) || pathname?.endsWith(`/${r}`));
  const currentRole = matchedRole || (user?.role ? user.role.toLowerCase().replace(/_/g, '-') : 'project-manager');

  const [statusFilter, setStatusFilter] = useState('');
  const { milestones, isMilestonesLoading, refetchMilestones, updateMilestone, isUpdatingMilestone } = useProjects({
    status: statusFilter
  });

  const [activeMilestone, setActiveMilestone] = useState(null);
  const [isUpdateModal, setIsUpdateModal] = useState(false);
  const [newStatus, setNewStatus] = useState('COMPLETED');

  const handleStatusChange = async (e) => {
    e.preventDefault();
    if (!activeMilestone) return;
    try {
      await updateMilestone({
        milestoneId: activeMilestone.id,
        milestoneData: { status: newStatus }
      });
      setIsUpdateModal(false);
      setActiveMilestone(null);
      refetchMilestones();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update milestone status');
    }
  };

  const getStatusBadge = (s) => {
    const config = {
      PENDING: { label: 'Pending', bg: 'bg-amber-50 text-amber-700 border-amber-200' },
      IN_PROGRESS: { label: 'In Progress', bg: 'bg-[#F2EAFE] text-[#5400C7] border-[#E9D5FF]' },
      COMPLETED: { label: 'Completed', bg: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
      DELAYED: { label: 'Delayed', bg: 'bg-rose-50 text-rose-700 border-rose-200' }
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
          <h1 className="text-xl font-bold tracking-tight text-[#111827]">Project Milestones Directory</h1>
          <p className="text-xs text-[#64748B] mt-0.5">
            Track contractual milestones, client deliverable sign-offs, and payment allocation targets.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="py-2 px-3 text-xs rounded-[10px] border border-[#E2E8F0] bg-white text-[#111827]"
          >
            <option value="">All Milestone Statuses</option>
            <option value="PENDING">Pending</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="COMPLETED">Completed</option>
            <option value="DELAYED">Delayed</option>
          </select>
        </div>
      </div>

      {/* Milestones Cards / Grid */}
      <div className="rounded-[16px] bg-white border border-[#E2E8F0] shadow-xs overflow-hidden">
        {isMilestonesLoading ? (
          <div className="py-16 text-center text-xs text-[#64748B]">Loading deliverable milestones...</div>
        ) : milestones.length === 0 ? (
          <div className="py-16 text-center text-xs text-[#64748B]">No milestones match the current filter.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="text-[11px] font-semibold text-[#64748B] bg-[#F8FAFC] border-b border-[#E2E8F0]">
                <tr>
                  <th className="py-3 px-4">Milestone</th>
                  <th className="py-3 px-4">Project</th>
                  <th className="py-3 px-4">Project Manager</th>
                  <th className="py-3 px-4">Target Due Date</th>
                  <th className="py-3 px-4">Commercial Amount</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {milestones.map((m) => (
                  <tr key={m.id} className="hover:bg-[#F8FAFC] transition">
                    <td className="py-3 px-4">
                      <div className="font-semibold text-[#111827]">{m.title}</div>
                      {m.description && <div className="text-[10px] text-[#64748B] truncate max-w-xs">{m.description}</div>}
                    </td>
                    <td className="py-3 px-4">
                      <Link href={`/${companySlug}/${currentRole}/projects/${m.project?.id}`} className="font-semibold text-[#111827] hover:text-[#2563EB]">
                        {m.project?.name}
                      </Link>
                      <div className="text-[10px] text-[#64748B] font-mono">{m.project?.projectCode}</div>
                    </td>
                    <td className="py-3 px-4">
                      {m.project?.projectManager?.user ? (
                        <span>
                          {m.project.projectManager.user.firstName} {m.project.projectManager.user.lastName}
                        </span>
                      ) : (
                        <span className="text-amber-600">Unassigned</span>
                      )}
                    </td>
                    <td className="py-3 px-4 font-mono text-[11px]">
                      {m.dueDate ? new Date(m.dueDate).toLocaleDateString() : 'Unscheduled'}
                    </td>
                    <td className="py-3 px-4 font-mono font-semibold text-[#111827]">
                      {m.amount ? `₹ ${parseFloat(m.amount).toLocaleString('en-IN')}` : '—'}
                    </td>
                    <td className="py-3 px-4">{getStatusBadge(m.status)}</td>
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => {
                          setActiveMilestone(m);
                          setNewStatus(m.status);
                          setIsUpdateModal(true);
                        }}
                        className="text-xs font-semibold text-[#2563EB] hover:underline"
                      >
                        Update Status
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Update Milestone Status Modal */}
      {isUpdateModal && (
        <Modal title={`Update Milestone – ${activeMilestone?.title}`} isOpen={isUpdateModal} onClose={() => setIsUpdateModal(false)}>
          <form onSubmit={handleStatusChange} className="space-y-4 text-xs">
            <div>
              <label className="block font-semibold text-[#111827] mb-1">Milestone Status</label>
              <select
                value={newStatus}
                onChange={(e) => setNewStatus(e.target.value)}
                className="w-full py-2 px-3 rounded-[10px] border border-[#E2E8F0] bg-[#F8FAFC] text-[#111827]"
              >
                <option value="PENDING">Pending</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="COMPLETED">Completed</option>
                <option value="DELAYED">Delayed</option>
              </select>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setIsUpdateModal(false)} className="px-3 py-1.5 border rounded-[8px]">
                Cancel
              </button>
              <button type="submit" disabled={isUpdatingMilestone} className="px-4 py-1.5 bg-[#2563EB] text-white font-semibold rounded-[8px]">
                {isUpdatingMilestone ? 'Saving...' : 'Confirm'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}

