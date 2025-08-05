import { buildUrl, fetcher, handleApiError } from "../utils";
import {
  UserManagement,
  UserManagementResponse,
  UserFilters,
  UpdateUserRequest,
  Role,
  Permission,
} from "../types";

export const userManagementApi = {
  // User CRUD Operations
  getUsers: async (
    filters: UserFilters = {}
  ): Promise<(UserManagementResponse & { meta?: any }) | undefined> => {
    try {
      const queryParams = new URLSearchParams();
      if (filters.page) queryParams.append("page", String(filters.page));
      if (filters.limit) queryParams.append("take", String(filters.limit));
      if (filters.search) queryParams.append("search", filters.search);
      if (filters.roleId) queryParams.append("roleId", String(filters.roleId));
      if (filters.isActive !== undefined)
        queryParams.append("status", String(filters.isActive));
      if (filters.sortBy) {
        const backendSortBy =
          filters.sortBy === "fullName"
            ? "user.username"
            : filters.sortBy === "email"
            ? "user.email"
            : filters.sortBy === "score"
            ? "user.score"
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
      return {
        users: response.data.map((user: any) => ({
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

          score: user.score,
          roleId: user.role?.role_id,
          role: {
            id: user.role?.role_id,
            name: user.role?.role_name,
            description: undefined,
          },
          isActive: user.status,
          isDeleted: user.is_deleted,
        })),
        total: response.meta.total,
        page: response.meta.page,
        limit: response.meta.take,
        totalPages: response.meta.totalPages,
        meta: response.meta,
      };
    } catch (error) {
      handleApiError(error);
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
            : "/placeholder-movie.png",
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
      };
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
            : "/placeholder-movie.png",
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
      };
    } catch (error) {
      handleApiError(error);
    }
  },

  toggleUserStatus: async (id: string): Promise<UserManagement | undefined> => {
    try {
      const response = await fetcher(buildUrl(`/users/${id}`), {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
      });

      return {
        id: id,
        email: "",
        username: "",
        fullName: "",
        avatar: "/placeholder-movie.png",
        phone: undefined,
        dateOfBirth: undefined,
        gender: undefined,
        address: undefined,
        score: 0,
        roleId: 0,
        role: {
          id: 0,
          name: "",
          description: undefined,
        },
        isActive: response.status,
        isDeleted: false,
        lastLoginAt: undefined,
      };
    } catch (error) {
      handleApiError(error);
    }
  },

  getRoles: async (): Promise<Role[] | undefined> => {
    try {
      return [
        {
          id: 1,
          name: "USER",
          description: "Regular user with basic permissions",
        },
        {
          id: 2,
          name: "EMPLOYEE",
          description: "Employee with enhanced permissions",
        },
        {
          id: 3,
          name: "ADMIN",
          description: "Administrator with full permissions",
        },
      ];
    } catch (error) {
      handleApiError(error);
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
