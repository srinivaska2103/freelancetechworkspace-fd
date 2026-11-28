import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { quotationService } from '../services/quotation.service';

export function useQuotations({ page = 1, limit = 10, search = '', status = '', quotationId = null } = {}) {
  const queryClient = useQueryClient();

  // 1. Quotations List
  const {
    data: listData,
    isLoading: isQuotationListLoading,
    refetch: refetchQuotations
  } = useQuery({
    queryKey: ['quotations', { page, limit, search, status }],
    queryFn: () => quotationService.getQuotations({ page, limit, search, status }),
    keepPreviousData: true
  });

  // 2. Quotation Stats
  const {
    data: statsData,
    isLoading: isStatsLoading,
    refetch: refetchStats
  } = useQuery({
    queryKey: ['quotation-stats'],
    queryFn: () => quotationService.getStats()
  });

  // 3. Single Quotation
  const {
    data: singleData,
    isLoading: isQuotationDetailLoading,
    refetch: refetchQuotation
  } = useQuery({
    queryKey: ['quotation', quotationId],
    queryFn: () => quotationService.getQuotationById(quotationId),
    enabled: !!quotationId
  });

  // 4. Mutations
  const createMutation = useMutation({
    mutationFn: (payload) => quotationService.createQuotation(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['quotations'] });
      queryClient.invalidateQueries({ queryKey: ['quotation-stats'] });
    }
  });

  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status, notes }) => quotationService.updateStatus(id, { status, notes }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['quotations'] });
      queryClient.invalidateQueries({ queryKey: ['quotation-stats'] });
      queryClient.invalidateQueries({ queryKey: ['quotation'] });
    }
  });

  const sendEmailMutation = useMutation({
    mutationFn: (id) => quotationService.sendEmail(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['quotations'] });
      queryClient.invalidateQueries({ queryKey: ['quotation-stats'] });
      queryClient.invalidateQueries({ queryKey: ['quotation'] });
    }
  });

  const convertToProjectMutation = useMutation({
    mutationFn: ({ id, projectData }) => quotationService.convertToProject(id, projectData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['quotations'] });
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      queryClient.invalidateQueries({ queryKey: ['quotation'] });
    }
  });

  const duplicateMutation = useMutation({
    mutationFn: (id) => quotationService.duplicate(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['quotations'] });
      queryClient.invalidateQueries({ queryKey: ['quotation-stats'] });
    }
  });

  return {
    quotations: listData?.data || [],
    pagination: listData?.pagination || { page: 1, limit: 10, total: 0, totalPages: 1 },
    isQuotationListLoading,
    refetchQuotations,

    stats: statsData?.data || {
      total: 0,
      draft: 0,
      sent: 0,
      approved: 0,
      rejected: 0,
      expired: 0,
      totalQuotedValue: 0,
      totalApprovedValue: 0
    },
    isStatsLoading,
    refetchStats,

    quotation: singleData?.data || null,
    isQuotationDetailLoading,
    refetchQuotation,

    createQuotation: createMutation.mutateAsync,
    isCreating: createMutation.isPending,

    updateStatus: updateStatusMutation.mutateAsync,
    isUpdatingStatus: updateStatusMutation.isPending,

    sendEmail: sendEmailMutation.mutateAsync,
    isSendingEmail: sendEmailMutation.isPending,

    convertToProject: convertToProjectMutation.mutateAsync,
    isConvertingToProject: convertToProjectMutation.isPending,

    duplicateQuotation: duplicateMutation.mutateAsync,
    isDuplicating: duplicateMutation.isPending
  };
}

