import api from '@/services/api';

export const accountingService = {
  // Overview
  getOverview: async () => {
    const res = await api.get('/accounting/overview');
    return res.data?.data || res.data;
  },

  // Invoices
  listInvoices: async (params = {}) => {
    const res = await api.get('/accounting/invoices', { params });
    return res.data;
  },

  getInvoiceById: async (id) => {
    const res = await api.get(`/accounting/invoices/${id}`);
    return res.data?.data || res.data;
  },

  createInvoice: async (data) => {
    const res = await api.post('/accounting/invoices', data);
    return res.data?.data || res.data;
  },

  issueInvoice: async (id) => {
    const res = await api.post(`/accounting/invoices/${id}/issue`);
    return res.data?.data || res.data;
  },

  cancelInvoice: async (id, reason) => {
    const res = await api.post(`/accounting/invoices/${id}/cancel`, { reason });
    return res.data?.data || res.data;
  },

  // Credit Notes
  listCreditNotes: async (params = {}) => {
    const res = await api.get('/accounting/credit-notes', { params });
    return res.data;
  },

  createCreditNote: async (data) => {
    const res = await api.post('/accounting/credit-notes', data);
    return res.data?.data || res.data;
  },

  // Expenses
  listExpenses: async (params = {}) => {
    const res = await api.get('/accounting/expenses', { params });
    return res.data;
  },

  createExpense: async (formData) => {
    const res = await api.post('/accounting/expenses', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
    return res.data?.data || res.data;
  },

  updateExpenseStatus: async (id, data) => {
    const res = await api.patch(`/accounting/expenses/${id}/status`, data);
    return res.data?.data || res.data;
  }
};

export default accountingService;

