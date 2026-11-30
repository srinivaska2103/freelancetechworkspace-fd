'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import crmService from '../services/crm.service';

export function useCrm(options = {}) {
  const queryClient = useQueryClient();

  // 1. Fetch Clients Query
  const clientsQuery = useQuery({
    queryKey: ['crm', 'clients', options.clientParams],
    queryFn: () => crmService.getClients(options.clientParams || {}),
    enabled: options.enableClients !== false
  });

  // 2. Fetch Leads Query
  const leadsQuery = useQuery({
    queryKey: ['crm', 'leads', options.leadParams],
    queryFn: () => crmService.getLeads(options.leadParams || {}),
    enabled: options.enableLeads !== false
  });

  // 3. Fetch Single Client Detail Query
  const clientDetailQuery = useQuery({
    queryKey: ['crm', 'client', options.clientId],
    queryFn: () => crmService.getClientById(options.clientId),
    enabled: !!options.clientId
  });

  // 4. Fetch Single Lead Detail Query
  const leadDetailQuery = useQuery({
    queryKey: ['crm', 'lead', options.leadId],
    queryFn: () => crmService.getLeadById(options.leadId),
    enabled: !!options.leadId
  });

  // 5. Fetch Employees for assignment
  const employeesQuery = useQuery({
    queryKey: ['crm', 'employees'],
    queryFn: () => crmService.getEmployees(),
    enabled: options.enableEmployees !== false,
    staleTime: 5 * 60 * 1000
  });

  // Mutations
  const createClientMutation = useMutation({
    mutationFn: crmService.createClient,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['crm', 'clients'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    }
  });

  const updateClientMutation = useMutation({
    mutationFn: ({ id, data }) => crmService.updateClient(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['crm', 'clients'] });
      queryClient.invalidateQueries({ queryKey: ['crm', 'client', variables.id] });
    }
  });

  const deleteClientMutation = useMutation({
    mutationFn: (id) => crmService.deleteClient(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['crm', 'clients'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    }
  });

  const createLeadMutation = useMutation({
    mutationFn: crmService.createLead,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['crm', 'leads'] });
    }
  });

  const updateLeadMutation = useMutation({
    mutationFn: ({ id, data }) => crmService.updateLead(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['crm', 'leads'] });
      queryClient.invalidateQueries({ queryKey: ['crm', 'lead', variables.id] });
    }
  });

  const convertLeadMutation = useMutation({
    mutationFn: ({ id, clientData }) => crmService.convertLead(id, clientData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['crm', 'leads'] });
      queryClient.invalidateQueries({ queryKey: ['crm', 'clients'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    }
  });

  const addContactMutation = useMutation({
    mutationFn: ({ clientId, contactData }) => crmService.addClientContact(clientId, contactData),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['crm', 'client', variables.clientId] });
      queryClient.invalidateQueries({ queryKey: ['crm', 'clients'] });
    }
  });

  const uploadDocumentMutation = useMutation({
    mutationFn: ({ clientId, formData }) => crmService.uploadClientDocument(clientId, formData),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['crm', 'client', variables.clientId] });
    }
  });

  return {
    // Clients
    clients: clientsQuery.data?.data || [],
    clientPagination: clientsQuery.data?.pagination || {},
    isClientsLoading: clientsQuery.isLoading,
    clientsError: clientsQuery.error,
    refetchClients: clientsQuery.refetch,

    // Leads
    leads: leadsQuery.data?.data || [],
    leadPagination: leadsQuery.data?.pagination || {},
    isLeadsLoading: leadsQuery.isLoading,
    leadsError: leadsQuery.error,
    refetchLeads: leadsQuery.refetch,

    // Single Client Detail
    clientDetail: clientDetailQuery.data?.data,
    isClientDetailLoading: clientDetailQuery.isLoading,
    clientDetailError: clientDetailQuery.error,
    refetchClientDetail: clientDetailQuery.refetch,

    // Single Lead Detail
    leadDetail: leadDetailQuery.data?.data,
    isLeadDetailLoading: leadDetailQuery.isLoading,

    // Employees
    employees: employeesQuery.data?.data || [],

    // Mutations
    createClient: createClientMutation.mutateAsync,
    isCreatingClient: createClientMutation.isPending,

    updateClient: updateClientMutation.mutateAsync,
    isUpdatingClient: updateClientMutation.isPending,

    deleteClient: deleteClientMutation.mutateAsync,
    isDeletingClient: deleteClientMutation.isPending,

    createLead: createLeadMutation.mutateAsync,
    isCreatingLead: createLeadMutation.isPending,

    updateLead: updateLeadMutation.mutateAsync,
    isUpdatingLead: updateLeadMutation.isPending,

    convertLead: convertLeadMutation.mutateAsync,
    isConvertingLead: convertLeadMutation.isPending,

    addContact: addContactMutation.mutateAsync,
    isAddingContact: addContactMutation.isPending,

    uploadDocument: uploadDocumentMutation.mutateAsync,
    isUploadingDocument: uploadDocumentMutation.isPending
  };
}

export default useCrm;

