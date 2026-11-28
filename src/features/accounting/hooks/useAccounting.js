'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import accountingService from '../services/accounting.service';

export function useAccountingOverview() {
  return useQuery({
    queryKey: ['accounting', 'overview'],
    queryFn: () => accountingService.getOverview()
  });
}

export function useInvoices(params = {}) {
  return useQuery({
    queryKey: ['accounting', 'invoices', params],
    queryFn: () => accountingService.listInvoices(params)
  });
}

export function useInvoice(id) {
  return useQuery({
    queryKey: ['accounting', 'invoice', id],
    queryFn: () => accountingService.getInvoiceById(id),
    enabled: Boolean(id)
  });
}

export function useCreditNotes(params = {}) {
  return useQuery({
    queryKey: ['accounting', 'creditNotes', params],
    queryFn: () => accountingService.listCreditNotes(params)
  });
}

export function useExpenses(params = {}) {
  return useQuery({
    queryKey: ['accounting', 'expenses', params],
    queryFn: () => accountingService.listExpenses(params)
  });
}

export function useAccountingMutations() {
  const queryClient = useQueryClient();

  const createInvoiceMutation = useMutation({
    mutationFn: (data) => accountingService.createInvoice(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['accounting'] });
    }
  });

  const issueInvoiceMutation = useMutation({
    mutationFn: (id) => accountingService.issueInvoice(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['accounting'] });
    }
  });

  const cancelInvoiceMutation = useMutation({
    mutationFn: ({ id, reason }) => accountingService.cancelInvoice(id, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['accounting'] });
    }
  });

  const createCreditNoteMutation = useMutation({
    mutationFn: (data) => accountingService.createCreditNote(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['accounting'] });
    }
  });

  const createExpenseMutation = useMutation({
    mutationFn: (formData) => accountingService.createExpense(formData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['accounting'] });
    }
  });

  const updateExpenseStatusMutation = useMutation({
    mutationFn: ({ id, data }) => accountingService.updateExpenseStatus(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['accounting'] });
    }
  });

  return {
    createInvoiceMutation,
    issueInvoiceMutation,
    cancelInvoiceMutation,
    createCreditNoteMutation,
    createExpenseMutation,
    updateExpenseStatusMutation
  };
}

