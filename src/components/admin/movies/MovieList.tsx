"use client";

import React, { useState, useMemo, useCallback, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Alert from "@/components/ui/Alert";
import { Users, Tag, AlertTriangle, Film, Monitor } from "lucide-react";
import {
  Movie,
  Genre,
  Actor,
  Version,
  CreateMovieDto,
  UpdateMovieDto,
  MetadataResponse,
} from "@/api/modules/movies";
import { MovieForm } from "./MovieForm";
import { GenreManagement } from "./GenreManagement";
import { VersionManagement } from "./VersionManagement";
import { ActorManagement } from "./ActorManagement";
import { toDate } from "@/lib/utils";
import { Pagination } from "@/components/ui/pagination";
import {
  DeleteConfirmationModal,
  EmptyState,
  LoadingState,
  MovieGrid,
  MovieFilters,
} from "./movie-management";

class ErrorBoundary extends React.Component<
  { children: React.ReactNode; fallback?: React.ReactNode },
  { hasError: boolean; error?: Error }
> {
  constructor(props: {
    children: React.ReactNode;
    fallback?: React.ReactNode;
  }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    if (process.env.NODE_ENV === "development") {
      console.error(
        "MovieList Error Boundary caught an error:",
        error,
        errorInfo
      );
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        this.props.fallback || (
          <Card className="glass-effect border border-red-500/30 backdrop-blur-xl">
            <div className="p-8 text-center">
              <div className="flex flex-col items-center gap-4">
                <div className="p-4 bg-red-500/20 rounded-full">
                  <AlertTriangle className="h-8 w-8 text-red-400" />
                </div>
                <div className="space-y-2">
                  <h3 className="text-xl font-semibold text-foreground">
                    Something went wrong
                  </h3>
                  <p className="text-muted-foreground">
                    An error occurred while loading the movie list. Please
                    refresh the page.
                  </p>
                </div>
                <Button
                  onClick={() => window.location.reload()}
                  className="bg-red-600 hover:bg-red-700 text-white"
                >
                  Refresh Page
                </Button>
              </div>
            </div>
          </Card>
        )
      );
    }

    return this.props.children;
  }
}
interface MovieListProps {
  movies: Movie[];
  genres: Genre[];
  actors: Actor[];
  versions: Version[];
  metadata?: MetadataResponse;
  loading: boolean;
  metadataLoading?: boolean;
  error: string | null;
  onCreateMovie: (data: CreateMovieDto) => Promise<boolean>;
  onUpdateMovie: (id: number, data: UpdateMovieDto) => Promise<boolean>;
  onDeleteMovie: (id: number) => Promise<boolean>;
  onSoftDeleteMovie: (id: number) => Promise<boolean>;
  onRestoreMovie?: (id: number) => Promise<boolean>;
  onClearError: () => void;
  onGenresChange: (genres: Genre[]) => void;
  onActorsChange: (actors: Actor[]) => void;
  onVersionsChange: (versions: Version[]) => void;
  onRestoreGenre?: (id: number) => Promise<boolean>;
  onRestoreActor?: (id: number) => Promise<boolean>;
  onRestoreVersion?: (id: number) => Promise<boolean>;
  onCreateClick?: () => void;
  onEditClick?: (movie: Movie) => void;
  onActiveTabChange?: (tab: TabType) => void;
  // External create triggers for other tabs
  genreCreateTrigger?: boolean;
  actorCreateTrigger?: boolean;
  versionCreateTrigger?: boolean;
  onGenreCreateReset?: () => void;
  onActorCreateReset?: () => void;
  onVersionCreateReset?: () => void;
  currentPage?: number;
  itemsPerPage?: number;
  totalItems?: number;
  totalPages?: number;
  activeCount?: number;
  deletedCount?: number;
  onPageChange?: (page: number) => void;
  onItemsPerPageChange?: (itemsPerPage: number) => void;
  filters?: any;
  onApplyFilters?: (filters: any) => void;
  onClearFilters?: () => void;
  isUsingCachedData?: boolean;
  cachedPages?: number[];
}

type TabType = "movies" | "genres" | "versions" | "actors";

interface DeleteDialogState {
  movie: Movie;
  type: "soft" | "hard";
}

export function MovieList({
  movies,
  genres,
  actors,
  versions,
  metadata, // New: metadata for badge stats
  loading,
  metadataLoading = false, // New: metadata loading state
  error,
  onCreateMovie,
  onUpdateMovie,
  onDeleteMovie,
  onSoftDeleteMovie,
  onRestoreMovie,
  onClearError,
  onCreateClick,
  onEditClick,
  onActiveTabChange,
  genreCreateTrigger,
  actorCreateTrigger,
  versionCreateTrigger,
  onGenreCreateReset,
  onActorCreateReset,
  onVersionCreateReset,
  currentPage = 1,
  itemsPerPage = 12,
  totalItems = 0,
  totalPages = 0,
  deletedCount = 0,
  onPageChange,
  onItemsPerPageChange,
  onApplyFilters,
  onClearFilters,
}: MovieListProps) {
  const [activeTab, setActiveTab] = useState<TabType>("movies");
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState<
    "all" | "active" | "deleted"
  >("active");
  const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] =
    useState<DeleteDialogState | null>(null);

  // Enhanced state for better UX
  const [showFilters, setShowFilters] = useState(false);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [sortBy, setSortBy] = useState<"name" | "date" | "status">("name");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");

  // Helper function to handle tab changes
  const handleTabChange = useCallback(
    (newTab: TabType) => {
      setActiveTab(newTab);
      onActiveTabChange?.(newTab);
    },
    [onActiveTabChange]
  );

  // Helper function for status sorting
  const getMovieStatusPriority = useCallback((movie: Movie) => {
    if (movie.is_deleted) return 4;
    const now = new Date();
    const startDate = toDate(movie.from_date);
    const endDate = toDate(movie.to_date);

    if (!startDate || !endDate) return 3;
    if (now >= startDate && now <= endDate) return 1; // Now showing (highest priority)
    if (now < startDate) return 2; // Upcoming
    return 3; // Ended
  }, []);

  // Memoized filtered and sorted movies for performance
  const allFilteredMovies = useMemo(() => {
    // If we have server-side pagination props, use the movies as-is (already filtered by server)
    if (totalItems !== undefined && totalPages !== undefined) {
      return movies;
    }

    // Fallback to client-side filtering when no server pagination is provided
    const filtered = movies.filter((movie) => {
      const matchesSearch =
        movie.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        movie.director.toLowerCase().includes(searchTerm.toLowerCase());

      if (filterStatus === "active") return matchesSearch && !movie.is_deleted;
      if (filterStatus === "deleted") return matchesSearch && movie.is_deleted;
      return matchesSearch;
    });

    // Sort movies
    filtered.sort((a, b) => {
      let aValue: string | number;
      let bValue: string | number;

      switch (sortBy) {
        case "name":
          aValue = a.name.toLowerCase();
          bValue = b.name.toLowerCase();
          break;
        case "date":
          aValue = new Date(a.from_date).getTime();
          bValue = new Date(b.from_date).getTime();
          break;
        case "status":
          aValue = getMovieStatusPriority(a);
          bValue = getMovieStatusPriority(b);
          break;
        default:
          aValue = a.name.toLowerCase();
          bValue = b.name.toLowerCase();
      }

      if (aValue < bValue) return sortOrder === "asc" ? -1 : 1;
      if (aValue > bValue) return sortOrder === "asc" ? 1 : -1;
      return 0;
    });

    return filtered;
  }, [
    movies,
    searchTerm,
    filterStatus,
    sortBy,
    sortOrder,
    getMovieStatusPriority,
    totalItems,
    totalPages,
  ]);

  // Memoized statistics for performance
  const movieStats = useMemo(() => {
    const now = new Date();
    return {
      total: totalItems || allFilteredMovies.length,
      nowShowing: allFilteredMovies.filter((movie) => {
        const startDate = toDate(movie.from_date);
        const endDate = toDate(movie.to_date);
        return startDate && endDate && now >= startDate && now <= endDate;
      }).length,
      upcoming: allFilteredMovies.filter((movie) => {
        const startDate = toDate(movie.from_date);
        return startDate && now < startDate;
      }).length,
      deleted:
        deletedCount || movies.filter((movie) => movie.is_deleted).length,
    };
  }, [allFilteredMovies, movies, totalItems, deletedCount]);

  // Pagination logic - use props from hook if available, otherwise use local state
  const effectiveTotalItems = totalItems || allFilteredMovies.length;
  const effectiveTotalPages =
    totalPages || Math.ceil(effectiveTotalItems / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const filteredMovies =
    totalItems !== undefined
      ? movies
      : allFilteredMovies.slice(startIndex, endIndex);

  // Optimized handlers with useCallback for performance
  const handleSearchChange = useCallback(
    (value: string) => {
      setSearchTerm(value);
      // Use server-side filtering if available, otherwise reset to page 1
      if (onApplyFilters) {
        onApplyFilters({ search: value });
      } else {
        onPageChange?.(1);
      }
    },
    [onApplyFilters, onPageChange]
  );

  const handleFilterChange = useCallback(
    (value: "all" | "active" | "deleted") => {
      setFilterStatus(value);
      // Use server-side filtering if available, otherwise reset to page 1
      if (onApplyFilters) {
        const isDeleted =
          value === "deleted" ? true : value === "active" ? false : undefined;
        onApplyFilters({ is_deleted: isDeleted });
      } else {
        onPageChange?.(1);
      }
    },
    [onApplyFilters, onPageChange]
  );

  const handleSortChange = useCallback(
    (newSortBy: "name" | "date" | "status") => {
      if (newSortBy === sortBy) {
        setSortOrder(sortOrder === "asc" ? "desc" : "asc");
      } else {
        setSortBy(newSortBy);
        setSortOrder("asc");
      }
      // Use server-side filtering if available, otherwise reset to page 1
      if (onApplyFilters) {
        const sortByMapping = {
          name: "movie.name",
          date: "movie.from_date",
          status: "movie.is_deleted",
        };
        onApplyFilters({
          sortBy: sortByMapping[newSortBy],
          sortOrder: sortOrder === "asc" ? "ASC" : "DESC",
        });
      } else {
        onPageChange?.(1);
      }
    },
    [sortBy, sortOrder, onApplyFilters, onPageChange]
  );

  const handleResetFilters = useCallback(() => {
    setSearchTerm("");
    setFilterStatus("all");
    setSortBy("name");
    setSortOrder("asc");
    // Use server-side filtering if available, otherwise reset to page 1
    if (onClearFilters) {
      onClearFilters();
    } else {
      onPageChange?.(1);
    }
  }, [onClearFilters, onPageChange]);

  const handleCreateClick = useCallback(() => {
    if (onCreateClick) {
      onCreateClick();
    } else {
      setSelectedMovie(null);
      setShowForm(true);
    }
  }, [onCreateClick]);

  const handleEditClick = useCallback(
    (movie: Movie) => {
      if (onEditClick) {
        onEditClick(movie);
      } else {
        setSelectedMovie(movie);
        setShowForm(true);
      }
    },
    [onEditClick]
  );

  const handleFormSubmit = useCallback(
    async (data: CreateMovieDto | UpdateMovieDto) => {
      const success = selectedMovie
        ? await onUpdateMovie(selectedMovie.id, data as UpdateMovieDto)
        : await onCreateMovie(data as CreateMovieDto);

      if (success) {
        setShowForm(false);
        setSelectedMovie(null);
      }
      return success;
    },
    [selectedMovie, onUpdateMovie, onCreateMovie]
  );

  const handleDeleteClick = useCallback(
    (movie: Movie, type: "soft" | "hard") => {
      setShowDeleteDialog({ movie, type });
    },
    []
  );

  const confirmDelete = useCallback(async () => {
    if (!showDeleteDialog) return;

    const { movie, type } = showDeleteDialog;
    const success =
      type === "soft"
        ? await onSoftDeleteMovie(movie.id)
        : await onDeleteMovie(movie.id);

    if (success) {
      setShowDeleteDialog(null);
    }
  }, [showDeleteDialog, onSoftDeleteMovie, onDeleteMovie]);

  const handleRestoreClick = useCallback(
    async (movie: Movie) => {
      if (onRestoreMovie) {
        const success = await onRestoreMovie(movie.id);
        if (!success) {
          console.error("Failed to restore movie");
        }
      }
    },
    [onRestoreMovie]
  );

  // Add keyboard navigation for tabs
  const handleTabKeyDown = useCallback(
    (event: React.KeyboardEvent, tabId: TabType) => {
      const tabs = ["movies", "genres", "actors", "versions"] as TabType[];
      const currentIndex = tabs.indexOf(tabId);
      let nextIndex = currentIndex;

      switch (event.key) {
        case "ArrowRight":
          event.preventDefault();
          nextIndex = (currentIndex + 1) % tabs.length;
          handleTabChange(tabs[nextIndex]);
          break;
        case "ArrowLeft":
          event.preventDefault();
          nextIndex = currentIndex === 0 ? tabs.length - 1 : currentIndex - 1;
          handleTabChange(tabs[nextIndex]);
          break;
        case "Home":
          event.preventDefault();
          handleTabChange(tabs[0]);
          break;
        case "End":
          event.preventDefault();
          handleTabChange(tabs[tabs.length - 1]);
          break;
      }
    },
    [handleTabChange]
  );

  // Use metadata for optimized badge counts, fallback to filtered arrays
  const tabs = useMemo(
    () => [
      {
        id: "movies" as TabType,
        label: "Movies",
        icon: Film,
        description: "Manage movie catalog",
        activeCount:
          metadata?.movies?.active ??
          movies.filter((m) => !m.is_deleted).length,
        archivedCount:
          metadata?.movies?.deleted ??
          movies.filter((m) => m.is_deleted).length,
        loading: metadataLoading,
      },
      {
        id: "genres" as TabType,
        label: "Genres",
        icon: Tag,
        description: "Manage movie categories",
        activeCount:
          metadata?.genres?.active ??
          genres.filter((g) => !g.is_deleted).length,
        archivedCount:
          metadata?.genres?.deleted ??
          genres.filter((g) => g.is_deleted).length,
        loading: metadataLoading,
      },
      {
        id: "actors" as TabType,
        label: "Actors",
        icon: Users,
        description: "Manage movie actors",
        activeCount:
          metadata?.actors?.active ??
          actors.filter((a) => !a.is_deleted).length,
        archivedCount:
          metadata?.actors?.deleted ??
          actors.filter((a) => a.is_deleted).length,
        loading: metadataLoading,
      },
      {
        id: "versions" as TabType,
        label: "Versions",
        icon: Monitor,
        description: "Manage movie formats",
        activeCount:
          metadata?.versions?.active ??
          versions.filter((v) => !v.is_deleted).length,
        archivedCount:
          metadata?.versions?.deleted ??
          versions.filter((v) => v.is_deleted).length,
        loading: metadataLoading,
      },
    ],
    [metadata, metadataLoading, movies, genres, actors, versions]
  );

  useEffect(() => {
    // On mount, always show active movies by default
    setFilterStatus("active");
    if (onApplyFilters) {
      onApplyFilters({ is_deleted: false });
    }
  }, []);

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-background relative overflow-hidden">
        <div className="space-y-8 p-6 relative z-10">
          {/* Enhanced Header with Background Pattern */}
          <div className="relative overflow-hidden rounded-3xl glass-effect-ultra border border-primary/30 shadow-2xl shadow-primary/10 backdrop-blur-2xl animate-fade-in-up">
            <div className="absolute inset-0 bg-cinema-pattern opacity-[0.05] animate-bubble-shift transform group-hover:scale-110 transition-transform duration-700" />
            <div className="absolute inset-0 bg-gradient-to-br from-primary/15 via-transparent to-primary/8" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/10 via-transparent to-transparent" />
            {/* Subtle moving grid pattern */}
            <div
              className="absolute inset-0 opacity-[0.03]"
              style={{
                backgroundImage: `linear-gradient(90deg, currentColor 1px, transparent 1px), linear-gradient(currentColor 1px, transparent 1px)`,
                backgroundSize: "20px 20px",
                animation: "grid-move 20s linear infinite",
              }}
            />
            <div className="relative p-8 md:p-12 group">
              <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
                <div className="space-y-4">
                  <div className="flex items-center gap-4">
                    <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold bg-gradient-to-r from-foreground via-primary to-foreground bg-clip-text text-transparent tracking-tight animate-fade-in-up animation-delay-200 leading-tight pb-2 group-hover:scale-105 transition-transform duration-500">
                      Movie Management
                    </h1>
                  </div>
                  <p className="text-muted-foreground text-xl max-w-3xl leading-relaxed animate-fade-in-up animation-delay-400 group-hover:text-foreground/80 transition-colors duration-300">
                    Comprehensive movie management with genres, versions, and
                    all cinema details in one powerful dashboard
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Enhanced Tab Navigation with proper ARIA accessibility */}
          {/* <Card className="glass-effect-strong shadow-2xl p-6 shadow-primary/5 backdrop-blur-xl overflow-hidden animate-fade-in animation-delay-200"> */}
          <div
            className="flex border-b border-border/50"
            role="tablist"
            aria-label="Movie management sections"
            aria-orientation="horizontal"
          >
            {tabs.map((tab, index) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  id={`tab-${tab.id}`}
                  onClick={() => handleTabChange(tab.id)}
                  onKeyDown={(e) => handleTabKeyDown(e, tab.id)}
                  className={`flex-1 flex items-center gap-3 p-10 text-left transition-all duration-300 relative focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-background ${
                    isActive
                      ? "bg-gradient-to-r from-primary/15 via-primary/10 to-transparent text-foreground glass-effect-strong"
                      : "text-muted-foreground hover:text-foreground hover:bg-primary/5"
                  }`}
                  role="tab"
                  aria-selected={isActive}
                  aria-controls={`${tab.id}-panel`}
                  aria-describedby={`${tab.id}-desc`}
                  tabIndex={isActive ? 0 : -1}
                  type="button"
                >
                  <div
                    className={`p-2 rounded-lg transition-colors duration-300 ${
                      isActive ? "bg-primary/20" : "bg-accent/50"
                    }`}
                  >
                    <Icon
                      className={`h-5 w-5 transition-colors duration-300 ${
                        isActive ? "text-primary" : "text-muted-foreground"
                      }`}
                      aria-hidden="true"
                    />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold">{tab.label}</span>
                      <div className="flex gap-1">
                        <Badge
                          className={`text-xs font-medium border transition-colors duration-300 ${
                            isActive
                              ? "bg-green-500/20 text-green-600 border-green-500/30"
                              : "bg-muted/60 text-muted-foreground border-muted-foreground/20"
                          }`}
                          aria-label={`${
                            tab.loading ? "Loading" : tab.activeCount
                          } active ${tab.label.toLowerCase()}`}
                        >
                          {tab.loading ? (
                            <div className="w-3 h-3 border border-current border-t-transparent rounded-full animate-spin" />
                          ) : (
                            tab.activeCount
                          )}
                        </Badge>
                        {tab.archivedCount > 0 && (
                          <Badge
                            className={`text-xs font-medium border transition-colors duration-300 ${
                              isActive
                                ? "bg-orange-500/20 text-orange-600 border-orange-500/30"
                                : "bg-muted/60 text-muted-foreground border-muted-foreground/20"
                            }`}
                            aria-label={`${
                              tab.archivedCount
                            } archived ${tab.label.toLowerCase()}`}
                          >
                            {tab.archivedCount}
                          </Badge>
                        )}
                      </div>
                    </div>
                    <p
                      id={`${tab.id}-desc`}
                      className="text-sm text-muted-foreground"
                    >
                      {tab.description}
                    </p>
                  </div>
                  {/* Visual indicator for active tab */}
                  {isActive && (
                    <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary" />
                  )}
                </button>
              );
            })}
          </div>
          {/* </Card> */}

          {/* Error Alert */}
          {error && (
            <Alert
              variant="error"
              title="Error"
              message={error}
              onClose={onClearError}
            />
          )}

          {/* Enhanced Tab Panels with proper ARIA */}
          {activeTab === "movies" && (
            <div
              role="tabpanel"
              id="movies-panel"
              aria-labelledby="tab-movies"
              tabIndex={0}
              className="focus:outline-none"
            >
              {/* Movies Content */}
              {showForm ? (
                <MovieForm
                  isOpen={true}
                  onClose={() => {
                    setShowForm(false);
                    setSelectedMovie(null);
                  }}
                  movie={selectedMovie}
                  genres={genres.filter((g) => !g.is_deleted)}
                  actors={actors}
                  versions={versions.filter((v) => !v.is_deleted)}
                  onSubmit={handleFormSubmit}
                  loading={loading}
                />
              ) : (
                <>
                  {/* Enhanced Movie Filters and Controls */}
                  <MovieFilters
                    searchTerm={searchTerm}
                    onSearchChange={handleSearchChange}
                    viewMode={viewMode}
                    onViewModeChange={setViewMode}
                    showFilters={showFilters}
                    onToggleFilters={() => setShowFilters(!showFilters)}
                    onResetFilters={handleResetFilters}
                    onCreateClick={handleCreateClick}
                    filterStatus={filterStatus}
                    onFilterChange={handleFilterChange}
                    sortBy={sortBy}
                    onSortChange={handleSortChange}
                    sortOrder={sortOrder}
                    onSortOrderChange={setSortOrder}
                  />

                  {/* Enhanced Movie Grid */}
                  {loading ? (
                    <LoadingState />
                  ) : allFilteredMovies.length === 0 ? (
                    <EmptyState
                      searchTerm={searchTerm}
                      filterStatus={filterStatus}
                      onClearSearch={() => handleSearchChange("")}
                    />
                  ) : (
                    <MovieGrid
                      movies={filteredMovies}
                      viewMode={viewMode}
                      onEditClick={handleEditClick}
                      onDeleteClick={handleDeleteClick}
                      onRestoreClick={handleRestoreClick}
                    />
                  )}

                  {/* Enhanced Pagination */}
                  {!loading &&
                    allFilteredMovies.length > 0 &&
                    effectiveTotalPages > 1 && (
                      <Card className="glass-effect border border-primary/20 backdrop-blur-xl shadow-xl shadow-primary/5 animate-fade-in mt-3">
                        <div className="p-3">
                          <Pagination
                            currentPage={currentPage}
                            totalPages={effectiveTotalPages}
                            totalItems={effectiveTotalItems}
                            itemsPerPage={itemsPerPage}
                            onPageChange={onPageChange || (() => {})}
                            onItemsPerPageChange={
                              onItemsPerPageChange || (() => {})
                            }
                            showItemsPerPage={true}
                            itemsPerPageOptions={[6, 12, 24, 48]}
                          />
                        </div>
                      </Card>
                    )}
                </>
              )}
            </div>
          )}

          {/* Genre Management Tab Panel */}
          {activeTab === "genres" && (
            <div
              role="tabpanel"
              id="genres-panel"
              aria-labelledby="tab-genres"
              tabIndex={0}
              className="focus:outline-none"
            >
              <GenreManagement
                initialGenres={genres}
                initialStats={{
                  total: metadata?.genres?.total || genres.length,
                  active:
                    metadata?.genres?.active ||
                    genres.filter((g) => !g.is_deleted).length,
                  deleted:
                    metadata?.genres?.deleted ||
                    genres.filter((g) => g.is_deleted).length,
                }}
                externalCreateTrigger={genreCreateTrigger}
                onCreateTriggerReset={onGenreCreateReset}
              />
            </div>
          )}

          {/* Actor Management Tab Panel */}
          {activeTab === "actors" && (
            <div
              role="tabpanel"
              id="actors-panel"
              aria-labelledby="tab-actors"
              tabIndex={0}
              className="focus:outline-none"
            >
              <ActorManagement
                initialActors={actors}
                initialStats={{
                  total: metadata?.actors?.total || actors.length,
                  active:
                    metadata?.actors?.active ||
                    actors.filter((a) => !a.is_deleted).length,
                  deleted:
                    metadata?.actors?.deleted ||
                    actors.filter((a) => a.is_deleted).length,
                }}
                externalCreateTrigger={actorCreateTrigger}
                onCreateTriggerReset={onActorCreateReset}
              />
            </div>
          )}

          {/* Version Management Tab Panel */}
          {activeTab === "versions" && (
            <div
              role="tabpanel"
              id="versions-panel"
              aria-labelledby="tab-versions"
              tabIndex={0}
              className="focus:outline-none"
            >
              <VersionManagement
                initialVersions={versions}
                initialStats={{
                  total: metadata?.versions?.total || versions.length,
                  active:
                    metadata?.versions?.active ||
                    versions.filter((v) => !v.is_deleted).length,
                  deleted:
                    metadata?.versions?.deleted ||
                    versions.filter((v) => v.is_deleted).length,
                }}
                externalCreateTrigger={versionCreateTrigger}
                onCreateTriggerReset={onVersionCreateReset}
              />
            </div>
          )}

          {/* Delete Confirmation Modal */}
          <DeleteConfirmationModal
            showDeleteDialog={showDeleteDialog}
            onCancel={() => setShowDeleteDialog(null)}
            onConfirm={confirmDelete}
          />
        </div>
      </div>
    </ErrorBoundary>
  );
}
