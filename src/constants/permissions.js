export const ROLES = {
  CEO: 'CEO',
  ADMIN: 'ADMIN',
  HR_MANAGER: 'HR_MANAGER',
  PROJECT_MANAGER: 'PROJECT_MANAGER',
  TEAM_LEADER: 'TEAM_LEADER',
  EMPLOYEE: 'EMPLOYEE',
  FINANCE_MANAGER: 'FINANCE_MANAGER',
  CLIENT: 'CLIENT'
};

export const ROLE_PORTAL_MAP = {
  [ROLES.CEO]: '/ceo/dashboard',
  [ROLES.ADMIN]: '/admin/dashboard',
  [ROLES.HR_MANAGER]: '/hr/dashboard',
  [ROLES.FINANCE_MANAGER]: '/finance/dashboard',
  [ROLES.PROJECT_MANAGER]: '/project-manager/dashboard',
  [ROLES.TEAM_LEADER]: '/team-leader/dashboard',
  [ROLES.EMPLOYEE]: '/employee/dashboard'
};

export const getRoleDefaultRoute = (role) => {
  return ROLE_PORTAL_MAP[role] || '/employee/dashboard';
};

// Route permission mapping: which roles have access to which route prefixes
export const ROUTE_PERMISSIONS = {
  // 1. CEO Portal
  '/ceo': [ROLES.CEO, ROLES.ADMIN],
  '/ceo/chat': [ROLES.CEO, ROLES.ADMIN],
  '/ceo/reports/finance': [ROLES.CEO, ROLES.ADMIN],

  // 2. Admin Portal
  '/admin': [ROLES.ADMIN, ROLES.CEO],
  '/admin/chat': [ROLES.ADMIN, ROLES.CEO],
  '/admin/work-schedules': [ROLES.ADMIN, ROLES.CEO],
  '/admin/leave-management': [ROLES.ADMIN, ROLES.CEO],

  // 3. HR Portal
  '/hr': [ROLES.CEO, ROLES.ADMIN, ROLES.HR_MANAGER],
  '/hr/chat': [ROLES.CEO, ROLES.ADMIN, ROLES.HR_MANAGER],
  '/hr/work-schedules': [ROLES.CEO, ROLES.ADMIN, ROLES.HR_MANAGER],
  '/hr/leave-management': [ROLES.CEO, ROLES.ADMIN, ROLES.HR_MANAGER],

  // 4. Project Manager Portal
  '/project-manager': [ROLES.CEO, ROLES.ADMIN, ROLES.PROJECT_MANAGER],
  '/project-manager/chat': [ROLES.CEO, ROLES.ADMIN, ROLES.PROJECT_MANAGER],
  '/project-manager/leave': [ROLES.CEO, ROLES.ADMIN, ROLES.PROJECT_MANAGER],
  '/project-manager/attendance': [ROLES.CEO, ROLES.ADMIN, ROLES.PROJECT_MANAGER],

  // 5. Team Leader Portal
  '/team-leader': [ROLES.CEO, ROLES.ADMIN, ROLES.TEAM_LEADER],
  '/team-leader/chat': [ROLES.CEO, ROLES.ADMIN, ROLES.TEAM_LEADER],
  '/team-leader/leave': [ROLES.CEO, ROLES.ADMIN, ROLES.TEAM_LEADER],
  '/team-leader/leave-requests': [ROLES.CEO, ROLES.ADMIN, ROLES.TEAM_LEADER],

  // 6. Employee Portal
  '/employee': [ROLES.EMPLOYEE, ROLES.CEO, ROLES.ADMIN],
  '/employee/chat': [ROLES.EMPLOYEE, ROLES.CEO, ROLES.ADMIN],
  '/employee/work-schedules': [ROLES.EMPLOYEE, ROLES.CEO, ROLES.ADMIN],
  '/employee/leave-management': [ROLES.EMPLOYEE, ROLES.CEO, ROLES.ADMIN],
  '/employee/leave': [ROLES.EMPLOYEE, ROLES.CEO, ROLES.ADMIN],
  '/employee/leave-history': [ROLES.EMPLOYEE, ROLES.CEO, ROLES.ADMIN],
  '/employee/attendance': [ROLES.EMPLOYEE, ROLES.CEO, ROLES.ADMIN],
  '/employee/profile': [ROLES.EMPLOYEE, ROLES.CEO, ROLES.ADMIN],
  '/employee/claims': [ROLES.EMPLOYEE, ROLES.CEO, ROLES.ADMIN],

  // 7. Finance Portal
  '/finance': [ROLES.CEO, ROLES.ADMIN, ROLES.FINANCE_MANAGER],
  '/finance/chat': [ROLES.CEO, ROLES.ADMIN, ROLES.FINANCE_MANAGER],
  '/finance/leave': [ROLES.CEO, ROLES.ADMIN, ROLES.FINANCE_MANAGER],
  '/finance/attendance': [ROLES.CEO, ROLES.ADMIN, ROLES.FINANCE_MANAGER],

  // General Chat
  '/chat': [ROLES.CEO, ROLES.ADMIN, ROLES.HR_MANAGER, ROLES.PROJECT_MANAGER, ROLES.TEAM_LEADER, ROLES.EMPLOYEE, ROLES.FINANCE_MANAGER],

  // Shared / Legacy Business Routes (Backward compatibility with Admin & CEO full access)
  '/dashboard': [ROLES.CEO, ROLES.ADMIN, ROLES.HR_MANAGER, ROLES.PROJECT_MANAGER, ROLES.TEAM_LEADER, ROLES.FINANCE_MANAGER],
  '/crm': [ROLES.CEO, ROLES.ADMIN, ROLES.HR_MANAGER, ROLES.PROJECT_MANAGER, ROLES.TEAM_LEADER, ROLES.FINANCE_MANAGER],
  '/crm/leads': [ROLES.CEO, ROLES.ADMIN, ROLES.HR_MANAGER, ROLES.PROJECT_MANAGER, ROLES.TEAM_LEADER],
  '/crm/clients': [ROLES.CEO, ROLES.ADMIN, ROLES.HR_MANAGER, ROLES.PROJECT_MANAGER, ROLES.TEAM_LEADER, ROLES.FINANCE_MANAGER],
  '/crm/contacts': [ROLES.CEO, ROLES.ADMIN, ROLES.HR_MANAGER, ROLES.PROJECT_MANAGER, ROLES.TEAM_LEADER],
  '/crm/documents': [ROLES.CEO, ROLES.ADMIN, ROLES.HR_MANAGER, ROLES.PROJECT_MANAGER],
  '/crm/follow-ups': [ROLES.CEO, ROLES.ADMIN, ROLES.HR_MANAGER, ROLES.PROJECT_MANAGER, ROLES.TEAM_LEADER],
  '/clients': [ROLES.CEO, ROLES.ADMIN, ROLES.PROJECT_MANAGER, ROLES.HR_MANAGER, ROLES.FINANCE_MANAGER],
  '/leads': [ROLES.CEO, ROLES.ADMIN, ROLES.PROJECT_MANAGER, ROLES.HR_MANAGER],
  '/onboarding': [ROLES.CEO, ROLES.ADMIN, ROLES.PROJECT_MANAGER, ROLES.HR_MANAGER, ROLES.TEAM_LEADER],
  '/onboarding/clients': [ROLES.CEO, ROLES.ADMIN, ROLES.PROJECT_MANAGER, ROLES.HR_MANAGER, ROLES.TEAM_LEADER],
  '/onboarding/new': [ROLES.CEO, ROLES.ADMIN, ROLES.PROJECT_MANAGER, ROLES.HR_MANAGER],
  '/quotations': [ROLES.CEO, ROLES.ADMIN, ROLES.PROJECT_MANAGER, ROLES.FINANCE_MANAGER, ROLES.TEAM_LEADER],
  '/quotations/new': [ROLES.CEO, ROLES.ADMIN, ROLES.PROJECT_MANAGER, ROLES.FINANCE_MANAGER],
  '/projects': [ROLES.CEO, ROLES.ADMIN, ROLES.PROJECT_MANAGER, ROLES.TEAM_LEADER, ROLES.EMPLOYEE, ROLES.FINANCE_MANAGER, ROLES.HR_MANAGER],
  '/projects/list': [ROLES.CEO, ROLES.ADMIN, ROLES.PROJECT_MANAGER, ROLES.TEAM_LEADER, ROLES.EMPLOYEE, ROLES.FINANCE_MANAGER, ROLES.HR_MANAGER],
  '/projects/new': [ROLES.CEO, ROLES.ADMIN, ROLES.PROJECT_MANAGER, ROLES.TEAM_LEADER],
  '/projects/calendar': [ROLES.CEO, ROLES.ADMIN, ROLES.PROJECT_MANAGER, ROLES.TEAM_LEADER, ROLES.EMPLOYEE],
  '/projects/milestones': [ROLES.CEO, ROLES.ADMIN, ROLES.PROJECT_MANAGER, ROLES.TEAM_LEADER, ROLES.EMPLOYEE],
  '/projects/tasks': [ROLES.CEO, ROLES.ADMIN, ROLES.PROJECT_MANAGER, ROLES.TEAM_LEADER, ROLES.EMPLOYEE],
  '/projects/documents': [ROLES.CEO, ROLES.ADMIN, ROLES.PROJECT_MANAGER, ROLES.TEAM_LEADER, ROLES.EMPLOYEE],
  '/milestones': [ROLES.CEO, ROLES.ADMIN, ROLES.PROJECT_MANAGER, ROLES.TEAM_LEADER],
  '/tasks': [ROLES.CEO, ROLES.ADMIN, ROLES.PROJECT_MANAGER, ROLES.TEAM_LEADER, ROLES.EMPLOYEE],
  '/payments': [ROLES.CEO, ROLES.ADMIN, ROLES.FINANCE_MANAGER],
  '/refunds': [ROLES.CEO, ROLES.ADMIN, ROLES.FINANCE_MANAGER, ROLES.HR_MANAGER, ROLES.PROJECT_MANAGER, ROLES.TEAM_LEADER],
  '/invoices': [ROLES.CEO, ROLES.ADMIN, ROLES.FINANCE_MANAGER, ROLES.PROJECT_MANAGER],
  '/expenses': [ROLES.CEO, ROLES.ADMIN, ROLES.FINANCE_MANAGER, ROLES.PROJECT_MANAGER, ROLES.HR_MANAGER],
  '/accounting': [ROLES.CEO, ROLES.ADMIN, ROLES.FINANCE_MANAGER, ROLES.PROJECT_MANAGER],
  '/accounting/invoices': [ROLES.CEO, ROLES.ADMIN, ROLES.FINANCE_MANAGER, ROLES.PROJECT_MANAGER],
  '/accounting/invoices/new': [ROLES.CEO, ROLES.ADMIN, ROLES.FINANCE_MANAGER],
  '/accounting/credit-notes': [ROLES.CEO, ROLES.ADMIN, ROLES.FINANCE_MANAGER],
  '/accounting/expenses': [ROLES.CEO, ROLES.ADMIN, ROLES.FINANCE_MANAGER, ROLES.PROJECT_MANAGER, ROLES.HR_MANAGER],
  '/accounting/expenses/new': [ROLES.CEO, ROLES.ADMIN, ROLES.FINANCE_MANAGER, ROLES.PROJECT_MANAGER],
  '/accounting/reports': [ROLES.CEO, ROLES.ADMIN, ROLES.FINANCE_MANAGER],
  '/employees': [ROLES.CEO, ROLES.ADMIN, ROLES.HR_MANAGER],
  '/departments': [ROLES.CEO, ROLES.ADMIN, ROLES.HR_MANAGER],
  '/designations': [ROLES.CEO, ROLES.ADMIN, ROLES.HR_MANAGER],
  '/organization/departments': [ROLES.CEO, ROLES.ADMIN, ROLES.HR_MANAGER],
  '/organization/designations': [ROLES.CEO, ROLES.ADMIN, ROLES.HR_MANAGER],
  '/attendance': [ROLES.CEO, ROLES.ADMIN, ROLES.HR_MANAGER, ROLES.PROJECT_MANAGER, ROLES.TEAM_LEADER, ROLES.EMPLOYEE],
  '/leave': [ROLES.CEO, ROLES.ADMIN, ROLES.HR_MANAGER, ROLES.PROJECT_MANAGER, ROLES.TEAM_LEADER, ROLES.EMPLOYEE],
  '/payroll': [ROLES.CEO, ROLES.ADMIN, ROLES.HR_MANAGER, ROLES.FINANCE_MANAGER],
  '/announcements': [ROLES.CEO, ROLES.ADMIN, ROLES.HR_MANAGER, ROLES.PROJECT_MANAGER, ROLES.TEAM_LEADER, ROLES.EMPLOYEE, ROLES.FINANCE_MANAGER],
  '/notifications': [ROLES.CEO, ROLES.ADMIN, ROLES.HR_MANAGER, ROLES.PROJECT_MANAGER, ROLES.TEAM_LEADER, ROLES.EMPLOYEE, ROLES.FINANCE_MANAGER],
  '/reports': [ROLES.CEO, ROLES.ADMIN, ROLES.FINANCE_MANAGER, ROLES.HR_MANAGER, ROLES.PROJECT_MANAGER],
  '/reports/business': [ROLES.CEO, ROLES.ADMIN, ROLES.FINANCE_MANAGER, ROLES.PROJECT_MANAGER],
  '/reports/finance': [ROLES.CEO, ROLES.ADMIN, ROLES.FINANCE_MANAGER],
  '/reports/revenue': [ROLES.CEO, ROLES.ADMIN, ROLES.FINANCE_MANAGER],
  '/reports/expenses': [ROLES.CEO, ROLES.ADMIN, ROLES.FINANCE_MANAGER, ROLES.PROJECT_MANAGER],
  '/reports/projects': [ROLES.CEO, ROLES.ADMIN, ROLES.FINANCE_MANAGER, ROLES.PROJECT_MANAGER, ROLES.TEAM_LEADER],
  '/reports/clients': [ROLES.CEO, ROLES.ADMIN, ROLES.FINANCE_MANAGER, ROLES.PROJECT_MANAGER],
  '/reports/employees': [ROLES.CEO, ROLES.ADMIN, ROLES.HR_MANAGER, ROLES.PROJECT_MANAGER],
  '/reports/attendance': [ROLES.CEO, ROLES.ADMIN, ROLES.HR_MANAGER, ROLES.PROJECT_MANAGER, ROLES.TEAM_LEADER, ROLES.EMPLOYEE],
  '/reports/payroll': [ROLES.CEO, ROLES.ADMIN, ROLES.HR_MANAGER, ROLES.FINANCE_MANAGER],
  '/reports/custom': [ROLES.CEO, ROLES.ADMIN, ROLES.FINANCE_MANAGER, ROLES.HR_MANAGER, ROLES.PROJECT_MANAGER],
  '/reports/scheduled': [ROLES.CEO, ROLES.ADMIN, ROLES.FINANCE_MANAGER, ROLES.HR_MANAGER],
  '/settings': [ROLES.CEO, ROLES.ADMIN, ROLES.HR_MANAGER, ROLES.PROJECT_MANAGER, ROLES.TEAM_LEADER, ROLES.EMPLOYEE, ROLES.FINANCE_MANAGER]
};

export const hasRoutePermission = (userRole, path) => {
  if (!userRole) return false;
  // CEO and ADMIN have master access to view all tabs and portals
  if (userRole === ROLES.CEO || userRole === ROLES.ADMIN) return true;

  // Normalize path by stripping dynamic company prefix if present:
  // e.g., /vexatech/hr/dashboard -> /hr/dashboard
  // e.g., /freelancetech/employee/leave -> /employee/leave
  let normalizedPath = path || '';
  const parts = normalizedPath.split('/').filter(Boolean);
  if (parts.length > 0) {
    const reserved = ['admin', 'ceo', 'hr', 'employee', 'finance', 'project-manager', 'team-leader', 'dashboard', 'chat', 'crm', 'projects', 'tasks', 'clients', 'onboarding', 'quotations', 'payments', 'refunds', 'invoices', 'expenses', 'accounting', 'employees', 'departments', 'attendance', 'leave', 'payroll', 'announcements', 'notifications', 'reports', 'settings'];
    if (!reserved.includes(parts[0].toLowerCase())) {
      // First part is the company slug, strip it
      normalizedPath = '/' + parts.slice(1).join('/');
    }
  }

  // Strict portal boundaries for non-admin roles:
  // Employee must never access /admin, /ceo, /hr, /finance, /project-manager, or /team-leader
  if (userRole === ROLES.EMPLOYEE) {
    if (
      normalizedPath.startsWith('/admin') ||
      normalizedPath.startsWith('/ceo') ||
      normalizedPath.startsWith('/hr') ||
      normalizedPath.startsWith('/finance') ||
      normalizedPath.startsWith('/project-manager') ||
      normalizedPath.startsWith('/team-leader')
    ) {
      return false;
    }
  }

  // HR Manager cannot access /finance, /project-manager, /team-leader, /admin, /ceo
  if (userRole === ROLES.HR_MANAGER) {
    if (
      normalizedPath.startsWith('/finance') ||
      normalizedPath.startsWith('/project-manager') ||
      normalizedPath.startsWith('/team-leader') ||
      normalizedPath.startsWith('/admin') ||
      normalizedPath.startsWith('/ceo')
    ) {
      return false;
    }
  }

  // Finance Manager cannot access /hr, /project-manager, /team-leader, /admin, /ceo
  if (userRole === ROLES.FINANCE_MANAGER) {
    if (
      normalizedPath.startsWith('/hr') ||
      normalizedPath.startsWith('/project-manager') ||
      normalizedPath.startsWith('/team-leader') ||
      normalizedPath.startsWith('/admin') ||
      normalizedPath.startsWith('/ceo')
    ) {
      return false;
    }
  }

  // Project Manager cannot access /hr, /finance, /team-leader, /admin, /ceo
  if (userRole === ROLES.PROJECT_MANAGER) {
    if (
      normalizedPath.startsWith('/hr') ||
      normalizedPath.startsWith('/finance') ||
      normalizedPath.startsWith('/team-leader') ||
      normalizedPath.startsWith('/admin') ||
      normalizedPath.startsWith('/ceo')
    ) {
      return false;
    }
  }

  // Team Leader cannot access /hr, /finance, /project-manager, /admin, /ceo
  if (userRole === ROLES.TEAM_LEADER) {
    if (
      normalizedPath.startsWith('/hr') ||
      normalizedPath.startsWith('/finance') ||
      normalizedPath.startsWith('/project-manager') ||
      normalizedPath.startsWith('/admin') ||
      normalizedPath.startsWith('/ceo')
    ) {
      return false;
    }
  }

  // Check exact or prefix match against registered route permissions
  const sortedRoutes = Object.keys(ROUTE_PERMISSIONS).sort((a, b) => b.length - a.length);

  for (const route of sortedRoutes) {
    if (normalizedPath === route || normalizedPath.startsWith(`${route}/`)) {
      return ROUTE_PERMISSIONS[route].includes(userRole);
    }
  }

  return true;
};
