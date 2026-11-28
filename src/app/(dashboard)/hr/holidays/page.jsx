'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  Calendar as CalendarIcon, 
  Plus, 
  MapPin, 
  Sparkles, 
  AlertCircle, 
  ChevronRight,
  PartyPopper
} from 'lucide-react';
import { hrmService } from '@/features/hrm/services/hrm.service';
import { Spinner } from '@/components/common/Feedback';
import { DatePicker } from '@/components/ui/DatePicker';
import { CustomSelect } from '@/components/ui/CustomSelect';

export default function HolidayCalendarPage() {
  const queryClient = useQueryClient();
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    date: new Date().toISOString().split('T')[0],
    type: 'GAZETTED',
    description: ''
  });
  const [errorMsg, setErrorMsg] = useState('');

  const { data: holidays = [], isLoading } = useQuery({
    queryKey: ['holidays'],
    queryFn: () => hrmService.listHolidays()
  });

  const createMutation = useMutation({
    mutationFn: (data) => hrmService.createHoliday(data),
    onSuccess: () => {
      queryClient.invalidateQueries(['holidays']);
      setShowModal(false);
      setFormData({
        name: '',
        date: new Date().toISOString().split('T')[0],
        type: 'GAZETTED',
        description: ''
      });
      setErrorMsg('');
    },
    onError: (err) => {
      setErrorMsg(err.response?.data?.message || err.message || 'Failed to add holiday');
    }
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.date) {
      setErrorMsg('Holiday Name and Date are required');
      return;
    }
    createMutation.mutate(formData);
  };

  // Group or sort holidays
  const sortedHolidays = [...holidays].sort((a, b) => new Date(a.date) - new Date(b.date));

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Official Holiday Calendar</h1>
          <p className="text-xs text-slate-500 mt-1">Gazetted, optional, and company holidays observed by FREELANCE TECH.</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="inline-flex items-center gap-2 px-4 py-2 bg-[#6A00F4] hover:bg-[#5400C7] text-white text-xs font-semibold rounded-xl shadow-xs transition-colors"
        >
          <Plus className="w-4 h-4" />
          Add Holiday
        </button>
      </div>

      {isLoading ? (
        <div className="flex justify-center p-12">
          <Spinner />
        </div>
      ) : sortedHolidays.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
          <PartyPopper className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-sm font-semibold text-slate-800">No Holidays Scheduled</h3>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            Plan your annual corporate calendar by adding regional and national holidays.
          </p>
          <button
            onClick={() => setShowModal(true)}
            className="mt-4 px-4 py-2 bg-[#6A00F4] text-white text-xs font-medium rounded-xl hover:bg-[#5400C7]"
          >
            Add First Holiday
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {sortedHolidays.map((holiday) => {
            const hDate = new Date(holiday.date);
            const isUpcoming = hDate >= new Date();
            const dateStr = hDate.toLocaleDateString('en-IN', {
              day: 'numeric',
              month: 'short',
              year: 'numeric'
            });
            const dayOfWeek = hDate.toLocaleDateString('en-IN', { weekday: 'long' });

            return (
              <div 
                key={holiday.id} 
                className={`bg-white rounded-2xl border p-5 shadow-xs transition-all flex flex-col justify-between ${
                  isUpcoming ? 'border-[#F2EAFE] hover:border-blue-300 ring-1 ring-blue-500/5' : 'border-slate-200 opacity-80'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className={`px-2.5 py-0.5 text-[11px] font-semibold rounded-full ${
                      holiday.type === 'GAZETTED' 
                        ? 'bg-rose-50 text-rose-700 border border-rose-200' 
                        : holiday.type === 'OPTIONAL' 
                        ? 'bg-purple-50 text-purple-700 border border-purple-200'
                        : 'bg-[#F2EAFE] text-[#5400C7] border border-[#E9D5FF]'
                    }`}>
                      {holiday.type || 'GAZETTED'}
                    </span>
                    {isUpcoming && (
                      <span className="text-[10px] font-semibold text-emerald-600 uppercase tracking-wider bg-emerald-50 px-2 py-0.5 rounded-md">
                        Upcoming
                      </span>
                    )}
                  </div>
                  
                  <div className="flex items-baseline gap-2">
                    <h3 className="text-base font-bold text-slate-900">{holiday.name}</h3>
                  </div>
                  <p className="text-xs text-slate-500 mt-1 line-clamp-2">
                    {holiday.description || 'Public company observance.'}
                  </p>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-[#F2EAFE] text-[#6A00F4] flex items-center justify-center font-bold text-xs">
                      {hDate.getDate()}
                    </div>
                    <div>
                      <div className="text-xs font-semibold text-slate-800">{dateStr}</div>
                      <div className="text-[10px] text-slate-400">{dayOfWeek}</div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add Holiday Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-slate-200 animate-in fade-in zoom-in-95">
            <h3 className="text-base font-bold text-slate-900 mb-1">Add Company Holiday</h3>
            <p className="text-xs text-slate-500 mb-4">Add a new paid holiday to the official enterprise schedule.</p>

            {errorMsg && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-600 rounded-xl text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Holiday Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Republic Day"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-[#6A00F4]/20 focus:border-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <DatePicker
                    label="Date *"
                    required
                    value={formData.date}
                    onChange={(val) => setFormData({ ...formData, date: val })}
                  />
                </div>
                <div>
                  <CustomSelect
                    label="Category *"
                    value={formData.type}
                    onChange={(val) => setFormData({ ...formData, type: val })}
                    options={[
                      { value: 'GAZETTED', label: 'Gazetted / Public' },
                      { value: 'RESTRICTED', label: 'Restricted / Optional' },
                      { value: 'COMPANY', label: 'Company Holiday' }
                    ]}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Description</label>
                <textarea
                  rows="2"
                  placeholder="Additional notes or branch applicability..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-[#6A00F4]/20 focus:border-blue-500"
                ></textarea>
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
                  {createMutation.isPending ? 'Saving...' : 'Add Holiday'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

