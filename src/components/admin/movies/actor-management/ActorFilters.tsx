import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Search,
  RotateCcw,
  X as XMarkIcon,
  RefreshCw,
  Filter,
  TrendingUp,
  ChevronDown,
} from "lucide-react";

interface ActorFiltersProps {
  searchTerm: string;
  setSearchTerm: (term: string) => void;
  filterStatus: "all" | "active" | "deleted";
  setFilterStatus: (status: "all" | "active" | "deleted") => void;
  onResetFilters: () => void;
  onRefresh: () => void;
  stats: {
    total: number;
    filtered: number;
  };
}

export function ActorFilters({
  searchTerm,
  setSearchTerm,
  filterStatus,
  setFilterStatus,
  onResetFilters,
  onRefresh,
  stats,
}: ActorFiltersProps) {
  return (
    <Card className="glass-effect border border-orange-500/30 backdrop-blur-xl shadow-xl shadow-orange-500/10 rounded-2xl overflow-hidden animate-slide-up animation-delay-200">
      <div className="p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-3 rounded-xl bg-gradient-to-br from-orange-600/20 to-amber-700/20 border border-orange-500/30 shadow-lg">
            <Filter className="h-6 w-6 text-orange-400" />
          </div>
          <div>
            <h3 className="text-orange-300 font-bold text-xl">
              Advanced Filters
            </h3>
            <p className="text-orange-200/80 text-sm">
              Search and filter your actor database
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
          <div className="lg:col-span-2">
            <div className="relative group">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400 group-focus-within:text-orange-400 transition-colors duration-300" />
              <Input
                type="text"
                placeholder="Search by name, stage name, or nationality..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-12 glass-effect bg-gray-900/50 border-orange-500/30 text-white placeholder-gray-400 focus:border-orange-400 focus:ring-2 focus:ring-orange-500/30 transition-all duration-300 py-3 text-lg rounded-xl"
              />
              {searchTerm && (
                <Button
                  onClick={() => setSearchTerm("")}
                  variant="ghost"
                  size="sm"
                  className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-white"
                >
                  <XMarkIcon className="h-4 w-4" />
                </Button>
              )}
            </div>
          </div>

          <div className="relative">
            <select
              value={filterStatus}
              onChange={(e) =>
                setFilterStatus(
                  e.target.value as "all" | "active" | "deleted"
                )
              }
              className="w-full px-4 py-3 glass-effect bg-gray-900/50 border border-orange-500/30 rounded-xl text-white focus:border-orange-400 focus:ring-2 focus:ring-orange-500/30 transition-all duration-300 appearance-none text-lg font-medium"
            >
              <option value="all">All Status</option>
              <option value="active">Active Only</option>
              <option value="deleted">Archived Only</option>
            </select>
            <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-orange-400 pointer-events-none" />
          </div>

          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={onResetFilters}
              className="flex-1 glass-effect border-orange-500/50 text-orange-400 hover:bg-orange-500/20 hover:text-orange-300 hover:border-orange-400/70 transition-all duration-300 font-semibold"
            >
              <RotateCcw className="h-4 w-4 mr-2" />
              Reset
            </Button>
            <Button
              variant="outline"
              onClick={onRefresh}
              className="glass-effect border-emerald-500/50 text-emerald-400 hover:bg-emerald-500/20 hover:text-emerald-300 hover:border-emerald-400/70 transition-all duration-300"
            >
              <RefreshCw className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Enhanced Search Results Summary */}
        {(searchTerm || filterStatus !== "all") && (
          <div className="mt-4 p-4 glass-effect bg-gradient-to-r from-orange-500/10 to-amber-600/10 rounded-xl border border-orange-500/20">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <TrendingUp className="h-5 w-5 text-orange-400" />
                <span className="text-orange-300 font-medium">
                  Showing {stats.filtered} of {stats.total} actors
                </span>
              </div>
              {searchTerm && (
                <Badge
                  variant="outline"
                  className="bg-orange-500/15 text-orange-300 border-orange-500/30"
                >
                  Search: "{searchTerm}"
                </Badge>
              )}
            </div>
          </div>
        )}
      </div>
    </Card>
  );
} 