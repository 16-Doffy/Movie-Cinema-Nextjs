import { useState } from "react";
import { TicketFilter } from "@/api/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import {
  Search,
  Filter,
  X,
  Calendar,
  Sparkles,
  SlidersHorizontal,
  ChevronDown,
  ChevronUp,
  Minimize2,
  Maximize2,
} from "lucide-react";

interface TicketFiltersProps {
  filters: TicketFilter;
  onFiltersChange: (filters: TicketFilter) => void;
  onClearFilters: () => void;
}

export function TicketFilters({
  filters,
  onFiltersChange,
  onClearFilters,
}: TicketFiltersProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const handleFilterChange = (
    key: keyof TicketFilter,
    value: string | Date | undefined
  ) => {
    onFiltersChange({ ...filters, [key]: value });
  };

  const hasActiveFilters = Object.values(filters).some(
    (value) => value !== undefined && value !== "" && value !== null
  );

  const activeFilterCount = Object.values(filters).filter(
    (value) => value !== undefined && value !== "" && value !== null
  ).length;

  const toggleExpanded = () => {
    setIsExpanded(!isExpanded);
  };

  return (
    <Card className="overflow-hidden bg-gradient-to-br from-card via-card to-card/95 border border-border/50 hover:shadow-xl transition-all duration-500">
      <div className="bg-gradient-to-r from-primary/10 via-secondary/10 to-primary/10 p-6 border-b border-border/50">
        {/* Enhanced Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-xl bg-gradient-to-br from-primary/20 to-secondary/20 shadow-lg">
              <SlidersHorizontal className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h3 className="font-bold text-xl text-foreground flex items-center gap-2">
                Advanced Filters
                {activeFilterCount > 0 && (
                  <span className="inline-flex items-center justify-center w-6 h-6 text-xs font-bold text-white bg-primary rounded-full animate-pulse">
                    {activeFilterCount}
                  </span>
                )}
              </h3>
              <p className="text-sm text-muted-foreground">
                {hasActiveFilters
                  ? `${activeFilterCount} filter${
                      activeFilterCount !== 1 ? "s" : ""
                    } applied`
                  : "Search and filter tickets by multiple criteria"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {hasActiveFilters && (
              <Button
                variant="outline"
                size="sm"
                onClick={onClearFilters}
                aria-label="Clear all filters"
                className="bg-red-50 border-red-200 text-red-700 hover:bg-red-100 hover:border-red-300 transition-all duration-300 hover:scale-105"
              >
                <X className="h-4 w-4 mr-2" />
                Clear All
              </Button>
            )}

            {/* Minimize/Expand Button */}
            <Button
              variant="outline"
              size="sm"
              onClick={toggleExpanded}
              aria-label={isExpanded ? "Minimize filters" : "Expand filters"}
              aria-expanded={isExpanded}
              className="bg-blue-50 border-blue-200 text-blue-700 hover:bg-blue-100 hover:border-blue-300 transition-all duration-300 hover:scale-105"
              title={isExpanded ? "Minimize filters" : "Expand filters"}
            >
              {isExpanded ? (
                <>
                  <Minimize2 className="h-4 w-4 mr-2" />
                  Minimize
                </>
              ) : (
                <>
                  <Maximize2 className="h-4 w-4 mr-2" />
                  Expand
                </>
              )}
            </Button>
          </div>
        </div>

        {/* Compact Filter Summary when minimized */}
        {!isExpanded && hasActiveFilters && (
          <div className="mt-4 pt-4 border-t border-border/30">
            <div className="flex flex-wrap gap-2">
              {filters.status && (
                <div className="flex items-center gap-1 bg-gradient-to-r from-green-100 to-green-200 text-green-800 px-3 py-1 rounded-full text-xs font-medium border border-green-300">
                  <span>Status: {filters.status}</span>
                  <button
                    onClick={() => handleFilterChange("status", undefined)}
                    aria-label="Remove status filter"
                    className="ml-1 hover:bg-green-300 rounded-full p-0.5 transition-colors duration-200"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              )}

              {filters.searchTerm && (
                <div className="flex items-center gap-1 bg-gradient-to-r from-gray-100 to-gray-200 text-gray-800 px-3 py-1 rounded-full text-xs font-medium border border-gray-300">
                  <span>
                    Search: "{filters.searchTerm.substring(0, 10)}
                    {filters.searchTerm.length > 10 ? "..." : ""}"
                  </span>
                  <button
                    onClick={() => handleFilterChange("searchTerm", undefined)}
                    aria-label="Remove search filter"
                    className="ml-1 hover:bg-gray-300 rounded-full p-0.5 transition-colors duration-200"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              )}

              {(filters.dateFrom || filters.dateTo) && (
                <div className="flex items-center gap-1 bg-gradient-to-r from-orange-100 to-orange-200 text-orange-800 px-3 py-1 rounded-full text-xs font-medium border border-orange-300">
                  <span>Date Range</span>
                  <button
                    onClick={() => {
                      handleFilterChange("dateFrom", undefined);
                      handleFilterChange("dateTo", undefined);
                    }}
                    aria-label="Remove date range filter"
                    className="ml-1 hover:bg-orange-300 rounded-full p-0.5 transition-colors duration-200"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Expandable Filter Content */}
      <div
        className={`transition-all duration-500 ease-in-out ${
          isExpanded
            ? "max-h-[2000px] opacity-100"
            : "max-h-0 opacity-0 overflow-hidden"
        }`}
      >
        <div className="p-6 space-y-6">
          {/* Enhanced Search */}
          <div className="relative group">
            <div className="absolute inset-0 bg-gradient-to-r from-primary/20 to-secondary/20 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300 blur-sm" />
            <div className="relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground group-focus-within:text-primary transition-colors duration-300" />
              <Input
                id="ticket-search"
                placeholder="Search by movie title, ticket ID, seat number, theater name..."
                value={filters.searchTerm || ""}
                onChange={(e) =>
                  handleFilterChange("searchTerm", e.target.value)
                }
                aria-label="Search tickets by movie title, ticket ID, seat number, or theater name"
                className="pl-12 pr-4 py-3 text-base border-2 border-border/50 focus:border-primary/50 bg-background/50 backdrop-blur-sm transition-all duration-300 hover:border-primary/30"
              />
              {filters.searchTerm && (
                <button
                  onClick={() => handleFilterChange("searchTerm", undefined)}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 p-1 rounded-full hover:bg-muted transition-colors duration-200"
                >
                  <X className="h-4 w-4 text-muted-foreground hover:text-foreground" />
                </button>
              )}
            </div>
          </div>

          {/* Enhanced Filter Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Status Filter */}
            <div className="space-y-3 group">
              <label
                htmlFor="ticket-status-filter"
                className="text-sm font-semibold text-foreground flex items-center gap-2"
              >
                <div className="p-1.5 rounded-lg bg-gradient-to-br from-green-100 to-green-200">
                  <Sparkles className="h-4 w-4 text-green-600" />
                </div>
                Status
              </label>
              <div className="relative">
                <select
                  id="ticket-status-filter"
                  value={filters.status || ""}
                  onChange={(e) =>
                    handleFilterChange("status", e.target.value || undefined)
                  }
                  aria-label="Filter tickets by status"
                  className="w-full px-4 py-3 border-2 border-border/50 rounded-lg bg-background/50 backdrop-blur-sm text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50 transition-all duration-300 hover:border-primary/30 appearance-none cursor-pointer"
                >
                  <option value="">All Statuses</option>
                  <option value="valid">✅ Valid</option>
                  <option value="used">👥 Used</option>
                </select>
                <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                  <svg
                    className="h-4 w-4 text-muted-foreground"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M19 9l-7 7-7-7"
                    />
                  </svg>
                </div>
              </div>
            </div>

            {/* Date Range */}
            <div className="space-y-3 group">
              <label className="text-sm font-semibold text-foreground flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-gradient-to-br from-orange-100 to-orange-200">
                  <Calendar className="h-4 w-4 text-orange-600" />
                </div>
                Date Range
              </label>
              <div className="space-y-3">
                {/* From Date - Register Page Style */}
                <div className="space-y-2">
                  <label
                    htmlFor="dateFrom"
                    className="text-xs font-medium text-muted-foreground"
                  >
                    From Date
                  </label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none z-10" />
                    <input
                      id="dateFrom"
                      type="date"
                      value={
                        filters.dateFrom
                          ? filters.dateFrom.toISOString().split("T")[0]
                          : ""
                      }
                      onChange={(e) =>
                        handleFilterChange(
                          "dateFrom",
                          e.target.value ? new Date(e.target.value) : undefined
                        )
                      }
                      className="flex h-12 w-full rounded-xl border border-input glass-effect hover:glass-effect-strong pl-10 pr-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:glass-effect-strong transition-all duration-300 disabled:cursor-not-allowed disabled:opacity-50 shadow-sm hover:shadow-md focus:shadow-lg bg-card cursor-pointer [&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:inset-0 [&::-webkit-calendar-picker-indicator]:w-full [&::-webkit-calendar-picker-indicator]:h-full [&::-webkit-calendar-picker-indicator]:opacity-0 [&::-webkit-calendar-picker-indicator]:cursor-pointer"
                    />
                  </div>
                </div>

                {/* To Date - Register Page Style */}
                <div className="space-y-2">
                  <label
                    htmlFor="dateTo"
                    className="text-xs font-medium text-muted-foreground"
                  >
                    To Date
                  </label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none z-10" />
                    <input
                      id="dateTo"
                      type="date"
                      value={
                        filters.dateTo
                          ? filters.dateTo.toISOString().split("T")[0]
                          : ""
                      }
                      onChange={(e) =>
                        handleFilterChange(
                          "dateTo",
                          e.target.value ? new Date(e.target.value) : undefined
                        )
                      }
                      className="flex h-12 w-full rounded-xl border border-input glass-effect hover:glass-effect-strong pl-10 pr-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:glass-effect-strong transition-all duration-300 disabled:cursor-not-allowed disabled:opacity-50 shadow-sm hover:shadow-md focus:shadow-lg bg-card cursor-pointer [&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:inset-0 [&::-webkit-calendar-picker-indicator]:w-full [&::-webkit-calendar-picker-indicator]:h-full [&::-webkit-calendar-picker-indicator]:opacity-0 [&::-webkit-calendar-picker-indicator]:cursor-pointer"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Enhanced Active Filters Display */}
          {hasActiveFilters && (
            <div className="pt-6 border-t border-border/50">
              <div className="flex items-center gap-2 mb-4">
                <Filter className="h-4 w-4 text-primary" />
                <span className="text-sm font-semibold text-foreground">
                  Active Filters:
                </span>
              </div>
              <div className="flex flex-wrap gap-3">
                {filters.status && (
                  <div className="flex items-center gap-2 bg-gradient-to-r from-green-100 to-green-200 text-green-800 px-4 py-2 rounded-full text-sm font-medium border border-green-300 shadow-sm hover:shadow-md transition-all duration-300">
                    <span className="font-semibold">Status:</span>
                    <span>{filters.status}</span>
                    <button
                      onClick={() => handleFilterChange("status", undefined)}
                      aria-label="Remove status filter"
                      className="ml-1 hover:bg-green-300 rounded-full p-1 transition-colors duration-200"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                )}

                {filters.searchTerm && (
                  <div className="flex items-center gap-2 bg-gradient-to-r from-gray-100 to-gray-200 text-gray-800 px-4 py-2 rounded-full text-sm font-medium border border-gray-300 shadow-sm hover:shadow-md transition-all duration-300">
                    <span className="font-semibold">Search:</span>
                    <span className="max-w-32 truncate">
                      &quot;{filters.searchTerm}&quot;
                    </span>
                    <button
                      onClick={() =>
                        handleFilterChange("searchTerm", undefined)
                      }
                      aria-label="Remove search filter"
                      className="ml-1 hover:bg-gray-300 rounded-full p-1 transition-colors duration-200"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                )}

                {(filters.dateFrom || filters.dateTo) && (
                  <div className="flex items-center gap-2 bg-gradient-to-r from-orange-100 to-orange-200 text-orange-800 px-4 py-2 rounded-full text-sm font-medium border border-orange-300 shadow-sm hover:shadow-md transition-all duration-300">
                    <span className="font-semibold">Date:</span>
                    <span>
                      {filters.dateFrom?.toLocaleDateString()} -{" "}
                      {filters.dateTo?.toLocaleDateString() || "Present"}
                    </span>
                    <button
                      onClick={() => {
                        handleFilterChange("dateFrom", undefined);
                        handleFilterChange("dateTo", undefined);
                      }}
                      aria-label="Remove date range filter"
                      className="ml-1 hover:bg-orange-300 rounded-full p-1 transition-colors duration-200"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Quick Filter Presets */}
          <div className="pt-6 border-t border-border/50">
            <div className="flex items-center gap-2 mb-4">
              <Sparkles className="h-4 w-4 text-primary" />
              <span className="text-sm font-semibold text-foreground">
                Quick Filters:
              </span>
            </div>
            <div className="flex flex-wrap gap-3">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleFilterChange("status", "valid")}
                aria-label="Filter valid tickets"
                className="bg-green-50 border-green-200 text-green-700 hover:bg-green-100 hover:border-green-300 transition-all duration-300"
              >
                Valid Tickets
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleFilterChange("status", "used")}
                aria-label="Filter used tickets"
                className="bg-blue-50 border-blue-200 text-blue-700 hover:bg-blue-100 hover:border-blue-300 transition-all duration-300"
              >
                Used Tickets
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  const today = new Date();
                  const weekAgo = new Date(
                    today.getTime() - 7 * 24 * 60 * 60 * 1000
                  );
                  handleFilterChange("dateFrom", weekAgo);
                  handleFilterChange("dateTo", today);
                }}
                aria-label="Filter tickets from last 7 days"
                className="bg-purple-50 border-purple-200 text-purple-700 hover:bg-purple-100 hover:border-purple-300 transition-all duration-300"
              >
                Last 7 Days
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  const today = new Date();
                  const monthAgo = new Date(
                    today.getTime() - 30 * 24 * 60 * 60 * 1000
                  );
                  handleFilterChange("dateFrom", monthAgo);
                  handleFilterChange("dateTo", today);
                }}
                aria-label="Filter tickets from last 30 days"
                className="bg-indigo-50 border-indigo-200 text-indigo-700 hover:bg-indigo-100 hover:border-indigo-300 transition-all duration-300"
              >
                Last 30 Days
              </Button>
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
}
