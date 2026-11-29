/**
 * Tab-Isolated Session Storage Helper
 * 
 * Strict Architecture:
 * 1. CEO, HR, Employee, Finance Manager, PM, TL, Admin can remain independently logged in across different tabs.
 * 2. Every tab holds its own:
 *    - accessToken
 *    - refreshToken
 *    - tabSessionId (unique to each browser tab)
 *    - authenticatedUser
 *    - companyId
 *    - userRole
 *    - activePortal
 * 3. ZERO active tokens or user credentials written to shared origin localStorage.
 * 4. Page refresh inside a tab strictly restores that tab's session.
 */

import { STORAGE_KEYS } from '@/constants';

/**
 * Ensures this tab has a unique Tab Session ID.
 */
export function getOrCreateTabSessionId() {
  if (typeof window === 'undefined') return null;
  try {
    let id = sessionStorage.getItem(STORAGE_KEYS.TAB_SESSION_ID);
    if (!id) {
      id = 'tab_' + Math.random().toString(36).substring(2, 11) + '_' + Date.now();
      sessionStorage.setItem(STORAGE_KEYS.TAB_SESSION_ID, id);
    }
    return id;
  } catch {
    return null;
  }
}

/**
 * Returns the current tab's active access token.
 */
export function getActiveAccessToken() {
  if (typeof window === 'undefined') return null;
  try {
    return sessionStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN) || null;
  } catch {
    return null;
  }
}

/**
 * Returns the current tab's active refresh token.
 */
export function getActiveRefreshToken() {
  if (typeof window === 'undefined') return null;
  try {
    return sessionStorage.getItem(STORAGE_KEYS.REFRESH_TOKEN) || null;
  } catch {
    return null;
  }
}

/**
 * Returns cached user data strictly from this tab's sessionStorage.
 */
export function getActiveUserData() {
  if (typeof window === 'undefined') return null;
  try {
    const raw = sessionStorage.getItem(STORAGE_KEYS.USER_DATA);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

/**
 * Saves tab-isolated authentication session into sessionStorage only.
 */
export function setActiveSession(user, accessToken, refreshToken = null) {
  if (typeof window === 'undefined') return;

  try {
    getOrCreateTabSessionId();
    const role = user?.role || 'EMPLOYEE';
    const realm = role.toLowerCase();
    const companyId = user?.companyId || user?.company?.id || null;
    const companySlug = user?.company?.companySlug || user?.companySlug || null;

    if (accessToken) {
      sessionStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, accessToken);
    }
    if (refreshToken) {
      sessionStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, refreshToken);
    }
    if (user) {
      sessionStorage.setItem(STORAGE_KEYS.USER_DATA, JSON.stringify(user));
    }
    sessionStorage.setItem(STORAGE_KEYS.PORTAL_SESSION, realm);
    if (companyId) {
      sessionStorage.setItem('vexa_company_id', companyId);
    }
    if (companySlug) {
      sessionStorage.setItem('vexa_company_slug', companySlug);
    }

    // Clean legacy localStorage to prevent cross-tab leaks
    localStorage.removeItem(STORAGE_KEYS.ACCESS_TOKEN);
    localStorage.removeItem(STORAGE_KEYS.REFRESH_TOKEN);
    localStorage.removeItem(STORAGE_KEYS.USER_DATA);
    localStorage.removeItem('auth-storage');
  } catch (e) {
    console.error('Failed to set tab-isolated session:', e);
  }
}

/**
 * Clears only the current tab's session without destroying another tab's active session.
 */
export function clearActiveSession() {
  if (typeof window === 'undefined') return;

  try {
    sessionStorage.removeItem(STORAGE_KEYS.ACCESS_TOKEN);
    sessionStorage.removeItem(STORAGE_KEYS.REFRESH_TOKEN);
    sessionStorage.removeItem(STORAGE_KEYS.USER_DATA);
    sessionStorage.removeItem(STORAGE_KEYS.PORTAL_SESSION);
    sessionStorage.removeItem(STORAGE_KEYS.TAB_SESSION_ID);
    sessionStorage.removeItem('vexa_company_id');
    sessionStorage.removeItem('vexa_company_slug');

    localStorage.removeItem(STORAGE_KEYS.ACCESS_TOKEN);
    localStorage.removeItem(STORAGE_KEYS.REFRESH_TOKEN);
    localStorage.removeItem(STORAGE_KEYS.USER_DATA);
  } catch (e) {
    console.error('Failed to clear session:', e);
  }
}
