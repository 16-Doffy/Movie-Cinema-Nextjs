import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  schedulesApi,
  CreateScheduleDto,
  UpdateScheduleDto,
  ScheduleFilters,
  SchedulePaginationResponse,
} from "@/api/modules/schedules";

const SCHEDULES_QUERY_KEY = "admin-schedules";

export function useAdminSchedules(filters: ScheduleFilters = {}) {
  const queryClient = useQueryClient();

  // Main query for schedules with pagination and filtering
  const {
    data: schedulesResponse,
    isLoading: loading,
    error,
  } = useQuery<SchedulePaginationResponse>({
    queryKey: [SCHEDULES_QUERY_KEY, filters],
    queryFn: () => schedulesApi.getAll(filters),
    staleTime: 30000, // 30 seconds
    gcTime: 5 * 60 * 1000, // 5 minutes
  });

  const schedules = schedulesResponse?.data || [];
  const pagination = schedulesResponse?.pagination;

  // Create schedule mutation
  const createScheduleMutation = useMutation({
    mutationFn: (data: CreateScheduleDto) => schedulesApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [SCHEDULES_QUERY_KEY] });
    },
  });

  // Update schedule mutation
  const updateScheduleMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateScheduleDto }) =>
      schedulesApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [SCHEDULES_QUERY_KEY] });
    },
  });

  // Soft delete schedule mutation
  const softDeleteScheduleMutation = useMutation({
    mutationFn: (id: number) => schedulesApi.softDelete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [SCHEDULES_QUERY_KEY] });
    },
  });

  // Hard delete schedule mutation
  const hardDeleteScheduleMutation = useMutation({
    mutationFn: (id: number) => schedulesApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [SCHEDULES_QUERY_KEY] });
    },
  });

  // Restore schedule mutation
  const restoreScheduleMutation = useMutation({
    mutationFn: (id: number) => schedulesApi.restore(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [SCHEDULES_QUERY_KEY] });
    },
  });

  // Search mutation with debounce (for search input)
  const searchMutation = useMutation({
    mutationFn: async (searchTerm: string) => {
      // Add 2-second delay as specified in memory
      await new Promise((resolve) => setTimeout(resolve, 2000));
      return schedulesApi.getAll({
        ...filters,
        movieName: searchTerm,
        page: 1,
      });
    },
    onSuccess: (data) => {
      // Update the cache with search results
      queryClient.setQueryData(
        [
          SCHEDULES_QUERY_KEY,
          {
            ...filters,
            movieName: data.data.length > 0 ? filters.movieName : "",
            page: 1,
          },
        ],
        data
      );
    },
  });

  const createSchedule = async (
    scheduleData: CreateScheduleDto
  ): Promise<boolean> => {
    try {
      await createScheduleMutation.mutateAsync(scheduleData);
      return true;
    } catch (err) {
      console.error("Error creating schedule:", err);
      return false;
    }
  };

  const updateSchedule = async (
    id: number,
    scheduleData: UpdateScheduleDto
  ): Promise<boolean> => {
    try {
      await updateScheduleMutation.mutateAsync({ id, data: scheduleData });
      return true;
    } catch (err) {
      console.error("Error updating schedule:", err);
      return false;
    }
  };

  const softDeleteSchedule = async (id: number): Promise<boolean> => {
    try {
      await softDeleteScheduleMutation.mutateAsync(id);
      return true;
    } catch (err) {
      console.error("Error soft deleting schedule:", err);
      return false;
    }
  };

  const hardDeleteSchedule = async (id: number): Promise<boolean> => {
    try {
      await hardDeleteScheduleMutation.mutateAsync(id);
      return true;
    } catch (err) {
      console.error("Error hard deleting schedule:", err);
      return false;
    }
  };

  const restoreSchedule = async (id: number): Promise<boolean> => {
    try {
      await restoreScheduleMutation.mutateAsync(id);
      return true;
    } catch (err) {
      console.error("Error restoring schedule:", err);
      return false;
    }
  };

  const searchSchedules = async (searchTerm: string) => {
    try {
      await searchMutation.mutateAsync(searchTerm);
    } catch (err) {
      console.error("Error searching schedules:", err);
    }
  };

  const refreshSchedules = () => {
    queryClient.invalidateQueries({ queryKey: [SCHEDULES_QUERY_KEY] });
  };

  return {
    schedules,
    pagination,
    loading:
      loading ||
      createScheduleMutation.isPending ||
      updateScheduleMutation.isPending ||
      softDeleteScheduleMutation.isPending ||
      hardDeleteScheduleMutation.isPending ||
      restoreScheduleMutation.isPending,
    error:
      error?.message ||
      createScheduleMutation.error?.message ||
      updateScheduleMutation.error?.message ||
      softDeleteScheduleMutation.error?.message ||
      hardDeleteScheduleMutation.error?.message ||
      restoreScheduleMutation.error?.message,
    searchLoading: searchMutation.isPending,
    createSchedule,
    updateSchedule,
    softDeleteSchedule,
    hardDeleteSchedule,
    restoreSchedule,
    searchSchedules,
    refreshSchedules,
  };
}
