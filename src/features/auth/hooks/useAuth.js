'use client';

import { useAuthStore } from '@/store/authStore';
import authService from '@/features/auth/services/auth.service';
import { useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { getRoleDefaultRoute } from '@/constants/permissions';
import { getCompanyRoleDashboard, extractCompanySlugFromPath, extractActiveCompanySlug } from '@/utils/companyHelper';

export function useAuth() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, accessToken, isAuthenticated, isLoading, setAuth, logout } = useAuthStore();
  const [submitting, setSubmitting] = useState(false);
  const [authError, setAuthError] = useState(null);

  // Helper to resolve company-scoped or default dashboard route
  const resolveTargetRoute = (userRole, userData = null) => {
    // 1. Prioritize authenticated user's associated company
    let companySlug = userData?.company?.companySlug || userData?.companySlug || user?.company?.companySlug || user?.companySlug;
    
    // 2. Next check domain or current pathname (e.g. workspace.wipro.in or /wipro/login)
    if (!companySlug && typeof window !== 'undefined') {
      companySlug = extractActiveCompanySlug(window.location.pathname, window.location.hostname);
    }

    // 3. Next check tab sessionStorage
    if (!companySlug && typeof window !== 'undefined') {
      try {
        companySlug = sessionStorage.getItem('vexa_company_slug');
      } catch (e) {}
    }

    // 4. Fallback default
    companySlug = companySlug || 'freelance-tech';

    const companyRoute = getCompanyRoleDashboard(companySlug, userRole);
    const reqRedirect = searchParams?.get('redirect');

    if (reqRedirect && !reqRedirect.includes('/login')) {
      return reqRedirect;
    }
    return companyRoute;
  };

  const login = async (credentials) => {
    setSubmitting(true);
    setAuthError(null);

    try {
      const res = await authService.login(credentials);
      if (res?.success && res?.data) {
        setAuth(res.data.user, res.data.accessToken, res.data.refreshToken);

        const targetRoute = resolveTargetRoute(res.data.user.role, res.data.user);
        router.push(targetRoute);
        return { success: true, user: res.data.user };
      } else {
        throw new Error(res?.message || 'Invalid email or password.');
      }
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Login failed. Please check your credentials.';
      setAuthError(msg);
      return { success: false, error: msg };
    } finally {
      setSubmitting(false);
    }
  };

  const sendOtp = async (email) => {
    setSubmitting(true);
    setAuthError(null);

    try {
      const res = await authService.sendOtp({ email });
      if (res?.success) {
        return { success: true, data: res };
      } else {
        throw new Error(res?.message || 'Failed to send verification code.');
      }
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Failed to send verification code.';
      setAuthError(msg);
      return { success: false, error: msg };
    } finally {
      setSubmitting(false);
    }
  };

  const verifyOtp = async (email, otp, requestedRole = null) => {
    setSubmitting(true);
    setAuthError(null);

    try {
      const res = await authService.verifyOtp({ email, otp, requestedRole });
      if (res?.success && res?.data) {
        setAuth(res.data.user, res.data.accessToken, res.data.refreshToken);

        const targetRoute = resolveTargetRoute(res.data.user.role, res.data.user);
        router.push(targetRoute);
        return { success: true, user: res.data.user };
      } else {
        throw new Error(res?.message || 'Invalid or expired verification code.');
      }
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Invalid verification code.';
      setAuthError(msg);
      return { success: false, error: msg };
    } finally {
      setSubmitting(false);
    }
  };

  const signOut = async () => {
    await logout();
    router.push('/login');
  };

  return {
    user,
    accessToken,
    isAuthenticated,
    isLoading,
    submitting,
    authError,
    setAuthError,
    login,
    sendOtp,
    verifyOtp,
    signOut
  };
}

