import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { userManagementApi } from "@/api";
import {
  UserManagement,
  UserManagementResponse,
  UserFilters,
  UpdateUserRequest,
  Role,
  Permission,
  UserStats,
} from "@/api/types";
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

// Main hook for user management
export const useUserManagement = (filters?: UserFilters) => {
  return useQuery({
    queryKey: USER_MANAGEMENT_QUERY_KEYS.users(filters),
    queryFn: () => userManagementApi.getUsers(filters),
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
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

// Hook for user statistics
export const useUserStats = () => {
  return useQuery({
    queryKey: USER_MANAGEMENT_QUERY_KEYS.userStats(),
    queryFn: () => userManagementApi.getUserStats(),
    staleTime: 10 * 60 * 1000, // 10 minutes
  });
};

// Hook for user activity
export const useUserActivity = (userId: string, filters?: any) => {
  return useQuery({
    queryKey: USER_MANAGEMENT_QUERY_KEYS.userActivity(userId, filters),
    queryFn: () => userManagementApi.getUserActivity(userId, filters),
    enabled: !!userId,
    staleTime: 2 * 60 * 1000, // 2 minutes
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

// Role management mutations
export const useCreateRole = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: { name: string; description?: string }) =>
      userManagementApi.createRole(data),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: USER_MANAGEMENT_QUERY_KEYS.roles(),
      });
      toast.success("Role created successfully");
    },
    onError: (error: any) => {
      toast.error(error?.message || "Failed to create role");
    },
  });
};

export const useUpdateRole = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: number;
      data: { name?: string; description?: string };
    }) => userManagementApi.updateRole(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: USER_MANAGEMENT_QUERY_KEYS.roles(),
      });
      toast.success("Role updated successfully");
    },
    onError: (error: any) => {
      toast.error(error?.message || "Failed to update role");
    },
  });
};

export const useDeleteRole = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => userManagementApi.deleteRole(id),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: USER_MANAGEMENT_QUERY_KEYS.roles(),
      });
      toast.success("Role deleted successfully");
    },
    onError: (error: any) => {
      toast.error(error?.message || "Failed to delete role");
    },
  });
};

// Permission management mutations
export const useAssignPermissionsToRole = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      roleId,
      permissionIds,
    }: {
      roleId: number;
      permissionIds: number[];
    }) => userManagementApi.assignPermissionsToRole(roleId, permissionIds),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: USER_MANAGEMENT_QUERY_KEYS.roles(),
      });
      queryClient.invalidateQueries({
        queryKey: USER_MANAGEMENT_QUERY_KEYS.permissions(),
      });
      toast.success("Permissions assigned successfully");
    },
    onError: (error: any) => {
      toast.error(error?.message || "Failed to assign permissions");
    },
  });
};

export const useRemovePermissionsFromRole = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      roleId,
      permissionIds,
    }: {
      roleId: number;
      permissionIds: number[];
    }) => userManagementApi.removePermissionsFromRole(roleId, permissionIds),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: USER_MANAGEMENT_QUERY_KEYS.roles(),
      });
      queryClient.invalidateQueries({
        queryKey: USER_MANAGEMENT_QUERY_KEYS.permissions(),
      });
      toast.success("Permissions removed successfully");
    },
    onError: (error: any) => {
      toast.error(error?.message || "Failed to remove permissions");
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
