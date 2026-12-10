'use client';

import { useState, useEffect } from 'react';
import { useUIStore, useAuthStore } from '@/store';
import { usePathname } from 'next/navigation';
import apiClient from '@/services/api';
import { extractCompanySlugFromPath, formatCompanyName } from '@/utils/companyHelper';
import { Menu, Bell, Search } from 'lucide-react';
import { GlobalSearchModal } from './GlobalSearchModal';
import { NotificationDropdown } from './NotificationDropdown';
import { UserProfileMenu } from './UserProfileMenu';
import { AttendanceQuickWidget } from './AttendanceQuickWidget';
import { StreakBadge } from '@/components/common/StreakBadge';

export function Header() {
  const {
    setMobileSidebarOpen,
    theme,
    setTheme,
    notificationOpen,
    setNotificationOpen,
    profileMenuOpen,
    setProfileMenuOpen,
    searchModalOpen,
    setSearchModalOpen
  } = useUIStore();
  const { user } = useAuthStore();
  const pathname = usePathname();
  const companySlug = extractCompanySlugFromPath(pathname);
  const companyBrand = formatCompanyName(companySlug);

  const [hasUnread, setHasUnread] = useState(false);

  useEffect(() => {
    if (!user?.id) return;
    let isMounted = true;
    const checkUnread = async () => {
      try {
        const res = await apiClient.get('/notifications');
        const list = res.data?.data?.notifications || res.data?.data || [];
        const unread = Array.isArray(list) && list.some((n) => !n.isRead);
        if (isMounted) setHasUnread(unread);
      } catch {
        // fail silently
      }
    };
    checkUnread();
    const interval = setInterval(checkUnread, 30000);
    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, [user?.id, notificationOpen]);

  return (
    <>
      <div className="sticky top-0 z-30 pt-[18px] px-4 sm:px-6 bg-[#F7F7FB]/90 dark:bg-[#0B0A1A]/90 backdrop-blur-sm">
        <header className="h-16 rounded-[20px] bg-white/95 dark:bg-[#14132B]/95 backdrop-blur-md border border-[#E9E5EF] dark:border-[#262447] shadow-[0_4px_20px_rgba(33,27,44,0.04)] px-5 flex items-center justify-between">
        {/* Mobile Toggle & Search Trigger */}
        <div className="flex items-center gap-4 flex-1 max-w-lg">
          <button
            onClick={() => setMobileSidebarOpen(true)}
            className="lg:hidden p-2 text-[#71718A] dark:text-slate-300 hover:bg-[#F2EAFE] dark:hover:bg-[#21163B] rounded-xl"
          >
            <Menu className="w-5 h-5" />
          </button>

          {/* Quick Search Bar (triggers modal) */}
          <div
            onClick={() => setSearchModalOpen(true)}
            className="relative w-full max-w-md hidden sm:flex items-center cursor-pointer group"
          >
            <Search className="w-4 h-4 absolute left-3.5 text-[#71718A] group-hover:text-[#6A00F4] transition" />
            <div className="w-full pl-10 pr-12 py-2 text-xs rounded-xl border border-[#E8E6F0] dark:border-[#262447] bg-[#FAFAFC] dark:bg-[#1A1835] text-[#71718A] select-none group-hover:border-[#6A00F4]/40 transition">
              Search clients, projects, invoices...
            </div>
            <kbd className="absolute right-3 px-1.5 py-0.5 text-[10px] font-mono text-[#71718A] bg-white dark:bg-[#14132B] rounded-md border border-[#E8E6F0] dark:border-[#262447] shadow-2xs">
              ⌘K
            </kbd>
          </div>
        </div>

        {/* Header Right Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Employee Attendance Streak Indicator (Shown for Employee, HR, PM, TL; Hidden for CEO & Admin) */}
          <StreakBadge />

          {/* Global Quick Attendance Suite for all employees (hidden for CEO & Admin) */}
          <AttendanceQuickWidget />

          {/* Notifications Dropdown Trigger */}
          <div className="relative">
            <button
              onClick={() => {
                setNotificationOpen(!notificationOpen);
                setProfileMenuOpen(false);
              }}
              className="p-2 text-[#71718A] dark:text-slate-300 hover:bg-[#F2EAFE] dark:hover:bg-[#21163B] hover:text-[#6A00F4] rounded-xl transition relative"
              title="Notifications"
            >
              <Bell className="w-4 h-4" />
              {hasUnread && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#6A00F4] shadow-xs shadow-[#6A00F4]" />
              )}
            </button>
            <NotificationDropdown
              isOpen={notificationOpen}
              onClose={() => setNotificationOpen(false)}
            />
          </div>

          {/* User Profile Menu Trigger */}
          <div className="relative">
            <button
              onClick={() => {
                setProfileMenuOpen(!profileMenuOpen);
                setNotificationOpen(false);
              }}
              className="flex items-center gap-2.5 pl-3 border-l border-[#E8E6F0] dark:border-[#262447] hover:opacity-80 transition cursor-pointer"
            >
              <div className="w-8 h-8 rounded-full bg-[#6A00F4] text-white font-bold text-xs flex items-center justify-center shadow-xs">
                {user?.firstName?.[0] || 'F'}
              </div>
              <div className="hidden md:block text-left text-xs leading-tight">
                <div className="font-semibold text-[#17172B] dark:text-white">
                  {user?.firstName ? `${user.firstName} ${user.lastName || ''}` : `${companyBrand.full} User`}
                </div>
                <div className="text-[10px] text-purple-600 dark:text-purple-400 font-medium">{user?.role || 'CEO'}</div>
              </div>
            </button>
            <UserProfileMenu
              isOpen={profileMenuOpen}
              onClose={() => setProfileMenuOpen(false)}
            />
          </div>
        </div>
      </header>
      </div>

      {/* Global Search Modal */}
      <GlobalSearchModal
        isOpen={searchModalOpen}
        onClose={() => setSearchModalOpen(false)}
      />
    </>
  );
}
