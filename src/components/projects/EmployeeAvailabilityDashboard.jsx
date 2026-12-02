'use client';

import { useState, useEffect } from 'react';
import axios from '@/lib/axios';
import {
  Users,
  CheckCircle2,
  Clock,
  AlertTriangle,
  CalendarOff,
  Search,
  RefreshCw,
  Briefcase,
  Activity
} from 'lucide-react';
import { LoadingSpinner } from '@/components/common/Feedback';

const STATUS_FILTERS = ['ALL', 'Available', 'Busy', 'On Leave', 'Not Checked In', 'Present'];

export function EmployeeAvailabilityDashboard({ onSelectEmployee }) {
  const [employees, setEmployees] = useState([]);
  const [summary, setSummary] = useState({
    total: 0,
    available: 0,
    busy: 0,
    onLeave: 0,
    notCheckedIn: 0,
    present: 0
  });
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [search, setSearch] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchAvailability = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await axios.get('/projects/availability', {
        params: {
          status: statusFilter !== 'ALL' ? statusFilter : undefined,
          search: search.trim() || undefined
        }
      });
      const payload = res.data?.data || {};
      setEmployees(payload.employees || []);
      if (payload.summary) setSummary(payload.summary);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load employee availability.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAvailability();
  }, [statusFilter]);

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Available':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'Busy':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'On Leave':
        return 'bg-purple-50 text-purple-700 border-purple-200';
      default:
        return 'bg-rose-50 text-rose-700 border-rose-200';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-[#111827]">
            Employee Availability &amp; Workload Intelligence
          </h1>
          <p className="text-xs text-[#64748B] mt-0.5">
            Real-time staff availability calculated from attendance, approved leaves, active project assignments, and task workload.
          </p>
        </div>
        <button
          onClick={fetchAvailability}
          disabled={isLoading}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[12px] bg-white border border-[#E2E8F0] hover:bg-slate-50 text-xs font-semibold text-[#111827] shadow-2xs transition"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </button>
      </div>

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
            <span>Total Staff</span>
            <Users className="w-4 h-4 text-slate-400" />
          </div>
          <div className="text-2xl font-bold text-slate-900 mt-1">{summary.total}</div>
        </div>
        <div className="p-4 rounded-2xl bg-white border border-emerald-200 shadow-2xs">
          <div className="flex items-center justify-between text-xs text-emerald-700 font-medium">
            <span>Available</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-2xl font-bold text-emerald-700 mt-1">{summary.available}</div>
        </div>
        <div className="p-4 rounded-2xl bg-white border border-amber-200 shadow-2xs">
          <div className="flex items-center justify-between text-xs text-amber-700 font-medium">
            <span>Busy</span>
            <Activity className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl font-bold text-amber-700 mt-1">{summary.busy}</div>
        </div>
        <div className="p-4 rounded-2xl bg-white border border-purple-200 shadow-2xs">
          <div className="flex items-center justify-between text-xs text-purple-700 font-medium">
            <span>On Leave</span>
            <CalendarOff className="w-4 h-4 text-purple-500" />
          </div>
          <div className="text-2xl font-bold text-purple-700 mt-1">{summary.onLeave}</div>
        </div>
        <div className="p-4 rounded-2xl bg-white border border-rose-200 shadow-2xs">
          <div className="flex items-center justify-between text-xs text-rose-700 font-medium">
            <span>Not Checked In</span>
            <AlertTriangle className="w-4 h-4 text-rose-500" />
          </div>
          <div className="text-2xl font-bold text-rose-700 mt-1">{summary.notCheckedIn}</div>
        </div>
        <div className="p-4 rounded-2xl bg-white border border-blue-200 shadow-2xs">
          <div className="flex items-center justify-between text-xs text-blue-700 font-medium">
            <span>Present Today</span>
            <Clock className="w-4 h-4 text-blue-500" />
          </div>
          <div className="text-2xl font-bold text-blue-700 mt-1">{summary.present}</div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-3.5 rounded-2xl border border-slate-200">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && fetchAvailability()}
            placeholder="Search by name, code, department, skill..."
            className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:outline-hidden focus:border-[#6A00F4]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {STATUS_FILTERS.map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
                statusFilter === st
                  ? 'bg-[#6A00F4] text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      {isLoading ? (
        <div className="py-16 flex justify-center">
          <LoadingSpinner />
        </div>
      ) : error ? (
        <div className="p-6 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
          {error}
        </div>
      ) : employees.length === 0 ? (
        <div className="p-12 rounded-2xl bg-white border border-slate-200 text-center text-xs text-slate-500">
          No employees match the selected availability filter.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {employees.map((emp) => (
            <div
              key={emp.employeeId}
              className="p-5 rounded-2xl bg-white border border-slate-200 shadow-2xs hover:border-[#6A00F4]/40 transition space-y-4"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#6A00F4] to-indigo-600 text-white font-bold text-sm flex items-center justify-center shrink-0">
                    {emp.name?.[0] || 'E'}
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">{emp.name}</h3>
                    <p className="text-[11px] text-slate-500">
                      {emp.employeeCode} • {emp.designation}
                    </p>
                  </div>
                </div>
                <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${getStatusBadge(emp.availabilityStatus)}`}>
                  {emp.availabilityStatus}
                </span>
              </div>

              {/* Workload Bar */}
              <div className="space-y-1">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-slate-500 font-medium">Current Workload</span>
                  <span className="font-bold text-slate-900">{emp.workloadPercent}%</span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${
                      emp.workloadPercent >= 80
                        ? 'bg-rose-500'
                        : emp.workloadPercent >= 50
                        ? 'bg-amber-500'
                        : 'bg-emerald-500'
                    }`}
                    style={{ width: `${emp.workloadPercent}%` }}
                  />
                </div>
              </div>

              {/* Stats Row */}
              <div className="grid grid-cols-3 gap-2 text-center bg-slate-50 p-2.5 rounded-xl border border-slate-100 text-[11px]">
                <div>
                  <span className="text-slate-400 block">Projects</span>
                  <span className="font-bold text-slate-800">{emp.activeAssignmentsCount}</span>
                </div>
                <div>
                  <span className="text-slate-400 block">Tasks</span>
                  <span className="font-bold text-slate-800">{emp.activeTasksCount}</span>
                </div>
                <div>
                  <span className="text-slate-400 block">Attendance</span>
                  <span className={`font-bold ${emp.isPresent ? 'text-emerald-600' : 'text-rose-600'}`}>
                    {emp.isCheckedIn ? 'Checked In' : emp.isPresent ? 'Checked Out' : 'Absent'}
                  </span>
                </div>
              </div>

              {/* Skills */}
              {emp.skills?.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {emp.skills.map((skill, idx) => (
                    <span
                      key={idx}
                      className="px-2 py-0.5 rounded-md bg-purple-50 text-[#6A00F4] text-[10px] font-semibold border border-purple-100"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              )}

              {/* Active Projects */}
              {emp.activeProjects?.length > 0 && (
                <div className="pt-2 border-t border-slate-100 space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                    <Briefcase className="w-3 h-3" /> Active Assignments
                  </span>
                  <div className="flex flex-wrap gap-1">
                    {emp.activeProjects.map((p, idx) => (
                      <span
                        key={p.projectId || `${p.assignmentId}-${idx}`}
                        className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[10px] font-medium"
                      >
                        {p.projectName} ({p.role})
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {onSelectEmployee && (
                <button
                  onClick={() => onSelectEmployee(emp)}
                  className="w-full py-2 rounded-xl bg-[#6A00F4] hover:bg-[#5400C7] text-white text-xs font-semibold transition"
                >
                  Assign to Project
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
