'use client';

import { DEFAULT_COMPANY_SLUG, extractCompanySlugFromPath, extractActiveCompanySlug } from '@/utils/companyHelper';

/**
 * Resolves an internal route while strictly preserving the caller's role namespace.
 * 
 * Rules:
 * 1. If currently inside `/ceo/...`, links remain inside `/ceo/...`.
 *    - e.g. Employees list -> `/{companySlug}/ceo/hr/employees` or `/{companySlug}/ceo/employees`
 *    - e.g. Employee profile -> `/{companySlug}/ceo/hr/employees/{id}`
 * 2. If currently inside `/admin/...`, links remain inside `/admin/...`.
 *    - e.g. Employee profile -> `/{companySlug}/admin/hr/employees/{id}`
 * 3. If currently inside `/hr/...`, links remain inside `/hr/...`.
 *    - e.g. Employee profile -> `/{companySlug}/hr/employees/{id}`
 * 4. If currently inside `/employee/...`, links remain inside `/employee/...`.
 * 5. Company prefix (e.g. `/freelance-tech` or `/wipro`) is automatically preserved.
 */
export function getRoleScopedPath(pathname, targetModule, id = null) {
  const companySlug = extractActiveCompanySlug(pathname) || DEFAULT_COMPANY_SLUG;
  const isCeo = pathname?.includes('/ceo');
  const isAdmin = pathname?.includes('/admin');
  const isHr = pathname?.includes('/hr');
  const isPm = pathname?.includes('/project-manager');
  const isFinance = pathname?.includes('/finance');
  const isEmployee = pathname?.includes('/employee');

  const currentRolePrefix = isCeo ? 'ceo' : isAdmin ? 'admin' : isPm ? 'project-manager' : isFinance ? 'finance' : isHr ? 'hr' : isEmployee ? 'employee' : 'crm';

  // Base prefix e.g. /freelance-tech/ceo
  const prefix = companySlug ? `/${companySlug}/${currentRolePrefix}` : `/${currentRolePrefix}`;

  switch (targetModule) {
    case 'employees':
      if (id) {
        // CEO/Admin view HR employee details inside their namespace
        if (isCeo || isAdmin) {
          return `${prefix}/hr/employees/${id}`;
        }
        return `${prefix}/employees/${id}`;
      }
      if (isCeo || isAdmin) {
        return `${prefix}/hr/employees`;
      }
      return `${prefix}/employees`;

    case 'employees/new':
      if (isCeo || isAdmin) {
        return `${prefix}/hr/employees/new`;
      }
      return `${prefix}/employees/new`;

    case 'leave-management':
    case 'leave':
      if (isCeo || isAdmin) {
        return `${prefix}/hr/leave-management`;
      }
      if (isEmployee) {
        return `${prefix}/leave`;
      }
      return `${prefix}/leave-management`;

    case 'attendance':
      if (isCeo || isAdmin) {
        return `${prefix}/hr/attendance`;
      }
      return `${prefix}/attendance`;

    case 'work-schedules':
      return `${prefix}/work-schedules`;

    case 'clients':
      if (id) {
        return `${prefix}/clients/${id}`;
      }
      return `${prefix}/clients`;

    case 'onboarding':
      if (id) {
        return `${prefix}/onboarding/${id}`;
      }
      return `${prefix}/onboarding`;

    case 'onboarding/new':
      return `${prefix}/onboarding/new`;

    case 'onboarding/clients':
      return `${prefix}/onboarding/clients`;

    case 'projects':
      if (id) {
        return `${prefix}/projects/${id}`;
      }
      return `${prefix}/projects`;

    default:
      if (id) {
        return `${prefix}/${targetModule}/${id}`;
      }
      return `${prefix}/${targetModule}`;
  }
}
