"use client";

import { useState, useMemo, useCallback, useEffect, useRef } from "react";
import { useSearchParams, useRouter, usePathname } from "next/navigation";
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
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const isInitialized = useRef(false);
  const lastFiltersRef = useRef<UserFilters | undefined>(undefined);

  // Initialize filters from URL parameters
  const [filters, setFilters] = useState<UserFilters>(() => {
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");
    const search = searchParams.get("search") || "";
    const roleId = searchParams.get("roleId") ? parseInt(searchParams.get("roleId")!) : undefined;
    const isActive = searchParams.get("isActive") ? searchParams.get("isActive") === "true" : undefined;
    const sortOrder = (searchParams.get("sortOrder") || "desc") as "desc" | "asc";

    const initialFilters = {
      page,
      limit,
      search,
      roleId,
      isActive,
      sortOrder,
    };

    console.log("Initializing filters from URL:", initialFilters);
    return initialFilters;
  });

  // Update URL when filters change
  const updateURL = useCallback((newFilters: UserFilters) => {
    // Prevent infinite loop by checking if filters actually changed
    if (JSON.stringify(lastFiltersRef.current) === JSON.stringify(newFilters)) {
      return;
    }
    
    lastFiltersRef.current = newFilters;
    console.log("Updating URL with filters:", newFilters);
    
    const params = new URLSearchParams();
    
    if (newFilters.page && newFilters.page > 1) {
      params.set("page", newFilters.page.toString());
    }
    if (newFilters.limit && newFilters.limit !== 10) {
      params.set("limit", newFilters.limit.toString());
    }
    if (newFilters.search) {
      params.set("search", newFilters.search);
    }
    if (newFilters.roleId) {
      params.set("roleId", newFilters.roleId.toString());
    }
    if (newFilters.isActive !== undefined) {
      params.set("isActive", newFilters.isActive.toString());
    }
    if (newFilters.sortOrder && newFilters.sortOrder !== "desc") {
      params.set("sortOrder", newFilters.sortOrder);
    }

    const newURL = params.toString() ? `${pathname}?${params.toString()}` : pathname;
    router.replace(newURL, { scroll: false });
  }, [pathname, router]);

  // Update URL whenever filters change (but not during initialization)
  useEffect(() => {
    if (isInitialized.current) {
      updateURL(filters);
    } else {
      isInitialized.current = true;
    }
  }, [filters, updateURL]);

  // Debug: Log current filters
  console.log("Current filters:", filters);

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
    console.log("handleFilterChange called with:", newFilters);
    setFilters((prev) => {
      const updated = {
        ...prev,
        ...newFilters,
        page: newFilters.page || 1,
      };
      console.log("Updated filters:", updated);
      return updated;
    });
  }, []);

  const handlePageChange = useCallback((page: number) => {
    console.log("Page change to:", page);
    setFilters((prev) => {
      const updated = {
        ...prev,
        page,
      };
      console.log("Updated filters after page change:", updated);
      return updated;
    });
  }, []);

  const handleClearSearch = useCallback(() => {
    console.log("Clearing search");
    setFilters((prev) => {
      const updated = {
        ...prev,
        search: "",
        page: 1,
      };
      console.log("Updated filters after clear search:", updated);
      return updated;
    });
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
