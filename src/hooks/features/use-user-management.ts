import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { userManagementApi } from "@/api";
import { UserFilters, UpdateUserRequest } from "@/api/types";
import { toast } from "react-hot-toast";

// Query keys for caching
export const USER_MANAGEMENT_QUERY_KEYS = {
  users: (filters?: UserFilters) => ["users", filters],
  user: (id: string) => ["user", id],
  roles: () => ["roles"],
  permissions: () => ["permissions"],
  userStats: () => ["user-stats"],
  userActivity: (userId: string, filters?: any) => [
    "user-activity",
    userId,
    filters,
  ],
} as const;

// Main hook for user management with search pagination delay
export const useUserManagement = (filters?: UserFilters) => {
  return useQuery({
    queryKey: USER_MANAGEMENT_QUERY_KEYS.users(filters),
    queryFn: () => userManagementApi.getUsers(filters),
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
    // Add delay for search pagination mutations
    ...(filters?.search && {
      refetchOnWindowFocus: false,
      refetchOnMount: false,
    }),
  });
};

// Hook for single user
export const useUser = (id: string, enabled = true) => {
  return useQuery({
    queryKey: USER_MANAGEMENT_QUERY_KEYS.user(id),
    queryFn: () => userManagementApi.getUserById(id),
    enabled: enabled && !!id,
    staleTime: 2 * 60 * 1000, // 2 minutes
  });
};

// Hook for roles
export const useRoles = () => {
  return useQuery({
    queryKey: USER_MANAGEMENT_QUERY_KEYS.roles(),
    queryFn: () => userManagementApi.getRoles(),
    staleTime: 15 * 60 * 1000, // 15 minutes
  });
};

// Hook for permissions
export const usePermissions = () => {
  return useQuery({
    queryKey: USER_MANAGEMENT_QUERY_KEYS.permissions(),
    queryFn: () => userManagementApi.getPermissions(),
    staleTime: 15 * 60 * 1000, // 15 minutes
  });
};

// Mutation hooks for user operations
export const useUpdateUser = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateUserRequest }) =>
      userManagementApi.updateUser(id, data),
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
      queryClient.invalidateQueries({
        queryKey: USER_MANAGEMENT_QUERY_KEYS.user(variables.id),
      });
      queryClient.invalidateQueries({
        queryKey: USER_MANAGEMENT_QUERY_KEYS.userStats(),
      });
      toast.success("User updated successfully");
    },
    onError: (error: any) => {
      toast.error(error?.message || "Failed to update user");
    },
  });
};

// Export hook for downloading user data
export const useExportUsers = () => {
  return useMutation({
    mutationFn: (filters: UserFilters = {}) =>
      userManagementApi.exportUsers(filters),
    onSuccess: (blob) => {
      if (blob) {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.style.display = "none";
        a.href = url;
        a.download = `users-${new Date().toISOString().split("T")[0]}.xlsx`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
        toast.success("Data exported successfully");
      }
    },
    onError: (error: any) => {
      toast.error(error?.message || "Export failed");
    },
  });
};

// Hook for toggling user status (active/inactive)
export const useToggleUserStatus = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => userManagementApi.toggleUserStatus(id),
    onSuccess: (data, id) => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
      queryClient.invalidateQueries({
        queryKey: USER_MANAGEMENT_QUERY_KEYS.user(id),
      });
      queryClient.invalidateQueries({
        queryKey: USER_MANAGEMENT_QUERY_KEYS.userStats(),
      });
      toast.success("Status updated successfully");
    },
    onError: (error: any) => {
      toast.error(error?.message || "Failed to update status");
    },
  });
};
