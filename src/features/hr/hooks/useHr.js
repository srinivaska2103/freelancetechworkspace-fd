'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import hrService from '../services/hr.service';

export function useHrOverview() {
  return useQuery({
    queryKey: ['hr', 'overview'],
    queryFn: () => hrService.getOverview()
  });
}

export function useEmployees(params = {}) {
  return useQuery({
    queryKey: ['hr', 'employees', params],
    queryFn: () => hrService.listEmployees(params)
  });
}

const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function useEmployee(id) {
  return useQuery({
    queryKey: ['hr', 'employee', id],
    queryFn: () => hrService.getEmployeeById(id),
    enabled: Boolean(id) && id !== 'new' && uuidRegex.test(id)
  });
}

export function useEmployeeFullProfile(id) {
  return useQuery({
    queryKey: ['hr', 'employeeProfile', id],
    queryFn: () => hrService.getEmployeeFullProfile(id),
    enabled: Boolean(id) && id !== 'new' && uuidRegex.test(id)
  });
}

export function useDepartments(params = {}) {
  return useQuery({
    queryKey: ['hr', 'departments', params],
    queryFn: () => hrService.listDepartments(params)
  });
}

export function useDesignations(params = {}) {
  return useQuery({
    queryKey: ['hr', 'designations', params],
    queryFn: () => hrService.listDesignations(params)
  });
}

export function useEmployeeRequests(params = {}) {
  return useQuery({
    queryKey: ['hr', 'requests', params],
    queryFn: () => hrService.listRequests(params)
  });
}

export function useOrganizationHierarchy() {
  return useQuery({
    queryKey: ['hr', 'organization'],
    queryFn: () => hrService.getOrganizationHierarchy()
  });
}

export function useHrMutations() {
  const queryClient = useQueryClient();

  const createEmployeeMutation = useMutation({
    mutationFn: (data) => hrService.createEmployee(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hr'] });
    }
  });

  const updateEmployeeMutation = useMutation({
    mutationFn: ({ id, data }) => hrService.updateEmployee(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hr'] });
    }
  });

  const updateEmployeeStatusMutation = useMutation({
    mutationFn: ({ id, status }) => hrService.updateEmployeeStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hr'] });
      queryClient.invalidateQueries({ queryKey: ['ceo', 'users'] });
      queryClient.invalidateQueries({ queryKey: ['users'] });
    }
  });

  const deleteEmployeeMutation = useMutation({
    mutationFn: (id) => hrService.deleteEmployee(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hr'] });
      queryClient.invalidateQueries({ queryKey: ['ceo', 'users'] });
      queryClient.invalidateQueries({ queryKey: ['users'] });
    }
  });

  const createDepartmentMutation = useMutation({
    mutationFn: (data) => hrService.createDepartment(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hr', 'departments'] });
    }
  });

  const updateDepartmentMutation = useMutation({
    mutationFn: ({ id, data }) => hrService.updateDepartment(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hr', 'departments'] });
    }
  });

  const deleteDepartmentMutation = useMutation({
    mutationFn: (id) => hrService.deleteDepartment(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hr', 'departments'] });
    }
  });

  const createDesignationMutation = useMutation({
    mutationFn: (data) => hrService.createDesignation(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hr', 'designations'] });
    }
  });

  const updateDesignationMutation = useMutation({
    mutationFn: ({ id, data }) => hrService.updateDesignation(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hr', 'designations'] });
    }
  });

  const deleteDesignationMutation = useMutation({
    mutationFn: (id) => hrService.deleteDesignation(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hr', 'designations'] });
    }
  });

  const uploadDocumentMutation = useMutation({
    mutationFn: (formData) => hrService.uploadDocument(formData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hr'] });
    }
  });

  const submitRequestMutation = useMutation({
    mutationFn: (data) => hrService.submitRequest(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hr', 'requests'] });
    }
  });

  const reviewRequestMutation = useMutation({
    mutationFn: ({ id, data }) => hrService.reviewRequest(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hr', 'requests'] });
    }
  });

  return {
    createEmployeeMutation,
    updateEmployeeMutation,
    updateEmployeeStatusMutation,
    deleteEmployeeMutation,
    createDepartmentMutation,
    updateDepartmentMutation,
    deleteDepartmentMutation,
    createDesignationMutation,
    updateDesignationMutation,
    deleteDesignationMutation,
    uploadDocumentMutation,
    submitRequestMutation,
    reviewRequestMutation
  };
}

