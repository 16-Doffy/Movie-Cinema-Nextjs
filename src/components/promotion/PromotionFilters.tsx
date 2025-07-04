import { Search, Calendar } from "lucide-react";

interface PromotionFiltersProps {
  searchTerm: string;
  onSearchChange: (value: string) => void;
  startDateFilter: string;
  onStartDateChange: (value: string) => void;
  endDateFilter: string;
  onEndDateChange: (value: string) => void;
  onResetFilters: () => void;
  showAllPromos: boolean;
  onShowAllPromosChange: (value: boolean) => void;
}

export default function PromotionFilters({
  searchTerm,
  onSearchChange,
  startDateFilter,
  onStartDateChange,
  endDateFilter,
  onEndDateChange,
  onResetFilters,
  showAllPromos,
  onShowAllPromosChange,
}: Readonly<PromotionFiltersProps>) {
  return (
    <div className="glass-effect rounded-xl p-6 animate-fade-in-up space-y-4">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        {/* Search Input */}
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

        {/* Show All Promotions Toggle */}
        <div className="flex items-center bg-background/30 rounded-lg border border-border/50 px-4 py-2">
          <button
            onClick={() => onShowAllPromosChange(!showAllPromos)}
            aria-label="Toggle Show All Promotions"
            aria-pressed={showAllPromos}
            className={` glass-effect mr-4 relative inline-flex items-center h-6 w-11 rounded-full transition-colors duration-200 ${
              showAllPromos ? "bg-primary" : "bg-muted"
            }`}
          >
            <span
              className={`inline-block w-4 h-4 transform transition-transform duration-200 bg-white rounded-full ${
                showAllPromos ? "translate-x-6" : "translate-x-1"
              }`}
            />
          </button>
          <div
            className=" flex-col sm:flex-row sm:items-center sm:space-x-3"
            id="show-all-promos-label"
          >
            <div className="text-sm font-medium text-foreground">
              Show All Promotions
            </div>
            <div className="text-xs text-muted-foreground">
              (Including expired and future promotions)
            </div>
          </div>
        </div>
      </div>

      {/* Date Range Filters */}
      {!showAllPromos && (
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <label
              htmlFor="start-date-filter"
              className="block text-sm font-medium text-foreground mb-2 flex items-center"
            >
              <Calendar className="w-4 h-4 mr-2" />
              Start Date (From)
            </label>
            <input
              id="start-date-filter"
              type="date"
              value={startDateFilter}
              onChange={(e) => onStartDateChange(e.target.value)}
              className="w-full px-4 py-3 bg-background/50 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
          </div>
          <div className="flex-1">
            <label
              htmlFor="end-date-filter"
              className="block text-sm font-medium text-foreground mb-2 flex items-center"
            >
              <Calendar className="w-4 h-4 mr-2" />
              End Date (To)
            </label>
            <input
              id="end-date-filter"
              type="date"
              value={endDateFilter}
              onChange={(e) => onEndDateChange(e.target.value)}
              className="w-full px-4 py-3 bg-background/50 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
          </div>
          <div className="flex items-end">
            <button
              onClick={onResetFilters}
              className="glass-effect px-4 py-3 bg-secondary text-secondary-foreground rounded-lg hover:opacity-90 transition-all duration-300 whitespace-nowrap"
            >
              Reset Filters
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
