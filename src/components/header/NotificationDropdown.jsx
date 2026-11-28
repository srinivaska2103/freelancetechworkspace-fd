'use client';

import { useState, useEffect } from 'react';
import { 
  Bell, 
  CreditCard, 
  FolderKanban, 
  CheckSquare, 
  UserCheck, 
  FileText, 
  Megaphone, 
  IndianRupee, 
  Clock,
  Check
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import apiClient from '@/services/api';
import { useAuthStore } from '@/store';
import { extractCompanySlugFromPath } from '@/utils/companyHelper';

export function NotificationDropdown({ isOpen, onClose }) {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(false);
  const [markingAll, setMarkingAll] = useState(false);

  const pathname = usePathname();
  const { user } = useAuthStore();
  const companySlug = extractCompanySlugFromPath(pathname) || 'freelance-tech';

  // Role prefix for notifications page
  const roles = ['employee', 'project-manager', 'team-leader', 'ceo', 'admin', 'hr', 'finance'];
  const matchedRole = roles.find((r) => pathname?.includes(`/${r}/`) || pathname?.endsWith(`/${r}`));
  const currentRole = matchedRole || (user?.role ? user.role.toLowerCase().replace(/_/g, '-') : 'employee');
  const notificationsHref = `/${companySlug}/${currentRole}/notifications`;

  const fetchRealNotifications = async () => {
    try {
      setLoading(true);
      const res = await apiClient.get('/notifications');
      const list = res.data?.data?.notifications || res.data?.data || [];
      setNotifications(Array.isArray(list) ? list : []);
    } catch (err) {
      console.error('Error fetching real notifications', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchRealNotifications();
    }
  }, [isOpen]);

  const handleMarkAllRead = async () => {
    try {
      setMarkingAll(true);
      await apiClient.patch('/notifications/read-all');
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      // Automatically close pop-up after marking all read
      onClose?.();
    } catch (err) {
      console.error('Failed to mark all notifications read', err);
    } finally {
      setMarkingAll(false);
    }
  };

  const handleMarkRead = async (id, e) => {
    e.stopPropagation();
    try {
      await apiClient.patch(`/notifications/${id}/read`);
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
      );
      // Automatically close pop-up after marking notification as read
      onClose?.();
    } catch (err) {
      console.error('Failed to mark notification read', err);
    }
  };

  if (!isOpen) return null;

  const getNotificationIcon = (type) => {
    switch (type) {
      case 'PAYMENT':
        return {
          icon: IndianRupee,
          color: 'text-emerald-600 bg-[#DCFCE7] dark:bg-emerald-950/40'
        };
      case 'INVOICE':
        return {
          icon: FileText,
          color: 'text-[#6A00F4] bg-[#F2EAFE] dark:bg-purple-950/40'
        };
      case 'ANNOUNCEMENT':
        return {
          icon: Megaphone,
          color: 'text-pink-600 bg-pink-50 dark:bg-pink-950/40'
        };
      case 'PROJECT':
      case 'MILESTONE':
        return {
          icon: FolderKanban,
          color: 'text-[#6A00F4] bg-[#F2EAFE] dark:bg-blue-950/40'
        };
      case 'TASK':
        return {
          icon: CheckSquare,
          color: 'text-amber-600 bg-amber-50 dark:bg-amber-950/40'
        };
      case 'LEAVE':
        return {
          icon: UserCheck,
          color: 'text-purple-600 bg-purple-50 dark:bg-purple-950/40'
        };
      default:
        return {
          icon: Bell,
          color: 'text-[#6A00F4] bg-[#F2EAFE] dark:bg-purple-950/40'
        };
    }
  };

  const formatRelativeTime = (dateStr) => {
    if (!dateStr) return 'Just now';
    const now = new Date();
    const d = new Date(dateStr);
    const diffMs = now - d;
    const diffSec = Math.floor(diffMs / 1000);
    const diffMin = Math.floor(diffSec / 60);
    const diffHrs = Math.floor(diffMin / 60);
    const diffDays = Math.floor(diffHrs / 24);

    if (diffDays > 0) return `${diffDays}d ago`;
    if (diffHrs > 0) return `${diffHrs}h ago`;
    if (diffMin > 0) return `${diffMin}m ago`;
    return 'Just now';
  };

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <div className="absolute right-0 top-12 w-80 sm:w-96 bg-white dark:bg-[#14132B] border border-[#E8E6F0] dark:border-[#262447] rounded-3xl shadow-2xl overflow-hidden z-50 animate-in fade-in zoom-in-95 duration-100">
      <div className="flex items-center justify-between p-4 border-b border-[#E8E6F0] dark:border-[#262447]">
        <div className="flex items-center gap-2">
          <Bell className="w-4 h-4 text-[#6A00F4]" />
          <h4 className="text-xs font-bold text-[#17172B] dark:text-white uppercase tracking-wider">
            Notifications {unreadCount > 0 && <span className="text-[#6A00F4]">({unreadCount})</span>}
          </h4>
        </div>
        {unreadCount > 0 && (
          <button
            onClick={handleMarkAllRead}
            disabled={markingAll}
            className="text-[11px] text-[#6A00F4] hover:underline font-semibold cursor-pointer disabled:opacity-50"
          >
            {markingAll ? 'Updating...' : 'Mark all read'}
          </button>
        )}
      </div>

      <div className="divide-y divide-[#E8E6F0]/60 dark:divide-[#262447]/60 max-h-80 overflow-y-auto">
        {loading ? (
          <div className="py-8 text-center text-[#71718A]">
            <div className="w-5 h-5 border-2 border-[#6A00F4]/20 border-t-[#6A00F4] rounded-full animate-spin mx-auto mb-2" />
            <span className="text-xs">Fetching real notifications...</span>
          </div>
        ) : notifications.length === 0 ? (
          <div className="py-8 text-center text-[#71718A]">
            <Bell className="w-7 h-7 text-[#71718A]/40 mx-auto mb-2" />
            <p className="text-xs font-bold text-[#17172B] dark:text-white">All caught up!</p>
            <p className="text-[11px] text-[#71718A] mt-0.5">No new notifications.</p>
          </div>
        ) : (
          notifications.slice(0, 10).map((n) => {
            const { icon: Icon, color } = getNotificationIcon(n.type);
            return (
              <div
                key={n.id}
                className={`p-3.5 hover:bg-slate-50 dark:hover:bg-[#1E1B38]/50 transition flex gap-3 items-start ${
                  !n.isRead ? 'bg-[#F2EAFE]/25 dark:bg-[#6A00F4]/10' : ''
                }`}
              >
                <div className={`p-2 rounded-2xl shrink-0 ${color}`}>
                  <Icon className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0 text-left">
                  <div className="flex items-center justify-between gap-1">
                    <span className={`font-semibold text-xs truncate ${!n.isRead ? 'text-[#6A00F4] font-bold' : 'text-[#17172B] dark:text-white'}`}>
                      {n.title}
                    </span>
                    <span className="text-[10px] text-[#71718A] shrink-0 font-mono">
                      {formatRelativeTime(n.createdAt)}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#71718A] mt-0.5 line-clamp-2">
                    {n.message || n.content}
                  </p>
                </div>
                {!n.isRead && (
                  <button
                    onClick={(e) => handleMarkRead(n.id, e)}
                    className="p-1 rounded-lg text-[#71718A] hover:text-[#6A00F4] hover:bg-white dark:hover:bg-[#14132B] transition shrink-0"
                    title="Mark read"
                  >
                    <Check className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            );
          })
        )}
      </div>

      <div className="p-3 bg-[#FAFAFC] dark:bg-[#101025] border-t border-[#E8E6F0] dark:border-[#262447] text-center">
        <Link
          href={notificationsHref}
          onClick={onClose}
          className="text-xs font-semibold text-[#6A00F4] hover:text-[#5400C7] transition"
        >
          View All Notifications & History →
        </Link>
      </div>
    </div>
  );
}
