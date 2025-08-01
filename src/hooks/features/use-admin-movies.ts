import { useState, useCallback, useMemo, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  movieApi,
  Movie,
  CreateMovieDto,
  UpdateMovieDto,
  MovieFilters,
  MoviesResponse,
  MetadataResponse,
} from "@/api/modules/movies";
import { actorsApi } from "@/api/modules/actors";

// Enhanced query keys for better cache management
const QUERY_KEYS = {
  MOVIES: (filters: MovieFilters) => ["admin-movies", filters],
  GENRES: (filters: any) => ["admin-genres", filters],
  ACTORS: (filters: any) => ["admin-actors", filters],
  VERSIONS: (filters: any) => ["admin-versions", filters],
} as const;

const CACHE_CONFIG = {
  LISTS: {
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  },
  SEARCH: {
    staleTime: 2 * 60 * 1000,
    gcTime: 5 * 60 * 1000,
  },
} as const;

export function useAdminMovies() {
  const queryClient = useQueryClient();
  const [error, setError] = useState<string | null>(null);

  // Pagination and filter state
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(12);
  const [totalItems, setTotalItems] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [activeCount, setActiveCount] = useState(0);
  const [deletedCount, setDeletedCount] = useState(0);

  // Filter state with active-only default
  const [filters, setFilters] = useState<MovieFilters>({
    page: 1,
    take: 12,
    sortBy: "movie.name",
    sortOrder: "DESC",
    is_deleted: false, // Default to active only
  });

  // Cache management state
  const [cachedPages, setCachedPages] = useState<Set<number>>(new Set());

  // ==================== MOVIES FETCHING WITH SMART CACHING ====================

  // Create query key for current movies filters
  const moviesQueryKey = useMemo(() => QUERY_KEYS.MOVIES(filters), [filters]);

  const {
    data: moviesData,
    isLoading: moviesLoading,
    error: moviesError,
    refetch: refetchMovies,
  } = useQuery({
    queryKey: moviesQueryKey,
    queryFn: async () => {
      const response: MoviesResponse = await movieApi.getAllMoviesAdmin(
        filters
      );

      // Mark this page as cached
      setCachedPages((prev) => new Set([...prev, filters.page || 1]));

      return response;
    },
    ...CACHE_CONFIG.LISTS,
    // Keep previous data while loading new page
    placeholderData: (previousData) => previousData,
  });

  // ==================== OPTIMIZED ENTITY FETCHING ====================

  // Genres - fetch all active for metadata calculation
  const genresFilters = useMemo(
    () => ({
      page: 1,
      take: 9, // Get enough to calculate accurate metadata
      sortBy: "gerne.genre_name",
      sortOrder: "ASC" as const,
      is_deleted: false,
    }),
    []
  );

  const { data: genresResponse, isLoading: genresLoading } = useQuery({
    queryKey: QUERY_KEYS.GENRES(genresFilters),
    queryFn: async () => {
      return await movieApi.getAllGenresAdmin(genresFilters);
    },
    ...CACHE_CONFIG.LISTS,
  });

  // Actors - fetch all active for metadata calculation
  const actorsFilters = useMemo(
    () => ({
      page: 1,
      take: 8, // Get enough to calculate accurate metadata
      sortBy: "actor.name",
      is_deleted: false,
      sortOrder: "ASC" as const,
    }),
    []
  );

  const { data: actorsResponse, isLoading: actorsLoading } = useQuery({
    queryKey: QUERY_KEYS.ACTORS(actorsFilters),
    queryFn: async () => {
      return await actorsApi.getAllActorsAdmin(actorsFilters);
    },
    ...CACHE_CONFIG.LISTS,
  });

  // Versions - fetch all for metadata calculation
  const versionsFilters = useMemo(
    () => ({
      page: 1,
      take: 8, // Get enough to calculate accurate metadata
      sortBy: "version.name",
      is_deleted: false,
      sortOrder: "ASC" as const,
    }),
    []
  );

  const { data: versionsResponse, isLoading: versionsLoading } = useQuery({
    queryKey: QUERY_KEYS.VERSIONS(versionsFilters),
    queryFn: async () => {
      return await movieApi.getAllVersionsAdmin(versionsFilters);
    },
    ...CACHE_CONFIG.LISTS,
  });

  // ==================== DATA PROCESSING ====================

  // Process movies data and update pagination state
  const movies = useMemo(() => {
    if (moviesData) {
      setTotalItems(moviesData.meta.total);
      setTotalPages(moviesData.meta.totalPages);
      setActiveCount(moviesData.meta.activeCount || 0);
      setDeletedCount(moviesData.meta.deletedCount || 0);
      setCurrentPage(moviesData.meta.page);
      setItemsPerPage(moviesData.meta.pageSize);
      return moviesData.data;
    }
    return [];
  }, [moviesData]);

  // Extract active data and compute metadata from existing API responses
  const genres = useMemo(() => {
    return genresResponse?.data?.filter((g) => !g.is_deleted) || [];
  }, [genresResponse]);

  const actors = useMemo(() => {
    return actorsResponse?.data?.filter((a) => !a.is_deleted) || [];
  }, [actorsResponse]);

  const versions = useMemo(() => {
    return versionsResponse?.data?.filter((v) => !v.is_deleted) || [];
  }, [versionsResponse]);

  // Compute metadata from existing API responses - NO EXTRA API CALLS!
  const metadata = useMemo((): MetadataResponse => {
    try {
      return movieApi.extractMetadataFromResponses(
        moviesData,
        genresResponse,
        actorsResponse,
        versionsResponse
      );
    } catch (error) {
      console.error("Error extracting metadata:", error);
      // Return default metadata on error
      return {
        movies: { total: 0, active: 0, deleted: 0 },
        genres: { total: 0, active: 0, deleted: 0 },
        actors: { total: 0, active: 0, deleted: 0 },
        versions: { total: 0, active: 0, deleted: 0 },
      };
    }
  }, [moviesData, genresResponse, actorsResponse, versionsResponse]);

  // Check if metadata is loading (any of the required queries are loading)
  const metadataLoading =
    moviesLoading || genresLoading || actorsLoading || versionsLoading;

  // ==================== SEARCH AND NAVIGATION ====================

  // Optimized search mutation with smarter caching
  const searchMutation = useMutation({
    mutationFn: async (newFilters: Partial<MovieFilters>) => {
      const updatedFilters = {
        ...filters,
        ...newFilters,
        page: newFilters?.page || filters.page,
        take: newFilters?.take || filters.take,
      };

      setFilters(updatedFilters);

      // If it's a new search (not just pagination), clear the cached pages
      if (
        newFilters.search !== undefined ||
        newFilters.is_deleted !== undefined ||
        newFilters.sortBy !== undefined ||
        newFilters.sortOrder !== undefined
      ) {
        setCachedPages(new Set());
      }

      return updatedFilters;
    },
    onSuccess: (updatedFilters) => {
      const isNewSearch =
        updatedFilters.search !== filters.search ||
        updatedFilters.is_deleted !== filters.is_deleted ||
        updatedFilters.sortBy !== filters.sortBy ||
        updatedFilters.sortOrder !== filters.sortOrder;

      if (isNewSearch) {
        queryClient.invalidateQueries({
          queryKey: ["admin-movies"],
          exact: false,
        });
      } else {
      }
    },
  });

  // Smart debounced search with different delays for different actions
  const debouncedSearch = useCallback(
    (() => {
      let timeoutId: NodeJS.Timeout;
      return (newFilters: Partial<MovieFilters>, delay: number = 2000) => {
        clearTimeout(timeoutId);
        timeoutId = setTimeout(() => {
          searchMutation.mutate(newFilters);
        }, delay);
      };
    })(),
    [searchMutation]
  );

  // ==================== NAVIGATION FUNCTIONS ====================

  const goToPage = useCallback(
    (page: number) => {
      if (cachedPages.has(page)) {
        setFilters((prev) => ({ ...prev, page }));
      } else {
        debouncedSearch({ page }, 500); // Faster navigation
      }
    },
    [debouncedSearch, cachedPages, filters]
  );

  const changeItemsPerPage = useCallback(
    (newItemsPerPage: number) => {
      // Changing items per page invalidates all cached pages
      setCachedPages(new Set());
      debouncedSearch({ take: newItemsPerPage, page: 1 });
    },
    [debouncedSearch]
  );

  const applyFilters = useCallback(
    (newFilters: Partial<MovieFilters>) => {
      // Applying filters invalidates cached pages
      setCachedPages(new Set());
      debouncedSearch({ ...newFilters, page: 1 });
    },
    [debouncedSearch]
  );

  const clearFilters = useCallback(() => {
    const defaultFilters: MovieFilters = {
      page: 1,
      take: itemsPerPage,
      sortBy: "movie.name",
      sortOrder: "DESC",
      is_deleted: false, // Keep active-only default
    };
    setCachedPages(new Set());
    setFilters(defaultFilters);
    debouncedSearch(defaultFilters);
  }, [itemsPerPage, debouncedSearch]);

  // ==================== CRUD MUTATIONS ====================

  // Smart cache invalidation for mutations
  const invalidateRelevantQueries = useCallback(() => {
    // Invalidate all movie pages
    queryClient.invalidateQueries({ queryKey: ["admin-movies"], exact: false });
    // Invalidate other entity queries that might be affected
    queryClient.invalidateQueries({ queryKey: ["admin-genres"], exact: false });
    queryClient.invalidateQueries({ queryKey: ["admin-actors"], exact: false });
    queryClient.invalidateQueries({
      queryKey: ["admin-versions"],
      exact: false,
    });
    // Clear cached pages since data changed
    setCachedPages(new Set());
  }, [queryClient]);

  const createMovieMutation = useMutation({
    mutationFn: async (movieData: CreateMovieDto) => {
      return await movieApi.createMovie(movieData);
    },
    onSuccess: () => {
      invalidateRelevantQueries();
      setError(null);
    },
    onError: (err) => {
      const errorMessage =
        err instanceof Error ? err.message : "Failed to create movie";
      setError(errorMessage);
      console.error("Create movie error:", errorMessage);
    },
  });

  const updateMovieMutation = useMutation({
    mutationFn: async ({
      id,
      movieData,
    }: {
      id: number;
      movieData: UpdateMovieDto;
    }) => {
      return await movieApi.updateMovie(id, movieData);
    },
    onSuccess: () => {
      invalidateRelevantQueries();
      setError(null);
    },
    onError: (err) => {
      const errorMessage =
        err instanceof Error ? err.message : "Failed to update movie";
      setError(errorMessage);
      console.error("Update movie error:", errorMessage);
    },
  });

  const deleteMovieMutation = useMutation({
    mutationFn: async (id: number) => {
      return await movieApi.deleteMovie(id);
    },
    onSuccess: () => {
      invalidateRelevantQueries();
      setError(null);
    },
    onError: (err) => {
      const errorMessage =
        err instanceof Error ? err.message : "Failed to delete movie";
      setError(errorMessage);
      console.error("Delete movie error:", errorMessage);
    },
  });

  const softDeleteMovieMutation = useMutation({
    mutationFn: async (id: number) => {
      return await movieApi.softDeleteMovie(id);
    },
    onSuccess: () => {
      invalidateRelevantQueries();
      setError(null);
    },
    onError: (err) => {
      const errorMessage =
        err instanceof Error ? err.message : "Failed to soft delete movie";
      setError(errorMessage);
      console.error("Soft delete movie error:", errorMessage);
    },
  });

  const restoreMovieMutation = useMutation({
    mutationFn: async (id: number) => {
      return await movieApi.restoreMovie(id);
    },
    onSuccess: () => {
      invalidateRelevantQueries();
      setError(null);
    },
    onError: (err) => {
      const errorMessage =
        err instanceof Error ? err.message : "Failed to restore movie";
      setError(errorMessage);
      console.error("Restore movie error:", errorMessage);
    },
  });

  const restoreGenreMutation = useMutation({
    mutationFn: async (id: number) => {
      return await movieApi.restoreGenre(id);
    },
    onSuccess: () => {
      invalidateRelevantQueries();
      setError(null);
    },
    onError: (err) => {
      const errorMessage =
        err instanceof Error ? err.message : "Failed to restore genre";
      setError(errorMessage);
      console.error("Restore genre error:", errorMessage);
    },
  });

  const restoreActorMutation = useMutation({
    mutationFn: async (id: number) => {
      return await movieApi.restoreActor(id);
    },
    onSuccess: () => {
      invalidateRelevantQueries();
      setError(null);
    },
    onError: (err) => {
      const errorMessage =
        err instanceof Error ? err.message : "Failed to restore actor";
      setError(errorMessage);
      console.error("Restore actor error:", errorMessage);
    },
  });

  const restoreVersionMutation = useMutation({
    mutationFn: async (id: number) => {
      return await movieApi.restoreVersion(id);
    },
    onSuccess: () => {
      invalidateRelevantQueries();
      setError(null);
    },
    onError: (err) => {
      const errorMessage =
        err instanceof Error ? err.message : "Failed to restore version";
      setError(errorMessage);
      console.error("Restore version error:", errorMessage);
    },
  });

  // ==================== UTILITY FUNCTIONS ====================

  const getMovieById = useCallback(
    async (id: number): Promise<Movie | null> => {
      try {
        const movie = await movieApi.getMovieById(id);
        return movie;
      } catch (err) {
        console.error("Failed to fetch movie by ID:", err);
        return null;
      }
    },
    []
  );

  const getMovieWithRelations = useCallback(async (id: number) => {
    try {
      const [movie, movieActors, movieGenres, movieVersions] =
        await Promise.all([
          movieApi.getMovieById(id),
          movieApi.getMovieActors(id),
          movieApi.getMovieGenres(id),
          movieApi.getMovieVersions(id),
        ]);

      return {
        ...movie,
        actors: movieActors,
        gernes: movieGenres,
        versions: movieVersions,
      };
    } catch (err) {
      console.error("Failed to fetch movie with relations:", err);
      return null;
    }
  }, []);

  // CRUD wrapper functions
  const createMovie = useCallback(
    async (movieData: CreateMovieDto): Promise<boolean> => {
      try {
        await createMovieMutation.mutateAsync(movieData);
        return true;
      } catch (err) {
        return false;
      }
    },
    [createMovieMutation]
  );

  const updateMovie = useCallback(
    async (id: number, movieData: UpdateMovieDto): Promise<boolean> => {
      try {
        await updateMovieMutation.mutateAsync({ id, movieData });
        return true;
      } catch (err) {
        return false;
      }
    },
    [updateMovieMutation]
  );

  const deleteMovie = useCallback(
    async (id: number): Promise<boolean> => {
      try {
        await deleteMovieMutation.mutateAsync(id);
        return true;
      } catch (err) {
        return false;
      }
    },
    [deleteMovieMutation]
  );

  const softDeleteMovie = useCallback(
    async (id: number): Promise<boolean> => {
      try {
        await softDeleteMovieMutation.mutateAsync(id);
        return true;
      } catch (err) {
        return false;
      }
    },
    [softDeleteMovieMutation]
  );

  const restoreMovie = useCallback(
    async (id: number): Promise<boolean> => {
      try {
        await restoreMovieMutation.mutateAsync(id);
        return true;
      } catch (err) {
        return false;
      }
    },
    [restoreMovieMutation]
  );

  const restoreGenre = useCallback(
    async (id: number): Promise<boolean> => {
      try {
        await restoreGenreMutation.mutateAsync(id);
        return true;
      } catch (err) {
        return false;
      }
    },
    [restoreGenreMutation]
  );

  const restoreActor = useCallback(
    async (id: number): Promise<boolean> => {
      try {
        await restoreActorMutation.mutateAsync(id);
        return true;
      } catch (err) {
        return false;
      }
    },
    [restoreActorMutation]
  );

  const restoreVersion = useCallback(
    async (id: number): Promise<boolean> => {
      try {
        await restoreVersionMutation.mutateAsync(id);
        return true;
      } catch (err) {
        return false;
      }
    },
    [restoreVersionMutation]
  );

  const clearError = useCallback(() => setError(null), []);

  const getActiveMovies = useCallback(
    () => movies.filter((movie) => !movie.is_deleted),
    [movies]
  );

  const getDeletedMovies = useCallback(
    () => movies.filter((movie) => movie.is_deleted),
    [movies]
  );

  // ==================== COMPUTED STATES ====================

  const loading =
    moviesLoading ||
    createMovieMutation.isPending ||
    updateMovieMutation.isPending ||
    deleteMovieMutation.isPending ||
    softDeleteMovieMutation.isPending ||
    restoreMovieMutation.isPending ||
    restoreGenreMutation.isPending ||
    restoreActorMutation.isPending ||
    restoreVersionMutation.isPending;

  const currentError = error || moviesError?.message || null;

  // Performance indicator - show when using cached data
  const isUsingCachedData = cachedPages.has(currentPage) && !moviesLoading;

  return {
    // Data
    movies,
    genres,
    actors,
    versions,
    metadata, // Computed from existing API responses - NO EXTRA CALLS!

    // Loading states
    loading,
    moviesLoading,
    genresLoading,
    actorsLoading,
    versionsLoading,
    metadataLoading, // Computed from existing loading states
    searchLoading: searchMutation.isPending,

    // Error
    error: currentError,

    // Pagination
    currentPage,
    itemsPerPage,
    totalItems,
    totalPages,
    activeCount,
    deletedCount,

    // Filters
    filters,

    // Performance indicators
    isUsingCachedData, // New: indicates when using cached data
    cachedPages: Array.from(cachedPages), // New: list of cached pages

    // Navigation
    goToPage,
    changeItemsPerPage,
    applyFilters,
    clearFilters,

    // CRUD operations
    createMovie,
    updateMovie,
    deleteMovie,
    softDeleteMovie,
    restoreMovie,
    restoreGenre,
    restoreActor,
    restoreVersion,
    getMovieById,
    getMovieWithRelations,

    // Utility
    clearError,
    getActiveMovies,
    getDeletedMovies,
    refetchMovies,
  };
}
