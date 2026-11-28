export const ROLES = {
  CEO: 'CEO',
  HR_MANAGER: 'HR_MANAGER',
  PROJECT_MANAGER: 'PROJECT_MANAGER',
  TEAM_LEADER: 'TEAM_LEADER',
  EMPLOYEE: 'EMPLOYEE',
  FINANCE_MANAGER: 'FINANCE_MANAGER',
  CLIENT: 'CLIENT'
};

export const STORAGE_KEYS = {
  ACCESS_TOKEN: 'vexa_access_token',
  REFRESH_TOKEN: 'vexa_refresh_token',
  USER_DATA: 'vexa_user_data',
  TAB_SESSION_ID: 'vexa_tab_session_id',
  THEME: 'vexa_theme',
  PORTAL_SESSION: 'vexa_portal_session'
};

export const API_ROUTES = {
  AUTH: {
    LOGIN: '/auth/login',
    LOGOUT: '/auth/logout',
    REFRESH: '/auth/refresh-token',
    ME: '/auth/me'
  },
  CLIENTS: '/clients',
  LEADS: '/leads',
  ONBOARDING: '/onboardings',
  QUOTATIONS: '/quotations',
  PROJECTS: '/projects',
  TASKS: '/tasks',
  FINANCE: {
    PAYMENTS: '/finance/payments',
    INVOICES: '/finance/invoices',
    EXPENSES: '/finance/expenses'
  },
  REFUNDS: '/refunds',
  EMPLOYEES: '/employees',
  DEPARTMENTS: '/departments',
  DESIGNATIONS: '/designations',
  HRM: {
    ATTENDANCE: '/hrm/attendance',
    LEAVES: '/hrm/leaves',
    PAYROLL: '/hrm/payroll'
  },
  DASHBOARD: {
    STATS: '/dashboard/stats',
    REPORTS: '/dashboard/reports',
    ACTIVITIES: '/dashboard/activities'
  },
  NOTIFICATIONS: '/notifications'
};
