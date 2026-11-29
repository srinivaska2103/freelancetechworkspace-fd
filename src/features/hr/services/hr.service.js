import api from '@/services/api';

export const hrService = {
  // HR Overview
  getOverview: async () => {
    const res = await api.get('/hr/overview');
    return res.data?.data || res.data;
  },

  // Employees
  listEmployees: async (params = {}) => {
    const res = await api.get('/employees', { params });
    return res.data;
  },

  getEmployeeById: async (id) => {
    const res = await api.get(`/employees/${id}`);
    return res.data?.data || res.data;
  },

  getEmployeeFullProfile: async (id) => {
    const res = await api.get(`/hr/employees/${id}/profile`);
    return res.data?.data || res.data;
  },

  createEmployee: async (data) => {
    const res = await api.post('/employees', data);
    return res.data?.data || res.data;
  },

  updateEmployee: async (id, data) => {
    const res = await api.put(`/employees/${id}`, data);
    return res.data?.data || res.data;
  },

  updateEmployeeStatus: async (id, status) => {
    const res = await api.patch(`/employees/${id}/status`, { status });
    return res.data?.data || res.data;
  },

  deleteEmployee: async (id) => {
    const res = await api.delete(`/employees/${id}`);
    return res.data?.data || res.data;
  },

  // Departments
  listDepartments: async (params = {}) => {
    const res = await api.get('/departments', { params });
    return res.data?.data || res.data;
  },

  getDepartmentById: async (id) => {
    const res = await api.get(`/departments/${id}`);
    return res.data?.data || res.data;
  },

  createDepartment: async (data) => {
    const res = await api.post('/departments', data);
    return res.data?.data || res.data;
  },

  updateDepartment: async (id, data) => {
    const res = await api.put(`/departments/${id}`, data);
    return res.data?.data || res.data;
  },

  deleteDepartment: async (id) => {
    const res = await api.delete(`/departments/${id}`);
    return res.data?.data || res.data;
  },

  // Designations
  listDesignations: async (params = {}) => {
    const res = await api.get('/designations', { params });
    return res.data?.data || res.data;
  },

  getDesignationById: async (id) => {
    const res = await api.get(`/designations/${id}`);
    return res.data?.data || res.data;
  },

  createDesignation: async (data) => {
    const res = await api.post('/designations', data);
    return res.data?.data || res.data;
  },

  updateDesignation: async (id, data) => {
    const res = await api.put(`/designations/${id}`, data);
    return res.data?.data || res.data;
  },

  deleteDesignation: async (id) => {
    const res = await api.delete(`/designations/${id}`);
    return res.data?.data || res.data;
  },

  // Documents
  uploadDocument: async (formData) => {
    const res = await api.post('/hr/documents', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return res.data?.data || res.data;
  },

  // Employee Requests
  listRequests: async (params = {}) => {
    const res = await api.get('/hr/requests', { params });
    return res.data;
  },

  submitRequest: async (data) => {
    const res = await api.post('/hr/requests', data);
    return res.data?.data || res.data;
  },

  reviewRequest: async (id, data) => {
    const res = await api.patch(`/hr/requests/${id}/review`, data);
    return res.data?.data || res.data;
  },

  // Organization Hierarchy
  getOrganizationHierarchy: async () => {
    const res = await api.get('/hr/organization');
    return res.data?.data || res.data;
  }
};

export default hrService;

