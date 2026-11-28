'use client';

import { useState, useEffect } from 'react';
import apiClient from '@/services/api';
import { PageHeader } from '@/components/layout/PageHeader';
import { PrimaryButton, SecondaryButton } from '@/components/common/Buttons';
import { StatCard } from '@/components/common/DisplayElements';
import {
  Bell,
  Check,
  CheckCheck,
  Clock,
  AlertCircle,
  FileText,
  DollarSign,
  Calendar,
  CreditCard,
  IndianRupee,
  Megaphone
} from 'lucide-react';

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [markingAll, setMarkingAll] = useState(false);

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const res = await apiClient.get('/notifications');
      const list = res.data?.data?.notifications || res.data?.data || [];
      setNotifications(Array.isArray(list) ? list : []);
    } catch (err) {
      console.error('Failed to load notifications', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const handleMarkAsRead = async (id) => {
    try {
      await apiClient.patch(`/notifications/${id}/read`);
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
      );
    } catch (err) {
      console.error('Failed to mark notification as read', err);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      setMarkingAll(true);
      await apiClient.patch('/notifications/read-all');
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    } catch (err) {
      console.error('Failed to mark all as read', err);
    } finally {
      setMarkingAll(false);
    }
  };

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const getNotificationIcon = (type) => {
    switch (type) {
      case 'PAYMENT':
        return <IndianRupee className="w-4 h-4 text-emerald-600" />;
      case 'INVOICE':
        return <FileText className="w-4 h-4 text-[#6A00F4]" />;
      case 'ANNOUNCEMENT':
        return <Megaphone className="w-4 h-4 text-purple-600" />;
      case 'TASK':
      case 'PROJECT':
        return <Clock className="w-4 h-4 text-amber-600" />;
      default:
        return <Bell className="w-4 h-4 text-[#6A00F4]" />;
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Notifications & Alerts Feed"
        description="In-app notification center for workflow updates, payment confirmations, approval requests, and announcements."
        breadcrumbs={[
          { label: 'Management' },
          { label: 'Notifications' }
        ]}
        actions={
          unreadCount > 0 && (
            <SecondaryButton
              icon={CheckCheck}
              onClick={handleMarkAllAsRead}
              isLoading={markingAll}
            >
              Mark All as Read
            </SecondaryButton>
          )
        }
      />

      {/* Stats Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          title="Unread Alerts"
          value={unreadCount}
          subtext="Requires attention or acknowledgment"
          icon={Bell}
        />
        <StatCard
          title="Total In-App Notices"
          value={notifications.length}
          subtext="Recorded system events"
          icon={CheckCheck}
        />
        <StatCard
          title="Live Sync State"
          value="Connected"
          subtext="Listening for push triggers"
          icon={Clock}
        />
      </div>

      {/* Notification Stream */}
      <div className="overflow-hidden bg-white dark:bg-[#14132B] border border-[#E8E6F0] dark:border-[#262447] rounded-3xl shadow-sm">
        <div className="p-4 border-b border-[#E8E6F0] dark:border-[#262447] flex items-center justify-between">
          <span className="text-xs font-bold text-[#17172B] dark:text-white uppercase tracking-wider">
            Activity Stream
          </span>
          <span className="text-xs text-[#71718A]">
            {unreadCount} unread
          </span>
        </div>

        <div className="divide-y divide-[#E8E6F0]/60 dark:divide-[#262447]/60">
          {loading ? (
            <div className="p-12 text-center text-[#71718A]">
              <div className="w-6 h-6 border-2 border-[#6A00F4]/20 border-t-[#6A00F4] rounded-full animate-spin mx-auto mb-2" />
              <p className="text-xs">Fetching notification alerts...</p>
            </div>
          ) : notifications.length === 0 ? (
            <div className="p-12 text-center text-[#71718A]">
              <Bell className="w-8 h-8 text-[#71718A]/40 mx-auto mb-2" />
              <p className="font-semibold text-sm text-[#17172B] dark:text-white">All caught up!</p>
              <p className="text-xs text-[#71718A] mt-1">No pending notifications at this time.</p>
            </div>
          ) : (
            notifications.map((n) => (
              <div
                key={n.id}
                className={`p-4 flex items-start justify-between gap-4 transition ${
                  n.isRead
                    ? 'hover:bg-slate-50/60 dark:hover:bg-[#1E1B38]/40'
                    : 'bg-[#F2EAFE]/30 dark:bg-[#6A00F4]/10 hover:bg-[#F2EAFE]/50'
                }`}
              >
                <div className="flex items-start gap-3.5">
                  <div className="w-9 h-9 rounded-2xl bg-white dark:bg-[#101025] border border-[#E8E6F0] dark:border-[#262447] shadow-xs flex items-center justify-center shrink-0 mt-0.5">
                    {getNotificationIcon(n.type)}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className={`text-xs font-bold ${n.isRead ? 'text-[#17172B] dark:text-white' : 'text-[#6A00F4]'}`}>
                        {n.title}
                      </span>
                      {!n.isRead && (
                        <span className="w-2 h-2 rounded-full bg-[#6A00F4]" />
                      )}
                    </div>
                    <p className="text-xs text-[#71718A] mt-1 leading-snug">
                      {n.message || n.content}
                    </p>
                    <span className="text-[11px] text-[#71718A]/70 font-mono mt-1.5 block">
                      {new Date(n.createdAt).toLocaleString('en-GB', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </span>
                  </div>
                </div>

                {!n.isRead && (
                  <button
                    onClick={() => handleMarkAsRead(n.id)}
                    className="p-1.5 rounded-xl text-[#71718A] hover:text-[#6A00F4] hover:bg-white dark:hover:bg-[#14132B] transition shrink-0"
                    title="Mark as read"
                  >
                    <Check className="w-4 h-4" />
                  </button>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
