import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { projectService } from '../services/project.service';

export function useProjects({
  page = 1,
  limit = 10,
  search = '',
  status = '',
  type = '',
  priority = '',
  employeeId = null,
  projectId = null
} = {}) {
  const queryClient = useQueryClient();

  // 1. Projects List
  const {
    data: listData,
    isLoading: isProjectListLoading,
    refetch: refetchProjects
  } = useQuery({
    queryKey: ['projects', { page, limit, search, status, type, priority, employeeId }],
    queryFn: () => projectService.getProjects({ page, limit, search, status, type, priority, employeeId }),
    keepPreviousData: true
  });

  // 2. Project Statistics
  const {
    data: statsData,
    isLoading: isStatsLoading,
    refetch: refetchStats
  } = useQuery({
    queryKey: ['project-stats'],
    queryFn: () => projectService.getStats()
  });

  // 3. Single Project Details
  const {
    data: singleData,
    isLoading: isProjectLoading,
    refetch: refetchProject
  } = useQuery({
    queryKey: ['project', projectId],
    queryFn: () => projectService.getProjectById(projectId),
    enabled: !!projectId
  });

  // 4. Project Financials
  const {
    data: financialsData,
    isLoading: isFinancialsLoading,
    refetch: refetchFinancials
  } = useQuery({
    queryKey: ['project-financials', projectId],
    queryFn: () => projectService.getProjectFinancials(projectId),
    enabled: !!projectId
  });

  // 5. Calendar Events
  const {
    data: calendarData,
    isLoading: isCalendarLoading,
    refetch: refetchCalendar
  } = useQuery({
    queryKey: ['project-calendar', { projectId, employeeId }],
    queryFn: () => projectService.getCalendarEvents({ projectId, employeeId })
  });

  // 6. Project Milestones
  const {
    data: milestonesData,
    isLoading: isMilestonesLoading,
    refetch: refetchMilestones
  } = useQuery({
    queryKey: ['project-milestones', { projectId, status }],
    queryFn: () => projectService.getMilestones({ projectId, status })
  });

  // 7. Project Documents
  const {
    data: documentsData,
    isLoading: isDocumentsLoading,
    refetch: refetchDocuments
  } = useQuery({
    queryKey: ['project-documents', { projectId, search }],
    queryFn: () => projectService.getDocuments({ projectId, search })
  });

  // 8. Tasks Query
  const {
    data: tasksData,
    isLoading: isTasksLoading,
    refetch: refetchTasks
  } = useQuery({
    queryKey: ['tasks', { projectId, status, priority, employeeId }],
    queryFn: () => projectService.getTasks({ projectId, status, priority, assignedToId: employeeId })
  });

  // MUTATIONS
  const createProjectMutation = useMutation({
    mutationFn: (payload) => projectService.createProject(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      queryClient.invalidateQueries({ queryKey: ['project-stats'] });
      queryClient.invalidateQueries({ queryKey: ['project-calendar'] });
    }
  });

  const updateProjectMutation = useMutation({
    mutationFn: ({ id, payload }) => projectService.updateProject(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      queryClient.invalidateQueries({ queryKey: ['project-stats'] });
      queryClient.invalidateQueries({ queryKey: ['project'] });
    }
  });

  const addMemberMutation = useMutation({
    mutationFn: ({ id, memberData }) => projectService.addMember(id, memberData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['project'] });
      queryClient.invalidateQueries({ queryKey: ['projects'] });
    }
  });

  const addMilestoneMutation = useMutation({
    mutationFn: ({ id, milestoneData }) => projectService.addMilestone(id, milestoneData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['project'] });
      queryClient.invalidateQueries({ queryKey: ['project-milestones'] });
      queryClient.invalidateQueries({ queryKey: ['project-calendar'] });
    }
  });

  const updateMilestoneMutation = useMutation({
    mutationFn: ({ milestoneId, milestoneData }) => projectService.updateMilestone(milestoneId, milestoneData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['project'] });
      queryClient.invalidateQueries({ queryKey: ['project-milestones'] });
      queryClient.invalidateQueries({ queryKey: ['project-calendar'] });
    }
  });

  const uploadDocMutation = useMutation({
    mutationFn: ({ id, formData }) => projectService.uploadDocument(id, formData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['project'] });
      queryClient.invalidateQueries({ queryKey: ['project-documents'] });
    }
  });

  const createTaskMutation = useMutation({
    mutationFn: (taskData) => projectService.createTask(taskData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      queryClient.invalidateQueries({ queryKey: ['project'] });
      queryClient.invalidateQueries({ queryKey: ['project-calendar'] });
    }
  });

  const updateTaskMutation = useMutation({
    mutationFn: ({ id, taskData }) => projectService.updateTask(id, taskData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      queryClient.invalidateQueries({ queryKey: ['project'] });
      queryClient.invalidateQueries({ queryKey: ['project-calendar'] });
    }
  });

  const addCommentMutation = useMutation({
    mutationFn: ({ taskId, comment }) => projectService.addTaskComment(taskId, comment),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      queryClient.invalidateQueries({ queryKey: ['project'] });
    }
  });

  return {
    projects: listData?.data || [],
    pagination: listData?.pagination || { page: 1, limit: 10, total: 0, totalPages: 1 },
    isProjectListLoading,
    refetchProjects,

    stats: statsData?.data || {
      total: 0,
      notStarted: 0,
      activeProjects: 0,
      inProgress: 0,
      onHold: 0,
      completed: 0,
      delayed: 0,
      cancelled: 0,
      financials: {
        totalProjectValue: 0,
        totalAdvanceReceived: 0,
        totalPaymentsReceived: 0,
        outstandingAmount: 0,
        totalExpenses: 0,
        netCashPosition: 0
      }
    },
    isStatsLoading,
    refetchStats,

    project: singleData?.data || null,
    isProjectLoading,
    refetchProject,

    financials: financialsData?.data || null,
    isFinancialsLoading,

    calendarEvents: calendarData?.data || { projects: [], milestones: [], tasks: [] },
    isCalendarLoading,
    refetchCalendar,

    milestones: milestonesData?.data || [],
    isMilestonesLoading,
    refetchMilestones,

    documents: documentsData?.data || [],
    isDocumentsLoading,
    refetchDocuments,

    tasks: tasksData?.data || [],
    isTasksLoading,
    refetchTasks,

    createProject: createProjectMutation.mutateAsync,
    isCreatingProject: createProjectMutation.isPending,

    updateProject: updateProjectMutation.mutateAsync,
    isUpdatingProject: updateProjectMutation.isPending,

    addMember: addMemberMutation.mutateAsync,
    isAddingMember: addMemberMutation.isPending,

    addMilestone: addMilestoneMutation.mutateAsync,
    isAddingMilestone: addMilestoneMutation.isPending,

    updateMilestone: updateMilestoneMutation.mutateAsync,
    isUpdatingMilestone: updateMilestoneMutation.isPending,

    uploadDocument: uploadDocMutation.mutateAsync,
    isUploadingDocument: uploadDocMutation.isPending,

    createTask: createTaskMutation.mutateAsync,
    isCreatingTask: createTaskMutation.isPending,

    updateTask: updateTaskMutation.mutateAsync,
    isUpdatingTask: updateTaskMutation.isPending,

    addTaskComment: addCommentMutation.mutateAsync,
    isAddingComment: addCommentMutation.isPending
  };
}

