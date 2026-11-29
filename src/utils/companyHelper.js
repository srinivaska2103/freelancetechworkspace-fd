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
 * Extracts company slug from domain/host or path.
 * Supports:
 * - Path-based: /wipro/ceo/dashboard -> 'wipro'
 * - Subdomain: workspace.wipro.in -> 'wipro'
 * - Custom domain: wipro.com / app.wipro.com -> 'wipro'
 * - Multi-tenant workspace subdomains: wipro.vexatech.in / wipro.localhost -> 'wipro'
 */
export function extractCompanySlugFromHostname(hostname) {
  if (!hostname || typeof hostname !== 'string') return null;
  const host = hostname.toLowerCase().split(':')[0]; // remove port

  // Ignore direct IPs or localhost without tenant subdomain
  if (host === 'localhost' || host === '127.0.0.1' || /^(\d{1,3}\.){3}\d{1,3}$/.test(host)) {
    return null;
  }

  // Handle patterns:
  // 1) workspace.<companySlug>.<tld> (e.g. workspace.wipro.in -> 'wipro')
  // 2) <companySlug>.vexatech.in / <companySlug>.vexatech.com
  // 3) <companySlug>.workspace.vexatech.in
  // 4) <companySlug>.localhost:3000
  const parts = host.split('.');

  // If starts with "workspace." followed by company domain: workspace.wipro.in
  if (parts[0] === 'workspace' && parts.length >= 3) {
    const candidate = parts[1];
    if (candidate && candidate !== 'vexatech' && candidate !== 'localhost') {
      return candidate;
    }
  }

  // If ends with vexatech.in / vexatech.com: e.g. wipro.vexatech.in
  if (parts.length >= 3) {
    const secondLast = parts[parts.length - 2];
    if (secondLast === 'vexatech') {
      const candidate = parts[0];
      if (candidate !== 'www' && candidate !== 'api' && candidate !== 'app' && candidate !== 'workspace') {
        return candidate;
      }
      if (candidate === 'workspace' && parts.length >= 4) {
        return parts[1];
      }
    }
  }

  // Subdomain on localhost e.g. wipro.localhost
  if (parts.length === 2 && parts[1] === 'localhost') {
    return parts[0];
  }

  // Custom root or domain: e.g. wipro.in or wipro.com
  // Exclude common platform domains
  const ignoredDomains = ['vexatech', 'vercel', 'ngrok-free', 'azurewebsites', 'herokuapp'];
  if (parts.length >= 2) {
    const sld = parts[parts.length - 2];
    if (!ignoredDomains.includes(sld)) {
      return sld;
    }
  }

  return null;
}

/**
 * Extracts company slug from current environment (pathname or hostname).
 */
export function extractActiveCompanySlug(pathname = null, hostname = null) {
  // 1. Check path first (highest specificity e.g. /wipro/ceo/dashboard)
  if (pathname) {
    const fromPath = extractCompanySlugFromPath(pathname);
    if (fromPath) return fromPath;
  }

  // 2. In browser, check window.location.pathname if not provided
  if (typeof window !== 'undefined') {
    const path = pathname || window.location.pathname;
    const fromPath = extractCompanySlugFromPath(path);
    if (fromPath) return fromPath;

    // 3. Check hostname: workspace.wipro.in, wipro.vexatech.in, etc.
    const host = hostname || window.location.hostname;
    const fromHost = extractCompanySlugFromHostname(host);
    if (fromHost) return fromHost;
  } else if (hostname) {
    const fromHost = extractCompanySlugFromHostname(hostname);
    if (fromHost) return fromHost;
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
  const slug = companySlug || extractActiveCompanySlug() || DEFAULT_COMPANY_SLUG;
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
  const slug = companySlug || extractActiveCompanySlug() || DEFAULT_COMPANY_SLUG;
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
