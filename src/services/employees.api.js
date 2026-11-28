import apiClient from './api';
import { API_ROUTES } from '@/constants';

export const employeesApi = {
  getAll: async (params) => {
    const { data } = await apiClient.get(API_ROUTES.EMPLOYEES, { params });
    return data;
  },
  getById: async (id) => {
    const { data } = await apiClient.get(`${API_ROUTES.EMPLOYEES}/${id}`);
    return data;
  },
  create: async (payload) => {
    const { data } = await apiClient.post(API_ROUTES.EMPLOYEES, payload);
    return data;
  }
};

