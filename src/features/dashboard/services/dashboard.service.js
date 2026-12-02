import apiClient from '@/services/api';

export const dashboardService = {
  // Comprehensive CEO Dashboard Stats
  getStats: async (period) => {
    const { data } = await apiClient.get('/dashboard/stats', {
      params: period ? { period } : {}
    });
    return data;
  },

  // Monthly Revenue & Collections Report
  getMonthlyRevenueReport: async (year) => {
    const { data } = await apiClient.get('/dashboard/reports/revenue', {
      params: year ? { year } : {}
    });
    return data;
  },

  // Client Financial Overview
  getClientFinancialReport: async (params) => {
    const { data } = await apiClient.get('/dashboard/reports/client-financials', { params });
    return data;
  },

  // Project Profitability & Performance
  getProjectProfitabilityReport: async (params) => {
    const { data } = await apiClient.get('/dashboard/reports/project-profitability', { params });
    return data;
  },

  // Employee Performance & Workload
  getEmployeePerformanceReport: async (params) => {
    const { data } = await apiClient.get('/dashboard/reports/employee-performance', { params });
    return data;
  },

  // Organization Attendance Report
  getAttendanceReport: async (params) => {
    const { data } = await apiClient.get('/dashboard/reports/attendance', { params });
    return data;
  },

  // Expense Breakdown
  getExpenseReport: async (params) => {
    const { data } = await apiClient.get('/dashboard/reports/expenses', { params });
    return data;
  },

  // Refund Analysis
  getRefundReport: async (params) => {
    const { data } = await apiClient.get('/dashboard/reports/refunds', { params });
    return data;
  },

  // Recent Activity & Audit Logs
  getRecentActivities: async (limit = 15) => {
    const { data } = await apiClient.get('/dashboard/activities', {
      params: { limit }
    });
    return data;
  }
};

export default dashboardService;

