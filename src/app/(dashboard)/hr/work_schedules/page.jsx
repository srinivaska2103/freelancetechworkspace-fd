'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from '@/store/authStore';
import { 
  Clock, 
  Plus, 
  Calendar, 
  ShieldCheck, 
  AlertCircle, 
  Coffee,
  CheckCircle2,
  Pencil,
  Trash2
} from 'lucide-react';
import { hrmService } from '@/features/hrm/services/hrm.service';
import { Spinner } from '@/components/common/Feedback';
import { TimePicker } from '@/components/ui/TimePicker';
import { toast } from '@/components/common/Toast';
import { confirmModal } from '@/components/common/ConfirmDialog';

const DAYS_OF_WEEK = [
  'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'
];

export default function WorkSchedulesPage() {
  const queryClient = useQueryClient();
  const { user } = useAuthStore();
  const userRole = user?.role;
  const canManageSchedules = userRole === 'CEO' || userRole === 'ADMIN' || userRole === 'HR_MANAGER';

  const [showModal, setShowModal] = useState(false);
  const [editingSchedule, setEditingSchedule] = useState(null);
  const [formData, setFormData] = useState({
    name: 'General Day Shift',
    startTime: '09:00',
    endTime: '18:00',
    gracePeriod: 15,
    breakMinutes: 60,
    workingDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']
  });
  const [errorMsg, setErrorMsg] = useState('');

  const { data: schedules = [], isLoading } = useQuery({
    queryKey: ['work-schedules'],
    queryFn: () => hrmService.listWorkSchedules()
  });

  const createMutation = useMutation({
    mutationFn: (data) => hrmService.createWorkSchedule(data),
    onSuccess: () => {
      queryClient.invalidateQueries(['work-schedules']);
      setShowModal(false);
      resetForm();
      toast.success('Work schedule created successfully.');
    },
    onError: (err) => {
      setErrorMsg(err.response?.data?.message || err.message || 'Failed to create work schedule');
    }
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => hrmService.updateWorkSchedule(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['work-schedules']);
      setShowModal(false);
      resetForm();
      toast.success('Work schedule updated successfully.');
    },
    onError: (err) => {
      setErrorMsg(err.response?.data?.message || err.message || 'Failed to update work schedule');
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => hrmService.deleteWorkSchedule(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['work-schedules']);
      toast.success('Work schedule deleted successfully.');
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || err.message || 'Failed to delete work schedule');
    }
  });

  const resetForm = () => {
    setEditingSchedule(null);
    setFormData({
      name: 'General Day Shift',
      startTime: '09:00',
      endTime: '18:00',
      gracePeriod: 15,
      breakMinutes: 60,
      workingDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']
    });
    setErrorMsg('');
  };

  const handleOpenCreate = () => {
    resetForm();
    setShowModal(true);
  };

  const handleOpenEdit = (schedule) => {
    setEditingSchedule(schedule);
    setFormData({
      name: schedule.name || 'General Day Shift',
      startTime: schedule.startTime || '09:00',
      endTime: schedule.endTime || '18:00',
      gracePeriod: schedule.gracePeriod ?? 15,
      breakMinutes: schedule.breakMinutes ?? 60,
      workingDays: Array.isArray(schedule.workingDays) ? schedule.workingDays : ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']
    });
    setErrorMsg('');
    setShowModal(true);
  };

  const handleDelete = async (schedule) => {
    const confirmed = await confirmModal(
      `Are you sure you want to permanently delete the '${schedule.name}' work schedule?`,
      {
        title: 'Delete Work Schedule',
        confirmText: 'Delete Schedule',
        type: 'danger'
      }
    );

    if (confirmed) {
      deleteMutation.mutate(schedule.id);
    }
  };

  const toggleDay = (day) => {
    if (formData.workingDays.includes(day)) {
      setFormData({
        ...formData,
        workingDays: formData.workingDays.filter(d => d !== day)
      });
    } else {
      setFormData({
        ...formData,
        workingDays: [...formData.workingDays, day]
      });
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.startTime || !formData.endTime) {
      setErrorMsg('Shift name and operating hours are required');
      return;
    }
    if (formData.workingDays.length === 0) {
      setErrorMsg('Select at least one active working day');
      return;
    }

    const payload = {
      ...formData,
      gracePeriod: Number(formData.gracePeriod),
      breakMinutes: Number(formData.breakMinutes)
    };

    if (editingSchedule) {
      updateMutation.mutate({ id: editingSchedule.id, data: payload });
    } else {
      createMutation.mutate(payload);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Work Schedules & Shifts</h1>
          <p className="text-xs text-slate-500 mt-1">
            {canManageSchedules 
              ? 'Define office working hours, grace periods for punctuality, and break allowances.' 
              : 'View your official company work schedule, shift timings, grace periods, and working days.'}
          </p>
        </div>
        {canManageSchedules && (
          <button
            onClick={handleOpenCreate}
            className="inline-flex items-center gap-2 px-4 py-2 bg-[#6A00F4] hover:bg-[#5400C7] text-white text-xs font-semibold rounded-xl shadow-xs transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Create Schedule
          </button>
        )}
      </div>

      {isLoading ? (
        <div className="flex justify-center p-12">
          <Spinner />
        </div>
      ) : schedules.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
          <Clock className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-sm font-semibold text-slate-800">No Custom Work Schedules</h3>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            {canManageSchedules 
              ? 'Create standard 9:00 AM – 6:00 PM operating shifts with custom grace periods for employee attendance.' 
              : 'Standard office hours apply: 9:00 AM – 6:00 PM (Monday to Friday).'}
          </p>
          {canManageSchedules && (
            <button
              onClick={() => setShowModal(true)}
              className="mt-4 px-4 py-2 bg-[#6A00F4] text-white text-xs font-medium rounded-xl hover:bg-[#5400C7]"
            >
              Create Standard Schedule
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {schedules.map((schedule) => (
            <div 
              key={schedule.id} 
              className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs hover:border-[#E9D5FF] transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-base font-bold text-slate-900">{schedule.name}</h3>
                  <div className="flex items-center gap-1.5">
                    <span className="px-2.5 py-0.5 text-[11px] font-semibold rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                      Active
                    </span>
                    {canManageSchedules && (
                      <div className="flex items-center gap-1 ml-1 pl-1 border-l border-slate-200">
                        <button
                          type="button"
                          onClick={() => handleOpenEdit(schedule)}
                          className="p-1 rounded-lg text-slate-400 hover:text-[#6A00F4] hover:bg-[#F2EAFE] transition cursor-pointer"
                          title="Edit Schedule"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(schedule)}
                          className="p-1 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                          title="Delete Schedule"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 text-slate-700 text-sm font-semibold bg-slate-50 p-3 rounded-xl mb-4 border border-slate-100">
                  <Clock className="w-4 h-4 text-[#6A00F4] shrink-0" />
                  <span>{schedule.startTime}</span>
                  <span className="text-slate-400">to</span>
                  <span>{schedule.endTime}</span>
                </div>

                <div className="space-y-2 text-xs text-slate-600 mb-4">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Punctuality Grace Period:</span>
                    <span className="font-semibold text-slate-800">{schedule.gracePeriod || 15} mins</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Daily Lunch/Break:</span>
                    <span className="font-semibold text-slate-800">{schedule.breakMinutes || 60} mins</span>
                  </div>
                </div>

                <div>
                  <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-2">
                    Working Days ({schedule.workingDays?.length || 0})
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {DAYS_OF_WEEK.map((day) => {
                      const isWorking = schedule.workingDays?.includes(day);
                      return (
                        <span 
                          key={day} 
                          className={`px-2 py-0.5 text-[10px] font-medium rounded-md ${
                            isWorking 
                              ? 'bg-[#F2EAFE] text-[#5400C7] font-semibold border border-[#E9D5FF]' 
                              : 'bg-slate-50 text-slate-400 line-through'
                          }`}
                        >
                          {day.slice(0, 3)}
                        </span>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-400">
                <span>Standard Company Shift</span>
                <span className="text-[#6A00F4] text-xs font-semibold">9.0 Hours Shift</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-slate-200 animate-in fade-in zoom-in-95">
            <h3 className="text-base font-bold text-slate-900 mb-1">
              {editingSchedule ? 'Edit Work Schedule' : 'Create Work Schedule'}
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              {editingSchedule ? 'Modify shift timings and grace period rules.' : 'Set shift timings and attendance grace rules.'}
            </p>

            {errorMsg && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-600 rounded-xl text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Schedule Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Standard Corporate Shift"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-[#6A00F4]/20 focus:border-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <TimePicker
                  label="Start Time"
                  required
                  value={formData.startTime}
                  onChange={(val) => setFormData({ ...formData, startTime: val })}
                />
                <TimePicker
                  label="End Time"
                  required
                  value={formData.endTime}
                  onChange={(val) => setFormData({ ...formData, endTime: val })}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Grace Period (Mins)</label>
                  <input
                    type="number"
                    min="0"
                    max="60"
                    value={formData.gracePeriod}
                    onChange={(e) => setFormData({ ...formData, gracePeriod: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-[#6A00F4]/20 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Break Time (Mins)</label>
                  <input
                    type="number"
                    min="0"
                    max="180"
                    value={formData.breakMinutes}
                    onChange={(e) => setFormData({ ...formData, breakMinutes: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-[#6A00F4]/20 focus:border-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-2">Operating Days *</label>
                <div className="flex flex-wrap gap-2">
                  {DAYS_OF_WEEK.map((day) => {
                    const isSelected = formData.workingDays.includes(day);
                    return (
                      <button
                        type="button"
                        key={day}
                        onClick={() => toggleDay(day)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-colors ${
                          isSelected 
                            ? 'bg-[#6A00F4] text-white shadow-xs' 
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        {day.slice(0, 3)}
                      </button>
                    );
                  })}
                </div>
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
                  disabled={createMutation.isPending || updateMutation.isPending}
                  className="px-4 py-2 bg-[#6A00F4] hover:bg-[#5400C7] text-white rounded-xl text-xs font-semibold shadow-xs disabled:opacity-50 transition-colors cursor-pointer"
                >
                  {createMutation.isPending || updateMutation.isPending ? 'Saving...' : editingSchedule ? 'Update Schedule' : 'Save Schedule'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

