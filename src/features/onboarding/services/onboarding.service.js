import apiClient from '@/services/api';

export const onboardingService = {
  // Get all onboardings with pagination and filters
  getOnboardings: async (params = {}) => {
    const { data } = await apiClient.get('/onboardings', { params });
    return data;
  },

  // Get onboarding summary statistics
  getStats: async () => {
    const { data } = await apiClient.get('/onboardings/stats');
    return data;
  },

  // Get onboarding by client ID
  getOnboardingByClientId: async (clientId) => {
    const { data } = await apiClient.get(`/onboardings/client/${clientId}`);
    return data;
  },

  // Initiate / link onboarding
  createOrLinkOnboarding: async (payload) => {
    const { data } = await apiClient.post('/onboardings', payload);
    return data;
  },

  // Update onboarding status / notes
  updateOnboarding: async (clientId, payload) => {
    const { data } = await apiClient.patch(`/onboardings/client/${clientId}`, payload);
    return data;
  },

  // Upload agreement PDF
  uploadAgreement: async (clientId, file) => {
    const formData = new FormData();
    formData.append('agreement', file);
    const { data } = await apiClient.post(`/onboardings/client/${clientId}/agreement`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return data;
  },

  // Collect requirements documentation and notes
  collectRequirements: async (clientId, { requirementsNotes, requirementsDoc }) => {
    const formData = new FormData();
    if (requirementsNotes) formData.append('requirementsNotes', requirementsNotes);
    if (requirementsDoc) formData.append('requirementsDoc', requirementsDoc);
    const { data } = await apiClient.post(`/onboardings/client/${clientId}/requirements`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return data;
  },

  // Assign Project Manager
  assignProjectManager: async (clientId, projectManagerId) => {
    const { data } = await apiClient.patch(`/onboardings/client/${clientId}/assign-pm`, {
      projectManagerId
    });
    return data;
  },

  // Record and validate advance payment from a completed payment ID
  recordAdvancePayment: async (clientId, paymentId) => {
    const { data } = await apiClient.post(`/onboardings/client/${clientId}/record-advance`, {
      paymentId
    });
    return data;
  },

  // Complete onboarding
  completeOnboarding: async (clientId) => {
    const { data } = await apiClient.post(`/onboardings/client/${clientId}/complete`);
    return data;
  },

  // Cancel onboarding with reason
  cancelOnboarding: async (clientId, reason) => {
    const { data } = await apiClient.post(`/onboardings/client/${clientId}/cancel`, { reason });
    return data;
  },

  // Delete onboarding permanently
  deleteOnboarding: async (clientId) => {
    const { data } = await apiClient.delete(`/onboardings/client/${clientId}`);
    return data;
  }
};

