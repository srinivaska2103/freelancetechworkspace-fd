import { 
  Building2, 
  Users, 
  CreditCard, 
  FolderKanban, 
  Target, 
  User, 
  ShieldCheck 
} from 'lucide-react';

export const ROLE_PORTALS = {
  ceo: {
    slug: 'ceo',
    roleKey: 'CEO',
    title: 'Chief Executive Officer',
    badge: 'Executive Suite',
    description: 'Unrestricted business visibility & administrative authority',
    portalDashboard: '/ceo/dashboard',
    accentColor: '#6A00F4',
    icon: ShieldCheck
  },
  hr: {
    slug: 'hr',
    roleKey: 'HR_MANAGER',
    title: 'HR Manager',
    badge: 'Human Resources',
    description: 'Employee administration, attendance, leave & HR analytics',
    portalDashboard: '/hr/dashboard',
    accentColor: '#6A00F4',
    icon: Users
  },
  finance: {
    slug: 'finance',
    roleKey: 'FINANCE_MANAGER',
    title: 'Finance Manager',
    badge: 'Finance & Treasury',
    description: 'Payments, receivables, invoices, expenses & financial reports',
    portalDashboard: '/finance/dashboard',
    accentColor: '#6A00F4',
    icon: CreditCard
  },
  'project-manager': {
    slug: 'project-manager',
    roleKey: 'PROJECT_MANAGER',
    title: 'Project Manager',
    badge: 'Engineering & Delivery',
    description: 'Assigned projects, milestones, task planning & project workload',
    portalDashboard: '/project-manager/dashboard',
    accentColor: '#6A00F4',
    icon: FolderKanban
  },
  'team-leader': {
    slug: 'team-leader',
    roleKey: 'TEAM_LEADER',
    title: 'Team Leader',
    badge: 'Team Operations',
    description: 'Team task tracking, team attendance summary & milestones',
    portalDashboard: '/team-leader/dashboard',
    accentColor: '#6A00F4',
    icon: Target
  },
  employee: {
    slug: 'employee',
    roleKey: 'EMPLOYEE',
    title: 'Employee',
    badge: 'Workforce Portal',
    description: 'Self-service dashboard, tasks, check-in, leave & claims',
    portalDashboard: '/employee/dashboard',
    accentColor: '#6A00F4',
    icon: User
  },
  admin: {
    slug: 'admin',
    roleKey: 'ADMIN',
    title: 'System Administrator',
    badge: 'System Admin',
    description: 'System-wide configuration, access control & technical administration',
    portalDashboard: '/admin/dashboard',
    accentColor: '#6A00F4',
    icon: ShieldCheck
  }
};

export const ROLE_PORTAL_LIST = [
  ROLE_PORTALS.ceo,
  ROLE_PORTALS.hr,
  ROLE_PORTALS.finance,
  ROLE_PORTALS['project-manager'],
  ROLE_PORTALS['team-leader'],
  ROLE_PORTALS.employee
];
