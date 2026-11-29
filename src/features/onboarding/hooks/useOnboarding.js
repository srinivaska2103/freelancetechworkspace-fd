import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { onboardingService } from '../services/onboarding.service';

export function useOnboarding({ page = 1, limit = 10, search = '', status = '', clientId = null } = {}) {
  const queryClient = useQueryClient();

  // 1. Onboarding List
  const {
    data: listData,
    isLoading: isOnboardingListLoading,
    refetch: refetchOnboardings
  } = useQuery({
    queryKey: ['onboardings', { page, limit, search, status }],
    queryFn: () => onboardingService.getOnboardings({ page, limit, search, status }),
    keepPreviousData: true
  });

  // 2. Onboarding Stats
  const {
    data: statsData,
    isLoading: isStatsLoading,
    refetch: refetchStats
  } = useQuery({
    queryKey: ['onboarding-stats'],
    queryFn: () => onboardingService.getStats()
  });

  // 3. Single Client Onboarding
  const {
    data: clientOnboardingData,
    isLoading: isClientOnboardingLoading,
    refetch: refetchClientOnboarding
  } = useQuery({
    queryKey: ['client-onboarding', clientId],
    queryFn: () => onboardingService.getOnboardingByClientId(clientId),
    enabled: !!clientId
  });

  // 4. Mutations
  const createMutation = useMutation({
    mutationFn: (payload) => onboardingService.createOrLinkOnboarding(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['onboardings'] });
      queryClient.invalidateQueries({ queryKey: ['onboarding-stats'] });
      queryClient.invalidateQueries({ queryKey: ['client-onboarding'] });
      queryClient.invalidateQueries({ queryKey: ['clients'] });
    }
  });

  const updateMutation = useMutation({
    mutationFn: ({ clientId, payload }) => onboardingService.updateOnboarding(clientId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['onboardings'] });
      queryClient.invalidateQueries({ queryKey: ['onboarding-stats'] });
      queryClient.invalidateQueries({ queryKey: ['client-onboarding'] });
    }
  });

  const uploadAgreementMutation = useMutation({
    mutationFn: ({ clientId, file }) => onboardingService.uploadAgreement(clientId, file),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['onboardings'] });
      queryClient.invalidateQueries({ queryKey: ['client-onboarding'] });
    }
  });

  const collectRequirementsMutation = useMutation({
    mutationFn: ({ clientId, data }) => onboardingService.collectRequirements(clientId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['onboardings'] });
      queryClient.invalidateQueries({ queryKey: ['client-onboarding'] });
    }
  });

  const assignPmMutation = useMutation({
    mutationFn: ({ clientId, projectManagerId }) =>
      onboardingService.assignProjectManager(clientId, projectManagerId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['onboardings'] });
      queryClient.invalidateQueries({ queryKey: ['client-onboarding'] });
    }
  });

  const recordAdvanceMutation = useMutation({
    mutationFn: ({ clientId, paymentId }) => onboardingService.recordAdvancePayment(clientId, paymentId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['onboardings'] });
      queryClient.invalidateQueries({ queryKey: ['onboarding-stats'] });
      queryClient.invalidateQueries({ queryKey: ['client-onboarding'] });
    }
  });

  const completeMutation = useMutation({
    mutationFn: (clientId) => onboardingService.completeOnboarding(clientId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['onboardings'] });
      queryClient.invalidateQueries({ queryKey: ['onboarding-stats'] });
      queryClient.invalidateQueries({ queryKey: ['client-onboarding'] });
      queryClient.invalidateQueries({ queryKey: ['clients'] });
    }
  });

  const cancelMutation = useMutation({
    mutationFn: ({ clientId, reason }) => onboardingService.cancelOnboarding(clientId, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['onboardings'] });
      queryClient.invalidateQueries({ queryKey: ['onboarding-stats'] });
      queryClient.invalidateQueries({ queryKey: ['client-onboarding'] });
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (clientId) => onboardingService.deleteOnboarding(clientId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['onboardings'] });
      queryClient.invalidateQueries({ queryKey: ['onboarding-stats'] });
      queryClient.invalidateQueries({ queryKey: ['client-onboarding'] });
    }
  });

  return {
    onboardings: listData?.data || [],
    pagination: listData?.pagination || { page: 1, limit: 10, total: 0, totalPages: 1 },
    isOnboardingListLoading,
    refetchOnboardings,

    stats: statsData?.data || {
      total: 0,
      pending: 0,
      documentsPending: 0,
      requirementsPending: 0,
      advancePending: 0,
      completed: 0,
      cancelled: 0
    },
    isStatsLoading,
    refetchStats,

    clientOnboarding: clientOnboardingData?.data || null,
    isClientOnboardingLoading,
    refetchClientOnboarding,

    createOnboarding: createMutation.mutateAsync,
    isCreating: createMutation.isPending,

    updateOnboarding: updateMutation.mutateAsync,
    isUpdating: updateMutation.isPending,

    uploadAgreement: uploadAgreementMutation.mutateAsync,
    isUploadingAgreement: uploadAgreementMutation.isPending,

    collectRequirements: collectRequirementsMutation.mutateAsync,
    isCollectingRequirements: collectRequirementsMutation.isPending,

    assignPm: assignPmMutation.mutateAsync,
    isAssigningPm: assignPmMutation.isPending,

    recordAdvance: recordAdvanceMutation.mutateAsync,
    isRecordingAdvance: recordAdvanceMutation.isPending,

    completeOnboarding: completeMutation.mutateAsync,
    isCompleting: completeMutation.isPending,

    cancelOnboarding: cancelMutation.mutateAsync,
    isCancelling: cancelMutation.isPending,

    deleteOnboarding: deleteMutation.mutateAsync,
    isDeleting: deleteMutation.isPending
  };
}

