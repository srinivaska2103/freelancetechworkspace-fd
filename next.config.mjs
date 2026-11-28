/** @type {import('next').NextConfig} */
const nextConfig = {
  // Disable webpack persistent caching in dev to prevent Windows file locking and stale chunk errors
  webpack: (config, { dev }) => {
    if (dev) {
      config.cache = false;
    }
    return config;
  },
  serverExternalPackages: [],
  async redirects() {
    return [
      {
        source: '/:companySlug/:role/leavemanagement',
        destination: '/:companySlug/:role/leave-management',
        permanent: false
      },
      {
        source: '/:role/leavemanagement',
        destination: '/:role/leave-management',
        permanent: false
      },
      {
        source: '/:companySlug/:role/leave_management',
        destination: '/:companySlug/:role/leave-management',
        permanent: false
      },
      {
        source: '/:companySlug/:role/leave%20management',
        destination: '/:companySlug/:role/leave-management',
        permanent: false
      },
      {
        source: '/:companySlug/:role/work_schedules',
        destination: '/:companySlug/:role/work-schedules',
        permanent: false
      },
      {
        source: '/:companySlug/:role/work%20schedules',
        destination: '/:companySlug/:role/work-schedules',
        permanent: false
      },
      {
        source: '/freelance%20tech/:path*',
        destination: '/freelance-tech/:path*',
        permanent: false
      },
      {
        source: '/:companySlug/team%20leader/:path*',
        destination: '/:companySlug/team-leader/:path*',
        permanent: false
      },
      {
        source: '/team%20leader/:path*',
        destination: '/team-leader/:path*',
        permanent: false
      },
      {
        source: '/:companySlug/project%20manager/:path*',
        destination: '/:companySlug/project-manager/:path*',
        permanent: false
      },
      {
        source: '/project%20manager/:path*',
        destination: '/project-manager/:path*',
        permanent: false
      }
    ];
  },
  async rewrites() {
    const reservedRoutes = '(?!_next|api|static|public|favicon.ico|brand-icon.png|freelance-logo.png|signup|accounting|admin|announcements|attendance|ceo|clients|crm|dashboard|departments|employee|employees|expenses|finance|forgot-password|hr|invoices|leads|leave|login|milestones|notifications|onboarding|payments|payroll|project-manager|projects|quotations|refunds|reports|reset-password|settings|tasks|team-leader)[^/]+';

    return [
      {
        source: `/:companySlug(${reservedRoutes})/login/:role`,
        destination: '/login/:role'
      },
      {
        source: `/:companySlug(${reservedRoutes})/employee/login`,
        destination: '/login/employee'
      },
      {
        source: `/:companySlug(${reservedRoutes})/ceo/login`,
        destination: '/login/ceo'
      },
      {
        source: `/:companySlug(${reservedRoutes})/admin/login`,
        destination: '/login/admin'
      },
      {
        source: `/:companySlug(${reservedRoutes})/login`,
        destination: '/login/employee'
      },
      {
        source: `/:companySlug(${reservedRoutes})/:path*`,
        destination: '/:path*'
      }
    ];
  }
};

export default nextConfig;
