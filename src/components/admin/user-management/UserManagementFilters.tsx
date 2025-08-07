"use client";

import { Search, Filter, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { UserFilters, Role } from "@/api/types";
import { useDebounce } from "@/hooks";
import { useState, useEffect, useCallback, useRef } from "react";

interface UserManagementFiltersProps {
  filters: UserFilters;
  roles: Role[];
  isLoadingRoles: boolean;
  onFilterChange: (filters: Partial<UserFilters>) => void;
}

export default function UserManagementFilters({
  filters,
  roles,
  isLoadingRoles,
  onFilterChange,
}: UserManagementFiltersProps) {
  // Separate search input state from filter state for debouncing
  const [searchInput, setSearchInput] = useState(filters.search || "");
  const lastSearchRef = useRef<string>("");

  const debouncedSearch = useDebounce(searchInput, 500); // 500ms delay

  // Memoize the filter change callback to prevent infinite loops
  const handleDebouncedSearchChange = useCallback((search: string) => {
    // Only update if search actually changed
    if (lastSearchRef.current !== search) {
      lastSearchRef.current = search;
      onFilterChange({ search, page: 1 });
    }
  }, [onFilterChange]);

  // Update filters when debounced search changes
  useEffect(() => {
    handleDebouncedSearchChange(debouncedSearch);
  }, [debouncedSearch, handleDebouncedSearchChange]);

  // Update search input when filters change externally
  useEffect(() => {
    setSearchInput(filters.search || "");
  }, [filters.search]);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchInput(e.target.value);
  };

  const handleRoleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value;
    onFilterChange({
      roleId: value ? parseInt(value) : undefined,
      page: 1,
    });
  };

  const handleStatusChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value;
    onFilterChange({
      isActive: value === "" ? undefined : value === "true",
      page: 1,
    });
  };

  const handleSortChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const [sortBy, sortOrder] = e.target.value.split(":");
    onFilterChange({
      sortBy: sortBy as any,
      sortOrder: sortOrder as any,
      page: 1,
    });
  };

  const handleReset = () => {
    setSearchInput("");
    onFilterChange({
      search: "",
      roleId: undefined,
      isActive: undefined,
      sortOrder: "desc",
      page: 1,
    });
  };

  const hasActiveFilters =
    filters.search || filters.roleId || filters.isActive !== undefined;

  return (
    <div className="relative overflow-hidden rounded-2xl glass-effect border border-primary/30 shadow-lg shadow-primary/5 backdrop-blur-xl">
      <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-primary/5" />
      <div className="relative p-6">
        <div className="flex flex-col gap-4">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Filter className="w-5 h-5 text-primary" />
              <h3 className="text-lg font-semibold text-foreground">Filters</h3>
            </div>
            {hasActiveFilters && (
              <Button
                variant="ghost"
                size="sm"
                onClick={handleReset}
                className="text-muted-foreground hover:text-primary hover:bg-primary/10"
              >
                <RotateCcw className="w-4 h-4 mr-2" />
                Reset
              </Button>
            )}
          </div>

          {/* Filter Controls */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {/* Search */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">
                Search
              </label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input
                  type="text"
                  value={searchInput}
                  onChange={handleSearchChange}
                  placeholder="Name, email, username..."
                  className="w-full pl-10 pr-4 py-2 bg-background/50 border border-primary/30 rounded-lg text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all backdrop-blur-sm"
                />
              </div>
            </div>

            {/* Role Filter */}
            {/* <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">
                Role
              </label>
              <select
                value={filters.roleId || ""}
                onChange={handleRoleChange}
                disabled={isLoadingRoles}
                className="w-full px-4 py-2 bg-background/50 border border-primary/30 rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all disabled:opacity-50 backdrop-blur-sm"
              >
                <option value="">All roles</option>
                {roles.map((role) => (
                  <option key={role.id} value={role.id}>
                    {role.name}
                  </option>
                ))}
              </select>
            </div> */}

            {/* Status Filter */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">
                Status
              </label>
              <select
                value={
                  filters.isActive === undefined
                    ? ""
                    : filters.isActive.toString()
                }
                onChange={handleStatusChange}
                className="w-full px-4 py-2 bg-background/50 border border-primary/30 rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all backdrop-blur-sm"
              >
                <option value="">All statuses</option>
                <option value="true">Active</option>
                <option value="false">Inactive</option>
              </select>
            </div>

            {/* Sort Options */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">
                Sort by
              </label>
              <select
                value={`${filters.sortBy}:${filters.sortOrder}`}
                onChange={handleSortChange}
                className="w-full px-4 py-2 bg-background/50 border border-primary/30 rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all backdrop-blur-sm"
              >
                <option value="createdAt:desc">Newest first</option>
                <option value="createdAt:asc">Oldest first</option>
                <option value="email:asc">Email (A-Z)</option>
                <option value="email:desc">Email (Z-A)</option>
                <option value="fullName:asc">Name (A-Z)</option>
                <option value="fullName:desc">Name (Z-A)</option>
                <option value="score:desc">Score (High to Low)</option>
                <option value="score:asc">Score (Low to High)</option>
              </select>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
