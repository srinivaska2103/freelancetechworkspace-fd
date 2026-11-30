import apiClient from '@/services/api';

export const crmService = {
  // CLIENTS
  getClients: async (params = {}) => {
    const { data } = await apiClient.get('/clients', { params });
    return data;
  },

  getClientById: async (id) => {
    const { data } = await apiClient.get(`/clients/${id}`);
    return data;
  },

  createClient: async (clientData) => {
    const { data } = await apiClient.post('/clients', clientData);
    return data;
  },

  updateClient: async (id, clientData) => {
    const { data } = await apiClient.put(`/clients/${id}`, clientData);
    return data;
  },

  deleteClient: async (id) => {
    const { data } = await apiClient.delete(`/clients/${id}`);
    return data;
  },

  addClientContact: async (clientId, contactData) => {
    const { data } = await apiClient.post(`/clients/${clientId}/contacts`, contactData);
    return data;
  },

  uploadClientDocument: async (clientId, formData) => {
    const { data } = await apiClient.post(`/clients/${clientId}/documents`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return data;
  },

  // LEADS
  getLeads: async (params = {}) => {
    const { data } = await apiClient.get('/leads', { params });
    return data;
  },

  getLeadById: async (id) => {
    const { data } = await apiClient.get(`/leads/${id}`);
    return data;
  },

  createLead: async (leadData) => {
    const { data } = await apiClient.post('/leads', leadData);
    return data;
  },

  updateLead: async (id, leadData) => {
    const { data } = await apiClient.put(`/leads/${id}`, leadData);
    return data;
  },

  convertLead: async (id, clientData = {}) => {
    const { data } = await apiClient.post(`/leads/${id}/convert`, clientData);
    return data;
  },

  // EMPLOYEES (for assignment dropdowns)
  getEmployees: async () => {
    const { data } = await apiClient.get('/employees', { params: { limit: 100 } });
    return data;
  }
};

export default crmService;

