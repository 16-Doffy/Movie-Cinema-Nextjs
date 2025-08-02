import { useState, useEffect } from "react";
import { Search, Calendar, Filter, ArrowUpDown } from "lucide-react";

interface PromotionFiltersProps {
  searchTerm: string;
  onSearchChange: (value: string) => void;
  startDateFilter: string | null;
  onStartDateChange: (value: string | null) => void;
  endDateFilter: string | null;
  onEndDateChange: (value: string | null) => void;
  onResetFilters: () => void;
  isActive: boolean | null;
  onIsActiveChange: (value: boolean | null) => void;
  promotionType: number | null;
  onPromotionTypeChange: (value: number | null) => void;
  sortBy: string;
  onSortByChange: (value: string) => void;
  sortOrder: "ASC" | "DESC";
  onSortOrderChange: (value: "ASC" | "DESC") => void;
  exchangeTo: number | null;
  onExchangeToChange: (value: string) => void;
  exchangeFrom: number | null;
  onExchangeFromChange: (value: string) => void;
  exchange: number | null;
  onExchangeChange: (value: string) => void;
}

export default function PromotionFilters({
  searchTerm,
  onSearchChange,
  startDateFilter,
  onStartDateChange,
  endDateFilter,
  onEndDateChange,
  onResetFilters,
  isActive,
  onIsActiveChange,
  promotionType,
  onPromotionTypeChange,
  sortBy,
  onSortByChange,
  sortOrder,
  onSortOrderChange,
  exchangeTo,
  onExchangeToChange,
  exchangeFrom,
  onExchangeFromChange,
  exchange,
  onExchangeChange,
}: Readonly<PromotionFiltersProps>) {
  // Handle start date change
  const handleStartDateChange = (value: string) => {
    onStartDateChange(value || null);
  };

  // Handle end date change
  const handleEndDateChange = (value: string) => {
    onEndDateChange(value || null);
  };

  // Handle reset filters - set all parameters to null
  const handleResetFilters = () => {
    onSearchChange("");
    onStartDateChange(null);
    onEndDateChange(null);
    onIsActiveChange(null);
    onPromotionTypeChange(null);
    onSortByChange("promotion.start_time");
    onSortOrderChange("ASC");
    onExchangeToChange("");
    onExchangeFromChange("");
    onExchangeChange("");
    onResetFilters();
  };

  return (
    <div className="glass-effect rounded-xl p-6 animate-fade-in-up space-y-6">
      <div className="flex flex-col lg:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-5 h-5" />
          <input
            type="text"
            placeholder="Search promotions..."
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full pl-10 pr-4 py-3 bg-background/50 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50"
          />
        </div>

        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-muted-foreground" />
          {(() => {
            let isActiveValue: string;
            if (isActive === null) {
              isActiveValue = "all";
            } else if (isActive) {
              isActiveValue = "active";
            } else {
              isActiveValue = "inactive";
            }
            return (
              <select
                value={isActiveValue}
                onChange={(e) => {
                  const value = e.target.value;
                  onIsActiveChange(value === "all" ? null : value === "active");
                }}
                className="px-4 py-3 bg-background/50 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50 min-w-[120px]"
              >
                <option value="all">All Status</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            );
          })()}
        </div>

        <div className="flex items-center gap-2">
          <select
            value={promotionType === null ? "all" : promotionType}
            onChange={(e) => {
              const value = e.target.value;
              onPromotionTypeChange(value === "all" ? null : Number(value));
            }}
            className="px-4 py-3 bg-background/50 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50 min-w-[140px]"
          >
            <option value="all">All Types</option>
            <option value="1">Percentage</option>
            <option value="2">Amount</option>
          </select>
        </div>

        <div className="flex items-center gap-2">
          <ArrowUpDown className="w-4 h-4 text-muted-foreground" />
          <select
            value={sortBy}
            onChange={(e) => onSortByChange(e.target.value)}
            className="px-4 py-3 bg-background/50 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50 min-w-[140px]"
          >
            <option value="promotion.start_time">Start Time</option>
            <option value="promotion.end_time">End Time</option>
            <option value="promotion.title">Title</option>
            <option value="promotion.created_at">Created</option>
          </select>
          <button
            onClick={() =>
              onSortOrderChange(sortOrder === "ASC" ? "DESC" : "ASC")
            }
            className="px-3 py-3 bg-background/50 border border-border rounded-lg hover:bg-background/70 transition-colors"
            title={`Sort ${sortOrder === "ASC" ? "Descending" : "Ascending"}`}
          >
            {sortOrder === "ASC" ? "↑" : "↓"}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="space-y-2">
          <label className="block text-sm font-medium text-foreground flex items-center">
            <Calendar className="w-4 h-4 mr-2" />
            Start Date (From)
          </label>
          <input
            type="date"
            value={startDateFilter || ""}
            onChange={(e) => handleStartDateChange(e.target.value)}
            className="w-full px-3 py-2 bg-background/50 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50"
          />
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-foreground flex items-center">
            <Calendar className="w-4 h-4 mr-2" />
            End Date (To)
          </label>
          <input
            type="date"
            value={endDateFilter || ""}
            onChange={(e) => handleEndDateChange(e.target.value)}
            className="w-full px-3 py-2 bg-background/50 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50"
          />
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-foreground">
          From  Exchange
          </label>
          <input
            type="number"
            placeholder="From..."
            value={exchange ?? ""}
            onChange={(e) => onExchangeChange(e.target.value)}
            className="w-full px-3 py-2 bg-background/50 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50"
          />
        </div>

        {/* <div className="space-y-2">
          <label className="block text-sm font-medium text-foreground">
            Exchange From
          </label>
          <input
            type="number"
            placeholder="From Exchange point..."
            value={exchangeFrom ?? ""}
            onChange={(e) => onExchangeFromChange(e.target.value)}
            className="w-full px-3 py-2 bg-background/50 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50"
          />
        </div> */}

        <div className="space-y-2">
          <label className="block text-sm font-medium text-foreground">
           To Exchange 
          </label>
          <input
            type="number"
            placeholder="To ..."
            value={exchangeTo ?? ""}
            onChange={(e) => onExchangeToChange(e.target.value)}
            className="w-full px-3 py-2 bg-background/50 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50"
          />
        </div>
      </div>

      <div className="flex justify-end">
        <button
          onClick={handleResetFilters}
          className="glass-effect px-6 py-2 bg-secondary text-secondary-foreground rounded-lg hover:opacity-90 transition-all duration-300"
        >
          Reset Filters
        </button>
      </div>
    </div>
  );
}
