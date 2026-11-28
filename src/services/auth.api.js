import apiClient from './api';
import { API_ROUTES } from '@/constants';

export const authApi = {
  login: async (credentials) => {
    const { data } = await apiClient.post(API_ROUTES.AUTH.LOGIN, credentials);
    return data;
  },

  logout: async () => {
    const { data } = await apiClient.post(API_ROUTES.AUTH.LOGOUT);
    return data;
  },

  getCurrentUser: async () => {
    const { data } = await apiClient.get(API_ROUTES.AUTH.ME);
    return data;
  },

  refreshToken: async () => {
    const { data } = await apiClient.post(API_ROUTES.AUTH.REFRESH);
    return data;
  }
};

