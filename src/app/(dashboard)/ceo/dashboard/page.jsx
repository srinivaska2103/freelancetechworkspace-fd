'use client';

import { useCeoDashboard } from '@/features/dashboard/hooks/useCeoDashboard';
import { DashboardHeader } from '@/features/dashboard/components/DashboardHeader';
import { BusinessOverview } from '@/features/dashboard/components/BusinessOverview';
import { FinancialOverview } from '@/features/dashboard/components/FinancialOverview';
import { FinancialCharts } from '@/features/dashboard/components/FinancialCharts';
import { ProjectAnalytics } from '@/features/dashboard/components/ProjectAnalytics';
import { RecentActivities } from '@/features/dashboard/components/RecentActivities';
import { PendingActions } from '@/features/dashboard/components/PendingActions';
import { QuickActions } from '@/features/dashboard/components/QuickActions';
import { LoadingSpinner, ErrorState } from '@/components/common/Feedback';

export default function CeoDashboardPage() {
  const {
    stats,
    revenueData,
    activities,
    isLoading,
    isRefreshing,
    error,
    selectedYear,
    setSelectedYear,
    dateFilter,
    setDateFilter,
    refreshAll,
    lastUpdated
  } = useCeoDashboard();

  if (isLoading) {
    return (
      <div className="py-20 flex flex-col items-center justify-center">
        <LoadingSpinner size="lg" />
        <p className="mt-3 text-xs font-mono text-slate-400">Loading CEO Business Intelligence...</p>
      </div>
    );
  }

  if (error) {
    return (
      <ErrorState
        title="Failed to Load CEO Dashboard"
        message={error.message || 'Unable to retrieve statistics from backend.'}
        onRetry={refreshAll}
      />
    );
  }

  return (
    <div className="space-y-6">
      <DashboardHeader
        onRefresh={refreshAll}
        isRefreshing={isRefreshing}
        dateFilter={dateFilter}
        onDateFilterChange={setDateFilter}
        lastUpdated={lastUpdated}
      />

      <BusinessOverview stats={stats?.business} />

      <FinancialOverview stats={stats?.finance} />

      <FinancialCharts
        revenueData={revenueData}
        selectedYear={selectedYear}
        onYearChange={setSelectedYear}
      />

      <div className="space-y-6">
        <ProjectAnalytics stats={stats?.projects} />

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          <RecentActivities activities={activities} />
          <div className="space-y-6">
            <PendingActions stats={stats?.pending} />
            <QuickActions />
          </div>
        </div>
      </div>
    </div>
  );
}

