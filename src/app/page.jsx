'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store';
import { getRoleDefaultRoute } from '@/constants/permissions';
import { getCompanyRoleDashboard, extractActiveCompanySlug } from '@/utils/companyHelper';
import { Loader2 } from 'lucide-react';
import Image from 'next/image';

export default function HomePage() {
  const router = useRouter();
  const { initializeAuth, isAuthenticated, isLoading, user } = useAuthStore();

  useEffect(() => {
    initializeAuth();
  }, [initializeAuth]);

  useEffect(() => {
    if (!isLoading) {
      if (isAuthenticated && user?.role) {
        // Resolve company slug from user, domain, or environment
        const companySlug = user?.company?.companySlug || user?.companySlug || extractActiveCompanySlug() || 'freelance-tech';
        const dest = getCompanyRoleDashboard(companySlug, user.role);
        router.replace(dest);
      } else if (!isAuthenticated) {
        // If domain-based (e.g. workspace.wipro.in), route to company login
        const domainCompany = extractActiveCompanySlug();
        if (domainCompany && domainCompany !== 'freelance-tech') {
          router.replace(`/${domainCompany}/login`);
        } else {
          router.replace('/signup');
        }
      }
    }
  }, [isLoading, isAuthenticated, user, router]);

  return (
    <div className="min-h-screen bg-[#F7F7FB] flex items-center justify-center">
      <div className="flex flex-col items-center gap-3 bg-white p-8 rounded-3xl border border-[#E8E6F0] shadow-sm max-w-xs w-full text-center">
        <div className="w-16 h-16 rounded-2xl bg-white border border-[#E8E6F0] shadow-md p-2 flex items-center justify-center overflow-hidden relative">
          <Image src="/brand-icon.png" alt="Freelance Tech" width={64} height={64} priority unoptimized className="w-full h-full object-contain" />
        </div>
        <div className="flex items-center gap-2 mt-2">
          <Loader2 className="w-4 h-4 text-[#6A00F4] animate-spin" />
          <p className="text-xs text-[#71718A] font-medium tracking-tight">Initializing Workspace...</p>
        </div>
      </div>
    </div>
  );
}
