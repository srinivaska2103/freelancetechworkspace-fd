import apiClient from '@/services/api';

export const authService = {
  login: async ({ email, password, requestedRole }) => {
    const { data } = await apiClient.post('/auth/login', { email, password, requestedRole });
    return data;
  },

  sendOtp: async ({ email }) => {
    const { data } = await apiClient.post('/auth/otp/send', { email });
    return data;
  },

  verifyOtp: async ({ email, otp, requestedRole }) => {
    const { data } = await apiClient.post('/auth/otp/verify', { email, otp, requestedRole });
    return data;
  },

  logout: async (refreshToken) => {
    const { data } = await apiClient.post('/auth/logout', { refreshToken });
    return data;
  },

  getCurrentUser: async () => {
    const { data } = await apiClient.get('/auth/me');
    return data;
  },

  refreshToken: async (refreshToken) => {
    const { data } = await apiClient.post('/auth/refresh-token', { refreshToken });
    return data;
  },

  changePassword: async ({ currentPassword, newPassword }) => {
    const { data } = await apiClient.post('/auth/change-password', {
      currentPassword,
      newPassword
    });
    return data;
  },

  forgotPassword: async ({ email }) => {
    const { data } = await apiClient.post('/auth/forgot-password', { email });
    return data;
  },

  resetPassword: async ({ token, newPassword }) => {
    const { data } = await apiClient.post('/auth/reset-password', {
      token,
      newPassword
    });
    return data;
  }
};

export default authService;

