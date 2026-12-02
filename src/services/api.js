import axios from 'axios';
import { STORAGE_KEYS } from '@/constants';
import { 
  getActiveAccessToken, 
  getActiveRefreshToken, 
  clearActiveSession, 
  setActiveSession,
  getActiveUserData
} from '@/utils/sessionStorageHelper';

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1';

export const apiClient = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Proactive silent token refresh timer (per-tab)
let proactiveRefreshTimer = null;

const decodeJwtExpMs = (token) => {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const payload = JSON.parse(atob(parts[1].replace(/-/g, '+').replace(/_/g, '/')));
    return payload?.exp ? payload.exp * 1000 : null;
  } catch {
    return null;
  }
};

export const scheduleProactiveRefresh = (accessToken) => {
  if (typeof window === 'undefined' || !accessToken) return;
  if (proactiveRefreshTimer) {
    clearTimeout(proactiveRefreshTimer);
    proactiveRefreshTimer = null;
  }
  const expMs = decodeJwtExpMs(accessToken);
  if (!expMs) return;
  // Refresh 60 seconds before expiry (minimum 5s delay)
  const delayMs = Math.max(expMs - Date.now() - 60000, 5000);
  proactiveRefreshTimer = setTimeout(async () => {
    const currentRefreshToken = getActiveRefreshToken();
    if (!currentRefreshToken || isRefreshing) return;
    isRefreshing = true;
    try {
      const { data } = await axios.post(`${BASE_URL}/auth/refresh-token`, {
        refreshToken: currentRefreshToken
      });
      const newAccessToken = data?.data?.accessToken;
      const newRefreshToken = data?.data?.refreshToken;
      if (newAccessToken) {
        const user = getActiveUserData();
        setActiveSession(user, newAccessToken, newRefreshToken || currentRefreshToken);
        apiClient.defaults.headers.common.Authorization = `Bearer ${newAccessToken}`;
        scheduleProactiveRefresh(newAccessToken);
      }
    } catch {
      // Silent failure: 401 interceptor will handle genuine expiration on next request
    } finally {
      isRefreshing = false;
    }
  }, delayMs);
};

// Request Interceptor: Attach Bearer JWT token from tab-isolated session
apiClient.interceptors.request.use(
  (config) => {
    if (typeof window !== 'undefined') {
      const token = getActiveAccessToken();
      if (token && !config.headers.Authorization) {
        config.headers.Authorization = `Bearer ${token}`;
        if (!proactiveRefreshTimer) {
          scheduleProactiveRefresh(token);
        }
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor: Tab-isolated refresh token rotation
let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Do not attempt token refresh for public authentication endpoints
    const isAuthRoute =
      originalRequest.url?.includes('/auth/login') ||
      originalRequest.url?.includes('/auth/otp/send') ||
      originalRequest.url?.includes('/auth/otp/verify') ||
      originalRequest.url?.includes('/auth/signup') ||
      originalRequest.url?.includes('/auth/verify-signup-otp') ||
      originalRequest.url?.includes('/auth/refresh-token') ||
      originalRequest.url?.includes('/auth/forgot-password') ||
      originalRequest.url?.includes('/auth/reset-password');

    if (error.response?.status === 401 && !originalRequest._retry && !isAuthRoute) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            originalRequest.headers.Authorization = `Bearer ${token}`;
            return apiClient(originalRequest);
          })
          .catch((err) => Promise.reject(err));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const currentRefreshToken = getActiveRefreshToken();
        if (!currentRefreshToken) {
          throw new Error('No refresh token available in current tab session.');
        }

        const { data } = await axios.post(
          `${BASE_URL}/auth/refresh-token`,
          { refreshToken: currentRefreshToken }
        );

        const newAccessToken = data?.data?.accessToken;
        const newRefreshToken = data?.data?.refreshToken;

        if (newAccessToken) {
          const user = getActiveUserData();
          // Update tab-isolated tokens
          setActiveSession(user, newAccessToken, newRefreshToken || currentRefreshToken);

          apiClient.defaults.headers.common.Authorization = `Bearer ${newAccessToken}`;
          scheduleProactiveRefresh(newAccessToken);
          processQueue(null, newAccessToken);
          originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
          return apiClient(originalRequest);
        } else {
          throw new Error('Refresh token response missing access token');
        }
      } catch (refreshError) {
        processQueue(refreshError, null);
        const status = refreshError?.response?.status;
        const isInvalidSession = status === 401 || status === 403;
        if (typeof window !== 'undefined' && isInvalidSession) {
          clearActiveSession();
          if (!window.location.pathname.startsWith('/login') && !window.location.pathname.startsWith('/signup')) {
            window.location.href = `/login?redirect=${encodeURIComponent(window.location.pathname)}`;
          }
        }
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

export default apiClient;
