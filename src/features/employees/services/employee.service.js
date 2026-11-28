import apiClient from '@/services/api';

export const employeeService = {
  getEmployees: async (params) => {
    const { data } = await apiClient.get('/employees', { params });
    return data;
  },
  getAll: async (params) => {
    const { data } = await apiClient.get('/employees', { params });
    return data;
  },
  getById: async (id) => {
    const { data } = await apiClient.get(`/employees/${id}`);
    return data;
  },
  create: async (payload) => {
    const { data } = await apiClient.post('/employees', payload);
    return data;
  },
  update: async (id, payload) => {
    const { data } = await apiClient.put(`/employees/${id}`, payload);
    return data;
  }
};

export default employeeService;

