import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Search,
  RotateCcw,
  X as XMarkIcon,
  Filter,
} from "lucide-react";

interface VersionFiltersProps {
  searchTerm: string;
  setSearchTerm: (term: string) => void;
  filterStatus: "all" | "active" | "deleted";
  setFilterStatus: (status: "all" | "active" | "deleted") => void;
  onResetFilters: () => void;
  onClearSearch: () => void;
  stats: {
    filtered: number;
  };
}

export function VersionFilters({
  searchTerm,
  setSearchTerm,
  filterStatus,
  setFilterStatus,
  onResetFilters,
  onClearSearch,
  stats,
}: VersionFiltersProps) {
  return (
    <Card className="glass-effect border-gray-700/50 backdrop-blur-xl shadow-xl shadow-gray-900/50 animate-slide-up animation-delay-200">
      <div className="p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-blue-500/20 rounded-lg">
            <Filter className="h-5 w-5 text-blue-400" />
          </div>
          <h4 className="text-blue-300 font-bold text-lg">
            Filter & Search
          </h4>
          <Badge
            variant="outline"
            className="bg-blue-500/10 text-blue-300 border-blue-500/30"
          >
            {stats.filtered} results
          </Badge>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Search Input */}
          <div className="lg:col-span-2">
            <div className="relative group">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400 group-focus-within:text-teal-400 transition-colors duration-300" />
              <input
                type="text"
                placeholder="Search versions by format or language..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-12 pr-12 py-3 glass-effect bg-gray-800/50 border border-gray-600/50 rounded-xl text-white placeholder-gray-400 focus:border-teal-500/70 focus:ring-2 focus:ring-teal-500/20 transition-all duration-300 text-lg"
              />
              {searchTerm && (
                <button
                  onClick={onClearSearch}
                  className="absolute right-4 top-1/2 transform -translate-y-1/2 p-1 text-gray-400 hover:text-white transition-colors duration-300 rounded-lg hover:bg-gray-600/50"
                >
                  <XMarkIcon className="h-5 w-5" />
                </button>
              )}
            </div>
          </div>

          {/* Filters and Actions */}
          <div className="flex gap-3">
            <select
              value={filterStatus}
              onChange={(e) =>
                setFilterStatus(
                  e.target.value as "all" | "active" | "deleted"
                )
              }
              className="flex-1 px-4 py-3 glass-effect bg-gray-800/50 border border-gray-600/50 rounded-xl text-white focus:border-teal-500/70 focus:ring-2 focus:ring-teal-500/20 transition-all duration-300"
            >
              <option value="all">All Status</option>
              <option value="active">Active Only</option>
              <option value="deleted">Archived Only</option>
            </select>

            <Button
              onClick={onResetFilters}
              variant="outline"
              className="glass-effect border-gray-600/50 text-gray-300 hover:bg-gray-700/50 hover:text-white hover:border-gray-500/70 transition-all duration-300 px-4 shadow-lg hover:shadow-xl"
            >
              <RotateCcw className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    </Card>
  );
} 