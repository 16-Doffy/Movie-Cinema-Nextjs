"use client";

import React, { useState, useMemo, useCallback, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Alert from "@/components/ui/Alert";
import {
  Edit,
  Trash2,
  Plus,
  Search,
  Calendar,
  Clock,
  Users,
  Tag,
  AlertTriangle,
  RotateCcw,
  X as XMarkIcon,
  Film,
  Monitor,
  Filter,
  Grid3X3,
  List,
  ChevronDown,
} from "lucide-react";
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
import { formatDate, toDate } from "@/lib/utils";
import { Pagination } from "@/components/ui/pagination";
import Image from "next/image";
import { staggeredAnimations } from "@/utils/animationUtils";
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

interface OptimizedImageProps {
  src: string;
  alt: string;
  fill?: boolean;
  sizes?: string;
  className?: string;
  onLoadError?: () => void;
  fallbackComponent?: React.ReactNode;
}

const OptimizedImage: React.FC<OptimizedImageProps> = ({
  src,
  alt,
  fill = false,
  sizes,
  className,
  onLoadError,
  fallbackComponent,
}) => {
  const [imageError, setImageError] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [retryCount, setRetryCount] = useState(0);
  const maxRetries = 2;

  const handleError = useCallback(() => {
    if (retryCount < maxRetries) {
      setRetryCount((prev) => prev + 1);
      setIsLoading(true);
      // Small delay before retry
      setTimeout(() => {
        setIsLoading(false);
      }, 1000);
    } else {
      setImageError(true);
      setIsLoading(false);
      onLoadError?.();

      // Log error for debugging in development
      if (process.env.NODE_ENV === "development") {
        console.warn(
          `Failed to load image after ${maxRetries} retries: ${src}`
        );
      }
    }
  }, [src, onLoadError, retryCount, maxRetries]);

  const handleLoad = useCallback(() => {
    setIsLoading(false);
    setImageError(false);
    setRetryCount(0);
  }, []);

  // Reset states when src changes
  useEffect(() => {
    setImageError(false);
    setIsLoading(true);
    setRetryCount(0);
  }, [src]);

  if (imageError) {
    return (
      fallbackComponent || (
        <div
          className="w-full h-full bg-muted flex items-center justify-center"
          role="img"
          aria-label={`Failed to load image: ${alt}`}
        >
          <Film className="h-6 w-6 text-muted-foreground" />
        </div>
      )
    );
  }

  return (
    <>
      <Image
        src={src}
        alt={alt}
        fill={fill}
        sizes={sizes}
        className={className}
        onError={handleError}
        onLoad={handleLoad}
        loading="lazy"
        quality={75}
        placeholder="blur"
        blurDataURL="data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzIwIiBoZWlnaHQ9IjMyMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIiB2ZXJzaW9uPSIxLjEiLz4="
        priority={false}
      />
      {isLoading && (
        <div
          className="absolute inset-0 bg-muted animate-pulse flex items-center justify-center"
          aria-hidden="true"
        >
          <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      )}
    </>
  );
};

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
  onGenresChange,
  onActorsChange,
  onVersionsChange,
  onRestoreGenre,
  onRestoreActor,
  onRestoreVersion,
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
    setSelectedMovie(null);
    setShowForm(true);
  }, []);

  const handleEditClick = useCallback((movie: Movie) => {
    setSelectedMovie(movie);
    setShowForm(true);
  }, []);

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

  const getStatusBadge = (movie: Movie) => {
    if (movie.is_deleted) {
      return (
        <Badge className="bg-gray-600/90 text-white border-gray-500 hover:bg-gray-600">
          Deleted
        </Badge>
      );
    }

    const now = new Date();
    const startDate = toDate(movie.from_date);
    const endDate = toDate(movie.to_date);

    // Handle invalid dates gracefully
    if (!startDate || !endDate) {
      return (
        <Badge className="bg-gray-600/90 text-white border-gray-500 hover:bg-gray-600">
          Unknown
        </Badge>
      );
    }

    if (now < startDate) {
      return (
        <Badge className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white border-blue-500 hover:from-blue-700 hover:to-indigo-700">
          Upcoming
        </Badge>
      );
    } else if (now >= startDate && now <= endDate) {
      return (
        <Badge className="bg-gradient-to-r from-emerald-600 to-green-600 text-white border-emerald-500 hover:from-emerald-700 hover:to-green-700">
          Now Showing
        </Badge>
      );
    } else {
      return (
        <Badge className="bg-gradient-to-r from-slate-600 to-gray-600 text-white border-slate-500 hover:from-slate-700 hover:to-gray-700">
          Ended
        </Badge>
      );
    }
  };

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
          setActiveTab(tabs[nextIndex]);
          break;
        case "ArrowLeft":
          event.preventDefault();
          nextIndex = currentIndex === 0 ? tabs.length - 1 : currentIndex - 1;
          setActiveTab(tabs[nextIndex]);
          break;
        case "Home":
          event.preventDefault();
          setActiveTab(tabs[0]);
          break;
        case "End":
          event.preventDefault();
          setActiveTab(tabs[tabs.length - 1]);
          break;
      }
    },
    []
  );

  // Use metadata for optimized badge counts, fallback to filtered arrays
  const tabs = useMemo(
    () => [
      {
        id: "movies" as TabType,
        label: "Movies",
        icon: Film,
        description: "Manage movie catalog",
        count:
          metadata?.movies?.active ??
          movies.filter((m) => !m.is_deleted).length,
        loading: metadataLoading,
      },
      {
        id: "genres" as TabType,
        label: "Genres",
        icon: Tag,
        description: "Manage movie categories",
        count:
          metadata?.genres?.active ??
          genres.filter((g) => !g.is_deleted).length,
        loading: metadataLoading,
      },
      {
        id: "actors" as TabType,
        label: "Actors",
        icon: Users,
        description: "Manage movie actors",
        count:
          metadata?.actors?.active ??
          actors.filter((a) => !a.is_deleted).length,
        loading: metadataLoading,
      },
      {
        id: "versions" as TabType,
        label: "Versions",
        icon: Monitor,
        description: "Manage movie formats",
        count:
          metadata?.versions?.active ??
          versions.filter((v) => !v.is_deleted).length,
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
          <Card className="glass-effect-strong shadow-2xl shadow-primary/5 backdrop-blur-xl overflow-hidden animate-fade-in animation-delay-200">
            <div className="bg-gradient-to-r from-primary/5 via-transparent to-primary/5">
              <div
                className="flex"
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
                      onClick={() => setActiveTab(tab.id)}
                      onKeyDown={(e) => handleTabKeyDown(e, tab.id)}
                      className={`flex-1 flex items-center gap-3 px-6 py-4 text-left transition-all duration-300 relative focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-background ${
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
                          <Badge
                            className={`text-xs font-medium border transition-colors duration-300 ${
                              isActive
                                ? "bg-primary/20 text-primary border-primary/30"
                                : "bg-muted/60 text-muted-foreground border-muted-foreground/20"
                            }`}
                            aria-label={`${
                              tab.loading ? "Loading" : tab.count
                            } ${tab.label.toLowerCase()}`}
                          >
                            {tab.loading ? (
                              <div className="w-3 h-3 border border-current border-t-transparent rounded-full animate-spin" />
                            ) : (
                              tab.count
                            )}
                          </Badge>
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
            </div>
          </Card>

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
                  <Card className="glass-effect border mb-8 border-primary/20 shadow-xl shadow-primary/5 backdrop-blur-xl animate-fade-in animation-delay-400">
                    <div className="p-6">
                      <h2 className="text-2xl font-bold mb-6 text-foreground">
                        Movie Collection
                      </h2>
                      {/* Main Controls Row */}
                      <div className="flex flex-col lg:flex-row gap-4 mb-4">
                        <div className="flex-1">
                          <div className="relative group">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-primary transition-colors duration-300" />
                            <input
                              type="text"
                              placeholder="Search movies by name or director..."
                              value={searchTerm}
                              onChange={(e) =>
                                handleSearchChange(e.target.value)
                              }
                              className="w-full pl-10 pr-12 py-3 glass-effect border border-border/50 rounded-xl text-foreground placeholder-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 hover:glass-effect-strong focus:glass-effect-strong transition-all duration-300"
                              aria-label="Search movies by name or director"
                              aria-describedby="search-help"
                              role="searchbox"
                              autoComplete="off"
                            />
                            {searchTerm && (
                              <button
                                onClick={() => handleSearchChange("")}
                                className="absolute right-3 top-1/2 transform -translate-y-1/2 p-1 text-muted-foreground hover:text-primary transition-colors duration-300 hover:glass-effect rounded-full focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-background"
                                aria-label="Clear search"
                                title="Clear search"
                              >
                                <XMarkIcon className="h-4 w-4" />
                              </button>
                            )}
                            {/* Hidden help text for screen readers */}
                            <div id="search-help" className="sr-only">
                              Search movies by name or director. Use the clear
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
                              variant={
                                viewMode === "grid" ? "default" : "ghost"
                              }
                              size="sm"
                              onClick={() => setViewMode("grid")}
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
                              variant={
                                viewMode === "list" ? "default" : "ghost"
                              }
                              size="sm"
                              onClick={() => setViewMode("list")}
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
                            onClick={() => setShowFilters(!showFilters)}
                            className="text-muted-foreground hover:text-primary hover:bg-primary/10 transition-all duration-300 focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-background"
                            aria-expanded={showFilters}
                            aria-controls="advanced-filters"
                            aria-label={`${
                              showFilters ? "Hide" : "Show"
                            } advanced filters`}
                          >
                            <Filter className="h-4 w-4 mr-2" />
                            Filters
                            <ChevronDown
                              className={`h-4 w-4 ml-2 transition-transform duration-300 ${
                                showFilters ? "rotate-180" : ""
                              }`}
                              aria-hidden="true"
                            />
                          </Button>

                          <Button
                            onClick={handleResetFilters}
                            variant="outline"
                            className="glass-effect border-border/50 text-muted-foreground hover:bg-primary/10 hover:border-primary/50 hover:text-primary hover:glass-effect-strong transition-all duration-300 hover:shadow-lg focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-background"
                            aria-label="Reset all filters and search"
                            title="Reset all filters and search"
                          >
                            <RotateCcw className="h-4 w-4 mr-2" />
                            Reset
                          </Button>

                          <Button
                            onClick={handleCreateClick}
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
                          className="grid grid-cols-1 md:grid-cols-3 gap-4 p-6 glass-effect rounded-xl border border-border/30 animate-fade-in"
                          role="region"
                          aria-label="Advanced filter options"
                        >
                          <div>
                            <label className="block text-sm font-medium text-foreground mb-2">
                              Status Filter
                            </label>
                            <select
                              value={filterStatus}
                              onChange={(e) =>
                                handleFilterChange(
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
                            <label className="block text-sm font-medium text-foreground mb-2">
                              Sort By
                            </label>
                            <select
                              value={sortBy}
                              onChange={(e) =>
                                handleSortChange(
                                  e.target.value as "name" | "date" | "status"
                                )
                              }
                              className="w-full rounded-lg border border-border/50 glass-effect px-3 py-2 text-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 hover:glass-effect-strong transition-all duration-300"
                            >
                              <option value="name">Movie Name</option>
                              <option value="date">Release Date</option>
                              <option value="status">Status</option>
                            </select>
                          </div>

                          <div>
                            <label className="block text-sm font-medium text-foreground mb-2">
                              Sort Order
                            </label>
                            <select
                              value={sortOrder}
                              onChange={(e) =>
                                setSortOrder(e.target.value as "asc" | "desc")
                              }
                              className="w-full rounded-lg border border-border/50 glass-effect px-3 py-2 text-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 hover:glass-effect-strong transition-all duration-300"
                            >
                              <option value="asc">Ascending</option>
                              <option value="desc">Descending</option>
                            </select>
                          </div>
                        </div>
                      )}
                    </div>
                  </Card>

                  {/* Enhanced Movie Grid */}
                  {loading ? (
                    <section
                      aria-label="Loading movies"
                      role="region"
                      className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 animate-fade-in"
                    >
                      {[...Array(12)].map((_, i) => (
                        <Card
                          key={i}
                          className="glass-effect border border-border/30 backdrop-blur-sm hover:glass-effect-strong transition-all duration-300 overflow-hidden"
                          style={staggeredAnimations.pulse(i, 50)}
                        >
                          <div className="aspect-[2/3] relative bg-gradient-to-br from-gray-700/50 to-gray-800/50 shimmer-effect"></div>
                          <div className="p-2 space-y-2">
                            <div className="h-4 bg-gradient-to-r from-gray-600/50 to-gray-700/50 rounded shimmer-effect"></div>
                            <div className="h-3 bg-gradient-to-r from-gray-700/50 to-gray-800/50 rounded w-3/4 shimmer-effect"></div>
                            <div className="h-3 bg-gradient-to-r from-gray-700/50 to-gray-800/50 rounded w-1/2 shimmer-effect"></div>
                            <div className="flex gap-1 pt-1">
                              <div className="h-6 bg-gradient-to-r from-gray-600/50 to-gray-700/50 rounded flex-1 shimmer-effect"></div>
                              <div className="h-6 bg-gradient-to-r from-gray-700/50 to-gray-800/50 rounded w-8 shimmer-effect"></div>
                            </div>
                          </div>
                        </Card>
                      ))}
                    </section>
                  ) : allFilteredMovies.length === 0 ? (
                    <Card className="glass-effect-ultra border border-primary/20 shadow-2xl shadow-primary/10 backdrop-blur-2xl relative overflow-hidden animate-fade-in">
                      <div className="absolute inset-0 bg-cinema-pattern opacity-[0.03] animate-bubble-shift" />
                      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-primary/10" />
                      <div className="relative p-12 text-center">
                        <div className="flex flex-col items-center gap-6">
                          <div className="relative">
                            <div className="p-6 bg-gradient-to-br from-primary/20 to-primary/10 rounded-full glass-effect-strong">
                              <Film className="h-12 w-12 text-primary" style={staggeredAnimations.pulse(0)} />
                            </div>
                            <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-transparent rounded-full animate-ping" />
                          </div>
                          <div className="space-y-4">
                            <h3 className="text-2xl font-bold text-foreground">
                              {searchTerm ? "No Movies Found" : "No Movies Yet"}
                            </h3>
                            <p className="text-muted-foreground text-lg max-w-md leading-relaxed">
                              {searchTerm
                                ? `No movies match your search for "${searchTerm}". Try adjusting your search terms or filters.`
                                : filterStatus === "deleted"
                                ? "No deleted movies found. All movies are currently active."
                                : "Start building your movie catalog by adding your first movie."}
                            </p>
                            <div className="flex flex-col sm:flex-row gap-3 justify-center pt-4">
                              {searchTerm && (
                                <Button
                                  onClick={() => handleSearchChange("")}
                                  variant="outline"
                                  className="glass-effect border-border/50 text-muted-foreground hover:bg-primary/10 hover:border-primary/50 hover:text-primary hover:glass-effect-strong transition-all duration-300"
                                >
                                  <RotateCcw className="h-4 w-4 mr-2" />
                                  Clear Search
                                </Button>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    </Card>
                  ) : (
                    <section
                      className={`grid gap-4 animate-fade-in transition-all duration-300 ${
                        viewMode === "grid"
                          ? "grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6"
                          : "grid-cols-1"
                      }`}
                      aria-label={`Movies displayed in ${viewMode} view`}
                      role="region"
                    >
                      {filteredMovies.map((movie, index) =>
                        viewMode === "grid" ? (
                          // Grid View Card
                          <Card
                            key={movie.id}
                            className={`glass-effect border backdrop-blur-xl hover:glass-effect-strong transition-all duration-300 group overflow-hidden relative ${
                              movie.is_deleted
                                ? "border-gray-500/30 hover:border-gray-400/50 hover:shadow-xl hover:shadow-gray-500/10"
                                : "border-primary/20 hover:border-primary/40 hover:shadow-xl hover:shadow-primary/10"
                            } hover:scale-105 hover-lift`}
                            style={staggeredAnimations.fadeIn(index, 50)}
                          >
                            {/* Gradient overlay for depth */}
                            <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-primary/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>

                            {/* Movie Poster - Takes up most of the card space */}
                            <div className="relative bg-gradient-to-br from-gray-900/50 to-gray-800/50">
                              <div className="aspect-[2/3] relative">
                                {movie.thumbnail ? (
                                  <OptimizedImage
                                    src={movie.thumbnail}
                                    alt={movie.name}
                                    fill
                                    sizes="(max-width: 640px) 50vw, (max-width: 768px) 33vw, (max-width: 1024px) 25vw, (max-width: 1280px) 20vw, 16vw"
                                    className={`object-cover group-hover:scale-105 transition-all duration-300 ${
                                      movie.is_deleted
                                        ? "grayscale opacity-70"
                                        : ""
                                    }`}
                                    onLoadError={() => {
                                      // Handle load error if needed
                                    }}
                                    fallbackComponent={
                                      <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-900/80 to-gray-800/80">
                                        <Film className="h-8 w-8 text-primary" />
                                      </div>
                                    }
                                  />
                                ) : null}

                                {/* Enhanced Fallback placeholder */}
                                <div
                                  className={`w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-900/80 to-gray-800/80 ${
                                    movie.thumbnail ? "hidden" : "flex"
                                  } ${
                                    movie.is_deleted
                                      ? "grayscale opacity-70"
                                      : ""
                                  }`}
                                  style={{
                                    display: movie.thumbnail ? "none" : "flex",
                                  }}
                                >
                                  <div className="text-center p-4">
                                    <div className="p-3 bg-primary/20 rounded-full mx-auto mb-3 glass-effect">
                                      <Film className="h-8 w-8 text-primary" />
                                    </div>
                                    <div className="text-xs text-gray-400 font-medium">
                                      No Poster
                                    </div>
                                    <div className="text-xs text-gray-500 mt-1 line-clamp-2">
                                      {movie.name}
                                    </div>
                                  </div>
                                </div>

                                {/* Status Badge - Top Left */}
                                <div className="absolute top-2 left-2 z-10">
                                  {getStatusBadge(movie)}
                                </div>

                                {/* Duration Badge - Top Right */}
                                <div className="absolute top-2 right-2 z-10">
                                  <div className="flex items-center gap-1 bg-black/70 backdrop-blur-sm rounded-lg px-2 py-1">
                                    <Clock className="h-3 w-3 text-gray-300" />
                                    <span className="text-xs text-gray-300 font-medium">
                                      {movie.duration}m
                                    </span>
                                  </div>
                                </div>

                                {/* Hover overlay with quick actions */}
                                <div className="absolute inset-0 bg-black/60 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-all duration-300 flex items-center justify-center">
                                  <div className="flex gap-2">
                                    <Button
                                      size="sm"
                                      onClick={() => handleEditClick(movie)}
                                      className="bg-blue-600/90 hover:bg-blue-500 text-white border-blue-500/50 shadow-lg backdrop-blur-sm"
                                      aria-label={`Edit movie: ${movie.name}`}
                                      title={`Edit movie: ${movie.name}`}
                                    >
                                      <Edit className="h-4 w-4" />
                                    </Button>
                                    {movie.is_deleted ? (
                                      <>
                                        <Button
                                          size="sm"
                                          onClick={() =>
                                            handleRestoreClick(movie)
                                          }
                                          className="bg-green-600/90 hover:bg-green-500 text-white border-green-500/50 shadow-lg backdrop-blur-sm"
                                          aria-label={`Restore movie: ${movie.name}`}
                                          title={`Restore movie: ${movie.name}`}
                                        >
                                          <RotateCcw className="h-4 w-4" />
                                        </Button>
                                        <Button
                                          size="sm"
                                          onClick={() =>
                                            handleDeleteClick(movie, "hard")
                                          }
                                          className="bg-red-600/90 hover:bg-red-500 border-red-500/50 text-white shadow-lg backdrop-blur-sm"
                                          aria-label={`Permanently delete movie: ${movie.name}`}
                                          title={`Permanently delete movie: ${movie.name}`}
                                        >
                                          <Trash2 className="h-4 w-4" />
                                        </Button>
                                      </>
                                    ) : (
                                      <Button
                                        size="sm"
                                        onClick={() =>
                                          handleDeleteClick(movie, "soft")
                                        }
                                        className="bg-amber-600/90 hover:bg-amber-500 border-amber-500/50 text-white shadow-lg backdrop-blur-sm"
                                        aria-label={`Archive movie: ${movie.name}`}
                                        title={`Archive movie: ${movie.name}`}
                                      >
                                        <Trash2 className="h-4 w-4" />
                                      </Button>
                                    )}
                                  </div>
                                </div>
                              </div>
                            </div>

                            {/* Enhanced Movie Info Section */}
                            <div className="p-3 space-y-2 relative z-10">
                              {/* Movie Title */}
                              <h3
                                className={`font-semibold text-sm leading-tight line-clamp-2 group-hover:text-primary transition-colors duration-300 ${
                                  movie.is_deleted
                                    ? "text-gray-400"
                                    : "text-foreground"
                                }`}
                                title={movie.name}
                              >
                                {movie.name}
                              </h3>

                              {/* Director */}
                              <p
                                className={`text-xs ${
                                  movie.is_deleted
                                    ? "text-gray-500"
                                    : "text-muted-foreground"
                                }`}
                                title={movie.director}
                              >
                                {movie.director}
                              </p>

                              {/* Date Range */}
                              <div
                                className={`flex items-center gap-1 text-xs ${
                                  movie.is_deleted
                                    ? "text-gray-500"
                                    : "text-muted-foreground"
                                }`}
                              >
                                <Calendar className="h-3 w-3 flex-shrink-0" />
                                <span className="truncate text-xs">
                                  {formatDate(movie.from_date)} -{" "}
                                  {formatDate(movie.to_date)}
                                </span>
                              </div>

                              {/* Genres - Show only 1-2 */}
                              {movie.gernes && movie.gernes.length > 0 && (
                                <div className="flex flex-wrap gap-1">
                                  {movie.gernes.slice(0, 2).map((genre) => (
                                    <Badge
                                      key={genre.id}
                                      className={`text-xs px-1.5 py-0.5 ${
                                        movie.is_deleted
                                          ? "bg-gray-600/20 text-gray-400 border-gray-500/30"
                                          : `${
                                              [
                                                "bg-violet-600/20 text-violet-300 border-violet-500/30",
                                                "bg-cyan-600/20 text-cyan-300 border-cyan-500/30",
                                                "bg-teal-600/20 text-teal-300 border-teal-500/30",
                                                "bg-emerald-600/20 text-emerald-300 border-emerald-500/30",
                                                "bg-amber-600/20 text-amber-300 border-amber-500/30",
                                                "bg-orange-600/20 text-orange-300 border-orange-500/30",
                                              ][genre.id % 6]
                                            }`
                                      }`}
                                    >
                                      {genre.genre_name}
                                    </Badge>
                                  ))}
                                  {movie.gernes.length > 2 && (
                                    <Badge className="bg-gray-600/20 text-gray-400 border-gray-500/30 text-xs px-1.5 py-0.5">
                                      +{movie.gernes.length - 2}
                                    </Badge>
                                  )}
                                </div>
                              )}

                              {/* Age Limit */}
                              {movie.limited_age && (
                                <Badge
                                  className={`text-xs w-fit ${
                                    movie.is_deleted
                                      ? "bg-gray-600/90 text-white border-gray-500"
                                      : "bg-gradient-to-r from-rose-600 to-pink-600 text-white border-rose-500 shadow-lg shadow-rose-500/25"
                                  }`}
                                >
                                  {movie.limited_age}
                                </Badge>
                              )}
                            </div>
                          </Card>
                        ) : (
                          // List View Card
                          <Card
                            key={movie.id}
                            className={`glass-effect border backdrop-blur-xl hover:glass-effect-strong transition-all duration-300 group overflow-hidden relative ${
                              movie.is_deleted
                                ? "border-gray-500/30 hover:border-gray-400/50"
                                : "border-primary/20 hover:border-primary/40"
                            }`}
                            style={staggeredAnimations.fadeIn(index, 50)}
                          >
                            <div className="flex items-center gap-4 p-4">
                              {/* Movie Poster Thumbnail */}
                              <div className="relative w-16 h-24 flex-shrink-0">
                                {movie.thumbnail ? (
                                  <OptimizedImage
                                    src={movie.thumbnail}
                                    alt={movie.name}
                                    fill
                                    sizes="64px"
                                    className={`object-cover rounded-lg ${
                                      movie.is_deleted
                                        ? "grayscale opacity-70"
                                        : ""
                                    }`}
                                  />
                                ) : (
                                  <div
                                    className={`w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-900/80 to-gray-800/80 rounded-lg ${
                                      movie.is_deleted
                                        ? "grayscale opacity-70"
                                        : ""
                                    }`}
                                  >
                                    <Film className="h-6 w-6 text-primary" />
                                  </div>
                                )}
                              </div>

                              {/* Movie Details */}
                              <div className="flex-1 min-w-0">
                                <div className="flex items-start justify-between">
                                  <div className="flex-1 min-w-0">
                                    <h3
                                      className={`font-semibold text-lg leading-tight truncate ${
                                        movie.is_deleted
                                          ? "text-gray-400"
                                          : "text-foreground"
                                      }`}
                                    >
                                      {movie.name}
                                    </h3>
                                    <p
                                      className={`text-sm ${
                                        movie.is_deleted
                                          ? "text-gray-500"
                                          : "text-muted-foreground"
                                      }`}
                                    >
                                      Directed by {movie.director}
                                    </p>

                                    <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                                      <div className="flex items-center gap-1">
                                        <Clock className="h-4 w-4" />
                                        <span>{movie.duration}m</span>
                                      </div>
                                      <div className="flex items-center gap-1">
                                        <Calendar className="h-4 w-4" />
                                        <span>
                                          {formatDate(movie.from_date)} -{" "}
                                          {formatDate(movie.to_date)}
                                        </span>
                                      </div>
                                    </div>

                                    {/* Genres */}
                                    {movie.gernes &&
                                      movie.gernes.length > 0 && (
                                        <div className="flex flex-wrap gap-1 mt-2">
                                          {movie.gernes
                                            .slice(0, 4)
                                            .map((genre) => (
                                              <Badge
                                                key={genre.id}
                                                className={`text-xs ${
                                                  movie.is_deleted
                                                    ? "bg-gray-600/20 text-gray-400 border-gray-500/30"
                                                    : `${
                                                        [
                                                          "bg-violet-600/20 text-violet-300 border-violet-500/30",
                                                          "bg-cyan-600/20 text-cyan-300 border-cyan-500/30",
                                                          "bg-teal-600/20 text-teal-300 border-teal-500/30",
                                                          "bg-emerald-600/20 text-emerald-300 border-emerald-500/30",
                                                          "bg-amber-600/20 text-amber-300 border-amber-500/30",
                                                          "bg-orange-600/20 text-orange-300 border-orange-500/30",
                                                        ][genre.id % 6]
                                                      }`
                                                }`}
                                              >
                                                {genre.genre_name}
                                              </Badge>
                                            ))}
                                          {movie.gernes.length > 4 && (
                                            <Badge className="bg-gray-600/20 text-gray-400 border-gray-500/30 text-xs">
                                              +{movie.gernes.length - 4}
                                            </Badge>
                                          )}
                                        </div>
                                      )}
                                  </div>

                                  {/* Status and Actions */}
                                  <div className="flex items-center gap-3 ml-4">
                                    {getStatusBadge(movie)}
                                    {movie.limited_age && (
                                      <Badge
                                        className={`${
                                          movie.is_deleted
                                            ? "bg-gray-600/90 text-white border-gray-500"
                                            : "bg-gradient-to-r from-rose-600 to-pink-600 text-white border-rose-500"
                                        }`}
                                      >
                                        {movie.limited_age}
                                      </Badge>
                                    )}

                                    <div className="flex gap-2">
                                      <Button
                                        size="sm"
                                        variant="outline"
                                        onClick={() => handleEditClick(movie)}
                                        className="border-blue-600/50 text-blue-400 hover:bg-blue-600/20 hover:border-blue-500 hover:text-blue-300 transition-all duration-300"
                                        aria-label={`Edit movie: ${movie.name}`}
                                        title={`Edit movie: ${movie.name}`}
                                      >
                                        <Edit className="h-4 w-4" />
                                      </Button>
                                      {movie.is_deleted ? (
                                        <>
                                          <Button
                                            size="sm"
                                            variant="outline"
                                            onClick={() =>
                                              handleRestoreClick(movie)
                                            }
                                            className="border-green-600/50 text-green-400 hover:bg-green-600/20 hover:border-green-500 hover:text-green-300 transition-all duration-300"
                                            aria-label={`Restore movie: ${movie.name}`}
                                            title={`Restore movie: ${movie.name}`}
                                          >
                                            <RotateCcw className="h-4 w-4" />
                                          </Button>
                                          <Button
                                            size="sm"
                                            variant="outline"
                                            onClick={() =>
                                              handleDeleteClick(movie, "hard")
                                            }
                                            className="border-red-600/50 text-red-400 hover:bg-red-600/20 hover:border-red-500 hover:text-red-300 transition-all duration-300"
                                            aria-label={`Permanently delete movie: ${movie.name}`}
                                            title={`Permanently delete movie: ${movie.name}`}
                                          >
                                            <Trash2 className="h-4 w-4" />
                                          </Button>
                                        </>
                                      ) : (
                                        <Button
                                          size="sm"
                                          variant="outline"
                                          onClick={() =>
                                            handleDeleteClick(movie, "soft")
                                          }
                                          className="border-amber-600/50 text-amber-400 hover:bg-amber-600/20 hover:border-amber-500 hover:text-amber-300 transition-all duration-300"
                                          aria-label={`Archive movie: ${movie.name}`}
                                          title={`Archive movie: ${movie.name}`}
                                        >
                                          <Trash2 className="h-4 w-4" />
                                        </Button>
                                      )}
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </Card>
                        )
                      )}
                    </section>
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
              <h2 className="text-2xl font-bold mb-6 text-foreground">
                Genre Management
              </h2>
              <GenreManagement 
                initialGenres={genres}
                initialStats={{
                  total: metadata?.genres?.total || genres.length,
                  active: metadata?.genres?.active || genres.filter(g => !g.is_deleted).length,
                  deleted: metadata?.genres?.deleted || genres.filter(g => g.is_deleted).length,
                }}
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
              <h2 className="text-2xl font-bold mb-6 text-foreground">
                Actor Management
              </h2>
              <ActorManagement 
                initialActors={actors}
                initialStats={{
                  total: metadata?.actors?.total || actors.length,
                  active: metadata?.actors?.active || actors.filter(a => !a.is_deleted).length,
                  deleted: metadata?.actors?.deleted || actors.filter(a => a.is_deleted).length,
                }}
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
              <h2 className="text-2xl font-bold mb-6 text-foreground">
                Version Management
              </h2>
              <VersionManagement 
                initialVersions={versions}
                initialStats={{
                  total: metadata?.versions?.total || versions.length,
                  active: metadata?.versions?.active || versions.filter(v => !v.is_deleted).length,
                  deleted: metadata?.versions?.deleted || versions.filter(v => v.is_deleted).length,
                }}
              />
            </div>
          )}

          {/* Delete Confirmation Modal */}
          {showDeleteDialog && (
            <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
              <Card className="bg-gray-800 border-gray-700 p-6 max-w-md w-full mx-4">
                <div className="text-center">
                  <div className="p-3 bg-red-600/20 rounded-full w-fit mx-auto mb-4">
                    <AlertTriangle className="h-8 w-8 text-red-400" />
                  </div>
                  <h3 className="text-lg font-semibold text-white mb-2">
                    {showDeleteDialog.type === "soft"
                      ? "Archive Movie"
                      : "Delete Movie"}
                  </h3>
                  <p className="text-gray-400 mb-6">
                    Are you sure you want to{" "}
                    {showDeleteDialog.type === "soft"
                      ? "archive"
                      : "permanently delete"}{" "}
                    &ldquo;{showDeleteDialog.movie.name}&rdquo;?{" "}
                    {showDeleteDialog.type === "hard" &&
                      "This action cannot be undone."}
                  </p>
                  <div className="flex gap-3 justify-center">
                    <Button
                      onClick={() => setShowDeleteDialog(null)}
                      variant="outline"
                      className="border-gray-600 text-gray-300 hover:bg-cyan-500/10 hover:border-cyan-500/50 hover:text-cyan-300 transition-all duration-300"
                    >
                      Cancel
                    </Button>
                    <Button
                      onClick={confirmDelete}
                      className={`${
                        showDeleteDialog.type === "soft"
                          ? "bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 shadow-lg shadow-amber-500/25"
                          : "bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-700 hover:to-rose-700 shadow-lg shadow-red-500/25"
                      } text-white transition-all duration-300`}
                    >
                      {showDeleteDialog.type === "soft" ? "Archive" : "Delete"}
                    </Button>
                  </div>
                </div>
              </Card>
            </div>
          )}
        </div>

        {activeTab === "movies" && (
          <div className="fixed bottom-8 right-8 z-[9999]">
            <div className="relative group">
              <Button
                onClick={handleCreateClick}
                type="button"
                className="w-16 h-16 rounded-full text-white shadow-2xl border-2 border-white/20 backdrop-blur-xl transition-all duration-300 hover:scale-110 relative z-10 cursor-pointer bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 shadow-indigo-500/30 hover:shadow-indigo-500/50 focus:outline-none focus:ring-4 focus:ring-indigo-500/50 focus:ring-offset-2 focus:ring-offset-background"
                style={{ pointerEvents: "auto" }}
                aria-label="Add new movie"
                title="Add new movie"
              >
                <Plus className="h-6 w-6 transition-transform duration-300 group-hover:scale-110 pointer-events-none" />
              </Button>
              {/* Tooltip */}
              <div
                className="absolute bottom-full right-0 mb-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none z-20"
                role="tooltip"
                aria-hidden="true"
              >
                <div className="bg-background/90 backdrop-blur-xl border border-border/50 text-foreground text-sm px-3 py-2 rounded-lg shadow-xl whitespace-nowrap">
                  Add New Movie
                  <div className="absolute top-full right-4 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-background/90"></div>
                </div>
              </div>
              {/* Pulse effect - behind button */}
              <div className="absolute inset-0 rounded-full opacity-20 animate-ping -z-10 bg-gradient-to-r from-indigo-600 to-purple-600"></div>
            </div>
          </div>
        )}
      </div>
    </ErrorBoundary>
  );
}
