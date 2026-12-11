'use client';

import { useState, useMemo, useEffect } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Download,
  Plus,
  Search,
  Check,
  Loader2,
  AlertCircle,
  Calendar as CalendarIcon,
  FileText,
  FileSpreadsheet,
  Image as ImageIcon,
  Video,
  UploadCloud,
  X
} from 'lucide-react';
import axios from '@/lib/axios';
import { toast } from '@/components/common/Toast';
import { CustomSelect } from '@/components/ui/CustomSelect';
import { getSocket } from '@/services/socket';

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

const APPROVAL_OPTIONS = ['Pending', 'Approved', 'Rejected', 'Revision Required'];
const TASK_STATUS_OPTIONS = ['TODO', 'IN_PROGRESS', 'IN_REVIEW', 'COMPLETED', 'ON_HOLD', 'CANCELLED'];
const PRIORITY_OPTIONS = ['LOW', 'MEDIUM', 'HIGH', 'URGENT'];

const APPROVAL_BADGE = {
  Pending: 'bg-amber-50 text-amber-700 border-amber-200',
  Approved: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Rejected: 'bg-rose-50 text-rose-700 border-rose-200',
  'Revision Required': 'bg-purple-50 text-purple-700 border-purple-200'
};

function formatDisplayDate(dateObj) {
  const d = String(dateObj.getDate()).padStart(2, '0');
  const m = MONTHS[dateObj.getMonth()].slice(0, 3);
  const y = dateObj.getFullYear();
  return `${d}-${m}-${y}`;
}

function toIsoDate(dateObj) {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, '0');
  const d = String(dateObj.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function ProjectCalendarSpreadsheet({
  projects = [],
  tasks = [],
  employees = [],
  userRole = 'CEO',
  onRefresh
}) {
  const today = new Date();
  const [selectedMonth, setSelectedMonth] = useState(today.getMonth());
  const [selectedYear, setSelectedYear] = useState(today.getFullYear());
  const [searchQuery, setSearchQuery] = useState('');
  const [projectFilter, setProjectFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [selectedCell, setSelectedCell] = useState(null);
  const [editingCell, setEditingCell] = useState(null);
  const [editValue, setEditValue] = useState('');
  const [saveState, setSaveState] = useState('idle'); // 'idle' | 'saving' | 'saved' | 'error'
  const [localMeta, setLocalMeta] = useState({});
  const [uploadRow, setUploadRow] = useState(null);
  const [uploadFiles, setUploadFiles] = useState([]);
  const [uploadDesc, setUploadDesc] = useState('');
  const [isUploadingProof, setIsUploadingProof] = useState(false);
  const [reviewRow, setReviewRow] = useState(null);
  const [reviewIdx, setReviewIdx] = useState(0);
  const [reviewComment, setReviewComment] = useState('');

  const canEditAll = ['CEO', 'ADMIN', 'PROJECT_MANAGER', 'TEAM_LEADER'].includes(
    (userRole || '').toUpperCase()
  );

  useEffect(() => {
    try {
      const saved = localStorage.getItem('fw_calendar_cell_meta');
      if (saved) setLocalMeta(JSON.parse(saved));
    } catch {
      // ignore storage errors
    }
  }, []);

  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;
    const handleSync = () => onRefresh?.();
    socket.on('calendar:sync', handleSync);
    socket.on('task:created', handleSync);
    socket.on('task:updated', handleSync);
    socket.on('project:created', handleSync);
    socket.on('project:updated', handleSync);
    return () => {
      socket.off('calendar:sync', handleSync);
      socket.off('task:created', handleSync);
      socket.off('task:updated', handleSync);
      socket.off('project:created', handleSync);
      socket.off('project:updated', handleSync);
    };
  }, [onRefresh]);

  const persistMeta = (key, patch) => {
    setLocalMeta((prev) => {
      const next = { ...prev, [key]: { ...(prev[key] || {}), ...patch } };
      try {
        localStorage.setItem('fw_calendar_cell_meta', JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const monthDays = useMemo(() => {
    const daysInMonth = new Date(selectedYear, selectedMonth + 1, 0).getDate();
    const rows = [];
    for (let day = 1; day <= daysInMonth; day++) {
      const dateObj = new Date(selectedYear, selectedMonth, day);
      const iso = toIsoDate(dateObj);
      const dayTasks = tasks.filter((t) => {
        if (!t.dueDate) return false;
        return toIsoDate(new Date(t.dueDate)) === iso;
      });

      if (dayTasks.length === 0) {
        rows.push({
          rowKey: `empty-${iso}`,
          isoDate: iso,
          displayDate: formatDisplayDate(dateObj),
          weekday: WEEKDAYS[dateObj.getDay()],
          task: null
        });
      } else {
        dayTasks.forEach((task) => {
          rows.push({
            rowKey: task.id,
            isoDate: iso,
            displayDate: formatDisplayDate(dateObj),
            weekday: WEEKDAYS[dateObj.getDay()],
            task
          });
        });
      }
    }
    return rows;
  }, [selectedMonth, selectedYear, tasks]);

  const filteredRows = useMemo(() => {
    return monthDays.filter((row) => {
      if (projectFilter && row.task?.projectId !== projectFilter) return false;
      if (statusFilter && row.task?.status !== statusFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const meta = localMeta[row.rowKey] || {};
        const matches =
          row.displayDate.toLowerCase().includes(q) ||
          row.weekday.toLowerCase().includes(q) ||
          (row.task?.title || '').toLowerCase().includes(q) ||
          (row.task?.project?.name || '').toLowerCase().includes(q) ||
          (meta.activityCode || '').toLowerCase().includes(q) ||
          (meta.expectedOutput || '').toLowerCase().includes(q);
        if (!matches) return false;
      }
      return true;
    });
  }, [monthDays, projectFilter, statusFilter, searchQuery, localMeta]);

  const handlePrevMonth = () => {
    if (selectedMonth === 0) {
      setSelectedMonth(11);
      setSelectedYear((y) => y - 1);
    } else {
      setSelectedMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (selectedMonth === 11) {
      setSelectedMonth(0);
      setSelectedYear((y) => y + 1);
    } else {
      setSelectedMonth((m) => m + 1);
    }
  };

  const handleToday = () => {
    const now = new Date();
    setSelectedMonth(now.getMonth());
    setSelectedYear(now.getFullYear());
  };

  const saveTaskField = async (row, field, value) => {
    if (!canEditAll) return;
    setSaveState('saving');
    try {
      if (['activityCode', 'expectedOutput', 'clientApproval', 'creativeApproval', 'remarks'].includes(field)) {
        persistMeta(row.rowKey, { [field]: value });
        setSaveState('saved');
        setTimeout(() => setSaveState('idle'), 1500);
        return;
      }

      if (row.task?.id) {
        const payload = {};
        if (field === 'title') payload.title = value;
        if (field === 'status') payload.status = value;
        if (field === 'priority') payload.priority = value;
        if (field === 'assignedToId') payload.assignedToId = value || null;
        if (field === 'projectId') payload.projectId = value;
        await axios.put(`/tasks/${row.task.id}`, payload);
      } else if (field === 'title' && value.trim()) {
        const defaultProjectId = projectFilter || projects[0]?.id;
        if (!defaultProjectId) {
          toast.error('Please select or create a project first.');
          setSaveState('error');
          return;
        }
        await axios.post('/tasks', {
          title: value.trim(),
          projectId: defaultProjectId,
          dueDate: row.isoDate,
          status: 'TODO',
          priority: 'MEDIUM'
        });
      }
      setSaveState('saved');
      setTimeout(() => setSaveState('idle'), 1500);
      onRefresh?.();
    } catch (err) {
      setSaveState('error');
      toast.error(err?.response?.data?.message || 'Failed to save cell');
    }
  };

  const handleExportExcel = () => {
    const approvalStyle = (val) => {
      if (val === 'Approved') return 'background:#ECFDF5;color:#047857;font-weight:bold;';
      if (val === 'Rejected') return 'background:#FFF1F2;color:#BE123C;font-weight:bold;';
      if (val === 'Revision Required') return 'background:#FAF5FF;color:#7E22CE;font-weight:bold;';
      return 'background:#FFFBEB;color:#B45309;font-weight:bold;';
    };
    const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const headers = [
      'S.No', 'Date', 'Day', 'Activity Code', 'Project Name', 'Activity / Task',
      'Output', 'Client Approval', 'Creative Approval', 'Task Status',
      'Priority', 'Assigned Employee', 'Remarks'
    ];
    const rowsHtml = filteredRows
      .map((row, idx) => {
        const meta = localMeta[row.rowKey] || {};
        const t = row.task;
        const empName = t?.assignedTo ? `${t.assignedTo.firstName || ''} ${t.assignedTo.lastName || ''}`.trim() : '';
        const clientApp = meta.clientApproval || 'Pending';
        const creativeApp = meta.creativeApproval || 'Pending';
        const bg = idx % 2 === 0 ? '#FFFFFF' : '#F8FAFC';
        return `<tr style="background:${bg};">
          <td style="border:1px solid #CBD5E1;padding:6px;text-align:center;">${idx + 1}</td>
          <td style="border:1px solid #CBD5E1;padding:6px;">${esc(row.displayDate)}</td>
          <td style="border:1px solid #CBD5E1;padding:6px;">${esc(row.weekday)}</td>
          <td style="border:1px solid #CBD5E1;padding:6px;text-align:center;">${esc(meta.activityCode || '')}</td>
          <td style="border:1px solid #CBD5E1;padding:6px;">${esc(t?.project?.name || '')}</td>
          <td style="border:1px solid #CBD5E1;padding:6px;">${esc(t?.title || '')}</td>
          <td style="border:1px solid #CBD5E1;padding:6px;">${esc(meta.expectedOutput || '')}</td>
          <td style="border:1px solid #CBD5E1;padding:6px;${approvalStyle(clientApp)}">${esc(clientApp)}</td>
          <td style="border:1px solid #CBD5E1;padding:6px;${approvalStyle(creativeApp)}">${esc(creativeApp)}</td>
          <td style="border:1px solid #CBD5E1;padding:6px;">${esc(t?.status || '')}</td>
          <td style="border:1px solid #CBD5E1;padding:6px;">${esc(t?.priority || '')}</td>
          <td style="border:1px solid #CBD5E1;padding:6px;">${esc(empName)}</td>
          <td style="border:1px solid #CBD5E1;padding:6px;">${esc(meta.remarks || '')}</td>
        </tr>`;
      })
      .join('');
    const html = `<html><head><meta charset="utf-8"/></head><body><table>
      <thead><tr>${headers.map((h) => `<th style="background:#1B365D;color:#FFFFFF;border:1px solid #1B365D;padding:8px;font-weight:bold;">${esc(h)}</th>`).join('')}</tr></thead>
      <tbody>${rowsHtml}</tbody>
    </table></body></html>`;
    const blob = new Blob([html], { type: 'application/vnd.ms-excel;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `project-calendar-${MONTHS[selectedMonth]}-${selectedYear}.xls`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white dark:bg-[#1A1835] p-4 rounded-2xl border border-[#E2E8F0] dark:border-[#262447] shadow-xs">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl bg-purple-100 text-[#6A00F4] flex items-center justify-center">
            <CalendarIcon className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-base font-bold text-[#111827] dark:text-white">
              Project Activity Calendar
            </h1>
            <p className="text-[11px] text-[#64748B]">
              Excel-style monthly planner &bull; Click any cell to edit inline
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Save indicator */}
          {saveState === 'saving' && (
            <span className="inline-flex items-center gap-1 text-xs text-purple-600 font-medium px-2">
              <Loader2 className="w-3.5 h-3.5 animate-spin" /> Saving...
            </span>
          )}
          {saveState === 'saved' && (
            <span className="inline-flex items-center gap-1 text-xs text-emerald-600 font-medium px-2">
              <Check className="w-3.5 h-3.5" /> Saved
            </span>
          )}
          {saveState === 'error' && (
            <span className="inline-flex items-center gap-1 text-xs text-rose-600 font-medium px-2">
              <AlertCircle className="w-3.5 h-3.5" /> Failed
            </span>
          )}

          {/* Month / Year Navigation */}
          <div className="flex items-center gap-1 bg-slate-50 dark:bg-slate-900 border border-[#E2E8F0] dark:border-[#262447] rounded-xl p-1">
            <button
              type="button"
              onClick={handlePrevMonth}
              className="p-1.5 rounded-lg hover:bg-white dark:hover:bg-slate-800 text-slate-600"
              title="Previous Month"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <div className="w-32">
              <CustomSelect
                value={String(selectedMonth)}
                onChange={(val) => setSelectedMonth(Number(val))}
                options={MONTHS.map((m, idx) => ({ value: String(idx), label: m }))}
              />
            </div>
            <div className="w-24">
              <CustomSelect
                value={String(selectedYear)}
                onChange={(val) => setSelectedYear(Number(val))}
                options={[2025, 2026, 2027, 2028].map((y) => ({ value: String(y), label: String(y) }))}
              />
            </div>
            <button
              type="button"
              onClick={handleNextMonth}
              className="p-1.5 rounded-lg hover:bg-white dark:hover:bg-slate-800 text-slate-600"
              title="Next Month"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={handleToday}
            className="px-3 py-1.5 text-xs font-semibold rounded-xl border border-[#E2E8F0] hover:bg-slate-50 text-[#111827] dark:text-white"
          >
            Today
          </button>

          <button
            type="button"
            onClick={handleExportExcel}
            className="px-3 py-1.5 text-xs font-semibold rounded-xl bg-[#6A00F4] hover:bg-[#5800cc] text-white inline-flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Excel</span>
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-2 bg-white dark:bg-[#1A1835] p-3 rounded-xl border border-[#E2E8F0] dark:border-[#262447]">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search date, activity code, project, or task..."
            className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg border border-[#E2E8F0] dark:border-[#262447] bg-slate-50 dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-purple-500"
          />
        </div>
        <div className="w-44">
          <CustomSelect
            value={projectFilter}
            onChange={(val) => setProjectFilter(val)}
            placeholder="All Projects"
            options={[
              { value: '', label: 'All Projects' },
              ...projects.map((p) => ({ value: p.id, label: p.name }))
            ]}
          />
        </div>
        <div className="w-44">
          <CustomSelect
            value={statusFilter}
            onChange={(val) => setStatusFilter(val)}
            placeholder="All Task Statuses"
            options={[
              { value: '', label: 'All Task Statuses' },
              ...TASK_STATUS_OPTIONS.map((s) => ({ value: s, label: s.replace(/_/g, ' ') }))
            ]}
          />
        </div>
        {(searchQuery || projectFilter || statusFilter) && (
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setProjectFilter('');
              setStatusFilter('');
            }}
            className="px-2.5 py-1.5 text-xs font-semibold text-purple-600 hover:underline"
          >
            Clear
          </button>
        )}
      </div>

      {/* Excel-Style Spreadsheet Grid */}
      <div className="bg-white dark:bg-[#1A1835] rounded-2xl border border-slate-300 dark:border-[#262447] shadow-xs overflow-hidden">
        <div className="overflow-x-auto max-h-[68vh] overflow-y-auto">
          <table className="w-full border-collapse text-xs">
            <thead className="sticky top-0 z-20">
              <tr className="bg-gradient-to-r from-[#5B1FA6] to-[#873CE8] text-white font-bold text-[11px] uppercase tracking-wide">
                <th className="sticky left-0 z-30 bg-[#5B1FA6] border border-[#742BD0]/40 px-2.5 py-2.5 text-center w-11 min-w-[44px]">#</th>
                <th className="sticky left-[44px] z-30 bg-[#5B1FA6] border border-[#742BD0]/40 px-3 py-2.5 text-left min-w-[115px] shadow-[2px_0_5px_-2px_rgba(0,0,0,0.15)]">Date</th>
                <th className="border border-[#742BD0]/40 px-3 py-2.5 text-left min-w-[100px]">Day</th>
                <th className="border border-[#742BD0]/40 px-3 py-2.5 text-center min-w-[105px]">Activity Code</th>
                <th className="border border-[#742BD0]/40 px-3 py-2.5 text-left min-w-[180px]">Project Name</th>
                <th className="border border-[#742BD0]/40 px-3 py-2.5 text-left min-w-[220px]">Activity / Task</th>
                <th className="border border-[#742BD0]/40 px-3 py-2.5 text-left min-w-[170px]">Output</th>
                <th className="border border-[#742BD0]/40 px-3 py-2.5 text-left min-w-[155px]">Client Approval</th>
                <th className="border border-[#742BD0]/40 px-3 py-2.5 text-left min-w-[155px]">Creative Approval</th>
                <th className="border border-[#742BD0]/40 px-3 py-2.5 text-left min-w-[140px]">Task Status</th>
                <th className="border border-[#742BD0]/40 px-3 py-2.5 text-left min-w-[115px]">Priority</th>
                <th className="border border-[#742BD0]/40 px-3 py-2.5 text-left min-w-[165px]">Assigned Employee</th>
                <th className="border border-[#742BD0]/40 px-3 py-2.5 text-left min-w-[160px]">Work Proof</th>
                <th className="border border-[#742BD0]/40 px-3 py-2.5 text-left min-w-[140px]">Review Status</th>
                <th className="border border-[#742BD0]/40 px-3 py-2.5 text-left min-w-[140px]">Reviewed By</th>
                <th className="border border-[#742BD0]/40 px-3 py-2.5 text-left min-w-[120px]">Review Date</th>
                <th className="border border-[#742BD0]/40 px-3 py-2.5 text-left min-w-[180px]">Remarks</th>
              </tr>
            </thead>
            <tbody>
              {filteredRows.map((row, idx) => {
                const meta = localMeta[row.rowKey] || {};
                const t = row.task;
                const clientApp = meta.clientApproval || 'Pending';
                const creativeApp = meta.creativeApproval || 'Pending';
                const isSelected = (col) => selectedCell?.rowKey === row.rowKey && selectedCell?.col === col;
                const isEditing = (col) => editingCell?.rowKey === row.rowKey && editingCell?.col === col;

                return (
                  <tr
                    key={row.rowKey}
                    className={`${idx % 2 === 0 ? 'bg-white dark:bg-[#1A1835]' : 'bg-slate-50/70 dark:bg-[#16142e]'} hover:bg-purple-50/40`}
                  >
                    <td className="sticky left-0 z-10 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-[#262447] px-2 py-2 text-center font-mono text-[11px] text-slate-500 w-11 min-w-[44px]">
                      {idx + 1}
                    </td>
                    <td className="sticky left-[44px] z-10 bg-white dark:bg-[#1A1835] border border-slate-200 dark:border-[#262447] px-3 py-2 font-mono font-medium text-slate-800 dark:text-slate-200 whitespace-nowrap shadow-[2px_0_5px_-2px_rgba(0,0,0,0.08)]">
                      {row.displayDate}
                    </td>
                    <td className="border border-slate-200 dark:border-[#262447] px-3 py-2 text-slate-600 dark:text-slate-300 whitespace-nowrap">
                      {row.weekday}
                    </td>

                    {/* Activity Code */}
                    <td
                      onClick={() => {
                        setSelectedCell({ rowKey: row.rowKey, col: 'activityCode' });
                        if (canEditAll) {
                          setEditingCell({ rowKey: row.rowKey, col: 'activityCode' });
                          setEditValue(meta.activityCode || '');
                        }
                      }}
                      className={`border border-slate-200 dark:border-[#262447] px-2 py-1.5 text-center cursor-cell ${
                        isSelected('activityCode') ? 'ring-2 ring-inset ring-[#6A00F4]' : ''
                      }`}
                    >
                      {isEditing('activityCode') ? (
                        <input
                          autoFocus
                          value={editValue}
                          onChange={(e) => setEditValue(e.target.value)}
                          onBlur={() => {
                            saveTaskField(row, 'activityCode', editValue.trim());
                            setEditingCell(null);
                          }}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              saveTaskField(row, 'activityCode', editValue.trim());
                              setEditingCell(null);
                            } else if (e.key === 'Escape') {
                              setEditingCell(null);
                            }
                          }}
                          className="w-full px-1.5 py-0.5 text-center text-xs border border-purple-500 rounded bg-white text-slate-900 focus:outline-none"
                          placeholder="P1 / R1"
                        />
                      ) : (
                        <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">
                          {meta.activityCode || ''}
                        </span>
                      )}
                    </td>

                    {/* Project Name */}
                    <td className="border border-slate-200 dark:border-[#262447] px-2 py-1 min-w-[190px]">
                      {t ? (
                        <CustomSelect
                          disabled={!canEditAll}
                          value={t.projectId || t.project?.id || ''}
                          onChange={(val) => saveTaskField(row, 'projectId', val)}
                          placeholder="Select project..."
                          options={projects.map((p) => ({ value: p.id, label: p.name }))}
                        />
                      ) : (
                        <span className="text-slate-300 text-[11px] px-1">—</span>
                      )}
                    </td>

                    {/* Activity / Task */}
                    <td
                      onClick={() => {
                        setSelectedCell({ rowKey: row.rowKey, col: 'title' });
                        if (canEditAll) {
                          setEditingCell({ rowKey: row.rowKey, col: 'title' });
                          setEditValue(t?.title || '');
                        }
                      }}
                      className={`border border-slate-200 dark:border-[#262447] px-3 py-1.5 cursor-cell ${
                        isSelected('title') ? 'ring-2 ring-inset ring-[#6A00F4]' : ''
                      }`}
                    >
                      {isEditing('title') ? (
                        <input
                          autoFocus
                          value={editValue}
                          onChange={(e) => setEditValue(e.target.value)}
                          onBlur={() => {
                            if (editValue.trim() !== (t?.title || '')) {
                              saveTaskField(row, 'title', editValue);
                            }
                            setEditingCell(null);
                          }}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              if (editValue.trim() !== (t?.title || '')) {
                                saveTaskField(row, 'title', editValue);
                              }
                              setEditingCell(null);
                            } else if (e.key === 'Escape') {
                              setEditingCell(null);
                            }
                          }}
                          className="w-full px-1.5 py-0.5 text-xs border border-purple-500 rounded bg-white text-slate-900 focus:outline-none"
                          placeholder="Add activity..."
                        />
                      ) : (
                        <span className="text-slate-800 dark:text-slate-200">
                          {t?.title || <span className="text-slate-300 inline-flex items-center gap-1"><Plus className="w-3 h-3" /> Add</span>}
                        </span>
                      )}
                    </td>

                    {/* Output */}
                    <td
                      onClick={() => {
                        setSelectedCell({ rowKey: row.rowKey, col: 'expectedOutput' });
                        if (canEditAll) {
                          setEditingCell({ rowKey: row.rowKey, col: 'expectedOutput' });
                          setEditValue(meta.expectedOutput || '');
                        }
                      }}
                      className={`border border-slate-200 dark:border-[#262447] px-3 py-1.5 cursor-cell ${
                        isSelected('expectedOutput') ? 'ring-2 ring-inset ring-[#6A00F4]' : ''
                      }`}
                    >
                      {isEditing('expectedOutput') ? (
                        <input
                          autoFocus
                          value={editValue}
                          onChange={(e) => setEditValue(e.target.value)}
                          onBlur={() => {
                            saveTaskField(row, 'expectedOutput', editValue.trim());
                            setEditingCell(null);
                          }}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              saveTaskField(row, 'expectedOutput', editValue.trim());
                              setEditingCell(null);
                            } else if (e.key === 'Escape') {
                              setEditingCell(null);
                            }
                          }}
                          className="w-full px-1.5 py-0.5 text-xs border border-purple-500 rounded bg-white text-slate-900 focus:outline-none"
                          placeholder="Deliverable..."
                        />
                      ) : (
                        <span className="text-slate-700 dark:text-slate-300">{meta.expectedOutput || ''}</span>
                      )}
                    </td>

                    {/* Client Approval */}
                    <td className="border border-slate-200 dark:border-[#262447] px-2 py-1 min-w-[160px]">
                      <CustomSelect
                        disabled={!canEditAll}
                        value={clientApp}
                        onChange={(val) => saveTaskField(row, 'clientApproval', val)}
                        options={APPROVAL_OPTIONS.map((opt) => ({ value: opt, label: opt }))}
                      />
                    </td>

                    {/* Creative Approval */}
                    <td className="border border-slate-200 dark:border-[#262447] px-2 py-1 min-w-[160px]">
                      <CustomSelect
                        disabled={!canEditAll}
                        value={creativeApp}
                        onChange={(val) => saveTaskField(row, 'creativeApproval', val)}
                        options={APPROVAL_OPTIONS.map((opt) => ({ value: opt, label: opt }))}
                      />
                    </td>

                    {/* Task Status */}
                    <td className="border border-slate-200 dark:border-[#262447] px-2 py-1 min-w-[150px]">
                      {t ? (
                        <CustomSelect
                          disabled={!canEditAll}
                          value={t.status || 'TODO'}
                          onChange={(val) => saveTaskField(row, 'status', val)}
                          options={TASK_STATUS_OPTIONS.map((opt) => ({ value: opt, label: opt.replace(/_/g, ' ') }))}
                        />
                      ) : (
                        <span className="text-slate-300 text-[11px] px-1">—</span>
                      )}
                    </td>

                    {/* Priority */}
                    <td className="border border-slate-200 dark:border-[#262447] px-2 py-1 min-w-[125px]">
                      {t ? (
                        <CustomSelect
                          disabled={!canEditAll}
                          value={t.priority || 'MEDIUM'}
                          onChange={(val) => saveTaskField(row, 'priority', val)}
                          options={PRIORITY_OPTIONS.map((opt) => ({ value: opt, label: opt }))}
                        />
                      ) : (
                        <span className="text-slate-300 text-[11px] px-1">—</span>
                      )}
                    </td>

                    {/* Assigned Employee */}
                    <td className="border border-slate-200 dark:border-[#262447] px-2 py-1 min-w-[175px]">
                      {t ? (
                        <CustomSelect
                          disabled={!canEditAll}
                          value={t.assignedToId || t.assignedTo?.id || ''}
                          onChange={(val) => saveTaskField(row, 'assignedToId', val)}
                          placeholder="Unassigned"
                          options={[
                            { value: '', label: 'Unassigned' },
                            ...employees.map((emp) => {
                              const uid = emp.user?.id || emp.userId || emp.id;
                              const name = `${emp.user?.firstName || emp.firstName || ''} ${emp.user?.lastName || emp.lastName || ''}`.trim();
                              return { value: uid, label: name };
                            })
                          ]}
                        />
                      ) : (
                        <span className="text-slate-300 text-[11px] px-1">—</span>
                      )}
                    </td>

                    {/* Work Proof */}
                    <td className="border border-slate-200 dark:border-[#262447] px-2 py-1.5 whitespace-nowrap">
                      {t ? (
                        <div className="flex items-center gap-1.5">
                          {(meta.proofs || []).length > 0 && (
                            <button
                              type="button"
                              onClick={() => {
                                setReviewRow(row);
                                setReviewIdx(0);
                                setReviewComment('');
                              }}
                              className="px-2 py-1 rounded-lg bg-[#F0E5FF] text-[#702BC5] text-[11px] font-semibold hover:bg-[#E5D2FF] transition cursor-pointer"
                            >
                              View ({(meta.proofs || []).length})
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              setUploadRow(row);
                              setUploadFiles([]);
                              setUploadDesc('');
                            }}
                            className="px-2 py-1 rounded-lg border border-[#E9E5EF] bg-white hover:bg-[#F5F3FA] text-[#211B2C] text-[11px] font-semibold transition cursor-pointer"
                          >
                            Upload
                          </button>
                        </div>
                      ) : (
                        <span className="text-slate-300 text-[11px] px-1">—</span>
                      )}
                    </td>

                    {/* Review Status */}
                    <td className="border border-slate-200 dark:border-[#262447] px-2 py-1.5 whitespace-nowrap">
                      {t ? (
                        <span
                          className={`inline-flex px-2 py-0.5 rounded-full text-[11px] font-semibold border ${
                            meta.reviewStatus === 'Approved'
                              ? 'bg-[#ECFDF5] text-[#16A085] border-[#A7F3D0]'
                              : meta.reviewStatus === 'Revision Required'
                              ? 'bg-[#FFF1F2] text-[#E05252] border-[#FECDD3]'
                              : 'bg-[#FEF6E7] text-[#E9A23B] border-[#FDE68A]'
                          }`}
                        >
                          {meta.reviewStatus || ((meta.proofs || []).length > 0 ? 'Pending Review' : 'No Proof')}
                        </span>
                      ) : (
                        <span className="text-slate-300 text-[11px] px-1">—</span>
                      )}
                    </td>

                    {/* Reviewed By */}
                    <td className="border border-slate-200 dark:border-[#262447] px-3 py-1.5 text-xs text-slate-700 whitespace-nowrap">
                      {meta.reviewedBy || '—'}
                    </td>

                    {/* Review Date */}
                    <td className="border border-slate-200 dark:border-[#262447] px-3 py-1.5 text-xs text-slate-500 whitespace-nowrap font-mono">
                      {meta.reviewDate || '—'}
                    </td>

                    {/* Remarks */}
                    <td
                      onClick={() => {
                        setSelectedCell({ rowKey: row.rowKey, col: 'remarks' });
                        if (canEditAll) {
                          setEditingCell({ rowKey: row.rowKey, col: 'remarks' });
                          setEditValue(meta.remarks || '');
                        }
                      }}
                      className={`border border-slate-200 dark:border-[#262447] px-3 py-1.5 cursor-cell ${
                        isSelected('remarks') ? 'ring-2 ring-inset ring-[#6A00F4]' : ''
                      }`}
                    >
                      {isEditing('remarks') ? (
                        <input
                          autoFocus
                          value={editValue}
                          onChange={(e) => setEditValue(e.target.value)}
                          onBlur={() => {
                            saveTaskField(row, 'remarks', editValue.trim());
                            setEditingCell(null);
                          }}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              saveTaskField(row, 'remarks', editValue.trim());
                              setEditingCell(null);
                            } else if (e.key === 'Escape') {
                              setEditingCell(null);
                            }
                          }}
                          className="w-full px-1.5 py-0.5 text-xs border border-purple-500 rounded bg-white text-slate-900 focus:outline-none"
                          placeholder="Add remark..."
                        />
                      ) : (
                        <span className="text-slate-600 dark:text-slate-400">{meta.remarks || ''}</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
      {/* Upload Work Proof Modal */}
      {uploadRow && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-lg rounded-2xl shadow-xl border border-[#E9E5EF] p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-[#F0EDF5] pb-3">
              <div>
                <h3 className="text-sm font-bold text-[#211B2C]">Upload Work Proof</h3>
                <p className="text-[11px] text-[#777281]">{uploadRow.task?.title}</p>
              </div>
              <button
                type="button"
                onClick={() => setUploadRow(null)}
                className="p-1 rounded-lg text-[#777281] hover:text-[#211B2C] hover:bg-[#F8F7FC] transition cursor-pointer"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Drag & Drop Area */}
            <label
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                const dropped = Array.from(e.dataTransfer?.files || []);
                if (dropped.length > 0) {
                  setUploadFiles((prev) => [...prev, ...dropped]);
                }
              }}
              className="block border-2 border-dashed border-[#E9E5EF] hover:border-[#873CE8] rounded-xl p-5 text-center cursor-pointer bg-[#F8F7FC] hover:bg-[#FAF7FF] transition"
            >
              <input
                type="file"
                multiple
                accept=".pdf,.doc,.docx,.xls,.xlsx,.csv,.jpg,.jpeg,.png,.webp,.mp4,.webm,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,text/csv,image/jpeg,image/png,image/webp,video/mp4,video/webm"
                className="hidden"
                onChange={(e) => setUploadFiles((prev) => [...prev, ...Array.from(e.target.files || [])])}
              />
              <div className="w-10 h-10 rounded-xl bg-[#F0E5FF] text-[#873CE8] flex items-center justify-center mx-auto mb-2">
                <UploadCloud className="w-5 h-5" />
              </div>
              <p className="text-xs font-semibold text-[#211B2C]">Click to browse or drag &amp; drop files</p>
              <p className="text-[10px] text-[#777281] mt-1">Supports multiple files up to configured server limits</p>

              {/* 4 Supported Categories */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-3 text-left">
                <div className="p-2 rounded-lg bg-white border border-[#E9E5EF] flex items-center gap-2">
                  <FileText className="w-3.5 h-3.5 text-[#873CE8] shrink-0" />
                  <div className="min-w-0">
                    <div className="text-[10px] font-semibold text-[#211B2C]">Documents</div>
                    <div className="text-[9px] text-[#777281] truncate">PDF, DOC, DOCX</div>
                  </div>
                </div>
                <div className="p-2 rounded-lg bg-white border border-[#E9E5EF] flex items-center gap-2">
                  <FileSpreadsheet className="w-3.5 h-3.5 text-[#873CE8] shrink-0" />
                  <div className="min-w-0">
                    <div className="text-[10px] font-semibold text-[#211B2C]">Spreadsheets</div>
                    <div className="text-[9px] text-[#777281] truncate">XLS, XLSX, CSV</div>
                  </div>
                </div>
                <div className="p-2 rounded-lg bg-white border border-[#E9E5EF] flex items-center gap-2">
                  <ImageIcon className="w-3.5 h-3.5 text-[#873CE8] shrink-0" />
                  <div className="min-w-0">
                    <div className="text-[10px] font-semibold text-[#211B2C]">Images</div>
                    <div className="text-[9px] text-[#777281] truncate">JPG, PNG, WEBP</div>
                  </div>
                </div>
                <div className="p-2 rounded-lg bg-white border border-[#E9E5EF] flex items-center gap-2">
                  <Video className="w-3.5 h-3.5 text-[#873CE8] shrink-0" />
                  <div className="min-w-0">
                    <div className="text-[10px] font-semibold text-[#211B2C]">Videos</div>
                    <div className="text-[9px] text-[#777281] truncate">MP4, WEBM</div>
                  </div>
                </div>
              </div>
            </label>

            {uploadFiles.length > 0 && (
              <div className="space-y-1.5 max-h-40 overflow-y-auto text-xs">
                {uploadFiles.map((f, i) => {
                  const ext = f.name.split('.').pop()?.toUpperCase() || 'FILE';
                  const sizeLabel = f.size >= 1024 * 1024
                    ? `${(f.size / (1024 * 1024)).toFixed(2)} MB`
                    : `${Math.max(1, Math.round(f.size / 1024))} KB`;
                  return (
                    <div key={i} className="flex items-center justify-between px-3 py-2 rounded-xl bg-[#F8F7FC] border border-[#E9E5EF]">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="px-1.5 py-0.5 rounded bg-[#F0E5FF] text-[#702BC5] text-[9px] font-bold shrink-0">
                          {ext}
                        </span>
                        <div className="min-w-0">
                          <div className="truncate font-medium text-[#211B2C]">{f.name}</div>
                          <div className="text-[10px] text-[#777281]">{sizeLabel}</div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setUploadFiles((prev) => prev.filter((_, idx) => idx !== i))}
                        className="text-[11px] font-semibold text-[#E05252] hover:underline ml-2 shrink-0 cursor-pointer"
                      >
                        Remove
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
            <textarea
              value={uploadDesc}
              onChange={(e) => setUploadDesc(e.target.value)}
              placeholder="Optional description of completed work..."
              rows={2}
              className="w-full px-3 py-2 text-xs rounded-xl border border-[#E9E5EF] focus:outline-none focus:ring-2 focus:ring-[#873CE8]"
            />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setUploadRow(null)} className="px-3 py-2 text-xs font-semibold rounded-xl border border-[#E9E5EF] text-[#777281]">
                Cancel
              </button>
              <button
                type="button"
                disabled={isUploadingProof || uploadFiles.length === 0}
                onClick={async () => {
                  setIsUploadingProof(true);
                  try {
                    const uploaded = [];
                    for (const file of uploadFiles) {
                      const fd = new FormData();
                      fd.append('file', file);
                      const res = await axios.post('/chat/upload', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
                      const d = res.data?.data || res.data;
                      if (d?.storagePath) {
                        uploaded.push({
                          url: d.storagePath,
                          name: file.name,
                          mimeType: file.type,
                          uploadedAt: new Date().toLocaleString()
                        });
                      }
                    }
                    const existing = localMeta[uploadRow.rowKey]?.proofs || [];
                    persistMeta(uploadRow.rowKey, {
                      proofs: [...existing, ...uploaded],
                      proofDesc: uploadDesc,
                      reviewStatus: 'Pending Review'
                    });
                    toast.success('Work proof uploaded for review');
                    setUploadRow(null);
                  } catch (err) {
                    toast.error(err?.response?.data?.message || 'Upload failed');
                  } finally {
                    setIsUploadingProof(false);
                  }
                }}
                className="px-4 py-2 text-xs font-semibold rounded-xl bg-[#873CE8] hover:bg-[#742BD0] text-white disabled:opacity-50"
              >
                {isUploadingProof ? 'Uploading...' : 'Submit for Review'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Work Proof Viewer & Review Modal */}
      {reviewRow && (() => {
        const meta = localMeta[reviewRow.rowKey] || {};
        const proofs = meta.proofs || [];
        const current = proofs[reviewIdx] || proofs[0];
        const baseApi = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1').replace('/api/v1', '');
        const fileSrc = current?.url?.startsWith('http') ? current.url : `${baseApi}${current?.url || ''}`;
        return (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white w-full max-w-2xl rounded-2xl shadow-xl border border-[#E9E5EF] p-5 space-y-4 max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between border-b border-[#F0EDF5] pb-3">
                <div>
                  <h3 className="text-sm font-bold text-[#211B2C]">Project Activity Review</h3>
                  <p className="text-[11px] text-[#777281]">{reviewRow.task?.title}</p>
                </div>
                <button type="button" onClick={() => setReviewRow(null)} className="text-xs text-[#777281] hover:text-[#211B2C]">
                  Close
                </button>
              </div>
              {current && (
                <div className="bg-[#F8F7FC] rounded-xl p-3 flex flex-col items-center gap-2">
                  {current.mimeType?.startsWith('video/') ? (
                    <video src={fileSrc} controls className="max-h-72 rounded-lg w-full" />
                  ) : (
                    <img src={fileSrc} alt={current.name} className="max-h-72 rounded-lg object-contain" />
                  )}
                  <div className="flex items-center justify-between w-full text-[11px] text-[#777281]">
                    <span>{current.name}</span>
                    <div className="flex items-center gap-2">
                      {proofs.length > 1 && (
                        <>
                          <button type="button" onClick={() => setReviewIdx((i) => Math.max(0, i - 1))} className="px-2 py-0.5 rounded border border-[#E9E5EF] hover:bg-white">Prev</button>
                          <button type="button" onClick={() => setReviewIdx((i) => Math.min(proofs.length - 1, i + 1))} className="px-2 py-0.5 rounded border border-[#E9E5EF] hover:bg-white">Next</button>
                        </>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          setReviewRow(null);
                          setUploadRow(reviewRow);
                          setUploadFiles([]);
                          setUploadDesc(meta.proofDesc || '');
                        }}
                        className="px-2 py-0.5 rounded border border-[#E9E5EF] bg-white text-[#211B2C] hover:bg-[#F5F3FA] font-medium"
                      >
                        Edit / Add
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const remaining = proofs.filter((_, idx) => idx !== reviewIdx);
                          persistMeta(reviewRow.rowKey, {
                            proofs: remaining,
                            reviewStatus: remaining.length === 0 ? 'No Proof' : meta.reviewStatus
                          });
                          toast.success('Proof deleted');
                          if (remaining.length === 0) {
                            setReviewRow(null);
                          } else {
                            setReviewIdx(0);
                          }
                        }}
                        className="px-2 py-0.5 rounded border border-[#FECDD3] bg-[#FFF1F2] text-[#E05252] hover:bg-rose-100 font-medium"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              )}
              {meta.proofDesc && <p className="text-xs text-[#211B2C] bg-[#F5F3FA] p-3 rounded-xl">{meta.proofDesc}</p>}
              {canEditAll && (
                <div className="space-y-3 pt-2 border-t border-[#F0EDF5]">
                  <textarea
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    placeholder="Add reviewer feedback or revision reason..."
                    rows={2}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-[#E9E5EF] focus:outline-none focus:ring-2 focus:ring-[#873CE8]"
                  />
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        if (!reviewComment.trim()) {
                          toast.error('Please enter a revision reason.');
                          return;
                        }
                        persistMeta(reviewRow.rowKey, {
                          reviewStatus: 'Revision Required',
                          reviewedBy: userRole,
                          reviewDate: new Date().toLocaleDateString(),
                          reviewComment
                        });
                        toast.success('Revision requested');
                        setReviewRow(null);
                      }}
                      className="px-3 py-2 text-xs font-semibold rounded-xl bg-[#E05252] text-white"
                    >
                      Request Revision
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        persistMeta(reviewRow.rowKey, {
                          reviewStatus: 'Approved',
                          reviewedBy: userRole,
                          reviewDate: new Date().toLocaleDateString(),
                          reviewComment
                        });
                        toast.success('Work proof approved');
                        setReviewRow(null);
                      }}
                      className="px-4 py-2 text-xs font-semibold rounded-xl bg-[#16A085] text-white"
                    >
                      Approve
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        );
      })()}
    </div>
  );
}
