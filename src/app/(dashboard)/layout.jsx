'use client';

import React, { useEffect, useRef } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import { hasRoutePermission, getRoleDefaultRoute } from '@/constants/permissions';
import { extractCompanySlugFromPath, getCompanyLoginRoute, getCompanyRoleDashboard } from '@/utils/companyHelper';
import { Sidebar } from '@/components/sidebar/Sidebar';
import { Header } from '@/components/header/Header';
import { LoadingSpinner } from '@/components/common/Feedback';
import { ShieldAlert, ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { useUnreadTabTitle } from '@/hooks/useUnreadTabTitle';

export default function DashboardLayout({ children, companySlug: propCompanySlug }) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, isAuthenticated, isLoading, initializeAuth } = useAuthStore();
  useUnreadTabTitle('Freelance Tech');
  const lastPathRef = useRef(pathname);

  const activeCompanySlug = propCompanySlug || extractCompanySlugFromPath(pathname);

  // Initialize or re-verify session when tab path realm changes (e.g. moving between /hr and /ceo)
  useEffect(() => {
    initializeAuth();
  }, [pathname, initializeAuth]);

  // Redirect to login only after checking authentication is completely finished
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      const loginRoute = getCompanyLoginRoute(activeCompanySlug, 'EMPLOYEE');
      router.replace(`${loginRoute}?redirect=${encodeURIComponent(pathname)}`);
    }
  }, [isLoading, isAuthenticated, router, pathname, activeCompanySlug]);

  // Role Access Verification Guard
  const userRole = user?.role;
  const isAuthorized = hasRoutePermission(userRole, pathname);
  const defaultDashboard = getCompanyRoleDashboard(activeCompanySlug, userRole);

  // If unauthorized user lands on a forbidden route, automatically redirect them to their authorized dashboard
  useEffect(() => {
    // Only evaluate routing after authentication and user loading are fully resolved
    if (isLoading || !isAuthenticated || !userRole) return;

    if (!isAuthorized) {
      if (pathname.includes('/attendance')) {
        const target = userRole === 'EMPLOYEE' ? `/${activeCompanySlug}/employee/attendance` :
                       userRole === 'HR_MANAGER' ? `/${activeCompanySlug}/hr/attendance` :
                       userRole === 'FINANCE_MANAGER' ? `/${activeCompanySlug}/finance/dashboard` : defaultDashboard;
        router.replace(target);
      } else if (pathname.includes('/tasks')) {
        const target = userRole === 'EMPLOYEE' ? `/${activeCompanySlug}/employee/tasks` :
                       userRole === 'PROJECT_MANAGER' ? `/${activeCompanySlug}/project-manager/tasks` :
                       userRole === 'TEAM_LEADER' ? `/${activeCompanySlug}/team-leader/tasks` : defaultDashboard;
        router.replace(target);
      } else if (pathname.includes('/projects')) {
        const target = userRole === 'EMPLOYEE' ? `/${activeCompanySlug}/employee/projects` :
                       userRole === 'TEAM_LEADER' ? `/${activeCompanySlug}/team-leader/projects` :
                       userRole === 'PROJECT_MANAGER' ? `/${activeCompanySlug}/project-manager/projects` : defaultDashboard;
        router.replace(target);
      } else if (pathname.includes('/notifications')) {
        const target = userRole === 'EMPLOYEE' ? `/${activeCompanySlug}/employee/notifications` :
                       userRole === 'HR_MANAGER' ? `/${activeCompanySlug}/hr/notifications` :
                       userRole === 'FINANCE_MANAGER' ? `/${activeCompanySlug}/finance/notifications` : defaultDashboard;
        router.replace(target);
      } else if (pathname.includes('/settings')) {
        const target = userRole === 'EMPLOYEE' ? `/${activeCompanySlug}/employee/settings` :
                       userRole === 'HR_MANAGER' ? `/${activeCompanySlug}/hr/settings` : defaultDashboard;
        router.replace(target);
      } else {
        // Any other cross-portal attempt (e.g. employee on /hr/dashboard or HR on /admin/dashboard)
        // automatically route them to their valid role-specific dashboard instead of 403
        router.replace(defaultDashboard);
      }
    }
  }, [isLoading, isAuthenticated, isAuthorized, pathname, userRole, defaultDashboard, activeCompanySlug, router]);

  // Loading Screen to prevent any redirect or content flash during session verification
  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#F7F7FB] flex flex-col items-center justify-center text-[#17172B]">
        <div className="w-14 h-14 mb-4 rounded-2xl bg-white border border-[#E8E6F0] p-2.5 shadow-md flex items-center justify-center">
          <img src="/freelance-logo.png" alt="Freelance Tech Logo" className="w-full h-full object-contain animate-pulse" />
        </div>
        <LoadingSpinner size="lg" />
        <p className="mt-4 text-xs font-semibold text-[#6A00F4] tracking-wide">Verifying secure corporate session...</p>
      </div>
    );
  }

  // Not authenticated
  if (!isAuthenticated) {
    return null;
  }

  // If user navigated to generic /dashboard, automatically direct them to their role-specific dashboard
  if (pathname === '/dashboard') {
    router.replace(defaultDashboard);
    return null;
  }

  // Prevent cross-portal confusion: CEO should reside in /admin or /ceo, not /employee
  // (Only redirect if not already permitted or on the employee dashboard directly)
  if (userRole === 'CEO' && pathname === '/employee/dashboard') {
    router.replace('/admin/dashboard');
    return null;
  }

  const isChatRoute = pathname && pathname.endsWith('/chat');

  return (
    <div className={`min-h-screen bg-[#F7F7FB] text-[#17172B] flex flex-col selection:bg-[#6A00F4] selection:text-white ${isChatRoute ? 'h-screen overflow-hidden' : ''}`}>
      <Sidebar />
      <div className={`flex flex-col flex-1 min-w-0 transition-all duration-300 lg:pl-[292px] ${isChatRoute ? 'h-screen overflow-hidden' : ''}`}>
        <Header />
        <main className={`flex-1 max-w-full w-full mx-auto ${
          isChatRoute
            ? 'p-3 sm:p-4 overflow-hidden h-[calc(100vh-64px)] flex flex-col'
            : 'p-4 sm:p-6 lg:max-w-7xl overflow-x-hidden'
        }`}>
          {isAuthorized ? (
            children
          ) : (
            <div className="my-12 p-8 max-w-lg mx-auto bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl text-center">
              <div className="w-14 h-14 rounded-2xl bg-rose-50 dark:bg-rose-950/50 text-rose-600 flex items-center justify-center mx-auto mb-4">
                <ShieldAlert className="w-8 h-8" />
              </div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                403 — Access Restricted
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 leading-relaxed">
                Your role (<span className="font-mono font-bold text-slate-700 dark:text-slate-300">{userRole}</span>) is strictly prohibited from accessing this portal. Administrative authorization is required.
              </p>
              <div className="mt-6">
                <Link
                  href={defaultDashboard}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#6A00F4] hover:bg-[#5400C7] text-white text-xs font-semibold shadow-xs transition"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Return to Authorized Dashboard</span>
                </Link>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
