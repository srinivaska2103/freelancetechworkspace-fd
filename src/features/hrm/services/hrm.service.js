import api from '@/services/api';

export const hrmService = {
  // Operations Overview
  getOperationsOverview: async () => {
    const res = await api.get('/hrm/operations/overview');
    return res.data?.data || res.data;
  },

  // Attendance
  checkIn: async (payload = {}) => {
    const res = await api.post('/hrm/attendance/check-in', payload);
    return res.data?.data || res.data;
  },

  checkOut: async (payload = {}) => {
    const res = await api.post('/hrm/attendance/check-out', payload);
    return res.data?.data || res.data;
  },

  startBreak: async (payload = {}) => {
    const res = await api.post('/hrm/attendance/break/start', payload);
    return res.data?.data || res.data;
  },

  endBreak: async (payload = {}) => {
    const res = await api.post('/hrm/attendance/break/end', payload);
    return res.data?.data || res.data;
  },

  startLunch: async (payload = {}) => {
    const res = await api.post('/hrm/attendance/lunch/start', payload);
    return res.data?.data || res.data;
  },

  endLunch: async (payload = {}) => {
    const res = await api.post('/hrm/attendance/lunch/end', payload);
    return res.data?.data || res.data;
  },

  listAttendance: async (params = {}) => {
    const res = await api.get('/hrm/attendance', { params });
    return res.data;
  },

  getMonthlyAttendanceReport: async (params = {}) => {
    const res = await api.get('/hrm/attendance/reports/monthly', { params });
    return res.data?.data || res.data;
  },

  // Work Schedules
  listWorkSchedules: async () => {
    const res = await api.get('/hrm/work-schedules');
    return res.data?.data || res.data;
  },

  createWorkSchedule: async (data) => {
    const res = await api.post('/hrm/work-schedules', data);
    return res.data?.data || res.data;
  },

  updateWorkSchedule: async (id, data) => {
    const res = await api.put(`/hrm/work-schedules/${id}`, data);
    return res.data?.data || res.data;
  },

  deleteWorkSchedule: async (id) => {
    const res = await api.delete(`/hrm/work-schedules/${id}`);
    return res.data?.data || res.data;
  },

  // Holidays
  listHolidays: async () => {
    const res = await api.get('/hrm/holidays');
    return res.data?.data || res.data;
  },

  createHoliday: async (data) => {
    const res = await api.post('/hrm/holidays', data);
    return res.data?.data || res.data;
  },

  // Leaves
  listLeaves: async (params = {}) => {
    const res = await api.get('/hrm/leaves', { params });
    return res.data;
  },

  requestLeave: async (data) => {
    const res = await api.post('/hrm/leaves', data);
    return res.data?.data || res.data;
  },

  getLeaveBalance: async (employeeId) => {
    const url = employeeId ? `/hrm/leaves/balance/${employeeId}` : '/hrm/leaves/balance';
    const res = await api.get(url);
    return res.data?.data || res.data;
  },

  updateLeaveStatus: async (id, status) => {
    const res = await api.patch(`/hrm/leaves/${id}/status`, { status });
    return res.data?.data || res.data;
  },

  cancelLeave: async (id) => {
    const res = await api.patch(`/hrm/leaves/${id}/cancel`);
    return res.data?.data || res.data;
  },

  // Leave Types
  listLeaveTypes: async () => {
    const res = await api.get('/hrm/leave-types');
    return res.data?.data || res.data;
  },

  createLeaveType: async (data) => {
    const res = await api.post('/hrm/leave-types', data);
    return res.data?.data || res.data;
  },

  // Salary Structures
  listSalaryStructures: async () => {
    const res = await api.get('/hrm/salary-structures');
    return res.data?.data || res.data;
  },

  getSalaryStructure: async (employeeId) => {
    const res = await api.get(`/hrm/salary-structures/${employeeId}`);
    return res.data?.data || res.data;
  },

  upsertSalaryStructure: async (data) => {
    const res = await api.post('/hrm/salary-structures', data);
    return res.data?.data || res.data;
  },

  // Payroll
  listPayrolls: async (params = {}) => {
    const res = await api.get('/hrm/payroll', { params });
    return res.data;
  },

  generatePayroll: async (data) => {
    const res = await api.post('/hrm/payroll', data);
    return res.data?.data || res.data;
  },

  updatePayrollStatus: async (id, data) => {
    const res = await api.patch(`/hrm/payroll/${id}/status`, data);
    return res.data?.data || res.data;
  },

  deletePayroll: async (id) => {
    const res = await api.delete(`/hrm/payroll/${id}`);
    return res.data?.data || res.data;
  }
};

export default hrmService;

