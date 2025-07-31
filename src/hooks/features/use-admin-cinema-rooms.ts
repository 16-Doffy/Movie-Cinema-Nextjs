import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState, useCallback } from "react";
import {
  cinemaRoomsApi,
  CinemaRoom,
  CreateCinemaRoomDto,
  UpdateCinemaRoomDto,
  CinemaRoomFilters,
  CinemaRoomPaginationResponse,
} from "@/api/modules/cinema-rooms";

interface UseAdminCinemaRoomsReturn {
  // Data
  cinemaRooms: CinemaRoom[];
  pagination: {
    page: number;
    take: number;
    total: number;
    totalPages: number;
  } | null;

  // Loading states
  loading: boolean;
  searchLoading: boolean;
  error: string | null;

  // Actions
  createCinemaRoom: (data: CreateCinemaRoomDto) => Promise<boolean>;
  updateCinemaRoom: (id: number, data: UpdateCinemaRoomDto) => Promise<boolean>;
  softDeleteCinemaRoom: (id: number) => Promise<boolean>;
  hardDeleteCinemaRoom: (id: number) => Promise<boolean>;
  restoreCinemaRoom: (id: number) => Promise<boolean>;
  searchCinemaRooms: (term: string) => Promise<void>;
  refreshCinemaRooms: () => void;
}

const CACHE_KEY = "admin-cinema-rooms";

export function useAdminCinemaRooms(
  filters: CinemaRoomFilters
): UseAdminCinemaRoomsReturn {
  const queryClient = useQueryClient();
  const [searchLoading, setSearchLoading] = useState(false);

  // Main query for fetching cinema rooms with server-side pagination and filtering
  const {
    data: response,
    isLoading: loading,
    error: queryError,
  } = useQuery({
    queryKey: [CACHE_KEY, filters],
    queryFn: async () => {
      try {
        const response = await cinemaRoomsApi.getAll(filters);
        return response;
      } catch (error) {
        console.error("Error fetching cinema rooms:", error);
        throw error;
      }
    },
    staleTime: 30000, // 30 seconds
    refetchOnWindowFocus: false,
    retry: 2,
  });

  // Extract data from response
  const cinemaRooms = Array.isArray(response?.data) ? response.data : [];
  const pagination = response?.meta
    ? {
        page: response.meta.page,
        take: response.meta.pageSize,
        total: response.meta.total,
        totalPages: response.meta.totalPages,
      }
    : null;
  const error = queryError instanceof Error ? queryError.message : null;

  // Create cinema room mutation
  const createMutation = useMutation({
    mutationFn: async (data: CreateCinemaRoomDto) => {
      return await cinemaRoomsApi.create(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [CACHE_KEY] });
    },
    onError: (error: any) => {
      console.error("Error creating cinema room:", error);
      throw error; 
    },
  });

  // Update cinema room mutation
  const updateMutation = useMutation({
    mutationFn: async ({
      id,
      data,
    }: {
      id: number;
      data: UpdateCinemaRoomDto;
    }) => {
      return await cinemaRoomsApi.update(id, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [CACHE_KEY] });
    },
    onError: (error) => {
      console.error("Error updating cinema room:", error);
    },
  });

  // Soft delete cinema room mutation
  const softDeleteMutation = useMutation({
    mutationFn: async (id: number) => {
      return await cinemaRoomsApi.softDelete(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [CACHE_KEY] });
    },
    onError: (error) => {
      console.error("Soft delete cinema room failed:", error);
      throw new Error(error.message || "Failed to delete cinema room");
    },
  });

  // Hard delete cinema room mutation
  const hardDeleteMutation = useMutation({
    mutationFn: async (id: number) => {
      return await cinemaRoomsApi.hardDelete(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [CACHE_KEY] });
    },
    onError: (error) => {
      console.error("Error hard deleting cinema room:", error);
    },
  });

  // Restore cinema room mutation
  const restoreMutation = useMutation({
    mutationFn: async (id: number) => {
      return await cinemaRoomsApi.restore(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [CACHE_KEY] });
    },
    onError: (error) => {
      console.error("Error restoring cinema room:", error);
    },
  });

  // Search mutation with debounce
  const searchMutation = useMutation({
    mutationFn: async (term: string) => {
      setSearchLoading(true);
      // Add delay for search as per user memory requirements
      await new Promise((resolve) => setTimeout(resolve, 2000));
      return term;
    },
    onSuccess: () => {
      setSearchLoading(false);
    },
    onError: () => {
      setSearchLoading(false);
    },
  });

  // Action handlers
  const createCinemaRoom = useCallback(
    async (data: CreateCinemaRoomDto): Promise<boolean> => {
      try {
        await createMutation.mutateAsync(data);
        return true;
      } catch (error: any) {
        console.error("Create cinema room failed:", error);
        throw new Error(error.message || "Failed to create cinema room");
      }
    },
    [createMutation]
  );

  const updateCinemaRoom = useCallback(
    async (id: number, data: UpdateCinemaRoomDto): Promise<boolean> => {
      try {
        await updateMutation.mutateAsync({ id, data });
        return true;
      } catch (error) {
        console.error("Update cinema room failed:", error);
        return false;
      }
    },
    [updateMutation]
  );

  const softDeleteCinemaRoom = useCallback(
  async (id: number): Promise<boolean> => {
    try {
      await softDeleteMutation.mutateAsync(id);
      return true;
    } catch (error: any) {
      console.error("Soft delete cinema room failed:", error);

      // ✅ Important: throw the error so it bubbles up
      throw new Error(error?.message || "Failed to delete cinema room");
    }
  },
  [softDeleteMutation]
);

  const hardDeleteCinemaRoom = useCallback(
    async (id: number): Promise<boolean> => {
      try {
        await hardDeleteMutation.mutateAsync(id);
        return true;
      } catch (error) {
        console.error("Hard delete cinema room failed:", error);
        return false;
      }
    },
    [hardDeleteMutation]
  );

  const restoreCinemaRoom = useCallback(
    async (id: number): Promise<boolean> => {
      try {
        await restoreMutation.mutateAsync(id);
        return true;
      } catch (error) {
        console.error("Restore cinema room failed:", error);
        return false;
      }
    },
    [restoreMutation]
  );

  const searchCinemaRooms = useCallback(
    async (term: string): Promise<void> => {
      try {
        await searchMutation.mutateAsync(term);
      } catch (error) {
        console.error("Search cinema rooms failed:", error);
      }
    },
    [searchMutation]
  );

  const refreshCinemaRooms = useCallback(() => {
    queryClient.invalidateQueries({ queryKey: [CACHE_KEY] });
  }, [queryClient]);

  return {
    cinemaRooms,
    pagination,
    loading,
    searchLoading,
    error,
    createCinemaRoom,
    updateCinemaRoom,
    softDeleteCinemaRoom,
    hardDeleteCinemaRoom,
    restoreCinemaRoom,
    searchCinemaRooms,
    refreshCinemaRooms,
  };
}
