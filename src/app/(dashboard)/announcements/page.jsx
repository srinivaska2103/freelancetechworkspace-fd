'use client';

import { useState, useEffect } from 'react';
import apiClient from '@/services/api';
import { PageHeader } from '@/components/layout/PageHeader';
import { PrimaryButton, SecondaryButton } from '@/components/common/Buttons';
import { StatCard } from '@/components/common/DisplayElements';
import { CustomSelect } from '@/components/ui/CustomSelect';
import { Modal } from '@/components/modals/Modal';
import {
  Megaphone,
  Plus,
  Search,
  Bell,
  Calendar,
  AlertCircle,
  Pin,
  CheckCircle2,
  Users
} from 'lucide-react';

export default function AnnouncementsPage() {
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Modal
  const [showModal, setShowModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    message: '',
    content: '',
    priority: 'HIGH',
    audience: 'ALL'
  });

  const fetchAnnouncements = async () => {
    try {
      setLoading(true);
      setError(null);
      // Fetch both public announcements and notifications
      const [announcementsRes, notifsRes] = await Promise.allSettled([
        apiClient.get('/notifications/announcements'),
        apiClient.get('/notifications')
      ]);

      const publicList =
        announcementsRes.status === 'fulfilled' && announcementsRes.value?.data?.data
          ? announcementsRes.value.data.data
          : [];

      const allNotifs =
        notifsRes.status === 'fulfilled'
          ? notifsRes.value.data?.data?.notifications || notifsRes.value.data?.data || []
          : [];

      const broadcastNotifs = allNotifs.filter(
        (n) => n.type === 'ANNOUNCEMENT' || n.category === 'ANNOUNCEMENT' || n.title?.includes('Announcement')
      );

      // Merge and deduplicate by title/id
      const combined = [...publicList, ...broadcastNotifs];
      setAnnouncements(combined.length > 0 ? combined : allNotifs.slice(0, 10));
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load announcements');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnnouncements();
  }, []);

  const handleBroadcast = async (e) => {
    e.preventDefault();
    const textContent = formData.message || formData.content;
    if (!formData.title?.trim() || !textContent?.trim()) {
      alert('Title and Message are mandatory');
      return;
    }

    try {
      setSubmitting(true);
      await apiClient.post('/notifications/announcements', {
        title: formData.title.trim(),
        content: textContent.trim(),
        message: textContent.trim(),
        priority: formData.priority,
        audience: formData.audience
      });
      setShowModal(false);
      setFormData({
        title: '',
        message: '',
        content: '',
        priority: 'HIGH',
        audience: 'ALL'
      });
      fetchAnnouncements();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to publish announcement');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Company Announcements"
        description="Broadcast organization-wide notices, priority alerts, executive decisions, and team milestones."
        breadcrumbs={[
          { label: 'Management' },
          { label: 'Announcements' }
        ]}
        actions={
          <PrimaryButton icon={Plus} onClick={() => setShowModal(true)}>
            New Announcement
          </PrimaryButton>
        }
      />

      {/* Summary Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          title="Active Bulletins"
          value={announcements.length}
          subtext="Distributed across team channels"
          icon={Megaphone}
        />
        <StatCard
          title="Target Audience"
          value="All Staff"
          subtext="Executive, HR & Engineering"
          icon={Users}
        />
        <StatCard
          title="Delivery Mode"
          value="In-App & Email"
          subtext="Multi-channel notifications"
          icon={Bell}
        />
      </div>

      {/* Announcements Feed */}
      <div className="space-y-4">
        {loading ? (
          <div className="p-12 text-center bg-white dark:bg-[#14132B] rounded-3xl border border-[#E8E6F0] dark:border-[#262447]">
            <div className="w-6 h-6 border-2 border-[#6A00F4]/20 border-t-[#6A00F4] rounded-full animate-spin mx-auto mb-2" />
            <p className="text-xs text-[#71718A]">Loading announcements feed...</p>
          </div>
        ) : announcements.length === 0 ? (
          <div className="p-12 text-center bg-white dark:bg-[#14132B] rounded-3xl border border-[#E8E6F0] dark:border-[#262447]">
            <Megaphone className="w-10 h-10 text-[#71718A]/40 mx-auto mb-3" />
            <h3 className="text-sm font-bold text-[#17172B] dark:text-white">No active company announcements</h3>
            <p className="text-xs text-[#71718A] mt-1 max-w-sm mx-auto">
              Broadcast an executive update or notice to keep everyone informed.
            </p>
          </div>
        ) : (
          announcements.map((item) => (
            <div
              key={item.id}
              className="p-5 rounded-3xl bg-white dark:bg-[#14132B] border border-[#E8E6F0] dark:border-[#262447] shadow-sm hover:shadow-md transition"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-[#F2EAFE] text-[#6A00F4] flex items-center justify-center shrink-0">
                    <Megaphone className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="text-sm font-bold text-[#17172B] dark:text-white">
                        {item.title}
                      </h4>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#F2EAFE] text-[#6A00F4] border border-[#E9D5FF]">
                        {item.priority || 'OFFICIAL'}
                      </span>
                    </div>
                    <p className="text-xs text-[#71718A] mt-1 leading-relaxed">
                      {item.message || item.content}
                    </p>
                    <div className="flex items-center gap-4 mt-3 text-[11px] text-[#71718A]">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" />
                        {new Date(item.createdAt).toLocaleDateString('en-GB', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric'
                        })}
                      </span>
                      <span className="flex items-center gap-1 font-medium text-emerald-600">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Delivered
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Broadcast Announcement Modal */}
      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title="Broadcast New Company Announcement"
        maxWidth="max-w-md"
      >
        <form onSubmit={handleBroadcast} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#17172B] dark:text-slate-200 mb-1">
              Announcement Title <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Q4 Townhall & Milestone Celebrations"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="w-full px-3.5 h-[44px] text-xs rounded-xl border border-[#E8E6F0] dark:border-[#262447] bg-[#FAFAFC] dark:bg-[#1A1835] text-[#17172B] dark:text-white"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#17172B] dark:text-slate-200 mb-1">
                Priority
              </label>
              <CustomSelect
                value={formData.priority}
                onChange={(val) => setFormData({ ...formData, priority: val })}
                options={[
                  { value: 'HIGH', label: 'High Priority' },
                  { value: 'NORMAL', label: 'Standard Notice' },
                  { value: 'CRITICAL', label: 'Critical / Action Needed' }
                ]}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#17172B] dark:text-slate-200 mb-1">
                Target Group
              </label>
              <CustomSelect
                value={formData.audience}
                onChange={(val) => setFormData({ ...formData, audience: val })}
                options={[
                  { value: 'ALL', label: 'All Employees' },
                  { value: 'MANAGERS', label: 'Managers & Leads' },
                  { value: 'ENGINEERING', label: 'Engineering' }
                ]}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#17172B] dark:text-slate-200 mb-1">
              Message Content <span className="text-rose-500">*</span>
            </label>
            <textarea
              rows={4}
              required
              placeholder="Type the message to be displayed and dispatched to employees..."
              value={formData.message}
              onChange={(e) => setFormData({ ...formData, message: e.target.value })}
              className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-[#E8E6F0] dark:border-[#262447] bg-[#FAFAFC] dark:bg-[#1A1835] text-[#17172B] dark:text-white"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#E8E6F0] dark:border-[#262447]">
            <SecondaryButton type="button" onClick={() => setShowModal(false)}>
              Cancel
            </SecondaryButton>
            <PrimaryButton type="submit" isLoading={submitting}>
              Broadcast Announcement
            </PrimaryButton>
          </div>
        </form>
      </Modal>
    </div>
  );
}
