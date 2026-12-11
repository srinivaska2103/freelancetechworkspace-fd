'use client';

import { useUIStore, useAuthStore } from '@/store';
import { useCompanyStore } from '@/store/companyStore';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { useState, useEffect } from 'react';
import { ROLES } from '@/constants/permissions';
import { extractCompanySlugFromPath, extractActiveCompanySlug, formatCompanyName, getCompanyRoleDashboard } from '@/utils/companyHelper';
import {
  LayoutDashboard,
  Users,
  Target,
  FileText,
  UserCheck,
  FolderKanban,
  CheckSquare,
  CreditCard,
  RotateCcw,
  IndianRupee,
  ReceiptIndianRupee,
  ReceiptText,
  UserCog,
  Building2,
  Clock,
  CalendarDays,
  Wallet,
  Megaphone,
  Bell,
  BarChart3,
  Settings,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ShieldCheck,
  Share2,
  Copy,
  Check,
  MessageSquare,
  LogOut,
  X
} from 'lucide-react';

const ROLE_THEME_CONFIG = {
  [ROLES.CEO]: {
    primary: '#873CE8',
    primaryLight: '#702BC5',
    activeBg: '#F0E5FF',
    hoverBg: '#F7F2FF',
    text: '#383342',
    muted: '#8792A4'
  },
  [ROLES.ADMIN]: {
    primary: '#2563EB',
    primaryLight: '#1D4ED8',
    activeBg: '#EFF6FF',
    hoverBg: '#F8FAFC',
    text: '#383342',
    muted: '#8792A4'
  },
  [ROLES.HR_MANAGER]: {
    primary: '#DB2777',
    primaryLight: '#BE185D',
    activeBg: '#FDF2F8',
    hoverBg: '#FFF5F9',
    text: '#383342',
    muted: '#8792A4'
  },
  [ROLES.PROJECT_MANAGER]: {
    primary: '#4F46E5',
    primaryLight: '#4338CA',
    activeBg: '#EEF2FF',
    hoverBg: '#F5F7FF',
    text: '#383342',
    muted: '#8792A4'
  },
  [ROLES.TEAM_LEADER]: {
    primary: '#4F46E5',
    primaryLight: '#4338CA',
    activeBg: '#EEF2FF',
    hoverBg: '#F5F7FF',
    text: '#383342',
    muted: '#8792A4'
  },
  [ROLES.FINANCE_MANAGER]: {
    primary: '#873CE8',
    primaryLight: '#702BC5',
    activeBg: '#F0E5FF',
    hoverBg: '#F7F2FF',
    text: '#383342',
    muted: '#8792A4'
  },
  [ROLES.EMPLOYEE]: {
    primary: '#0D9488',
    primaryLight: '#0F766E',
    activeBg: '#F0FDFA',
    hoverBg: '#F5FFFD',
    text: '#383342',
    muted: '#8792A4'
  }
};

// 1. CEO EXECUTIVE SUITE NAVIGATION (Parent & Child Categorized Navigation)
const CEO_ALL_TABS_NAV_TREE = [
  {
    group: 'Executive Suite',
    items: [
      { label: 'CEO Dashboard', href: '/ceo/dashboard', icon: LayoutDashboard },
      { label: 'Team Chat', href: '/ceo/chat', icon: MessageSquare },
      {
        label: 'Administration',
        icon: ShieldCheck,
        children: [
          { label: 'User Accounts', href: '/ceo/users', icon: Users },
          { label: 'Roles & Permissions', href: '/ceo/settings/roles-permissions', icon: ShieldCheck },
          { label: 'Announcements', href: '/ceo/announcements', icon: Megaphone },
          { label: 'Notifications Feed', href: '/ceo/notifications', icon: Bell },
          { label: 'System Settings', href: '/ceo/settings', icon: Settings }
        ]
      }
    ]
  },
  {
    group: 'Business Intelligence',
    items: [
      {
        label: 'Reports & Analytics',
        icon: BarChart3,
        children: [
          { label: 'Reports Hub', href: '/ceo/reports', icon: BarChart3 },
          { label: 'Business Performance', href: '/ceo/reports/business', icon: BarChart3 },
          { label: 'Financial Analytics', href: '/ceo/reports/finance', icon: IndianRupee },
          { label: 'Revenue Trends', href: '/ceo/revenue', icon: IndianRupee },
          { label: 'Expense Reports', href: '/ceo/expenses', icon: ReceiptIndianRupee },
          { label: 'Project Reports', href: '/ceo/reports/projects', icon: FolderKanban }
        ]
      }
    ]
  },
  {
    group: 'CRM & Sales',
    items: [
      {
        label: 'Client Management',
        icon: Target,
        children: [
          { label: 'CRM Dashboard', href: '/ceo/crm', icon: Target },
          { label: 'Sales Leads', href: '/ceo/crm/leads', icon: Target },
          { label: 'Client Accounts', href: '/ceo/clients', icon: Users },
          { label: 'Client Onboarding', href: '/ceo/onboarding', icon: UserCheck },
          { label: 'Quotations', href: '/ceo/quotations', icon: FileText }
        ]
      }
    ]
  },
  {
    group: 'Engineering & Delivery',
    items: [
      {
        label: 'Projects & Tasks',
        icon: FolderKanban,
        children: [
          { label: 'Projects Hub', href: '/ceo/projects', icon: FolderKanban },
          { label: 'Employee Availability', href: '/ceo/availability', icon: UserCheck },
          { label: 'Project Calendar', href: '/ceo/projects/calendar', icon: CalendarDays },
          { label: 'Project Milestones', href: '/ceo/projects/milestones', icon: CheckSquare },
          { label: 'Task Management', href: '/ceo/tasks', icon: Target },
          { label: 'Project Documents', href: '/ceo/projects/documents', icon: FileText }
        ]
      }
    ]
  },
  {
    group: 'Finance & Treasury',
    items: [
      {
        label: 'Accounting & Billing',
        icon: CreditCard,
        children: [
          { label: 'Finance Overview', href: '/ceo/finance', icon: CreditCard },
          { label: 'Customer Invoices', href: '/ceo/accounting/invoices', icon: ReceiptText },
          { label: 'Credit Notes', href: '/ceo/accounting/credit-notes', icon: FileText },
          { label: 'Company Expenses', href: '/ceo/accounting/expenses', icon: ReceiptIndianRupee },
          { label: 'Accounting Reports', href: '/ceo/accounting/reports', icon: BarChart3 },
          { label: 'Payment Records', href: '/ceo/payments', icon: CreditCard },
          { label: 'Client Refunds', href: '/ceo/refunds', icon: RotateCcw }
        ]
      }
    ]
  },
  {
    group: 'Human Capital',
    items: [
      {
        label: 'Workforce & HR',
        icon: Users,
        children: [
          { label: 'Employees Directory', href: '/ceo/employees', icon: Users },
          { label: 'Employee Performance', href: '/ceo/performance', icon: BarChart3 },
          { label: 'Departments', href: '/ceo/organization/departments', icon: Building2 },
          { label: 'Designations', href: '/ceo/organization/designations', icon: CheckSquare },
          { label: 'HR Directory', href: '/ceo/hr-directory', icon: Users },
          { label: 'Attendance Management', href: '/ceo/attendance', icon: Clock },
          { label: 'Leave Management', href: '/ceo/leave-management', icon: CalendarDays },
          { label: 'Payroll Overview', href: '/ceo/payroll', icon: Wallet },
          { label: 'Salary Structures', href: '/ceo/salary-structures', icon: Wallet },
          { label: 'Work Schedules', href: '/ceo/work-schedules', icon: Clock },
          { label: 'Company Holidays', href: '/ceo/holidays', icon: CalendarDays }
        ]
      }
    ]
  }
];

// 2. ADMIN PORTAL NAVIGATION
const ADMIN_NAV_TREE = [
  {
    group: 'Admin Portal',
    items: [
      { label: 'Admin Dashboard', href: '/admin/dashboard', icon: LayoutDashboard },
      { label: 'Team Chat', href: '/admin/chat', icon: MessageSquare },
      { label: 'Employees', href: '/admin/employees', icon: Users },
      { label: 'Add Employee', href: '/admin/employees/add', icon: UserCheck },
      { label: 'Departments', href: '/admin/organization/departments', icon: Building2 },
      { label: 'Designations', href: '/admin/organization/designations', icon: CheckSquare },
      { label: 'Attendance', href: '/admin/attendance', icon: Clock },
      { label: 'Leave Management', href: '/admin/leave-management', icon: CalendarDays },
      { label: 'Work Schedules', href: '/admin/work-schedules', icon: Clock },
      { label: 'Projects', href: '/admin/projects', icon: FolderKanban },
      { label: 'Tasks', href: '/admin/tasks', icon: Target },
      { label: 'Clients', href: '/admin/clients', icon: Users },
      { label: 'Invoices', href: '/admin/invoices', icon: ReceiptText },
      { label: 'Finance', href: '/admin/finance', icon: CreditCard },
      { label: 'Payments', href: '/admin/payments', icon: CreditCard },
      { label: 'Payroll', href: '/admin/payroll', icon: Wallet },
      { label: 'Reports', href: '/admin/reports', icon: BarChart3 },
      { label: 'Notifications', href: '/admin/notifications', icon: Bell },
      { label: 'Settings', href: '/admin/settings', icon: Settings },
      { label: 'Roles & Permissions', href: '/admin/roles-permissions', icon: ShieldCheck },
      { label: 'Audit Logs', href: '/admin/audit-logs', icon: Megaphone }
    ]
  }
];

// 3. HR MANAGER NAVIGATION
const HR_NAV_TREE = [
  {
    group: 'HR Portal',
    items: [
      { label: 'HR Dashboard', href: '/hr/dashboard', icon: LayoutDashboard },
      { label: 'Team Chat', href: '/hr/chat', icon: MessageSquare },
      { label: 'Employees', href: '/hr/employees', icon: Users },
      { label: 'Add Employee', href: '/hr/employees/new', icon: UserCheck },
      { label: 'Departments', href: '/hr/organization/departments', icon: Building2 },
      { label: 'Designations', href: '/hr/organization/designations', icon: CheckSquare },
      { label: 'Attendance', href: '/hr/attendance', icon: Clock },
      { label: 'Employee Availability', href: '/hr/availability', icon: UserCheck },
      { label: 'Leave Requests', href: '/hr/leave-requests', icon: FileText },
      { label: 'Holidays', href: '/hr/holidays', icon: CalendarDays },
      { label: 'Payroll', href: '/hr/payroll', icon: Wallet },
      { label: 'Expense Claims', href: '/hr/claims', icon: ReceiptText },
      { label: 'Performance', href: '/hr/performance', icon: BarChart3 },
      { label: 'Reports', href: '/hr/reports', icon: BarChart3 },
      { label: 'Notifications', href: '/hr/notifications', icon: Bell },
      { label: 'Settings', href: '/hr/settings', icon: Settings }
    ]
  }
];

// 4. PROJECT MANAGER NAVIGATION
const PM_NAV_TREE = [
  {
    group: 'Project Manager Portal',
    items: [
      { label: 'PM Dashboard', href: '/project-manager/dashboard', icon: LayoutDashboard },
      { label: 'Team Chat', href: '/project-manager/chat', icon: MessageSquare },
      { label: 'Projects', href: '/project-manager/projects', icon: FolderKanban },
      { label: 'Tasks', href: '/project-manager/tasks', icon: Target },
      { label: 'Team', href: '/project-manager/team', icon: Users },
      { label: 'Employee Availability', href: '/project-manager/availability', icon: UserCheck },
      { label: 'Clients', href: '/project-manager/clients', icon: Users },
      { label: 'Milestones', href: '/project-manager/milestones', icon: CheckSquare },
      { label: 'Attendance', href: '/project-manager/attendance', icon: Clock },
      { label: 'Timesheets', href: '/project-manager/timesheets', icon: Clock },
      { label: 'Leave Requests', href: '/project-manager/leave', icon: CalendarDays },
      { label: 'Expense Claims', href: '/project-manager/claims', icon: ReceiptText },
      { label: 'Reports', href: '/project-manager/reports', icon: BarChart3 },
      { label: 'Notifications', href: '/project-manager/notifications', icon: Bell },
      { label: 'Settings', href: '/project-manager/settings', icon: Settings }
    ]
  }
];

// 5. TEAM LEADER NAVIGATION
const TL_NAV_TREE = [
  {
    group: 'Team Leader Portal',
    items: [
      { label: 'Leader Dashboard', href: '/team-leader/dashboard', icon: LayoutDashboard },
      { label: 'Team Chat', href: '/team-leader/chat', icon: MessageSquare }
    ]
  },
  {
    group: 'Team & Workforce',
    items: [
      { label: 'Project Teams', href: '/team-leader/project-teams', icon: Users },
      { label: 'Project Assignments', href: '/team-leader/assignments', icon: CheckSquare }
    ]
  },
  {
    group: 'Projects & Execution',
    items: [
      { label: 'Tasks', href: '/team-leader/tasks', icon: Target },
      { label: 'Projects', href: '/team-leader/projects', icon: FolderKanban },
      { label: 'Project Calendar', href: '/team-leader/projects/calendar', icon: CalendarDays },
      { label: 'Employee Availability', href: '/team-leader/availability', icon: UserCheck },
      { label: 'Attendance', href: '/team-leader/attendance', icon: Clock },
      { label: 'Leave Requests', href: '/team-leader/leave', icon: CalendarDays },
      { label: 'Expense Claims', href: '/team-leader/claims', icon: ReceiptText },
      { label: 'Notifications', href: '/team-leader/notifications', icon: Bell },
      { label: 'Settings', href: '/team-leader/settings', icon: Settings }
    ]
  }
];

// 6. EMPLOYEE USER PORTAL NAVIGATION
const EMPLOYEE_NAV_TREE = [
  {
    group: 'Employee Portal',
    items: [
      { label: 'Dashboard', href: '/employee/dashboard', icon: LayoutDashboard },
      { label: 'Team Chat', href: '/employee/chat', icon: MessageSquare },
      { label: 'My Profile', href: '/employee/profile', icon: Users },
      { label: 'Attendance', href: '/employee/attendance', icon: Clock },
      { label: 'Leave Request', href: '/employee/leave', icon: CalendarDays },
      { label: 'Leave History', href: '/employee/leave-history', icon: CalendarDays },
      { label: 'Work Schedules', href: '/employee/work-schedules', icon: Clock },
      { label: 'My Tasks', href: '/employee/tasks', icon: Target },
      { label: 'My Projects', href: '/employee/projects', icon: FolderKanban },
      { label: 'Project Calendar', href: '/employee/projects/calendar', icon: CalendarDays },
      { label: 'Timesheets', href: '/employee/timesheets', icon: Clock },
      { label: 'Payments', href: '/employee/payments', icon: Wallet },
      { label: 'Expense Claims', href: '/employee/claims', icon: ReceiptText },
      { label: 'Notifications', href: '/employee/notifications', icon: Bell },
      { label: 'Settings', href: '/employee/settings', icon: Settings }
    ]
  }
];

// 7. FINANCE MANAGER NAVIGATION
const FINANCE_NAV_TREE = [
  {
    group: 'Finance Manager Portal',
    items: [
      { label: 'Finance Dashboard', href: '/finance/dashboard', icon: LayoutDashboard },
      { label: 'Team Chat', href: '/finance/chat', icon: MessageSquare },
      { label: 'Attendance', href: '/finance/attendance', icon: Clock },
      { label: 'Income', href: '/finance/income', icon: IndianRupee },
      { label: 'Expenses', href: '/finance/expenses', icon: ReceiptIndianRupee },
      { label: 'Expense Claims', href: '/finance/claims', icon: ReceiptText },
      { label: 'Revenue', href: '/finance/revenue', icon: IndianRupee },
      { label: 'Payments', href: '/finance/payments', icon: CreditCard },
      { label: 'Invoices', href: '/finance/invoices', icon: ReceiptText },
      { label: 'Payroll', href: '/finance/payroll', icon: Wallet },
      { label: 'Employee Payments', href: '/finance/employee-payments', icon: Wallet },
      { label: 'Leave Request', href: '/finance/leave', icon: CalendarDays },
      { label: 'Clients', href: '/finance/clients', icon: Users },
      { label: 'Reports', href: '/finance/reports', icon: BarChart3 },
      { label: 'Notifications', href: '/finance/notifications', icon: Bell },
      { label: 'Settings', href: '/finance/settings', icon: Settings }
    ]
  }
];

const ROLE_NAVIGATION_MAP = {
  [ROLES.CEO]: CEO_ALL_TABS_NAV_TREE,
  [ROLES.ADMIN]: ADMIN_NAV_TREE,
  [ROLES.HR_MANAGER]: HR_NAV_TREE,
  [ROLES.FINANCE_MANAGER]: FINANCE_NAV_TREE,
  [ROLES.PROJECT_MANAGER]: PM_NAV_TREE,
  [ROLES.TEAM_LEADER]: TL_NAV_TREE,
  [ROLES.EMPLOYEE]: EMPLOYEE_NAV_TREE
};

export function Sidebar() {
  const pathname = usePathname();
  const { sidebarCollapsed, toggleSidebar, mobileSidebarOpen, setMobileSidebarOpen } = useUIStore();
  const { user, logout } = useAuthStore();
  const { company, fetchCompany } = useCompanyStore();
  const [copiedLink, setCopiedLink] = useState(false);
  const [expandedParents, setExpandedParents] = useState({});
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);

  useEffect(() => {
    fetchCompany();
  }, [fetchCompany]);

  const toggleParent = (label) => {
    setExpandedParents((prev) => ({
      ...prev,
      [label]: !prev[label]
    }));
  };

  // Extract active company slug from URL path, domain, or user context (e.g. 'wipro')
  const companySlug = extractActiveCompanySlug(pathname) || user?.company?.companySlug || user?.companySlug || 'freelance-tech';
  const companyBrand = formatCompanyName(companySlug);

  // Check current route prefix to detect the active portal realm (supporting both /admin and /[companySlug]/admin)
  const isCeoRoute = pathname?.includes('/ceo');
  const isAdminRoute = pathname?.includes('/admin');
  const isHrRoute = pathname?.includes('/hr');
  const isPmRoute = pathname?.includes('/project-manager');
  const isTlRoute = pathname?.includes('/team-leader');
  const isFinanceRoute = pathname?.includes('/finance');
  const isEmployeeRoute = pathname?.includes('/employee');

  const userRole = user?.role || (isAdminRoute ? ROLES.ADMIN : isCeoRoute ? ROLES.CEO : ROLES.EMPLOYEE);
  const isCeo = userRole === ROLES.CEO || userRole === ROLES.ADMIN;

  // Determine navigation tree based on portal route first (ONLY for CEO/Admin who can inspect any portal layout),
  // otherwise lock strictly to the user's role-specific navigation tree
  let navTree = ROLE_NAVIGATION_MAP[userRole] || EMPLOYEE_NAV_TREE;
  let portalTitle = userRole === ROLES.EMPLOYEE ? 'EMPLOYEE PORTAL' :
                    userRole === ROLES.HR_MANAGER ? 'HR MANAGER PORTAL' :
                    userRole === ROLES.PROJECT_MANAGER ? 'PROJECT MANAGER PORTAL' :
                    userRole === ROLES.TEAM_LEADER ? 'TEAM LEADER PORTAL' :
                    userRole === ROLES.FINANCE_MANAGER ? 'FINANCE MANAGER PORTAL' : 'MANAGEMENT PORTAL';
  let defaultDashboard = getCompanyRoleDashboard(companySlug, userRole);

  if (isCeo) {
    if (isCeoRoute) {
      navTree = CEO_ALL_TABS_NAV_TREE;
      portalTitle = 'CEO EXECUTIVE SUITE';
      defaultDashboard = `/${companySlug}/ceo/dashboard`;
    } else if (isAdminRoute) {
      navTree = ADMIN_NAV_TREE;
      portalTitle = 'ADMIN PORTAL';
      defaultDashboard = `/${companySlug}/admin/dashboard`;
    } else if (isHrRoute) {
      navTree = HR_NAV_TREE;
      portalTitle = 'HR MANAGER PORTAL';
      defaultDashboard = `/${companySlug}/hr/dashboard`;
    } else if (isPmRoute) {
      navTree = PM_NAV_TREE;
      portalTitle = 'PROJECT MANAGER PORTAL';
      defaultDashboard = `/${companySlug}/project-manager/dashboard`;
    } else if (isTlRoute) {
      navTree = TL_NAV_TREE;
      portalTitle = 'TEAM LEADER PORTAL';
      defaultDashboard = `/${companySlug}/team-leader/dashboard`;
    } else if (isFinanceRoute) {
      navTree = FINANCE_NAV_TREE;
      portalTitle = 'FINANCE MANAGER PORTAL';
      defaultDashboard = `/${companySlug}/finance/dashboard`;
    } else if (isEmployeeRoute) {
      navTree = EMPLOYEE_NAV_TREE;
      portalTitle = 'EMPLOYEE PORTAL';
      defaultDashboard = `/${companySlug}/employee/dashboard`;
    } else if (userRole === ROLES.CEO) {
      navTree = CEO_ALL_TABS_NAV_TREE;
      portalTitle = 'CEO EXECUTIVE SUITE';
      defaultDashboard = `/${companySlug}/ceo/dashboard`;
    }
  }

  // Prefix navigation item links with companySlug if current route is company-scoped or domain-scoped
  const activeCompanySlug = companySlug || 'freelance-tech';
  const isCompanyScoped = Boolean(
    (pathname && (pathname.startsWith(`/${activeCompanySlug}/`) || pathname === `/${activeCompanySlug}`)) ||
    (extractActiveCompanySlug(pathname) === activeCompanySlug)
  );
  const resolveItemHref = (baseHref) => {
    // Always preserve company slug prefix on all tabs when scoped to a company
    if (isCompanyScoped && activeCompanySlug) {
      if (baseHref.startsWith(`/${activeCompanySlug}`)) return baseHref;
      return `/${activeCompanySlug}${baseHref.startsWith('/') ? baseHref : `/${baseHref}`}`;
    }
    return baseHref;
  };

  const handleCopyEmployeeLogin = () => {
    if (typeof window !== 'undefined') {
      const loginUrl = `${window.location.origin}/${companySlug}/employee/login`;
      navigator.clipboard.writeText(loginUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    }
  };

  const apiBase = process.env.NEXT_PUBLIC_API_URL?.replace('/api/v1', '') || 'http://localhost:5000';
  const effectiveLogoUrl = company?.logoUrl
    ? (company.logoUrl.startsWith('http') ? company.logoUrl : `${apiBase}${company.logoUrl}`)
    : '/freelance-logo.png';

  const theme = ROLE_THEME_CONFIG[ROLES.CEO];
  const sidebarCssVars = {
    '--sidebar-primary': theme.primary,
    '--sidebar-primary-light': theme.primaryLight,
    '--sidebar-active-bg': theme.activeBg,
    '--sidebar-hover-bg': theme.hoverBg,
    '--sidebar-text': theme.text,
    '--sidebar-muted': theme.muted
  };

  const accountSettingsHref = resolveItemHref(
    isEmployeeRoute || userRole === ROLES.EMPLOYEE
      ? '/employee/settings'
      : isHrRoute || userRole === ROLES.HR_MANAGER
      ? '/hr/settings'
      : isPmRoute || userRole === ROLES.PROJECT_MANAGER
      ? '/project-manager/settings'
      : isAdminRoute || userRole === ROLES.ADMIN
      ? '/admin/settings'
      : '/ceo/settings'
  );

  return (
    <>
      {/* Mobile Backdrop */}
      {mobileSidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/60 backdrop-blur-xs lg:hidden"
          onClick={() => setMobileSidebarOpen(false)}
        />
      )}

      {/* Main Floating Sidebar Shell */}
      <aside
        style={sidebarCssVars}
        className={`fixed top-[18px] bottom-[18px] left-[18px] z-50 flex flex-col bg-white border border-[#E9E5EF] rounded-[20px] shadow-[0_8px_30px_rgba(33,27,44,0.06)] transition-all duration-300 ease-in-out ${
          sidebarCollapsed ? 'w-20' : 'w-64'
        } ${
          mobileSidebarOpen ? 'translate-x-0' : '-translate-x-[calc(100%+24px)] lg:translate-x-0'
        }`}
      >
        {/* Brand Header */}
        <div className="h-16 flex items-center justify-between px-4 border-b border-[#E9E5EF] shrink-0">
          <Link href={defaultDashboard} className="flex items-center gap-3 overflow-hidden">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 overflow-hidden bg-[#F8F7FC] border border-[#E9E5EF] p-1 relative">
              <Image
                src={effectiveLogoUrl}
                alt="Company Logo"
                width={36}
                height={36}
                unoptimized
                className="w-full h-full object-contain rounded-lg"
              />
            </div>
            {!sidebarCollapsed && (
              <div className="flex flex-col truncate">
                <span className="font-extrabold text-sm tracking-tight text-[#211B2C] leading-none">
                  {companyBrand.main} <span style={{ color: 'var(--sidebar-primary)' }}>{companyBrand.highlight}</span>
                </span>
                <span
                  className="text-[10px] uppercase font-bold tracking-wider mt-1"
                  style={{ color: 'var(--sidebar-primary)' }}
                >
                  {portalTitle}
                </span>
              </div>
            )}
          </Link>

          <button
            onClick={toggleSidebar}
            className="hidden lg:flex p-1.5 rounded-lg text-[var(--sidebar-muted)] hover:text-[var(--sidebar-primary)] hover:bg-[var(--sidebar-hover-bg)] transition cursor-pointer"
            title={sidebarCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
          >
            {sidebarCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>

          <button
            onClick={() => setMobileSidebarOpen(false)}
            className="lg:hidden p-1.5 rounded-lg text-[var(--sidebar-muted)] hover:text-[var(--sidebar-primary)] hover:bg-[var(--sidebar-hover-bg)] transition cursor-pointer"
            title="Close Menu"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Navigation Groups */}
        <div className="flex-1 overflow-y-auto sidebar-scroll py-3 px-3 space-y-3">
          {navTree.map((section, idx) => (
            <div key={idx} className="space-y-1">
              {!sidebarCollapsed && section.group && (
                <div className="px-3 pt-1 pb-0.5 text-[10px] font-semibold uppercase tracking-wider text-[var(--sidebar-muted)]">
                  {section.group}
                </div>
              )}
              {section.items.map((item) => {
                const IconComponent = item.icon;

                // Parent with children
                if (item.children && item.children.length > 0) {
                  const isAnyChildActive = item.children.some(
                    (child) => pathname === resolveItemHref(child.href) || pathname === child.href
                  );
                  const isExpanded = expandedParents[item.label] ?? isAnyChildActive;

                  return (
                    <div key={item.label} className="space-y-1">
                      <button
                        type="button"
                        onClick={() => toggleParent(item.label)}
                        title={sidebarCollapsed ? item.label : undefined}
                        className={`w-full flex items-center justify-between gap-3 px-3 py-2 rounded-[10px] text-[13px] font-medium transition-all duration-200 cursor-pointer ${
                          isAnyChildActive
                            ? 'bg-[var(--sidebar-active-bg)] text-[var(--sidebar-primary-light)] font-semibold'
                            : 'text-[var(--sidebar-text)] hover:text-[var(--sidebar-primary)] hover:bg-[var(--sidebar-hover-bg)]'
                        }`}
                      >
                        <div className="flex items-center gap-3 truncate">
                          <IconComponent
                            className={`w-4 h-4 shrink-0 ${
                              isAnyChildActive ? 'text-[var(--sidebar-primary)]' : 'text-[var(--sidebar-muted)]'
                            }`}
                          />
                          {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
                        </div>
                        {!sidebarCollapsed && (
                          <ChevronDown
                            className={`w-3.5 h-3.5 shrink-0 transition-transform duration-200 ${
                              isExpanded
                                ? 'rotate-180 text-[var(--sidebar-primary)]'
                                : 'text-[var(--sidebar-muted)]'
                            }`}
                          />
                        )}
                      </button>

                      {/* Child Submenu */}
                      {!sidebarCollapsed && isExpanded && (
                        <div className="pl-3.5 pr-1 py-0.5 space-y-0.5 border-l border-[#E9E5EF] ml-4 transition-all">
                          {item.children.map((child) => {
                            const ChildIcon = child.icon;
                            const childHref = resolveItemHref(child.href);
                            const isChildActive = pathname === childHref || pathname === child.href;

                            return (
                              <Link
                                key={child.href}
                                href={childHref}
                                onClick={() => setMobileSidebarOpen(false)}
                                className={`flex items-center gap-2.5 px-2.5 py-1.5 rounded-[8px] text-xs font-medium transition-all duration-200 ${
                                  isChildActive
                                    ? 'bg-[var(--sidebar-active-bg)] text-[var(--sidebar-primary-light)] font-semibold'
                                    : 'text-[var(--sidebar-text)] hover:text-[var(--sidebar-primary)] hover:bg-[var(--sidebar-hover-bg)]'
                                }`}
                              >
                                <ChildIcon
                                  className={`w-3.5 h-3.5 shrink-0 ${
                                    isChildActive ? 'text-[var(--sidebar-primary)]' : 'text-[var(--sidebar-muted)]'
                                  }`}
                                />
                                <span className="truncate">{child.label}</span>
                              </Link>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                }

                // Standard Single Navigation Item
                const targetHref = resolveItemHref(item.href);
                const isActive = pathname === targetHref || pathname === item.href;

                return (
                  <Link
                    key={item.href}
                    href={targetHref}
                    onClick={() => setMobileSidebarOpen(false)}
                    title={sidebarCollapsed ? item.label : undefined}
                    className={`flex items-center gap-3 px-3 py-2 rounded-[10px] text-[13px] font-medium transition-all duration-200 ${
                      isActive
                        ? 'bg-[var(--sidebar-active-bg)] text-[var(--sidebar-primary-light)] font-semibold'
                        : 'text-[var(--sidebar-text)] hover:text-[var(--sidebar-primary)] hover:bg-[var(--sidebar-hover-bg)]'
                    }`}
                  >
                    <IconComponent
                      className={`w-4 h-4 shrink-0 ${
                        isActive ? 'text-[var(--sidebar-primary)]' : 'text-[var(--sidebar-muted)]'
                      }`}
                    />
                    {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
                  </Link>
                );
              })}
            </div>
          ))}
        </div>

        {/* Footer User Info Profile & Dropdown */}
        <div className="p-3 border-t border-[#E9E5EF] bg-white rounded-b-[20px] relative shrink-0">
          {profileMenuOpen && !sidebarCollapsed && (
            <div className="absolute bottom-full left-3 right-3 mb-2 bg-white rounded-xl border border-[#E9E5EF] shadow-lg p-1.5 z-50 space-y-0.5">
              <Link
                href={accountSettingsHref}
                onClick={() => {
                  setProfileMenuOpen(false);
                  setMobileSidebarOpen(false);
                }}
                className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-[#211B2C] hover:bg-[var(--sidebar-hover-bg)] hover:text-[var(--sidebar-primary)] transition"
              >
                <Settings className="w-3.5 h-3.5" />
                <span>Account Settings</span>
              </Link>
              <button
                type="button"
                onClick={() => {
                  setProfileMenuOpen(false);
                  logout();
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-rose-600 hover:bg-rose-50 transition cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Logout</span>
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => (sidebarCollapsed ? logout() : setProfileMenuOpen((prev) => !prev))}
            title={sidebarCollapsed ? 'Sign out of workspace' : 'Account options'}
            className="w-full flex items-center justify-between p-2 rounded-xl bg-[#F8F7FC] border border-[#E9E5EF] hover:border-[var(--sidebar-primary)]/40 transition cursor-pointer"
          >
            <div className="flex items-center gap-2.5 overflow-hidden">
              <div className="w-8 h-8 rounded-lg bg-[var(--sidebar-active-bg)] text-[var(--sidebar-primary-light)] flex items-center justify-center font-bold text-xs shrink-0">
                {user?.firstName ? user.firstName[0].toUpperCase() : 'U'}
              </div>
              {!sidebarCollapsed && (
                <div className="truncate text-left">
                  <div className="text-xs font-semibold text-[#211B2C] truncate">
                    {user?.firstName ? `${user.firstName} ${user.lastName || ''}` : 'Corporate User'}
                  </div>
                  <div className="text-[10px] text-[#777281] truncate">
                    {user?.email || 'authenticated'}
                  </div>
                </div>
              )}
            </div>
            {!sidebarCollapsed && (
              <ChevronDown
                className={`w-3.5 h-3.5 text-[#777281] shrink-0 transition-transform duration-200 ${
                  profileMenuOpen ? 'rotate-180' : ''
                }`}
              />
            )}
          </button>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
