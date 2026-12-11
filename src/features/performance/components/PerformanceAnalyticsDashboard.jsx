'use client';

import { useState, useEffect } from 'react';
import axios from '@/lib/axios';
import { CustomSelect } from '@/components/ui/CustomSelect';
import {
  TrendingUp,
  Users,
  Award,
  AlertCircle,
  Search,
  RefreshCw,
  Download,
  X,
  CheckCircle2,
  Briefcase,
  Clock
} from 'lucide-react';

const MONTHS = [
  { value: 1, label: 'January' },
  { value: 2, label: 'February' },
  { value: 3, label: 'March' },
  { value: 4, label: 'April' },
  { value: 5, label: 'May' },
  { value: 6, label: 'June' },
  { value: 7, label: 'July' },
  { value: 8, label: 'August' },
  { value: 9, label: 'September' },
  { value: 10, label: 'October' },
  { value: 11, label: 'November' },
  { value: 12, label: 'December' }
];

export function PerformanceAnalyticsDashboard() {
  const now = new Date();
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());
  const [search, setSearch] = useState('');
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedEmp, setSelectedEmp] = useState(null);

  const fetchPerformance = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await axios.get('/performance', {
        params: {
          month,
          year,
          search: search.trim() || undefined
        }
      });
      setData(res.data?.data || null);
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to load performance analytics.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchPerformance();
  }, [month, year]);

  const summary = data?.summary || {
    overallScore: 0,
    evaluatedCount: 0,
    topPerformersCount: 0,
    needsSupportCount: 0
  };
  const employees = data?.employees || [];
  const departmentBreakdown = data?.departmentBreakdown || [];

  const handleExportCsv = () => {
    if (!employees.length) return;
    const headers = [
      'Employee Code',
      'Name',
      'Department',
      'Designation',
      'Overall Score (%)',
      'Attendance (20%)',
      'Task Completion (30%)',
      'Project Contribution (25%)',
      'Deadline Adherence (15%)',
      'Work Quality (10%)'
    ];
    const rows = employees.map((e) => [
      e.employeeCode,
      `"${e.name}"`,
      `"${e.department}"`,
      `"${e.designation}"`,
      e.overallScore,
      e.metrics.attendanceScore,
      e.metrics.taskScore,
      e.metrics.projectScore,
      e.metrics.deadlineScore,
      e.metrics.qualityScore
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `performance-analytics-${year}-${String(month).padStart(2, '0')}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const kpiCards = [
    { label: 'Overall Score', value: `${summary.overallScore}%`, icon: TrendingUp, sub: 'Company-wide weighted average' },
    { label: 'Evaluated Staff', value: summary.evaluatedCount, icon: Users, sub: 'Active personnel in scope' },
    { label: 'Top Performers', value: summary.topPerformersCount, icon: Award, sub: 'Score 85% and above' },
    { label: 'Needs Support', value: summary.needsSupportCount, icon: AlertCircle, sub: 'Score below 70%' }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-[#211B2C]">
            Employee Performance &amp; Productivity Analytics
          </h1>
          <p className="text-xs text-[#777281] mt-0.5">
            Weighted evaluation across attendance (20%), tasks (30%), projects (25%), deadlines (15%), and quality (10%).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="w-36">
            <CustomSelect
              value={String(month)}
              onChange={(val) => setMonth(Number(val))}
              options={MONTHS.map((m) => ({ value: String(m.value), label: m.label }))}
            />
          </div>

          <div className="w-24">
            <CustomSelect
              value={String(year)}
              onChange={(val) => setYear(Number(val))}
              options={[year - 1, year, year + 1].map((y) => ({ value: String(y), label: String(y) }))}
            />
          </div>

          <button
            type="button"
            onClick={fetchPerformance}
            disabled={isLoading}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-[#E9E5EF] hover:border-[#873CE8]/40 text-xs font-semibold text-[#211B2C] cursor-pointer transition"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-[#873CE8] ${isLoading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>

          <button
            type="button"
            onClick={handleExportCsv}
            disabled={employees.length === 0}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#873CE8] hover:bg-[#742BD0] disabled:opacity-50 text-white text-xs font-semibold cursor-pointer transition"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className="bg-white border border-[#E9E5EF] rounded-2xl p-5 flex items-center justify-between">
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-wider text-[#8792A4]">{card.label}</div>
                <div className="text-2xl font-bold text-[#873CE8] mt-1">{card.value}</div>
                <div className="text-[11px] text-[#777281] mt-1">{card.sub}</div>
              </div>
              <div className="w-11 h-11 rounded-xl bg-[#F0E5FF] text-[#873CE8] flex items-center justify-center shrink-0">
                <Icon className="w-5 h-5" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Department Breakdown */}
      {departmentBreakdown.length > 0 && (
        <div className="bg-white border border-[#E9E5EF] rounded-2xl p-5 space-y-3">
          <h2 className="text-sm font-bold text-[#211B2C]">Department Performance</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {departmentBreakdown.map((dept) => (
              <div key={dept.department} className="p-3.5 rounded-xl bg-[#F8F7FC] border border-[#E9E5EF] space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#211B2C] truncate">{dept.department}</span>
                  <span className="font-bold text-[#873CE8]">{dept.averageScore}%</span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-white border border-[#E9E5EF] overflow-hidden">
                  <div className="h-full rounded-full bg-[#873CE8]" style={{ width: `${dept.averageScore}%` }} />
                </div>
                <div className="text-[10px] text-[#777281]">{dept.employeeCount} employee(s)</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Search Bar */}
      <div className="bg-white border border-[#E9E5EF] rounded-2xl p-3 flex items-center gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[#9B96A5] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && fetchPerformance()}
            placeholder="Search employee, department, or designation..."
            className="w-full pl-9 pr-4 py-2 text-xs rounded-xl border border-[#E9E5EF] bg-[#F8F7FC] text-[#211B2C] focus:outline-none focus:bg-white focus:border-[#873CE8]"
          />
        </div>
      </div>

      {/* Employee Performance Table */}
      {isLoading ? (
        <div className="bg-white border border-[#E9E5EF] rounded-2xl p-8 text-center text-xs text-[#777281]">
          Calculating real-time performance analytics...
        </div>
      ) : error ? (
        <div className="bg-rose-50 border border-rose-200 rounded-2xl p-5 text-xs text-rose-700 font-medium">
          {error}
        </div>
      ) : employees.length === 0 ? (
        <div className="bg-white border border-[#E9E5EF] rounded-2xl p-10 text-center text-xs text-[#777281]">
          No employee performance records found for this period.
        </div>
      ) : (
        <div className="bg-white border border-[#E9E5EF] rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E9E5EF] bg-[#F8F7FC]">
                  <th className="py-3 px-4 text-[11px] font-semibold uppercase tracking-wider text-[#777281]">Employee</th>
                  <th className="py-3 px-4 text-[11px] font-semibold uppercase tracking-wider text-[#777281]">Department</th>
                  <th className="py-3 px-4 text-[11px] font-semibold uppercase tracking-wider text-[#777281] text-center">Attendance</th>
                  <th className="py-3 px-4 text-[11px] font-semibold uppercase tracking-wider text-[#777281] text-center">Tasks</th>
                  <th className="py-3 px-4 text-[11px] font-semibold uppercase tracking-wider text-[#777281] text-center">Projects</th>
                  <th className="py-3 px-4 text-[11px] font-semibold uppercase tracking-wider text-[#777281] text-center">Deadlines</th>
                  <th className="py-3 px-4 text-[11px] font-semibold uppercase tracking-wider text-[#777281] text-right">Overall</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E9E5EF]">
                {employees.map((emp) => (
                  <tr
                    key={emp.employeeId}
                    onClick={() => setSelectedEmp(emp)}
                    className="hover:bg-[#FAF7FF] transition cursor-pointer"
                  >
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-xl bg-[#F0E5FF] text-[#873CE8] font-bold text-xs flex items-center justify-center shrink-0">
                          {emp.name?.[0] || 'E'}
                        </div>
                        <div>
                          <div className="text-xs font-semibold text-[#211B2C]">{emp.name}</div>
                          <div className="text-[11px] text-[#777281]">{emp.employeeCode} • {emp.designation}</div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-xs text-[#211B2C]">{emp.department}</td>
                    <td className="py-3 px-4 text-xs text-center font-semibold text-[#211B2C]">{emp.metrics.attendanceScore}%</td>
                    <td className="py-3 px-4 text-xs text-center font-semibold text-[#211B2C]">{emp.metrics.taskScore}%</td>
                    <td className="py-3 px-4 text-xs text-center font-semibold text-[#211B2C]">{emp.metrics.projectScore}%</td>
                    <td className="py-3 px-4 text-xs text-center font-semibold text-[#211B2C]">{emp.metrics.deadlineScore}%</td>
                    <td className="py-3 px-4 text-right">
                      <span className="px-2.5 py-1 rounded-full bg-[#F0E5FF] text-[#702BC5] text-xs font-bold">
                        {emp.overallScore}%
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Employee Performance Profile Drawer */}
      {selectedEmp && (
        <div className="fixed inset-0 z-50 flex justify-end bg-[#211B2C]/30 backdrop-blur-[1px]" onClick={() => setSelectedEmp(null)}>
          <div className="w-full max-w-md bg-white h-full border-l border-[#E9E5EF] shadow-xl flex flex-col" onClick={(e) => e.stopPropagation()}>
            <div className="p-5 border-b border-[#E9E5EF] flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#F0E5FF] text-[#873CE8] font-bold text-sm flex items-center justify-center">
                  {selectedEmp.name?.[0] || 'E'}
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[#211B2C]">{selectedEmp.name}</h3>
                  <p className="text-xs text-[#777281]">{selectedEmp.employeeCode} • {selectedEmp.designation}</p>
                </div>
              </div>
              <button type="button" onClick={() => setSelectedEmp(null)} className="p-1.5 rounded-lg text-[#777281] hover:bg-[#F8F7FC] cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-5">
              <div className="p-4 rounded-2xl bg-[#F8F7FC] border border-[#E9E5EF] flex items-center justify-between">
                <span className="text-xs font-semibold text-[#777281]">Overall Performance Score</span>
                <span className="text-2xl font-bold text-[#873CE8]">{selectedEmp.overallScore}%</span>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-xl border border-[#E9E5EF]">
                  <div className="text-[#777281] flex items-center gap-1"><Clock className="w-3.5 h-3.5 text-[#873CE8]" /> Attendance Days</div>
                  <div className="text-lg font-bold text-[#211B2C] mt-1">{selectedEmp.counts.attendanceDays}</div>
                </div>
                <div className="p-3 rounded-xl border border-[#E9E5EF]">
                  <div className="text-[#777281] flex items-center gap-1"><CheckCircle2 className="w-3.5 h-3.5 text-[#873CE8]" /> Completed Tasks</div>
                  <div className="text-lg font-bold text-[#211B2C] mt-1">{selectedEmp.counts.completedTasks} / {selectedEmp.counts.totalTasks}</div>
                </div>
                <div className="p-3 rounded-xl border border-[#E9E5EF]">
                  <div className="text-[#777281] flex items-center gap-1"><Briefcase className="w-3.5 h-3.5 text-[#873CE8]" /> Active Projects</div>
                  <div className="text-lg font-bold text-[#211B2C] mt-1">{selectedEmp.counts.activeProjects}</div>
                </div>
                <div className="p-3 rounded-xl border border-[#E9E5EF]">
                  <div className="text-[#777281] flex items-center gap-1"><AlertCircle className="w-3.5 h-3.5 text-[#873CE8]" /> Overdue Tasks</div>
                  <div className="text-lg font-bold text-[#211B2C] mt-1">{selectedEmp.counts.overdueTasks}</div>
                </div>
              </div>

              <div className="space-y-2">
                <h4 className="text-[11px] font-semibold uppercase tracking-wider text-[#777281]">Strengths</h4>
                <ul className="space-y-1 text-xs text-[#211B2C]">
                  {selectedEmp.strengths.map((s, idx) => (
                    <li key={idx} className="p-2 rounded-lg bg-[#F0E5FF]/50 text-[#702BC5] font-medium">• {s}</li>
                  ))}
                </ul>
              </div>

              <div className="space-y-2">
                <h4 className="text-[11px] font-semibold uppercase tracking-wider text-[#777281]">Improvement Suggestions</h4>
                <ul className="space-y-1 text-xs text-[#211B2C]">
                  {selectedEmp.suggestions.map((s, idx) => (
                    <li key={idx} className="p-2 rounded-lg bg-[#F8F7FC] border border-[#E9E5EF]">• {s}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
