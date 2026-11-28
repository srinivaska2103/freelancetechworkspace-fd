'use client';

import { Suspense } from 'react';
import { RoleLoginForm } from '@/features/auth/components/RoleLoginForm';
import { LoadingSpinner } from '@/components/common/Feedback';

export default function ProjectManagerLoginPage() {
  return (
    <div className="min-h-screen bg-[#F7F7FB] flex items-center justify-center p-4 selection:bg-[#6A00F4] selection:text-white">
      <Suspense fallback={<LoadingSpinner />}>
        <RoleLoginForm portalRole="project-manager" />
      </Suspense>
    </div>
  );
}
