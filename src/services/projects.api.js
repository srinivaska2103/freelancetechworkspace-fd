import apiClient from './api';
import { API_ROUTES } from '@/constants';

export const projectsApi = {
  getAll: async (params) => {
    const { data } = await apiClient.get(API_ROUTES.PROJECTS, { params });
    return data;
  },
  getById: async (id) => {
    const { data } = await apiClient.get(`${API_ROUTES.PROJECTS}/${id}`);
    return data;
  },
  create: async (payload) => {
    const { data } = await apiClient.post(API_ROUTES.PROJECTS, payload);
    return data;
  },
  update: async (id, payload) => {
    const { data } = await apiClient.put(`${API_ROUTES.PROJECTS}/${id}`, payload);
    return data;
  }
};

