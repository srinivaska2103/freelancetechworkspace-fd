import apiClient from '@/services/api';

export const projectService = {
  // List projects with filters
  getProjects: async (params = {}) => {
    const { data } = await apiClient.get('/projects', { params });
    return data;
  },

  // KPI Statistics
  getStats: async () => {
    const { data } = await apiClient.get('/projects/stats');
    return data;
  },

  // Project Calendar events
  getCalendarEvents: async (params = {}) => {
    const { data } = await apiClient.get('/projects/calendar', { params });
    return data;
  },

  // Project Milestones across projects
  getMilestones: async (params = {}) => {
    const { data } = await apiClient.get('/projects/milestones', { params });
    return data;
  },

  // Project Documents across projects
  getDocuments: async (params = {}) => {
    const { data } = await apiClient.get('/projects/documents', { params });
    return data;
  },

  // Single project details
  getProjectById: async (id) => {
    const { data } = await apiClient.get(`/projects/${id}`);
    return data;
  },

  // Project financials from finance module
  getProjectFinancials: async (id) => {
    const { data } = await apiClient.get(`/finance/projects/${id}/financials`);
    return data;
  },

  // Create Project
  createProject: async (payload) => {
    const { data } = await apiClient.post('/projects', payload);
    return data;
  },

  // Update Project
  updateProject: async (id, payload) => {
    const { data } = await apiClient.put(`/projects/${id}`, payload);
    return data;
  },

  // Add Member
  addMember: async (id, memberData) => {
    const { data } = await apiClient.post(`/projects/${id}/members`, memberData);
    return data;
  },

  // Add Milestone
  addMilestone: async (id, milestoneData) => {
    const { data } = await apiClient.post(`/projects/${id}/milestones`, milestoneData);
    return data;
  },

  // Update Milestone
  updateMilestone: async (milestoneId, milestoneData) => {
    const { data } = await apiClient.patch(`/projects/milestones/${milestoneId}`, milestoneData);
    return data;
  },

  // Upload Project Document
  uploadDocument: async (id, formData) => {
    const { data } = await apiClient.post(`/projects/${id}/documents`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return data;
  },

  // TASKS
  getTasks: async (params = {}) => {
    const { data } = await apiClient.get('/tasks', { params });
    return data;
  },

  createTask: async (taskData) => {
    const { data } = await apiClient.post('/tasks', taskData);
    return data;
  },

  updateTask: async (id, taskData) => {
    const { data } = await apiClient.put(`/tasks/${id}`, taskData);
    return data;
  },

  addTaskComment: async (taskId, comment) => {
    const { data } = await apiClient.post(`/tasks/${taskId}/comments`, { comment });
    return data;
  }
};

