"use client";

import { useState, useMemo, useCallback } from "react";
import {
  useUserManagement,
  useRoles,
} from "@/hooks/features/use-user-management";
import { UserFilters } from "@/api/types";
import UserManagementHeader from "@/components/admin/user-management/UserManagementHeader";
import UserManagementStats from "@/components/admin/user-management/UserManagementStats";
import UserManagementTable from "@/components/admin/user-management/UserManagementTable";
import UserManagementFilters from "@/components/admin/user-management/UserManagementFilters";
import UserManagementSkeleton from "@/components/admin/user-management/UserManagementSkeleton";

export default function UserManagementClient() {
  const [filters, setFilters] = useState<UserFilters>({
    page: 1,
    limit: 10,
    search: "",
    roleId: undefined,
    isActive: undefined,
    sortOrder: "desc",
  });
  const {
    data: usersData,
    isLoading: isLoadingUsers,
    error: usersError,
  } = useUserManagement(filters);
  const { data: roles, isLoading: isLoadingRoles } = useRoles();

  const { data: allUsersData, isLoading: isLoadingAllUsers } =
    useUserManagement({
      search: filters.search,
      roleId: filters.roleId,
      isActive: filters.isActive,
      limit: 1,
    });

  const userStats = useMemo(() => {
    if (!allUsersData?.users) return undefined;

    const allUsers = allUsersData.users;
    const activeUsers = allUsers.filter((u) => u.isActive).length;
    const inactiveUsers = allUsers.filter((u) => !u.isActive).length;

    return {
      totalUsers: allUsers.length,
      activeUsers: activeUsers,
      inactiveUsers: inactiveUsers,
      usersByRole: [
        {
          roleId: 1,
          roleName: "USER",
          count: allUsers.filter((u) => u.roleId === 1).length,
        },
        {
          roleId: 2,
          roleName: "EMPLOYEE",
          count: allUsers.filter((u) => u.roleId === 2).length,
        },
        {
          roleId: 3,
          roleName: "ADMIN",
          count: allUsers.filter((u) => u.roleId === 3).length,
        },
      ],
      recentActivity: [],
    };
  }, [allUsersData]);

  // State for exporting
  const [isExporting, setIsExporting] = useState(false);

  // Memoized computed values
  const users = useMemo(() => usersData?.users || [], [usersData]);
  const totalUsers = useMemo(() => usersData?.total || 0, [usersData]);
  const totalPages = useMemo(
    () => Math.ceil(totalUsers / (filters.limit || 20)),
    [totalUsers, filters.limit]
  );

  // Handler functions - memoized to prevent infinite loops
  const handleFilterChange = useCallback((newFilters: Partial<UserFilters>) => {
    setFilters((prev) => ({
      ...prev,
      ...newFilters,
      page: newFilters.page || 1,
    }));
  }, []);

  const handlePageChange = useCallback((page: number) => {
    setFilters((prev) => ({
      ...prev,
      page,
    }));
  }, []);

  const handleClearSearch = useCallback(() => {
    setFilters((prev) => ({
      ...prev,
      search: "",
      page: 1,
    }));
  }, []);

  if (isLoadingUsers && !usersData) {
    return <UserManagementSkeleton />;
  }

  if (usersError) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="text-center">
          <div className="text-red-500 text-xl mb-2">⚠️</div>
          <h3 className="text-lg font-semibold text-white mb-2">
            Error Loading Data
          </h3>
          <p className="text-gray-400">
            Unable to load user list. Please try again.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <UserManagementHeader
        totalUsers={totalUsers}
        filters={filters}
        isExporting={isExporting}
        onExportChange={setIsExporting}
      />
      <UserManagementStats
        stats={userStats}
        isLoading={isLoadingAllUsers}
        meta={usersData?.meta}
      />

      <UserManagementFilters
        filters={filters}
        roles={roles || []}
        isLoadingRoles={isLoadingRoles}
        onFilterChange={handleFilterChange}
      />
      <UserManagementTable
        users={users}
        roles={roles || []}
        isLoading={isLoadingUsers}
        totalUsers={totalUsers}
        currentPage={filters.page || 1}
        totalPages={totalPages}
        pageSize={filters.limit || 20}
        searchTerm={filters.search}
        onPageChange={handlePageChange}
        onSortChange={(sortBy: any, sortOrder: any) =>
          handleFilterChange({ sortBy, sortOrder })
        }
        onClearSearch={handleClearSearch}
      />
    </div>
  );
}
