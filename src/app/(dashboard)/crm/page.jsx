'use client';

import { useCrm } from '@/features/crm/hooks/useCrm';
import Link from 'next/link';
import {
  Users,
  Target,
  UserCheck,
  TrendingUp,
  Clock,
  ArrowRight,
  Plus,
  RefreshCw,
  Building2,
  Calendar,
  IndianRupee
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  Legend
} from 'recharts';
import { formatCurrency, formatDate } from '@/utils';

const COLORS = ['#2563EB', '#059669', '#D97706', '#7C3AED', '#E11D48', '#64748B'];

export default function CrmOverviewPage() {
  const { clients, leads, isClientsLoading, isLeadsLoading, refetchClients, refetchLeads } = useCrm({
    clientParams: { limit: 100 },
    leadParams: { limit: 100 }
  });

  const isLoading = isClientsLoading || isLeadsLoading;

  // Compute Statistics from real PostgreSQL data
  const totalLeads = leads.length;
  const newLeads = leads.filter((l) => l.status === 'NEW').length;
  const convertedLeads = leads.filter((l) => l.status === 'WON' || l.convertedClientId).length;
  const conversionRate = totalLeads > 0 ? ((convertedLeads / totalLeads) * 100).toFixed(1) : 0;

  const totalClients = clients.length;
  const activeClients = clients.filter((c) => c.status === 'ACTIVE').length;
  const inactiveClients = clients.filter((c) => c.status === 'INACTIVE').length;

  // Upcoming follow-ups
  const now = new Date();
  const followUpsDue = leads.filter((l) => l.followUpDate && new Date(l.followUpDate) >= now).length;

  const statCards = [
    { label: 'Total Leads', value: totalLeads, icon: Target, href: '/crm/leads', color: 'text-[#6A00F4]', sub: 'Sales pipeline' },
    { label: 'New Leads', value: newLeads, icon: Target, href: '/crm/leads?status=NEW', color: 'text-amber-600', sub: 'Uncontacted' },
    { label: 'Converted Leads', value: convertedLeads, icon: TrendingUp, href: '/crm/leads?status=WON', color: 'text-emerald-600', sub: `${conversionRate}% conversion rate` },
    { label: 'Total Clients', value: totalClients, icon: Users, href: '/crm/clients', color: 'text-[#6A00F4]', sub: 'Registered accounts' },
    { label: 'Active Clients', value: activeClients, icon: UserCheck, href: '/crm/clients?status=ACTIVE', color: 'text-emerald-600', sub: 'Current partners' },
    { label: 'Inactive Clients', value: inactiveClients, icon: Users, href: '/crm/clients?status=INACTIVE', color: 'text-slate-500', sub: 'Dormant accounts' },
    { label: 'Follow-ups Due', value: followUpsDue, icon: Clock, href: '/crm/follow-ups', color: 'text-purple-600', sub: 'Scheduled reminders' },
    { label: 'Conversion Rate', value: `${conversionRate}%`, icon: TrendingUp, href: '/crm', color: 'text-emerald-600', sub: 'Won vs total leads' }
  ];

  // Lead Status Distribution Data
  const leadStatusCounts = {};
  leads.forEach((l) => {
    leadStatusCounts[l.status] = (leadStatusCounts[l.status] || 0) + 1;
  });
  const leadStatusChartData = Object.entries(leadStatusCounts).map(([name, value]) => ({ name, value }));

  // Lead Source Analytics
  const leadSourceCounts = {};
  leads.forEach((l) => {
    const src = l.source || 'Website';
    leadSourceCounts[src] = (leadSourceCounts[src] || 0) + 1;
  });
  const leadSourceChartData = Object.entries(leadSourceCounts).map(([source, count]) => ({ source, count }));

  // Recent Leads & Clients
  const recentLeads = [...leads].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 5);
  const recentClients = [...clients].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 5);
  const upcomingFollowUps = leads
    .filter((l) => l.followUpDate)
    .sort((a, b) => new Date(a.followUpDate) - new Date(b.followUpDate))
    .slice(0, 5);

  const handleRefresh = () => {
    refetchClients();
    refetchLeads();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            CRM &amp; Client Pipeline Overview
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Enterprise customer relationship management, sales funnel analytics, and client lifecycle tracking.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleRefresh}
            disabled={isLoading}
            className="flex items-center gap-2 px-3 py-2 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-50 shadow-2xs transition"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>

          <Link
            href="/crm/leads"
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl bg-[#6A00F4] text-white hover:bg-[#5400C7] shadow-sm transition"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Lead</span>
          </Link>
          <Link
            href="/crm/clients"
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl bg-[#6A00F4] text-white hover:bg-[#5400C7] shadow-sm transition"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Client</span>
          </Link>
        </div>
      </div>

      {/* 8 Statistic Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
        {statCards.map((c, i) => {
          const Icon = c.icon;
          return (
            <Link
              key={i}
              href={c.href}
              className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xs hover:border-blue-500/50 hover:shadow-xs transition flex flex-col justify-between group"
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold text-slate-500 truncate">{c.label}</span>
                <Icon className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#6A00F4] transition" />
              </div>
              <div className={`mt-2 text-xl font-bold font-mono tracking-tight text-slate-900 dark:text-white ${c.color}`}>
                {c.value}
              </div>
              <div className="mt-1 text-[10px] text-slate-400 truncate">{c.sub}</div>
            </Link>
          );
        })}
      </div>

      {/* Analytics Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Lead Status Funnel */}
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">Lead Funnel &amp; Status Distribution</h3>
              <p className="text-xs text-slate-500">Breakdown of leads by qualification stage</p>
            </div>
          </div>
          <div className="h-64 w-full">
            {leadStatusChartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={leadStatusChartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={80}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {leadStatusChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend verticalAlign="bottom" height={36} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-slate-400">
                No lead data available yet. Create your first lead to see distribution.
              </div>
            )}
          </div>
        </div>

        {/* Lead Source Analytics */}
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">Lead Acquisition by Channel</h3>
              <p className="text-xs text-slate-500">Source channel performance</p>
            </div>
          </div>
          <div className="h-64 w-full">
            {leadSourceChartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={leadSourceChartData}>
                  <XAxis dataKey="source" stroke="#94A3B8" fontSize={11} />
                  <YAxis stroke="#94A3B8" fontSize={11} allowDecimals={false} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#2563EB" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-slate-400">
                No lead sources recorded yet.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Recent Activity Panels: Leads, Clients, Follow-ups */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Leads */}
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
              Recent Inbound Leads
            </h3>
            <Link href="/crm/leads" className="text-xs text-[#6A00F4] hover:underline flex items-center gap-1 font-semibold">
              <span>View all</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="space-y-2.5">
            {recentLeads.length === 0 ? (
              <p className="text-xs text-slate-400 py-6 text-center">No recent leads found.</p>
            ) : (
              recentLeads.map((lead) => (
                <div key={lead.id} className="p-3 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40 flex items-center justify-between text-xs">
                  <div>
                    <div className="font-semibold text-slate-900 dark:text-white">{lead.title}</div>
                    <div className="text-[11px] text-slate-500">{lead.contactName} &bull; {lead.companyName || 'Individual'}</div>
                  </div>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold font-mono bg-[#F2EAFE] text-[#6A00F4] border border-[#E9D5FF]">
                    {lead.status}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Recently Added Clients */}
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
              Recently Added Clients
            </h3>
            <Link href="/crm/clients" className="text-xs text-[#6A00F4] hover:underline flex items-center gap-1 font-semibold">
              <span>View all</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="space-y-2.5">
            {recentClients.length === 0 ? (
              <p className="text-xs text-slate-400 py-6 text-center">No registered clients found.</p>
            ) : (
              recentClients.map((client) => (
                <Link
                  key={client.id}
                  href={`/crm/clients/${client.id}`}
                  className="p-3 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40 flex items-center justify-between text-xs hover:border-blue-500/40 transition group"
                >
                  <div>
                    <div className="font-semibold text-slate-900 dark:text-white group-hover:text-[#6A00F4] transition">
                      {client.companyName}
                    </div>
                    <div className="text-[11px] text-slate-500 font-mono">{client.clientCode} &bull; {client.city || 'India'}</div>
                  </div>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold font-mono bg-emerald-50 text-emerald-600 border border-emerald-200">
                    {client.status}
                  </span>
                </Link>
              ))
            )}
          </div>
        </div>

        {/* Upcoming Follow-ups */}
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
              Upcoming Follow-ups
            </h3>
            <Link href="/crm/follow-ups" className="text-xs text-[#6A00F4] hover:underline flex items-center gap-1 font-semibold">
              <span>View all</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="space-y-2.5">
            {upcomingFollowUps.length === 0 ? (
              <p className="text-xs text-slate-400 py-6 text-center">No scheduled follow-ups pending.</p>
            ) : (
              upcomingFollowUps.map((item) => (
                <div key={item.id} className="p-3 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40 text-xs space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-slate-900 dark:text-white">{item.contactName}</span>
                    <span className="text-[10px] font-mono text-purple-600 font-bold bg-purple-50 px-2 py-0.5 rounded-md border border-purple-200">
                      {formatDate(item.followUpDate)}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 line-clamp-1">{item.title}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

