import api from '@/services/api';

export const reportService = {
  getOverview: async (params = {}) => {
    const res = await api.get('/reports/overview', { params });
    return res.data?.data || res.data;
  },

  getBusiness: async (params = {}) => {
    const res = await api.get('/reports/business', { params });
    return res.data?.data || res.data;
  },

  getFinance: async (params = {}) => {
    const res = await api.get('/reports/finance', { params });
    return res.data?.data || res.data;
  },

  getRevenue: async (params = {}) => {
    const res = await api.get('/reports/revenue', { params });
    return res.data?.data || res.data;
  },

  getExpenses: async (params = {}) => {
    const res = await api.get('/reports/expenses', { params });
    return res.data?.data || res.data;
  },

  getProjects: async (params = {}) => {
    const res = await api.get('/reports/projects', { params });
    return res.data?.data || res.data;
  },

  getClients: async (params = {}) => {
    const res = await api.get('/reports/clients', { params });
    return res.data?.data || res.data;
  },

  getEmployees: async () => {
    const res = await api.get('/reports/employees');
    return res.data?.data || res.data;
  },

  // Custom Reports
  listCustom: async () => {
    const res = await api.get('/reports/custom');
    return res.data?.data || res.data;
  },

  createCustom: async (data) => {
    const res = await api.post('/reports/custom', data);
    return res.data?.data || res.data;
  },

  deleteCustom: async (id) => {
    const res = await api.delete(`/reports/custom/${id}`);
    return res.data;
  },

  // Scheduled Reports
  listScheduled: async () => {
    const res = await api.get('/reports/scheduled');
    return res.data?.data || res.data;
  },

  createScheduled: async (data) => {
    const res = await api.post('/reports/scheduled', data);
    return res.data?.data || res.data;
  },

  toggleScheduled: async (id) => {
    const res = await api.patch(`/reports/scheduled/${id}/toggle`);
    return res.data?.data || res.data;
  },

  deleteScheduled: async (id) => {
    const res = await api.delete(`/reports/scheduled/${id}`);
    return res.data;
  }
};

export default reportService;

