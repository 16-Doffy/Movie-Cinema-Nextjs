import { buildUrl, fetcher, handleApiError } from "../utils";
import {
  UserManagement,
  UserManagementResponse,
  UserFilters,
  CreateUserRequest,
  UpdateUserRequest,
  Role,
  Permission,
  UserStats,
} from "../types";

export const userManagementApi = {
  // User CRUD Operations
  getUsers: async (
    filters: UserFilters = {}
  ): Promise<UserManagementResponse & { meta?: any } | undefined> => {
    try {
      const queryParams = new URLSearchParams();

      // Map frontend filters to backend parameters
      if (filters.page) queryParams.append("page", String(filters.page));
      if (filters.limit) queryParams.append("take", String(filters.limit));
      if (filters.search) queryParams.append("search", filters.search);
      if (filters.roleId) queryParams.append("roleId", String(filters.roleId));
      if (filters.isActive !== undefined)
        queryParams.append("status", String(filters.isActive));
      if (filters.sortBy) {
        // Map frontend sort fields to backend fields
        const backendSortBy =
          filters.sortBy === "fullName"
            ? "user.username"
            : filters.sortBy === "createdAt"
            ? "user.username"
            : filters.sortBy === "email"
            ? "user.email"
            : "user.username";
        queryParams.append("sortBy", backendSortBy);
      }
      if (filters.sortOrder) {
        queryParams.append("sortOrder", filters.sortOrder.toUpperCase());
      }

      const url = queryParams.toString()
        ? `${buildUrl("/users/admin")}?${queryParams.toString()}`
        : buildUrl("/users/admin");

      const response = await fetcher(url);

      // Check if response and response.data exist
      if (!response || !response.data) {
        return {
          users: [],
          total: 0,
          page: 1,
          limit: 10,
          totalPages: 0,
          meta: {},
        };
      }

      // Transform backend response to match frontend expectations
      return {
        users: response.data.map((user: any) => ({
          id: user.id,
          email: user.email,
          username: user.username,
          fullName: user.username, // Backend doesn't have fullName, use username
          avatar:
            user.avatar &&
            user.avatar !== "string" &&
            user.avatar.startsWith("http")
              ? user.avatar
              : "/placeholder-movie.png", // Safe fallback for avatar
          phone: undefined, // Not available in backend
          dateOfBirth: undefined, // Not available in backend
          gender: undefined, // Not available in backend
          address: undefined, // Not available in backend
          score: user.score,
          roleId: user.role?.role_id,
          role: {
            id: user.role?.role_id,
            name: user.role?.role_name,
            description: undefined,
          },
          isActive: user.status,
          isDeleted: user.is_deleted,
          lastLoginAt: undefined, // Not available in backend
          createdAt: new Date().toISOString(), // Not available in backend
          updatedAt: new Date().toISOString(), // Not available in backend
        })),
        total: response.meta.total,
        page: response.meta.page,
        limit: response.meta.take,
        totalPages: response.meta.totalPages,
        meta: response.meta, // <-- add meta here
      };
    } catch (error) {
      handleApiError(error);
      // Return empty data structure on error
      return {
        users: [],
        total: 0,
        page: 1,
        limit: 10,
        totalPages: 0,
        meta: {},
      };
    }
  },

  getUserById: async (id: string): Promise<UserManagement | undefined> => {
    try {
      const user = await fetcher(buildUrl(`/users/${id}`));

      // Transform backend response to match frontend expectations
      return {
        id: user.id,
        email: user.email,
        username: user.username,
        fullName: user.username,
        avatar:
          user.avatar &&
          user.avatar !== "string" &&
          user.avatar.startsWith("http")
            ? user.avatar
            : "/placeholder-movie.png", // Safe fallback for avatar
        phone: undefined,
        dateOfBirth: undefined,
        gender: undefined,
        address: undefined,
        score: user.score,
        roleId: user.role?.role_id,
        role: {
          id: user.role?.role_id,
          name: user.role?.role_name,
          description: undefined,
        },
        isActive: user.status,
        isDeleted: user.is_deleted,
        lastLoginAt: undefined,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
    } catch (error) {
      handleApiError(error);
    }
  },

  createUser: async (
    data: CreateUserRequest
  ): Promise<UserManagement | undefined> => {
    try {
      // Note: This endpoint may not exist in the backend yet
      // You'll need to create it or handle user creation through auth endpoints
      return await fetcher(buildUrl("/users"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: data.username,
          email: data.email,
          password: data.password,
          role_id: data.roleId,
        }),
      });
    } catch (error) {
      handleApiError(error);
    }
  },

  updateUser: async (
    id: string,
    data: UpdateUserRequest
  ): Promise<UserManagement | undefined> => {
    try {
      const updateData: any = {};

      // Only include fields that are provided
      if (data.username !== undefined) updateData.username = data.username;
      if (data.email !== undefined) updateData.email = data.email;
      if (data.isActive !== undefined) updateData.status = data.isActive;
      if (data.roleId !== undefined) updateData.role_id = data.roleId;

      const user = await fetcher(buildUrl(`/users/${id}`), {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updateData),
      });

      // Transform response
      return {
        id: user.id,
        email: user.email,
        username: user.username,
        fullName: user.username,
        avatar:
          user.avatar &&
          user.avatar !== "string" &&
          user.avatar.startsWith("http")
            ? user.avatar
            : "/placeholder-movie.png", // Safe fallback for avatar
        phone: undefined,
        dateOfBirth: undefined,
        gender: undefined,
        address: undefined,
        score: user.score,
        roleId: user.role?.role_id,
        role: {
          id: user.role?.role_id,
          name: user.role?.role_name,
          description: undefined,
        },
        isActive: user.status,
        isDeleted: user.is_deleted,
        lastLoginAt: undefined,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
    } catch (error) {
      handleApiError(error);
    }
  },

  deleteUser: async (id: string): Promise<{ message: string } | undefined> => {
    try {
      const response = await fetcher(buildUrl(`/users/${id}`), {
        method: "PATCH", // Backend uses PATCH for soft delete
      });
      return { message: response.msg || "User deleted successfully" };
    } catch (error) {
      handleApiError(error);
    }
  },

  toggleUserStatus: async (id: string): Promise<UserManagement | undefined> => {
    try {
      // Get current user to determine the opposite status
      const currentUser = await userManagementApi.getUserById(id);
      if (!currentUser) {
        throw new Error("User not found");
      }

      // Use the PATCH endpoint for partial update (status only)
      const user = await fetcher(buildUrl(`/users/${id}`), {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: !currentUser.isActive,
        }),
      });

      // Transform response
      return {
        id: user.id,
        email: user.email,
        username: user.username,
        fullName: user.username,
        avatar:
          user.avatar &&
          user.avatar !== "string" &&
          user.avatar.startsWith("http")
            ? user.avatar
            : "/placeholder-movie.png", // Safe fallback for avatar
        phone: undefined,
        dateOfBirth: undefined,
        gender: undefined,
        address: undefined,
        score: user.score,
        roleId: user.role?.role_id,
        role: {
          id: user.role?.role_id,
          name: user.role?.role_name,
          description: undefined,
        },
        isActive: user.status,
        isDeleted: user.is_deleted,
        lastLoginAt: undefined,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
    } catch (error) {
      handleApiError(error);
    }
  },

  resetUserPassword: async (
    id: string
  ): Promise<{ message: string; temporaryPassword?: string } | undefined> => {
    try {
      // This endpoint would need to be implemented in backend
      return await fetcher(buildUrl(`/users/${id}/reset-password`), {
        method: "POST",
      });
    } catch (error) {
      handleApiError(error);
    }
  },

  // Role Management - Using mock data since backend doesn't have dedicated role endpoints
  getRoles: async (): Promise<Role[] | undefined> => {
    try {
      // Return hardcoded roles based on the backend enum
      return [
        {
          id: 1,
          name: "USER",
          description: "Regular user with basic permissions",
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
        {
          id: 2,
          name: "EMPLOYEE",
          description: "Employee with enhanced permissions",
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
        {
          id: 3,
          name: "ADMIN",
          description: "Administrator with full permissions",
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      ];
    } catch (error) {
      handleApiError(error);
    }
  },

  createRole: async (data: {
    name: string;
    description?: string;
  }): Promise<Role | undefined> => {
    try {
      // This would need to be implemented in backend
      throw new Error("Role creation not implemented in backend yet");
    } catch (error) {
      handleApiError(error);
      return undefined;
    }
  },

  updateRole: async (
    id: number,
    data: { name?: string; description?: string }
  ): Promise<Role | undefined> => {
    try {
      // This would need to be implemented in backend
      throw new Error("Role update not implemented in backend yet");
    } catch (error) {
      handleApiError(error);
      return undefined;
    }
  },

  deleteRole: async (id: number): Promise<{ message: string } | undefined> => {
    try {
      // This would need to be implemented in backend
      throw new Error("Role deletion not implemented in backend yet");
    } catch (error) {
      handleApiError(error);
      return undefined;
    }
  },

  // Permission Management - Mock data
  getPermissions: async (): Promise<Permission[] | undefined> => {
    try {
      // Return mock permissions data
      return [];
    } catch (error) {
      handleApiError(error);
    }
  },

  assignPermissionsToRole: async (
    roleId: number,
    permissionIds: number[]
  ): Promise<{ message: string } | undefined> => {
    try {
      // This would need to be implemented in backend
      throw new Error("Permission assignment not implemented in backend yet");
    } catch (error) {
      handleApiError(error);
      return undefined;
    }
  },

  removePermissionsFromRole: async (
    roleId: number,
    permissionIds: number[]
  ): Promise<{ message: string } | undefined> => {
    try {
      // This would need to be implemented in backend
      throw new Error("Permission removal not implemented in backend yet");
    } catch (error) {
      handleApiError(error);
      return undefined;
    }
  },

  // User Statistics - Mock data since backend doesn't have stats endpoint
  getUserStats: async (): Promise<UserStats | undefined> => {
    try {
      // We could implement this by calling the users endpoint and calculating stats
      const usersResponse = await userManagementApi.getUsers({ limit: 100 });

      if (usersResponse && usersResponse.users) {
        const users = usersResponse.users;
        const activeUsers = users.filter((u) => u.isActive).length;
        const inactiveUsers = users.filter((u) => !u.isActive).length;

        return {
          totalUsers: users.length,
          activeUsers,
          inactiveUsers,
          newUsersThisMonth: 0, // Can't calculate without created_at
          usersByRole: [
            {
              roleId: 1,
              roleName: "USER",
              count: users.filter((u) => u.roleId === 1).length,
            },
            {
              roleId: 2,
              roleName: "EMPLOYEE",
              count: users.filter((u) => u.roleId === 2).length,
            },
            {
              roleId: 3,
              roleName: "ADMIN",
              count: users.filter((u) => u.roleId === 3).length,
            },
          ],
          recentActivity: [], // Not available in backend
        };
      }

      // Return default stats if no users data available
      return {
        totalUsers: 0,
        activeUsers: 0,
        inactiveUsers: 0,
        newUsersThisMonth: 0,
        usersByRole: [
          { roleId: 1, roleName: "USER", count: 0 },
          { roleId: 2, roleName: "EMPLOYEE", count: 0 },
          { roleId: 3, roleName: "ADMIN", count: 0 },
        ],
        recentActivity: [],
      };
    } catch (error) {
      handleApiError(error);
      // Return default stats on error
      return {
        totalUsers: 0,
        activeUsers: 0,
        inactiveUsers: 0,
        newUsersThisMonth: 0,
        usersByRole: [
          { roleId: 1, roleName: "USER", count: 0 },
          { roleId: 2, roleName: "EMPLOYEE", count: 0 },
          { roleId: 3, roleName: "ADMIN", count: 0 },
        ],
        recentActivity: [],
      };
    }
  },

  // Bulk Operations - Not implemented in backend yet
  bulkUpdateUsers: async (
    userIds: string[],
    updates: Partial<UpdateUserRequest>
  ): Promise<{ message: string; updatedCount: number } | undefined> => {
    try {
      // For now, update users one by one
      let updatedCount = 0;
      for (const userId of userIds) {
        try {
          await userManagementApi.updateUser(userId, updates);
          updatedCount++;
        } catch (error) {
          // Continue with other users even if one fails
        }
      }
      return { message: "Bulk update completed", updatedCount };
    } catch (error) {
      handleApiError(error);
      return undefined;
    }
  },

  bulkDeleteUsers: async (
    userIds: string[]
  ): Promise<{ message: string; deletedCount: number } | undefined> => {
    try {
      // For now, delete users one by one
      let deletedCount = 0;
      for (const userId of userIds) {
        try {
          await userManagementApi.deleteUser(userId);
          deletedCount++;
        } catch (error) {
          // Continue with other users even if one fails
        }
      }
      return { message: "Bulk delete completed", deletedCount };
    } catch (error) {
      handleApiError(error);
      return undefined;
    }
  },

  // User Activity - Not available in backend
  getUserActivity: async (
    userId: string,
    filters?: {
      dateFrom?: string;
      dateTo?: string;
      page?: number;
      limit?: number;
    }
  ): Promise<
    | {
        activities: Array<{
          id: string;
          action: string;
          details?: string;
          ipAddress?: string;
          userAgent?: string;
          createdAt: string;
        }>;
        total: number;
        page: number;
        limit: number;
      }
    | undefined
  > => {
    try {
      // Return empty activity for now since backend doesn't have this feature
      return {
        activities: [],
        total: 0,
        page: 1,
        limit: 10,
      };
    } catch (error) {
      handleApiError(error);
      return undefined;
    }
  },

  // Export Users - Not implemented in backend yet
  exportUsers: async (filters: UserFilters = {}): Promise<Blob | undefined> => {
    try {
      // For now, we can't export from backend, so we'll create a simple CSV
      const usersResponse = await userManagementApi.getUsers(filters);

      if (usersResponse) {
        const users = usersResponse.users;
        const csvHeaders = "ID,Email,Username,Role,Status,Score\n";
        const csvData = users
          .map(
            (user) =>
              `${user.id},${user.email},${user.username},${user.role.name},${
                user.isActive ? "Active" : "Inactive"
              },${user.score}`
          )
          .join("\n");

        const csvContent = csvHeaders + csvData;
        const blob = new Blob([csvContent], {
          type: "text/csv;charset=utf-8;",
        });
        return blob;
      }
    } catch (error) {
      handleApiError(error);
      return undefined;
    }
  },
};
