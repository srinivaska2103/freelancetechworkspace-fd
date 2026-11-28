import apiClient from './api';
import { API_ROUTES } from '@/constants';

export const clientsApi = {
  getAll: async (params) => {
    const { data } = await apiClient.get(API_ROUTES.CLIENTS, { params });
    return data;
  },
  getById: async (id) => {
    const { data } = await apiClient.get(`${API_ROUTES.CLIENTS}/${id}`);
    return data;
  },
  create: async (payload) => {
    const { data } = await apiClient.post(API_ROUTES.CLIENTS, payload);
    return data;
  },
  update: async (id, payload) => {
    const { data } = await apiClient.put(`${API_ROUTES.CLIENTS}/${id}`, payload);
    return data;
  }
};

