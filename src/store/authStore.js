import { create } from 'zustand';
import authService from '@/features/auth/services/auth.service';
import {
  getActiveAccessToken,
  getActiveUserData,
  setActiveSession,
  clearActiveSession
} from '@/utils/sessionStorageHelper';

export const useAuthStore = create((set, get) => ({
  user: null,
  accessToken: null,
  isAuthenticated: false,
  isLoading: true,
  error: null,

  // Initialize session: loads tab-isolated token and verifies with backend /auth/me
  initializeAuth: async () => {
    if (typeof window === 'undefined') return;

    const token = getActiveAccessToken();
    const cachedUser = getActiveUserData();

    if (!token) {
      set({ isLoading: false, isAuthenticated: false, user: null, accessToken: null });
      return;
    }

    // Set optimistic state from cached tab-specific data so user & role are instantly available
    if (cachedUser) {
      set({ user: cachedUser, accessToken: token, isAuthenticated: true, isLoading: false });
    }

    // Verify session with actual backend /auth/me in background
    try {
      const res = await authService.getCurrentUser();
      if (res?.success && res?.data?.user) {
        const verifiedUser = res.data.user;
        setActiveSession(verifiedUser, token);
        set({
          user: verifiedUser,
          accessToken: token,
          isAuthenticated: true,
          isLoading: false,
          error: null
        });
      } else {
        throw new Error('Session invalid');
      }
    } catch (err) {
      // If backend verification genuinely returned 401/403, clean up session
      if (err.response?.status === 401 || err.response?.status === 403) {
        clearActiveSession();
        set({
          user: null,
          accessToken: null,
          isAuthenticated: false,
          isLoading: false,
          error: null
        });
      } else {
        // Network glitch or offline: keep cached session if available
        if (cachedUser) {
          set({ isLoading: false });
        }
      }
    }
  },

  // Save successful login to tab-scoped storage
  setAuth: (user, accessToken, refreshToken = null) => {
    setActiveSession(user, accessToken, refreshToken);
    set({
      user,
      accessToken,
      isAuthenticated: true,
      isLoading: false,
      error: null
    });
  },

  // Logout & clear tab-scoped state
  logout: async () => {
    try {
      await authService.logout();
    } catch (err) {
      // proceed with local cleanup
    } finally {
      clearActiveSession();
      set({
        user: null,
        accessToken: null,
        isAuthenticated: false,
        isLoading: false,
        error: null
      });
    }
  },

  setError: (error) => set({ error }),
  clearError: () => set({ error: null })
}));
