/**
 * Company Slug & Tenant Resolution Utilities
 * Handles dynamic company slugs like /vexatech, /freelancetech, etc.
 */

// Known / approved companies list (supports dynamic expansion or environment configuration)
export const SUPPORTED_COMPANY_SLUGS = ['freelance-tech', 'freelancetech', 'vexatech'];

export const DEFAULT_COMPANY_SLUG = 'freelance-tech';

/**
 * Normalizes and validates a company slug.
 * Returns { valid: boolean, slug: string }
 */
export function validateCompanySlug(slug) {
  if (!slug || typeof slug !== 'string') {
    return { valid: false, slug: DEFAULT_COMPANY_SLUG };
  }
  const clean = slug.toLowerCase().trim();
  // Valid slug format: lowercase letters, numbers, hyphens
  const isValidFormat = /^[a-z0-9-]+$/.test(clean);
  return {
    valid: isValidFormat,
    slug: isValidFormat ? clean : DEFAULT_COMPANY_SLUG
  };
}

/**
 * Extracts company slug from a given pathname, e.g. /vexatech/employee/login -> 'vexatech'
 */
export function extractCompanySlugFromPath(pathname) {
  if (!pathname || typeof pathname !== 'string') return null;
  const parts = pathname.split('/').filter(Boolean);
  if (parts.length > 0) {
    const candidate = parts[0].toLowerCase();
    // Exclude reserved top-level names
    const reserved = [
      '_next', 'api', 'static', 'public', 'favicon.ico', 'brand-icon.png', 'freelance-logo.png',
      'accounting', 'admin', 'announcements', 'attendance', 'ceo', 'clients', 'crm', 'dashboard',
      'departments', 'employee', 'employees', 'expenses', 'finance', 'forgot-password', 'hr',
      'invoices', 'leads', 'leave', 'login', 'milestones', 'notifications', 'onboarding',
      'payments', 'payroll', 'project-manager', 'projects', 'quotations', 'refunds', 'reports',
      'reset-password', 'settings', 'tasks', 'team-leader', 'signup'
    ];
    if (!reserved.includes(candidate) && /^[a-z0-9-]+$/.test(candidate)) {
      return candidate;
    }
  }
  return null;
}

/**
 * Builds the company-scoped role login path
 * CEO -> /[companySlug]/ceo/login
 * Admin -> /[companySlug]/admin/login
 * Others (HR, PM, TL, Finance, Employee) -> /[companySlug]/employee/login
 */
export function getCompanyLoginRoute(companySlug = DEFAULT_COMPANY_SLUG, role = 'EMPLOYEE') {
  const slug = companySlug || DEFAULT_COMPANY_SLUG;
  if (role === 'CEO') return `/${slug}/ceo/login`;
  if (role === 'ADMIN') return `/${slug}/admin/login`;
  return `/${slug}/employee/login`;
}

/**
 * Formats company slug into official display name
 * e.g. 'vexatech' -> 'VEXA TECH'
 * e.g. 'freelancetech' -> 'FREELANCE TECH'
 */
export function formatCompanyName(companySlug = DEFAULT_COMPANY_SLUG) {
  const clean = (companySlug || DEFAULT_COMPANY_SLUG).toLowerCase();
  if (clean === 'freelance-tech' || clean === 'freelancetech') {
    return { main: 'FREELANCE', highlight: 'TECH', full: 'FREELANCE TECH' };
  }
  if (clean === 'vexatech') {
    return { main: 'FREELANCE', highlight: 'TECH', full: 'FREELANCE TECH' };
  }
  // Generic capitalizer
  const words = clean.replace(/[-_]/g, ' ').toUpperCase().split(' ');
  const main = words.slice(0, -1).join(' ') || words[0];
  const highlight = words.length > 1 ? words[words.length - 1] : '';
  return { main, highlight, full: `${main} ${highlight}`.trim() };
}

/**
 * Builds company-scoped dashboard route based on user role
 */
export function getCompanyRoleDashboard(companySlug = DEFAULT_COMPANY_SLUG, role = 'EMPLOYEE') {
  const slug = companySlug || DEFAULT_COMPANY_SLUG;
  switch (role) {
    case 'CEO':
      return `/${slug}/ceo/dashboard`;
    case 'ADMIN':
      return `/${slug}/admin/dashboard`;
    case 'HR_MANAGER':
      return `/${slug}/hr/dashboard`;
    case 'PROJECT_MANAGER':
      return `/${slug}/project-manager/dashboard`;
    case 'TEAM_LEADER':
      return `/${slug}/team-leader/dashboard`;
    case 'FINANCE_MANAGER':
      return `/${slug}/finance/dashboard`;
    case 'EMPLOYEE':
    default:
      return `/${slug}/employee/dashboard`;
  }
}
