'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store';
import { getRoleDefaultRoute } from '@/constants/permissions';
import { extractCompanySlugFromPath } from '@/utils/companyHelper';
import { LoadingSpinner } from '@/components/common/Feedback';

export default function DashboardPage() {
  const router = useRouter();
  const { user, isLoading, isAuthenticated } = useAuthStore();

  useEffect(() => {
    if (!isLoading && isAuthenticated && user?.role) {
      const companySlug = typeof window !== 'undefined' ? extractCompanySlugFromPath(window.location.pathname) : 'freelance-tech';
      const roleRoute = getRoleDefaultRoute(user.role);
      const target = `/${companySlug}${roleRoute.startsWith('/') ? roleRoute : `/${roleRoute}`}`;
      router.replace(target);
    }
  }, [user, isLoading, isAuthenticated, router]);

  return (
    <div className="py-20 flex flex-col items-center justify-center">
      <LoadingSpinner size="lg" />
      <p className="mt-3 text-xs font-mono text-slate-400">Loading your workspace...</p>
    </div>
  );
}
