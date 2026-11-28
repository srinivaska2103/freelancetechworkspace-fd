'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  Clock, 
  Plus, 
  Trash2, 
  Mail, 
  CheckCircle2, 
  XCircle, 
  AlertCircle,
  FileSpreadsheet,
  ToggleLeft,
  ToggleRight
} from 'lucide-react';
import { reportService } from '@/features/reports/services/report.service';
import { Spinner } from '@/components/common/Feedback';

const REPORT_TYPES = ['FINANCIAL', 'REVENUE', 'EXPENSE', 'PROJECT', 'CLIENT', 'EMPLOYEE'];
const FREQUENCIES = ['DAILY', 'WEEKLY', 'MONTHLY', 'QUARTERLY'];

export default function ScheduledReportsPage() {
  const queryClient = useQueryClient();
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    reportType: 'FINANCIAL',
    frequency: 'WEEKLY',
    recipientEmail: '',
    fileFormat: 'CSV'
  });
  const [errorMsg, setErrorMsg] = useState('');

  const { data: schedules = [], isLoading } = useQuery({
    queryKey: ['reports-scheduled'],
    queryFn: () => reportService.listScheduled()
  });

  const createMutation = useMutation({
    mutationFn: (data) => reportService.createScheduled(data),
    onSuccess: () => {
      queryClient.invalidateQueries(['reports-scheduled']);
      setShowModal(false);
      setFormData({
        title: '',
        reportType: 'FINANCIAL',
        frequency: 'WEEKLY',
        recipientEmail: '',
        fileFormat: 'CSV'
      });
      setErrorMsg('');
    },
    onError: (err) => {
      setErrorMsg(err.response?.data?.message || err.message || 'Failed to schedule report');
    }
  });

  const toggleMutation = useMutation({
    mutationFn: (id) => reportService.toggleScheduled(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['reports-scheduled']);
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => reportService.deleteScheduled(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['reports-scheduled']);
    }
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.title.trim() || !formData.recipientEmail.trim()) {
      setErrorMsg('Title and Recipient Email are required');
      return;
    }
    createMutation.mutate(formData);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Scheduled Recurring Reports</h1>
          <p className="text-xs text-slate-500 mt-1">
            Automate routine deliveries of key financial and operational summaries directly to stakeholder emails.
          </p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="inline-flex items-center gap-2 px-4 py-2 bg-[#6A00F4] hover:bg-[#5400C7] text-white text-xs font-semibold rounded-xl shadow-xs transition-colors"
        >
          <Plus className="w-4 h-4" />
          Schedule Report
        </button>
      </div>

      {isLoading ? (
        <div className="flex justify-center p-12">
          <Spinner />
        </div>
      ) : schedules.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
          <Clock className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-sm font-semibold text-slate-800">No Scheduled Report Deliveries</h3>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            Set up automatic daily, weekly, or monthly report emails for executives and finance managers.
          </p>
          <button
            onClick={() => setShowModal(true)}
            className="mt-4 px-4 py-2 bg-[#6A00F4] text-white text-xs font-medium rounded-xl hover:bg-[#5400C7]"
          >
            Create First Schedule
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {schedules.map((schedule) => (
            <div 
              key={schedule.id}
              className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col justify-between hover:border-[#E9D5FF] transition-all"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#F2EAFE] text-[#5400C7] border border-[#E9D5FF]">
                    {schedule.frequency}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => toggleMutation.mutate(schedule.id)}
                      className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                        schedule.isActive 
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' 
                          : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      {schedule.isActive ? 'Active' : 'Paused'}
                    </button>
                    <button
                      onClick={() => deleteMutation.mutate(schedule.id)}
                      className="text-slate-400 hover:text-rose-600 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <h3 className="text-base font-bold text-slate-900">{schedule.title}</h3>
                
                <div className="space-y-1.5 mt-3 text-xs text-slate-600">
                  <div className="flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-slate-400" />
                    <span className="truncate">{schedule.recipientEmail}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-slate-400">
                    <FileSpreadsheet className="w-3.5 h-3.5" />
                    <span>Format: {schedule.fileFormat} • Category: {schedule.reportType}</span>
                  </div>
                </div>
              </div>

              <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
                <span>Created {new Date(schedule.createdAt).toLocaleDateString('en-IN')}</span>
                <span className="text-slate-600 font-medium">Automatic delivery</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-slate-200 animate-in fade-in zoom-in-95">
            <h3 className="text-base font-bold text-slate-900 mb-1">Schedule Recurring Report</h3>
            <p className="text-xs text-slate-500 mb-4">Deliver analytics digests directly to team email inboxes.</p>

            {errorMsg && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-600 rounded-xl text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Schedule Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Weekly Financial Health Digest"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#6A00F4]/20 focus:border-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Report Type *</label>
                  <select
                    value={formData.reportType}
                    onChange={(e) => setFormData({ ...formData, reportType: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#6A00F4]/20 focus:border-blue-500"
                  >
                    {REPORT_TYPES.map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Frequency *</label>
                  <select
                    value={formData.frequency}
                    onChange={(e) => setFormData({ ...formData, frequency: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#6A00F4]/20 focus:border-blue-500"
                  >
                    {FREQUENCIES.map((f) => (
                      <option key={f} value={f}>{f}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Recipient Email *</label>
                <input
                  type="email"
                  required
                  placeholder="executive@vexatech.com"
                  value={formData.recipientEmail}
                  onChange={(e) => setFormData({ ...formData, recipientEmail: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#6A00F4]/20 focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Format</label>
                <select
                  value={formData.fileFormat}
                  onChange={(e) => setFormData({ ...formData, fileFormat: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#6A00F4]/20 focus:border-blue-500"
                >
                  <option value="CSV">CSV Data File</option>
                  <option value="PDF">PDF Summary Document</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 border border-slate-200 text-slate-600 rounded-xl text-xs hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createMutation.isPending}
                  className="px-4 py-2 bg-[#6A00F4] hover:bg-[#5400C7] text-white rounded-xl text-xs font-semibold shadow-xs disabled:opacity-50 transition-colors"
                >
                  {createMutation.isPending ? 'Scheduling...' : 'Set Schedule'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

