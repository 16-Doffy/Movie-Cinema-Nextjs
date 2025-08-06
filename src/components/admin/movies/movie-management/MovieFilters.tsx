"use client";

import { memo, useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Search,
  Filter,
  Grid3X3,
  List,
  ChevronDown,
  RotateCcw,
  Plus,
  X as XMarkIcon,
  Calendar,
  Globe,
  User,
  Tag,
  Monitor,
} from "lucide-react";
import { MovieFilters as MovieFiltersType } from "@/api/modules/movies";
import { Genre, Actor, Version } from "@/api/modules/movies";

interface MovieFiltersProps {
  searchTerm: string;
  onSearchChange: (value: string) => void;
  viewMode: "grid" | "list";
  onViewModeChange: (mode: "grid" | "list") => void;
  showFilters: boolean;
  onToggleFilters: () => void;
  onResetFilters: () => void;
  onCreateClick: () => void;
  filterStatus: "all" | "active" | "deleted";
  onFilterChange: (value: "all" | "active" | "deleted") => void;
  sortBy: "name" | "date" | "status";
  onSortChange: (value: "name" | "date" | "status") => void;
  sortOrder: "asc" | "desc";
  onSortOrderChange: (value: "asc" | "desc") => void;
  genres?: Genre[];
  actors?: Actor[];
  versions?: Version[];
  onApplyAdvancedFilters?: (filters: Partial<MovieFiltersType>) => void;
  currentFilters?: Partial<MovieFiltersType>;
}

export const MovieFilters = memo(
  ({
    searchTerm,
    onSearchChange,
    viewMode,
    onViewModeChange,
    showFilters,
    onToggleFilters,
    onResetFilters,
    onCreateClick,
    filterStatus,
    onFilterChange,
    sortBy,
    onSortChange,
    sortOrder,
    onSortOrderChange,
    genres = [],
    actors = [],
    versions = [],
    onApplyAdvancedFilters,
    currentFilters = {},
  }: MovieFiltersProps) => {
    const [fromDate, setFromDate] = useState(currentFilters.fromDate || "");
    const [toDate, setToDate] = useState(currentFilters.toDate || "");
    const [nation, setNation] = useState(currentFilters.nation || "");
    const [director, setDirector] = useState(currentFilters.director || "");
    const [selectedActorId, setSelectedActorId] = useState(
      currentFilters.actor_id || ""
    );
    const [selectedGenreId, setSelectedGenreId] = useState(
      currentFilters.gerne_id || ""
    );
    const [selectedVersionId, setSelectedVersionId] = useState(
      currentFilters.version_id || ""
    );

    // Update local states when currentFilters change
    useEffect(() => {
      setFromDate(currentFilters.fromDate || "");
      setToDate(currentFilters.toDate || "");
      setNation(currentFilters.nation || "");
      setDirector(currentFilters.director || "");
      setSelectedActorId(currentFilters.actor_id || "");
      setSelectedGenreId(currentFilters.gerne_id || "");
      setSelectedVersionId(currentFilters.version_id || "");
    }, [currentFilters]);

    const handleApplyAdvancedFilters = () => {
      if (onApplyAdvancedFilters) {
        const advancedFilters: Partial<MovieFiltersType> = {};

        if (fromDate) advancedFilters.fromDate = fromDate;
        if (toDate) advancedFilters.toDate = toDate;
        if (nation) advancedFilters.nation = nation;
        if (director) advancedFilters.director = director;
        if (selectedActorId) advancedFilters.actor_id = selectedActorId;
        if (selectedGenreId) advancedFilters.gerne_id = selectedGenreId;
        if (selectedVersionId) advancedFilters.version_id = selectedVersionId;

        onApplyAdvancedFilters(advancedFilters);
      }
    };

    const handleClearAdvancedFilters = () => {
      setFromDate("");
      setToDate("");
      setNation("");
      setDirector("");
      setSelectedActorId("");
      setSelectedGenreId("");
      setSelectedVersionId("");

      if (onApplyAdvancedFilters) {
        onApplyAdvancedFilters({
          fromDate: "",
          toDate: "",
          nation: "",
          director: "",
          actor_id: "",
          gerne_id: "",
          version_id: "",
        });
      }
    };

    const hasAdvancedFilters =
      fromDate ||
      toDate ||
      nation ||
      director ||
      selectedActorId ||
      selectedGenreId ||
      selectedVersionId;

    return (
      <Card className="glass-effect border mb-8 border-primary/20 shadow-xl shadow-primary/5 backdrop-blur-xl animate-fade-in animation-delay-400">
        <div className="p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-primary/20 rounded-lg">
              <Filter className="h-5 w-5 text-primary/80" />
            </div>
            <h4 className="text-primary font-bold text-lg">Filter & Search</h4>
          </div>

          {/* Main Controls Row */}
          <div className="flex flex-col lg:flex-row gap-4 mb-4">
            <div className="flex-1">
              <div className="relative group">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-primary transition-colors duration-300" />
                <input
                  type="text"
                  placeholder="Search movies by name, director, or nation..."
                  value={searchTerm}
                  onChange={(e) => onSearchChange(e.target.value)}
                  className="w-full pl-10 pr-12 py-3 glass-effect border border-border/50 rounded-xl text-foreground placeholder-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 hover:glass-effect-strong focus:glass-effect-strong transition-all duration-300"
                  aria-label="Search movies by name, director, or nation"
                  aria-describedby="search-help"
                  role="searchbox"
                  autoComplete="off"
                />
                {searchTerm && (
                  <button
                    onClick={() => onSearchChange("")}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 p-1 text-muted-foreground hover:text-primary transition-colors duration-300 hover:glass-effect rounded-full focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-background"
                    aria-label="Clear search"
                    title="Clear search"
                  >
                    <XMarkIcon className="h-4 w-4" />
                  </button>
                )}
                {/* Hidden help text for screen readers */}
                <div id="search-help" className="sr-only">
                  Search movies by name, director, or nation. Use the clear
                  button to reset your search.
                </div>
                {/* Search shimmer effect */}
                {searchTerm && (
                  <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-xl">
                    <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-r from-transparent via-primary/5 to-transparent animate-shimmer"></div>
                  </div>
                )}
              </div>
            </div>

            <div className="flex gap-3">
              {/* View Mode Toggle */}
              <div
                className="flex items-center gap-2 glass-effect border border-border/50 rounded-lg p-1"
                role="group"
                aria-label="View mode selection"
              >
                <Button
                  variant={viewMode === "grid" ? "default" : "ghost"}
                  size="sm"
                  onClick={() => onViewModeChange("grid")}
                  className={`transition-all duration-300 focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-background ${
                    viewMode === "grid"
                      ? "bg-gradient-to-r from-primary to-primary/80 text-primary-foreground shadow-lg"
                      : "text-muted-foreground hover:text-foreground hover:bg-primary/10"
                  }`}
                  aria-label="Grid view"
                  aria-pressed={viewMode === "grid"}
                  title="Grid view"
                >
                  <Grid3X3 className="h-4 w-4" />
                </Button>
                <Button
                  variant={viewMode === "list" ? "default" : "ghost"}
                  size="sm"
                  onClick={() => onViewModeChange("list")}
                  className={`transition-all duration-300 focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-background ${
                    viewMode === "list"
                      ? "bg-gradient-to-r from-primary to-primary/80 text-primary-foreground shadow-lg"
                      : "text-muted-foreground hover:text-foreground hover:bg-primary/10"
                  }`}
                  aria-label="List view"
                  aria-pressed={viewMode === "list"}
                  title="List view"
                >
                  <List className="h-4 w-4" />
                </Button>
              </div>

              {/* Advanced Filters Toggle */}
              <Button
                variant="ghost"
                size="sm"
                onClick={onToggleFilters}
                className={`text-muted-foreground hover:text-primary hover:bg-primary/10 transition-all duration-300 focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-background ${
                  hasAdvancedFilters ? "bg-primary/10 text-primary" : ""
                }`}
                aria-expanded={showFilters}
                aria-controls="advanced-filters"
                aria-label={`${showFilters ? "Hide" : "Show"} advanced filters`}
              >
                <Filter className="h-4 w-4 mr-2" />
                Filters
                {hasAdvancedFilters && (
                  <div className="ml-2 w-2 h-2 bg-primary rounded-full" />
                )}
                <ChevronDown
                  className={`h-4 w-4 ml-2 transition-transform duration-300 ${
                    showFilters ? "rotate-180" : ""
                  }`}
                  aria-hidden="true"
                />
              </Button>

              <Button
                onClick={onResetFilters}
                variant="outline"
                className="glass-effect border-border/50 text-muted-foreground hover:bg-primary/10 hover:border-primary/50 hover:text-primary hover:glass-effect-strong transition-all duration-300 hover:shadow-lg focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-background"
                aria-label="Reset all filters and search"
                title="Reset all filters and search"
              >
                <RotateCcw className="h-4 w-4 mr-2" />
                Reset
              </Button>

              <Button
                onClick={onCreateClick}
                className="bg-gradient-to-r from-primary to-primary/80 text-primary-foreground shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30 transition-all duration-300 hover:scale-105 focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-background"
                aria-label="Add new movie"
                title="Add new movie"
              >
                <Plus className="h-4 w-4 mr-2" />
                Add Movie
              </Button>
            </div>
          </div>

          {/* Advanced Filters Panel */}
          {showFilters && (
            <div
              id="advanced-filters"
              className="space-y-6 p-6 glass-effect rounded-xl border border-border/30 animate-fade-in"
              role="region"
              aria-label="Advanced filter options"
            >
              {/* Basic Filters Row */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className=" text-sm font-medium text-foreground mb-2">
                    Status Filter
                  </label>
                  <select
                    value={filterStatus}
                    onChange={(e) =>
                      onFilterChange(
                        e.target.value as "all" | "active" | "deleted"
                      )
                    }
                    className="w-full rounded-lg border border-border/50 glass-effect px-3 py-2 text-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 hover:glass-effect-strong transition-all duration-300"
                  >
                    <option value="all">All Movies</option>
                    <option value="active">Active Movies</option>
                    <option value="deleted">Deleted Movies</option>
                  </select>
                </div>

                <div>
                  <label className=" text-sm font-medium text-foreground mb-2">
                    Sort By
                  </label>
                  <select
                    value={sortBy}
                    onChange={(e) =>
                      onSortChange(e.target.value as "name" | "date" | "status")
                    }
                    className="w-full rounded-lg border border-border/50 glass-effect px-3 py-2 text-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 hover:glass-effect-strong transition-all duration-300"
                  >
                    <option value="name">Movie Name</option>
                    <option value="date">Release Date</option>
                    <option value="status">Status</option>
                  </select>
                </div>

                <div>
                  <label className=" text-sm font-medium text-foreground mb-2">
                    Sort Order
                  </label>
                  <select
                    value={sortOrder}
                    onChange={(e) =>
                      onSortOrderChange(e.target.value as "asc" | "desc")
                    }
                    className="w-full rounded-lg border border-border/50 glass-effect px-3 py-2 text-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 hover:glass-effect-strong transition-all duration-300"
                  >
                    <option value="asc">Ascending</option>
                    <option value="desc">Descending</option>
                  </select>
                </div>
              </div>

              {/* Date Range Filters */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className=" text-sm font-medium text-foreground mb-2 flex items-center gap-2">
                    <Calendar className="h-4 w-4" />
                    From Date
                  </label>
                  <input
                    type="date"
                    value={fromDate}
                    onChange={(e) => setFromDate(e.target.value)}
                    className="w-full rounded-lg border border-border/50 glass-effect px-3 py-2 text-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 hover:glass-effect-strong transition-all duration-300"
                  />
                </div>
                <div>
                  <label className=" text-sm font-medium text-foreground mb-2 flex items-center gap-2">
                    <Calendar className="h-4 w-4" />
                    To Date
                  </label>
                  <input
                    type="date"
                    value={toDate}
                    onChange={(e) => setToDate(e.target.value)}
                    className="w-full rounded-lg border border-border/50 glass-effect px-3 py-2 text-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 hover:glass-effect-strong transition-all duration-300"
                  />
                </div>
              </div>

              {/* Text-based Filters */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className=" text-sm font-medium text-foreground mb-2 flex items-center gap-2">
                    <Globe className="h-4 w-4" />
                    Nation
                  </label>
                  <input
                    type="text"
                    placeholder="Filter by nation..."
                    value={nation}
                    onChange={(e) => setNation(e.target.value)}
                    className="w-full rounded-lg border border-border/50 glass-effect px-3 py-2 text-foreground placeholder-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 hover:glass-effect-strong transition-all duration-300"
                  />
                </div>
                <div>
                  <label className=" text-sm font-medium text-foreground mb-2 flex items-center gap-2">
                    <User className="h-4 w-4" />
                    Director
                  </label>
                  <input
                    type="text"
                    placeholder="Filter by director..."
                    value={director}
                    onChange={(e) => setDirector(e.target.value)}
                    className="w-full rounded-lg border border-border/50 glass-effect px-3 py-2 text-foreground placeholder-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 hover:glass-effect-strong transition-all duration-300"
                  />
                </div>
              </div>

              {/* Entity-based Filters */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className=" text-sm font-medium text-foreground mb-2 flex items-center gap-2">
                    <User className="h-4 w-4" />
                    Actor
                  </label>
                  <select
                    value={selectedActorId}
                    onChange={(e) => setSelectedActorId(e.target.value)}
                    className="w-full rounded-lg border border-border/50 glass-effect px-3 py-2 text-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 hover:glass-effect-strong transition-all duration-300"
                  >
                    <option value="">All Actors</option>
                    {actors.map((actor) => (
                      <option key={actor.id} value={actor.id}>
                        {actor.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className=" text-sm font-medium text-foreground mb-2 flex items-center gap-2">
                    <Tag className="h-4 w-4" />
                    Genre
                  </label>
                  <select
                    value={selectedGenreId}
                    onChange={(e) => setSelectedGenreId(e.target.value)}
                    className="w-full rounded-lg border border-border/50 glass-effect px-3 py-2 text-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 hover:glass-effect-strong transition-all duration-300"
                  >
                    <option value="">All Genres</option>
                    {genres.map((genre) => (
                      <option key={genre.id} value={genre.id}>
                        {genre.genre_name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className=" text-sm font-medium text-foreground mb-2 flex items-center gap-2">
                    <Monitor className="h-4 w-4" />
                    Version
                  </label>
                  <select
                    value={selectedVersionId}
                    onChange={(e) => setSelectedVersionId(e.target.value)}
                    className="w-full rounded-lg border border-border/50 glass-effect px-3 py-2 text-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 hover:glass-effect-strong transition-all duration-300"
                  >
                    <option value="">All Versions</option>
                    {versions.map((version) => (
                      <option key={version.id} value={version.id}>
                        {version.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Filter Actions */}
              <div className="flex gap-3 pt-4 border-t border-border/30">
                <Button
                  onClick={handleApplyAdvancedFilters}
                  className="bg-gradient-to-r from-primary to-primary/80 text-primary-foreground shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30 transition-all duration-300 hover:scale-105 focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-background"
                >
                  Apply Filters
                </Button>
                <Button
                  onClick={handleClearAdvancedFilters}
                  variant="outline"
                  className="glass-effect border-border/50 text-muted-foreground hover:bg-primary/10 hover:border-primary/50 hover:text-primary hover:glass-effect-strong transition-all duration-300 hover:shadow-lg focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-background"
                >
                  Clear Advanced Filters
                </Button>
              </div>
            </div>
          )}
        </div>
      </Card>
    );
  }
);

MovieFilters.displayName = "MovieFilters";
