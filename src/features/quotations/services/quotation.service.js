import apiClient from '@/services/api';

export const quotationService = {
  // List quotations with pagination & filters
  getQuotations: async (params = {}) => {
    const { data } = await apiClient.get('/quotations', { params });
    return data;
  },

  // Get quotation dashboard statistics
  getStats: async () => {
    const { data } = await apiClient.get('/quotations/stats');
    return data;
  },

  // Get single quotation by ID
  getQuotationById: async (id) => {
    const { data } = await apiClient.get(`/quotations/${id}`);
    return data;
  },

  // Create new quotation
  createQuotation: async (payload) => {
    const { data } = await apiClient.post('/quotations', payload);
    return data;
  },

  // Update status (ACCEPTED, REJECTED, SENT)
  updateStatus: async (id, { status, notes }) => {
    const { data } = await apiClient.patch(`/quotations/${id}/status`, { status, notes });
    return data;
  },

  // Send quotation email to client
  sendEmail: async (id) => {
    const { data } = await apiClient.post(`/quotations/${id}/send`);
    return data;
  },

  // Convert approved quotation into a project
  convertToProject: async (id, projectData) => {
    const { data } = await apiClient.post(`/quotations/${id}/convert-to-project`, projectData);
    return data;
  },

  // Duplicate quotation
  duplicate: async (id) => {
    const { data } = await apiClient.post(`/quotations/${id}/duplicate`);
    return data;
  }
};

