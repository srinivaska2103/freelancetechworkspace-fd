import apiClient from './api';
import { API_ROUTES } from '@/constants';

export const paymentsApi = {
  getAll: async (params) => {
    const { data } = await apiClient.get(API_ROUTES.FINANCE.PAYMENTS, { params });
    return data;
  },
  create: async (payload) => {
    const { data } = await apiClient.post(API_ROUTES.FINANCE.PAYMENTS, payload);
    return data;
  },
  allocate: async (id, payload) => {
    const { data } = await apiClient.post(`${API_ROUTES.FINANCE.PAYMENTS}/${id}/allocate`, payload);
    return data;
  }
};

