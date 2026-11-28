'use client';

import EmployeesListPage from '@/app/(dashboard)/hr/employees/page';
import { TeamNavigationTabs } from '@/components/team/TeamNavigationTabs';

export default function TeamLeaderTeamPage() {
  return (
    <div className="space-y-4">
      <TeamNavigationTabs activeTab="directory" />
      <EmployeesListPage />
    </div>
  );
}
