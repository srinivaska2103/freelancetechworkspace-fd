'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import hrmService from '../services/hrm.service';

export function useHrOperationsOverview() {
  return useQuery({
    queryKey: ['hrm', 'operations', 'overview'],
    queryFn: () => hrmService.getOperationsOverview()
  });
}

export function useAttendance(params = {}) {
  return useQuery({
    queryKey: ['hrm', 'attendance', params],
    queryFn: () => hrmService.listAttendance(params)
  });
}

export function useMonthlyAttendanceReport(params = {}) {
  return useQuery({
    queryKey: ['hrm', 'attendance', 'monthly', params],
    queryFn: () => hrmService.getMonthlyAttendanceReport(params),
    enabled: Boolean(params?.month && params?.year)
  });
}

export function useWorkSchedules() {
  return useQuery({
    queryKey: ['hrm', 'workSchedules'],
    queryFn: () => hrmService.listWorkSchedules()
  });
}

export function useHolidays() {
  return useQuery({
    queryKey: ['hrm', 'holidays'],
    queryFn: () => hrmService.listHolidays()
  });
}

export function useLeaves(params = {}) {
  return useQuery({
    queryKey: ['hrm', 'leaves', params],
    queryFn: () => hrmService.listLeaves(params)
  });
}

export function useLeaveBalance(employeeId) {
  return useQuery({
    queryKey: ['hrm', 'leaveBalance', employeeId],
    queryFn: () => hrmService.getLeaveBalance(employeeId)
  });
}

export function useLeaveTypes() {
  return useQuery({
    queryKey: ['hrm', 'leaveTypes'],
    queryFn: () => hrmService.listLeaveTypes()
  });
}

export function useSalaryStructure(employeeId) {
  return useQuery({
    queryKey: ['hrm', 'salaryStructure', employeeId],
    queryFn: () => hrmService.getSalaryStructure(employeeId),
    enabled: Boolean(employeeId)
  });
}

export function usePayrolls(params = {}) {
  return useQuery({
    queryKey: ['hrm', 'payrolls', params],
    queryFn: () => hrmService.listPayrolls(params)
  });
}

export function useHrmMutations() {
  const queryClient = useQueryClient();

  const checkInMutation = useMutation({
    mutationFn: (payload) => hrmService.checkIn(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hrm', 'attendance'] });
      queryClient.invalidateQueries({ queryKey: ['hrm', 'operations'] });
    }
  });

  const checkOutMutation = useMutation({
    mutationFn: (payload) => hrmService.checkOut(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hrm', 'attendance'] });
      queryClient.invalidateQueries({ queryKey: ['hrm', 'operations'] });
    }
  });

  const startBreakMutation = useMutation({
    mutationFn: (payload) => hrmService.startBreak(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hrm', 'attendance'] });
      queryClient.invalidateQueries({ queryKey: ['hrm', 'operations'] });
    }
  });

  const endBreakMutation = useMutation({
    mutationFn: (payload) => hrmService.endBreak(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hrm', 'attendance'] });
      queryClient.invalidateQueries({ queryKey: ['hrm', 'operations'] });
    }
  });

  const startLunchMutation = useMutation({
    mutationFn: (payload) => hrmService.startLunch(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hrm', 'attendance'] });
      queryClient.invalidateQueries({ queryKey: ['hrm', 'operations'] });
    }
  });

  const endLunchMutation = useMutation({
    mutationFn: (payload) => hrmService.endLunch(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hrm', 'attendance'] });
      queryClient.invalidateQueries({ queryKey: ['hrm', 'operations'] });
    }
  });

  const requestLeaveMutation = useMutation({
    mutationFn: (data) => hrmService.requestLeave(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hrm', 'leaves'] });
      queryClient.invalidateQueries({ queryKey: ['hrm', 'operations'] });
    }
  });

  const updateLeaveStatusMutation = useMutation({
    mutationFn: ({ id, status }) => hrmService.updateLeaveStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hrm', 'leaves'] });
      queryClient.invalidateQueries({ queryKey: ['hrm', 'operations'] });
    }
  });

  const cancelLeaveMutation = useMutation({
    mutationFn: (id) => hrmService.cancelLeave(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hrm', 'leaves'] });
    }
  });

  const createHolidayMutation = useMutation({
    mutationFn: (data) => hrmService.createHoliday(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hrm', 'holidays'] });
    }
  });

  const createWorkScheduleMutation = useMutation({
    mutationFn: (data) => hrmService.createWorkSchedule(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hrm', 'workSchedules'] });
    }
  });

  const createLeaveTypeMutation = useMutation({
    mutationFn: (data) => hrmService.createLeaveType(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hrm', 'leaveTypes'] });
    }
  });

  const upsertSalaryStructureMutation = useMutation({
    mutationFn: (data) => hrmService.upsertSalaryStructure(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hrm', 'salaryStructure'] });
    }
  });

  const generatePayrollMutation = useMutation({
    mutationFn: (data) => hrmService.generatePayroll(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hrm', 'payrolls'] });
      queryClient.invalidateQueries({ queryKey: ['hrm', 'operations'] });
    }
  });

  const updatePayrollStatusMutation = useMutation({
    mutationFn: ({ id, data }) => hrmService.updatePayrollStatus(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hrm', 'payrolls'] });
      queryClient.invalidateQueries({ queryKey: ['hrm', 'operations'] });
    }
  });

  return {
    checkInMutation,
    checkOutMutation,
    startBreakMutation,
    endBreakMutation,
    startLunchMutation,
    endLunchMutation,
    requestLeaveMutation,
    updateLeaveStatusMutation,
    cancelLeaveMutation,
    createHolidayMutation,
    createWorkScheduleMutation,
    createLeaveTypeMutation,
    upsertSalaryStructureMutation,
    generatePayrollMutation,
    updatePayrollStatusMutation
  };
}

