'use client';

import { useQuery, useQueryClient } from '@tanstack/react-query';
import dashboardService from '../services/dashboard.service';
import { useState } from 'react';

export function useCeoDashboard() {
  const queryClient = useQueryClient();
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [dateFilter, setDateFilter] = useState('THIS_MONTH');

  // Fetch CEO stats
  const statsQuery = useQuery({
    queryKey: ['ceo-stats', dateFilter],
    queryFn: async () => {
      const res = await dashboardService.getStats(dateFilter);
      return res?.data || res;
    },
    staleTime: 30 * 1000
  });

  // Fetch Monthly Revenue & Collections report
  const revenueQuery = useQuery({
    queryKey: ['ceo-revenue-report', selectedYear],
    queryFn: async () => {
      const res = await dashboardService.getMonthlyRevenueReport(selectedYear);
      return res?.data;
    },
    staleTime: 60 * 1000
  });

  // Fetch Recent Activities
  const activitiesQuery = useQuery({
    queryKey: ['ceo-recent-activities'],
    queryFn: async () => {
      const res = await dashboardService.getRecentActivities(12);
      return res?.data || [];
    },
    staleTime: 30 * 1000
  });

  // Manual refresh
  const refreshAll = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ['ceo-stats'] }),
      queryClient.invalidateQueries({ queryKey: ['ceo-revenue-report'] }),
      queryClient.invalidateQueries({ queryKey: ['ceo-recent-activities'] })
    ]);
  };

  return {
    stats: statsQuery.data,
    revenueData: revenueQuery.data,
    activities: activitiesQuery.data,
    isLoading: statsQuery.isLoading || revenueQuery.isLoading,
    isRefreshing: statsQuery.isFetching || revenueQuery.isFetching,
    error: statsQuery.error || revenueQuery.error,
    selectedYear,
    setSelectedYear,
    dateFilter,
    setDateFilter,
    refreshAll,
    lastUpdated: statsQuery.dataUpdatedAt ? new Date(statsQuery.dataUpdatedAt) : new Date()
  };
}

