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
  Activity,
  X,
  ChevronRight,
  CheckSquare,
  Sparkles,
  RotateCcw
} from 'lucide-react';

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
  const [selectedEmployee, setSelectedEmployee] = useState(null);

  const fetchAvailability = async (overrideSearch) => {
    setIsLoading(true);
    setError(null);
    const activeSearch = typeof overrideSearch === 'string' ? overrideSearch : search;
    try {
      const res = await axios.get('/projects/availability', {
        params: {
          status: statusFilter !== 'ALL' ? statusFilter : undefined,
          search: activeSearch.trim() || undefined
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
        return 'bg-emerald-50 text-emerald-700 border-emerald-200/80';
      case 'Busy':
        return 'bg-amber-50 text-amber-700 border-amber-200/80';
      case 'On Leave':
        return 'bg-[#F0E5FF] text-[#702BC5] border-[#873CE8]/20';
      default:
        return 'bg-rose-50 text-rose-700 border-rose-200/80';
    }
  };

  const getAttendanceBadge = (emp) => {
    if (emp.isCheckedIn) {
      return {
        label: 'Checked In',
        cls: 'bg-emerald-50 text-emerald-700 border-emerald-200/80'
      };
    }
    if (emp.isPresent) {
      return {
        label: 'Checked Out',
        cls: 'bg-slate-100 text-slate-700 border-slate-200'
      };
    }
    return {
      label: 'Absent',
      cls: 'bg-rose-50 text-rose-700 border-rose-200/80'
    };
  };

  const getWorkloadColor = (percent) => {
    if (percent >= 80) return 'bg-rose-500';
    if (percent >= 50) return 'bg-amber-500';
    return 'bg-emerald-500';
  };

  const kpiCards = [
    {
      label: 'Total Staff',
      value: summary.total,
      icon: Users,
      filterKey: 'ALL'
    },
    {
      label: 'Available',
      value: summary.available,
      icon: CheckCircle2,
      filterKey: 'Available'
    },
    {
      label: 'Busy',
      value: summary.busy,
      icon: Activity,
      filterKey: 'Busy'
    },
    {
      label: 'On Leave',
      value: summary.onLeave,
      icon: CalendarOff,
      filterKey: 'On Leave'
    },
    {
      label: 'Not Checked In',
      value: summary.notCheckedIn,
      icon: AlertTriangle,
      filterKey: 'Not Checked In'
    },
    {
      label: 'Present Today',
      value: summary.present,
      icon: Clock,
      filterKey: 'Present'
    }
  ];

  const handleResetFilters = () => {
    setSearch('');
    if (statusFilter !== 'ALL') {
      setStatusFilter('ALL');
    } else {
      fetchAvailability('');
    }
  };

  return (
    <div className="space-y-5 font-sans">
      {/* Compact Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-bold tracking-tight text-[#211B2C]">
            Employee Availability &amp; Workload Intelligence
          </h1>
          <p className="text-xs text-[#777281] mt-0.5">
            Real-time staff availability calculated from attendance, approved leaves, active project assignments, and task workload.
          </p>
        </div>
        <button
          onClick={() => fetchAvailability()}
          disabled={isLoading}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-[#E9E5EF] hover:border-[#873CE8]/40 hover:bg-[#FAF7FF] text-xs font-semibold text-[#211B2C] transition cursor-pointer disabled:opacity-60 self-start sm:self-auto"
        >
          <RefreshCw className={`w-3.5 h-3.5 text-[#873CE8] ${isLoading ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </button>
      </div>

      {/* Compact KPI Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          const isActive = statusFilter === card.filterKey;
          return (
            <button
              key={card.label}
              type="button"
              onClick={() => setStatusFilter(card.filterKey)}
              className={`text-left p-3.5 rounded-2xl bg-white border transition cursor-pointer ${
                isActive
                  ? 'border-[#873CE8] ring-2 ring-[#873CE8]/10'
                  : 'border-[#E9E5EF] hover:border-[#873CE8]/40'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#8792A4]">
                  {card.label}
                </span>
                <span className="w-8 h-8 rounded-xl bg-[#F0E5FF] flex items-center justify-center shrink-0">
                  <Icon className="w-4 h-4 text-[#873CE8]" />
                </span>
              </div>
              <div className="text-2xl font-bold mt-1.5 tracking-tight text-[#873CE8]">
                {card.value}
              </div>
            </button>
          );
        })}
      </div>

      {/* Unified Search & Status Filter Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 bg-white p-3 rounded-2xl border border-[#E9E5EF]">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[#9B96A5] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && fetchAvailability()}
            placeholder="Search by name, code, department, skill..."
            className="w-full pl-9 pr-8 py-2 text-xs rounded-xl border border-[#E9E5EF] bg-[#F8F7FC] text-[#211B2C] placeholder:text-[#9B96A5] focus:outline-hidden focus:bg-white focus:border-[#873CE8] transition"
          />
          {search && (
            <button
              type="button"
              onClick={() => {
                setSearch('');
                fetchAvailability('');
              }}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#9B96A5] hover:text-[#211B2C] cursor-pointer"
              aria-label="Clear search"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {STATUS_FILTERS.map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
                statusFilter === st
                  ? 'bg-[#873CE8] text-white'
                  : 'bg-[#F8F7FC] text-[#777281] hover:bg-[#F0E5FF] hover:text-[#702BC5]'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Content Area */}
      {isLoading ? (
        <div className="bg-white rounded-2xl border border-[#E9E5EF] overflow-hidden">
          <div className="p-4 border-b border-[#E9E5EF] flex items-center justify-between">
            <div className="h-4 w-40 bg-[#F5F3FA] rounded animate-pulse" />
            <div className="h-4 w-24 bg-[#F5F3FA] rounded animate-pulse" />
          </div>
          <div className="divide-y divide-[#E9E5EF]">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div key={idx} className="p-4 flex items-center justify-between gap-4 animate-pulse">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-[#F5F3FA]" />
                  <div className="space-y-1.5">
                    <div className="h-3.5 w-32 bg-[#F5F3FA] rounded" />
                    <div className="h-2.5 w-24 bg-[#F5F3FA] rounded" />
                  </div>
                </div>
                <div className="h-5 w-20 bg-[#F5F3FA] rounded-full" />
                <div className="h-2.5 w-28 bg-[#F5F3FA] rounded-full hidden md:block" />
                <div className="h-5 w-16 bg-[#F5F3FA] rounded hidden md:block" />
              </div>
            ))}
          </div>
        </div>
      ) : error ? (
        <div className="p-6 rounded-2xl bg-rose-50 border border-rose-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-rose-700 text-xs font-medium">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={() => fetchAvailability()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-rose-200 text-rose-700 text-xs font-semibold hover:bg-rose-100/50 transition cursor-pointer self-start sm:self-auto"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Retry
          </button>
        </div>
      ) : employees.length === 0 ? (
        <div className="p-12 rounded-2xl bg-white border border-[#E9E5EF] text-center space-y-3">
          <div className="w-11 h-11 rounded-2xl bg-[#F0E5FF] text-[#873CE8] flex items-center justify-center mx-auto">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <p className="text-sm font-semibold text-[#211B2C]">No employees found</p>
            <p className="text-xs text-[#777281] mt-0.5">
              No employees match the current search or availability filter.
            </p>
          </div>
          {(search || statusFilter !== 'ALL') && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#F0E5FF] text-[#702BC5] text-xs font-semibold hover:bg-[#873CE8] hover:text-white transition cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Filters
            </button>
          )}
        </div>
      ) : (
        <>
          {/* Desktop Employee Directory Table */}
          <div className="hidden md:block bg-white rounded-2xl border border-[#E9E5EF] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E9E5EF] bg-[#F8F7FC]">
                    <th className="py-3 px-4 text-[11px] font-semibold uppercase tracking-wider text-[#777281]">
                      Employee
                    </th>
                    <th className="py-3 px-4 text-[11px] font-semibold uppercase tracking-wider text-[#777281]">
                      Designation
                    </th>
                    <th className="py-3 px-4 text-[11px] font-semibold uppercase tracking-wider text-[#777281]">
                      Availability
                    </th>
                    <th className="py-3 px-4 text-[11px] font-semibold uppercase tracking-wider text-[#777281] w-44">
                      Workload
                    </th>
                    <th className="py-3 px-4 text-[11px] font-semibold uppercase tracking-wider text-[#777281] text-center">
                      Projects
                    </th>
                    <th className="py-3 px-4 text-[11px] font-semibold uppercase tracking-wider text-[#777281] text-center">
                      Tasks
                    </th>
                    <th className="py-3 px-4 text-[11px] font-semibold uppercase tracking-wider text-[#777281]">
                      Attendance
                    </th>
                    <th className="py-3 px-4 text-[11px] font-semibold uppercase tracking-wider text-[#777281] text-right">
                      Details
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E9E5EF]">
                  {employees.map((emp) => {
                    const attendance = getAttendanceBadge(emp);
                    return (
                      <tr
                        key={emp.employeeId}
                        onClick={() => setSelectedEmployee(emp)}
                        className="hover:bg-[#FAF7FF] transition cursor-pointer group"
                      >
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-xl bg-[#F0E5FF] text-[#873CE8] font-bold text-xs flex items-center justify-center shrink-0">
                              {emp.name?.[0] || 'E'}
                            </div>
                            <div className="min-w-0">
                              <div className="text-xs font-semibold text-[#211B2C] truncate group-hover:text-[#873CE8] transition">
                                {emp.name}
                              </div>
                              <div className="text-[11px] text-[#777281]">
                                {emp.employeeCode}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-4 text-xs text-[#211B2C]">
                          {emp.designation || '—'}
                        </td>
                        <td className="py-3 px-4">
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${getStatusBadge(
                              emp.availabilityStatus
                            )}`}
                          >
                            {emp.availabilityStatus}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2.5">
                            <div className="flex-1 h-1.5 rounded-full bg-[#F5F3FA] overflow-hidden">
                              <div
                                className={`h-full rounded-full transition-all ${getWorkloadColor(
                                  emp.workloadPercent
                                )}`}
                                style={{ width: `${emp.workloadPercent}%` }}
                              />
                            </div>
                            <span className="text-[11px] font-semibold text-[#211B2C] w-8 text-right">
                              {emp.workloadPercent}%
                            </span>
                          </div>
                        </td>
                        <td className="py-3 px-4 text-center">
                          <span className="inline-flex items-center justify-center min-w-[24px] px-1.5 py-0.5 rounded-md bg-[#F8F7FC] border border-[#E9E5EF] text-xs font-semibold text-[#211B2C]">
                            {emp.activeAssignmentsCount}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-center">
                          <span className="inline-flex items-center justify-center min-w-[24px] px-1.5 py-0.5 rounded-md bg-[#F8F7FC] border border-[#E9E5EF] text-xs font-semibold text-[#211B2C]">
                            {emp.activeTasksCount}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <span
                            className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold border ${attendance.cls}`}
                          >
                            {attendance.label}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#873CE8] opacity-80 group-hover:opacity-100">
                            View <ChevronRight className="w-3.5 h-3.5" />
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile Responsive Employee Cards */}
          <div className="grid grid-cols-1 gap-3 md:hidden">
            {employees.map((emp) => {
              const attendance = getAttendanceBadge(emp);
              return (
                <div
                  key={emp.employeeId}
                  onClick={() => setSelectedEmployee(emp)}
                  className="p-4 rounded-2xl bg-white border border-[#E9E5EF] hover:border-[#873CE8]/40 transition space-y-3 cursor-pointer"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-9 h-9 rounded-xl bg-[#F0E5FF] text-[#873CE8] font-bold text-xs flex items-center justify-center shrink-0">
                        {emp.name?.[0] || 'E'}
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-xs font-bold text-[#211B2C] truncate">{emp.name}</h3>
                        <p className="text-[11px] text-[#777281] truncate">
                          {emp.employeeCode} • {emp.designation}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border shrink-0 ${getStatusBadge(
                        emp.availabilityStatus
                      )}`}
                    >
                      {emp.availabilityStatus}
                    </span>
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-[#777281] font-medium">Workload</span>
                      <span className="font-semibold text-[#211B2C]">{emp.workloadPercent}%</span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-[#F5F3FA] overflow-hidden">
                      <div
                        className={`h-full rounded-full ${getWorkloadColor(emp.workloadPercent)}`}
                        style={{ width: `${emp.workloadPercent}%` }}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-center bg-[#F8F7FC] p-2 rounded-xl border border-[#E9E5EF] text-[11px]">
                    <div>
                      <span className="text-[#777281] block">Projects</span>
                      <span className="font-semibold text-[#211B2C]">{emp.activeAssignmentsCount}</span>
                    </div>
                    <div>
                      <span className="text-[#777281] block">Tasks</span>
                      <span className="font-semibold text-[#211B2C]">{emp.activeTasksCount}</span>
                    </div>
                    <div>
                      <span className="text-[#777281] block">Attendance</span>
                      <span className="font-semibold text-[#211B2C]">{attendance.label}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      {/* Employee Details Drawer */}
      {selectedEmployee && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-[#211B2C]/30 backdrop-blur-[1px]"
          onClick={() => setSelectedEmployee(null)}
        >
          <div
            className="w-full max-w-md bg-white h-full border-l border-[#E9E5EF] shadow-xl flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Drawer Header */}
            <div className="p-5 border-b border-[#E9E5EF] flex items-start justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-11 h-11 rounded-xl bg-[#F0E5FF] text-[#873CE8] font-bold text-sm flex items-center justify-center shrink-0">
                  {selectedEmployee.name?.[0] || 'E'}
                </div>
                <div className="min-w-0">
                  <h2 className="text-sm font-bold text-[#211B2C] truncate">
                    {selectedEmployee.name}
                  </h2>
                  <p className="text-xs text-[#777281] truncate">
                    {selectedEmployee.employeeCode} • {selectedEmployee.designation}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedEmployee(null)}
                className="p-1.5 rounded-lg text-[#777281] hover:text-[#211B2C] hover:bg-[#F8F7FC] transition cursor-pointer"
                aria-label="Close drawer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Drawer Body */}
            <div className="flex-1 overflow-y-auto p-5 space-y-5">
              {/* Status & Attendance */}
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${getStatusBadge(
                    selectedEmployee.availabilityStatus
                  )}`}
                >
                  {selectedEmployee.availabilityStatus}
                </span>
                <span
                  className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${
                    getAttendanceBadge(selectedEmployee).cls
                  }`}
                >
                  {getAttendanceBadge(selectedEmployee).label}
                </span>
              </div>

              {/* Workload */}
              <div className="p-4 rounded-2xl bg-[#F8F7FC] border border-[#E9E5EF] space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-[#777281]">Current Workload</span>
                  <span className="font-bold text-[#211B2C]">
                    {selectedEmployee.workloadPercent}%
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-white border border-[#E9E5EF] overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${getWorkloadColor(
                      selectedEmployee.workloadPercent
                    )}`}
                    style={{ width: `${selectedEmployee.workloadPercent}%` }}
                  />
                </div>
              </div>

              {/* Metrics */}
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3.5 rounded-2xl bg-white border border-[#E9E5EF]">
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#777281]">
                    <Briefcase className="w-3.5 h-3.5 text-[#873CE8]" />
                    Active Projects
                  </div>
                  <div className="text-xl font-bold text-[#211B2C] mt-1">
                    {selectedEmployee.activeAssignmentsCount}
                  </div>
                </div>
                <div className="p-3.5 rounded-2xl bg-white border border-[#E9E5EF]">
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#777281]">
                    <CheckSquare className="w-3.5 h-3.5 text-[#873CE8]" />
                    Assigned Tasks
                  </div>
                  <div className="text-xl font-bold text-[#211B2C] mt-1">
                    {selectedEmployee.activeTasksCount}
                  </div>
                </div>
              </div>

              {/* Skills */}
              {selectedEmployee.skills?.length > 0 && (
                <div className="space-y-2">
                  <h3 className="text-[11px] font-semibold uppercase tracking-wider text-[#777281] flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-[#873CE8]" />
                    Skills &amp; Roles
                  </h3>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedEmployee.skills.map((skill, idx) => (
                      <span
                        key={idx}
                        className="px-2.5 py-1 rounded-lg bg-[#F0E5FF] text-[#702BC5] text-xs font-medium"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Active Project Assignments */}
              <div className="space-y-2">
                <h3 className="text-[11px] font-semibold uppercase tracking-wider text-[#777281] flex items-center gap-1.5">
                  <Briefcase className="w-3.5 h-3.5 text-[#873CE8]" />
                  Active Project Assignments
                </h3>
                {selectedEmployee.activeProjects?.length > 0 ? (
                  <div className="space-y-2">
                    {selectedEmployee.activeProjects.map((p, idx) => (
                      <div
                        key={p.projectId || `${p.assignmentId}-${idx}`}
                        className="p-3 rounded-xl bg-[#F8F7FC] border border-[#E9E5EF] flex items-center justify-between gap-2"
                      >
                        <span className="text-xs font-semibold text-[#211B2C] truncate">
                          {p.projectName}
                        </span>
                        <span className="px-2 py-0.5 rounded-md bg-white border border-[#E9E5EF] text-[10px] font-semibold text-[#777281] shrink-0">
                          {p.role}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-[#777281] bg-[#F8F7FC] p-3 rounded-xl border border-[#E9E5EF]">
                    No active project assignments.
                  </p>
                )}
              </div>
            </div>

            {/* Drawer Footer */}
            <div className="p-4 border-t border-[#E9E5EF] flex items-center gap-2 bg-[#F8F7FC]">
              {onSelectEmployee && (
                <button
                  type="button"
                  onClick={() => {
                    onSelectEmployee(selectedEmployee);
                    setSelectedEmployee(null);
                  }}
                  className="flex-1 py-2.5 rounded-xl bg-[#873CE8] hover:bg-[#742BD0] text-white text-xs font-semibold transition cursor-pointer"
                >
                  Assign to Project
                </button>
              )}
              <button
                type="button"
                onClick={() => setSelectedEmployee(null)}
                className="px-4 py-2.5 rounded-xl bg-white border border-[#E9E5EF] hover:bg-slate-50 text-[#211B2C] text-xs font-semibold transition cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
