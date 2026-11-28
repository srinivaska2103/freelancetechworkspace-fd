'use client';

import { useState } from 'react';
import { useCrm } from '@/features/crm/hooks/useCrm';
import Link from 'next/link';
import {
  Clock,
  Plus,
  Search,
  Filter,
  RefreshCw,
  Calendar,
  User,
  Building,
  Phone,
  Mail,
  CheckCircle2,
  AlertTriangle
} from 'lucide-react';
import { formatDate } from '@/utils';
import { Modal } from '@/components/modals/Modal';
import { CustomSelect } from '@/components/ui/CustomSelect';
import { DatePicker } from '@/components/ui/DatePicker';

export default function FollowUpsPage() {
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState('ALL'); // 'ALL' | 'UPCOMING' | 'OVERDUE' | 'COMPLETED'
  const [isScheduleModalOpen, setIsScheduleModalOpen] = useState(false);

  const [formData, setFormData] = useState({
    leadId: '',
    followUpDate: '',
    notes: ''
  });

  const {
    leads,
    isLeadsLoading,
    refetchLeads,
    updateLead,
    isUpdatingLead
  } = useCrm({
    leadParams: { limit: 100 }
  });

  const now = new Date();

  // Filter leads that have follow-up schedules
  const allFollowUps = leads.filter((l) => l.followUpDate);

  const filteredFollowUps = allFollowUps.filter((item) => {
    const fDate = new Date(item.followUpDate);
    const matchesSearch =
      !search ||
      item.title.toLowerCase().includes(search.toLowerCase()) ||
      item.contactName.toLowerCase().includes(search.toLowerCase()) ||
      (item.companyName && item.companyName.toLowerCase().includes(search.toLowerCase()));

    if (!matchesSearch) return false;

    if (filterType === 'UPCOMING') return fDate >= now && item.status !== 'WON';
    if (filterType === 'OVERDUE') return fDate < now && item.status !== 'WON';
    if (filterType === 'COMPLETED') return item.status === 'WON';

    return true;
  });

  const upcomingCount = allFollowUps.filter((l) => new Date(l.followUpDate) >= now && l.status !== 'WON').length;
  const overdueCount = allFollowUps.filter((l) => new Date(l.followUpDate) < now && l.status !== 'WON').length;
  const completedCount = allFollowUps.filter((l) => l.status === 'WON').length;

  const handleScheduleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.leadId || !formData.followUpDate) {
      alert('Please select a lead and date');
      return;
    }

    try {
      await updateLead({
        id: formData.leadId,
        data: {
          followUpDate: new Date(formData.followUpDate).toISOString(),
          notes: formData.notes ? `${formData.notes}` : undefined
        }
      });
      setIsScheduleModalOpen(false);
      setFormData({ leadId: '', followUpDate: '', notes: '' });
      refetchLeads();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to schedule follow-up');
    }
  };

  const handleMarkDone = async (leadId) => {
    try {
      await updateLead({
        id: leadId,
        data: { status: 'CONTACTED' }
      });
      refetchLeads();
    } catch (err) {
      alert('Failed to update status');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Lead &amp; Client Follow-up Tracking
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Track scheduled calls, qualification touchpoints, demo meetings, and proposal check-ins.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => refetchLeads()}
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-50 shadow-2xs transition"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLeadsLoading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>

          <button
            onClick={() => setIsScheduleModalOpen(true)}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl bg-[#6A00F4] text-white hover:bg-[#5400C7] shadow-sm transition"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Schedule Follow-up</span>
          </button>
        </div>
      </div>

      {/* 3 Status Filter Pills */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <button
          onClick={() => setFilterType('UPCOMING')}
          className={`p-4 rounded-xl border text-left transition ${
            filterType === 'UPCOMING'
              ? 'bg-purple-50/50 border-purple-300 dark:bg-purple-950/20'
              : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
          }`}
        >
          <span className="text-xs font-semibold text-slate-500">Upcoming Reminders</span>
          <div className="text-2xl font-bold font-mono text-purple-600 mt-1">{upcomingCount}</div>
          <span className="text-[10px] text-slate-400">Scheduled for today or future</span>
        </button>

        <button
          onClick={() => setFilterType('OVERDUE')}
          className={`p-4 rounded-xl border text-left transition ${
            filterType === 'OVERDUE'
              ? 'bg-rose-50/50 border-rose-300 dark:bg-rose-950/20'
              : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
          }`}
        >
          <span className="text-xs font-semibold text-slate-500">Overdue Touchpoints</span>
          <div className="text-2xl font-bold font-mono text-rose-600 mt-1">{overdueCount}</div>
          <span className="text-[10px] text-slate-400">Target date has passed</span>
        </button>

        <button
          onClick={() => setFilterType('COMPLETED')}
          className={`p-4 rounded-xl border text-left transition ${
            filterType === 'COMPLETED'
              ? 'bg-emerald-50/50 border-emerald-300 dark:bg-emerald-950/20'
              : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
          }`}
        >
          <span className="text-xs font-semibold text-slate-500">Converted Won</span>
          <div className="text-2xl font-bold font-mono text-emerald-600 mt-1">{completedCount}</div>
          <span className="text-[10px] text-slate-400">Successfully finalized deals</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xs flex items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search follow-ups by lead or company..."
            className="w-full pl-10 pr-4 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#6A00F4] transition"
          />
        </div>

        <button
          onClick={() => setFilterType('ALL')}
          className={`text-xs px-3 py-1.5 rounded-lg border font-semibold ${
            filterType === 'ALL' ? 'bg-slate-800 text-white' : 'text-slate-600 border-slate-200'
          }`}
        >
          Show All ({allFollowUps.length})
        </button>
      </div>

      {/* Follow-ups List */}
      <div className="space-y-3">
        {isLeadsLoading ? (
          <div className="p-12 text-center text-xs text-slate-400 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800">
            Loading follow-up pipeline from database...
          </div>
        ) : filteredFollowUps.length === 0 ? (
          <div className="p-12 text-center text-xs text-slate-400 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800">
            No scheduled follow-ups found. Click "Schedule Follow-up" to record a touchpoint.
          </div>
        ) : (
          filteredFollowUps.map((item) => {
            const isOverdue = new Date(item.followUpDate) < now && item.status !== 'WON';
            return (
              <div
                key={item.id}
                className={`p-4 rounded-2xl border bg-white dark:bg-slate-900 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition ${
                  isOverdue ? 'border-rose-200 dark:border-rose-900/60' : 'border-slate-200 dark:border-slate-800'
                }`}
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm text-slate-900 dark:text-white">{item.title}</span>
                    <span className="text-[10px] font-bold font-mono px-2 py-0.5 rounded-full bg-[#F2EAFE] text-[#5400C7] border border-[#E9D5FF]">
                      {item.status}
                    </span>
                    {isOverdue && (
                      <span className="text-[10px] font-bold font-mono px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200 flex items-center gap-1">
                        <AlertTriangle className="w-3 h-3" />
                        OVERDUE
                      </span>
                    )}
                  </div>

                  <div className="text-xs text-slate-600 dark:text-slate-400 flex items-center gap-3">
                    <span className="font-medium">{item.contactName} ({item.companyName || 'Individual'})</span>
                    <span>&bull;</span>
                    <span>{item.email}</span>
                    {item.phone && <span>&bull; {item.phone}</span>}
                  </div>

                  {item.notes && (
                    <p className="text-[11px] text-slate-500 pt-1">
                      {item.notes}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <div className="text-right">
                    <span className="text-[10px] text-slate-400 block font-semibold uppercase">Scheduled Date</span>
                    <span className="text-xs font-mono font-bold text-purple-700 dark:text-purple-400">
                      {formatDate(item.followUpDate)}
                    </span>
                  </div>

                  {item.status !== 'WON' && (
                    <button
                      onClick={() => handleMarkDone(item.id)}
                      className="px-3 py-1.5 text-xs font-semibold rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-600 hover:text-white transition flex items-center gap-1"
                      title="Mark as Contacted"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Contacted</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* SCHEDULE FOLLOW-UP MODAL */}
      <Modal
        isOpen={isScheduleModalOpen}
        onClose={() => setIsScheduleModalOpen(false)}
        title="Schedule Follow-up Reminder"
        maxWidth="max-w-md"
      >
        <form onSubmit={handleScheduleSubmit} className="space-y-4 text-xs">
          <CustomSelect
            label="Select Sales Lead"
            required
            searchable
            value={formData.leadId}
            onChange={(val) => setFormData({ ...formData, leadId: val })}
            placeholder="-- Choose Lead --"
            options={leads.map((l) => ({
              value: l.id,
              label: `${l.title} (${l.contactName})`
            }))}
          />

          <DatePicker
            label="Follow-up Date"
            required
            value={formData.followUpDate}
            onChange={(val) => setFormData({ ...formData, followUpDate: val })}
          />

          <div>
            <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">Follow-up Notes / Agenda</label>
            <textarea
              rows={3}
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              placeholder="e.g. Schedule product demo with tech lead and confirm scope of work..."
              className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200/90 bg-white focus:outline-hidden focus:ring-2 focus:ring-[#6A00F4]"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t">
            <button type="button" onClick={() => setIsScheduleModalOpen(false)} className="px-3.5 py-1.5 rounded-xl border">Cancel</button>
            <button type="submit" disabled={isUpdatingLead} className="px-4 py-1.5 rounded-xl bg-[#6A00F4] text-white font-semibold">
              {isUpdatingLead ? 'Scheduling...' : 'Save Follow-up'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

