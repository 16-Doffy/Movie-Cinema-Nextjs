import { useState, useCallback, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  movieApi,
  Movie,
  CreateMovieDto,
  UpdateMovieDto,
  Genre,
  Actor,
  Version,
  MovieFilters,
  MoviesResponse,
} from "@/api/modules/movies";
import { actorsApi } from "@/api/modules/actors";

export function useAdminMovies() {
  const queryClient = useQueryClient();
  const [error, setError] = useState<string | null>(null);

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(12);
  const [totalItems, setTotalItems] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [activeCount, setActiveCount] = useState(0);
  const [deletedCount, setDeletedCount] = useState(0);

  // Filter state
  const [filters, setFilters] = useState<MovieFilters>({
    page: 1,
    take: 12,
    sortBy: "movie.name",
    sortOrder: "DESC",
  });

  // Create query key for movies
  const moviesQueryKey = useMemo(() => ["admin-movies", filters], [filters]);

  // Fetch movies with useQuery for caching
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
      return response;
    },
    staleTime: 2 * 60 * 1000, // 2 minutes
    gcTime: 5 * 60 * 1000, // 5 minutes
  });

  // Update state when data changes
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

  // Fetch genres with useQuery
  const {
    data: genresData,
    isLoading: genresLoading,
  } = useQuery({
    queryKey: ['admin-genres'],
    queryFn: async () => {
      const response = await movieApi.getAllGenresAdmin({
        page: 1,
        take: 100,
        sortBy: "gerne.genre_name",
        sortOrder: "ASC"
      });
      return response.data;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
  });

  const genres = genresData || [];

  // Fetch actors with useQuery
  const {
    data: actorsData,
    isLoading: actorsLoading,
  } = useQuery({
    queryKey: ['admin-actors'],
    queryFn: async () => {
      const response = await actorsApi.getAllActorsAdmin({
        page: 1,
        take: 100,
        sortBy: "actor.name",
        sortOrder: "ASC"
      });
      return response.data;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
  });

  const actors = actorsData || [];

  // Fetch versions with useQuery
  const {
    data: versionsData,
    isLoading: versionsLoading,
  } = useQuery({
    queryKey: ['admin-versions'],
    queryFn: async () => {
      const response = await movieApi.getAllVersionsAdmin({
        page: 1,
        take: 100,
        sortBy: "version.name",
        sortOrder: "ASC",
      });
      return response.data;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
  });

  const versions = versionsData || [];

  // Debounced search mutation
  const searchMutation = useMutation({
    mutationFn: async (newFilters: Partial<MovieFilters>) => {
      const updatedFilters = {
        ...filters,
        ...newFilters,
        page: newFilters?.page || filters.page,
        take: newFilters?.take || filters.take,
      };
      setFilters(updatedFilters);
      return updatedFilters;
    },
    onSuccess: () => {
      // Invalidate and refetch movies with new filters
      queryClient.invalidateQueries({ queryKey: ["admin-movies"] });
    },
  });

  // Debounced search function with 2-second delay
  const debouncedSearch = useCallback(
    (() => {
      let timeoutId: NodeJS.Timeout;
      return (newFilters: Partial<MovieFilters>) => {
        clearTimeout(timeoutId);
        timeoutId = setTimeout(() => {
          searchMutation.mutate(newFilters);
        }, 2000); // 2 seconds delay
      };
    })(),
    [searchMutation]
  );

  // Create new movie mutation
  const createMovieMutation = useMutation({
    mutationFn: async (movieData: CreateMovieDto) => {
      return await movieApi.createMovie(movieData);
    },
    onSuccess: () => {
      // Invalidate and refetch movies
      queryClient.invalidateQueries({ queryKey: ["admin-movies"] });
      setError(null);
    },
    onError: (err) => {
      const errorMessage =
        err instanceof Error ? err.message : "Failed to create movie";
      setError(errorMessage);
      console.error("Create movie error:", errorMessage);
    },
  });

  // Update movie mutation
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
      // Invalidate and refetch movies
      queryClient.invalidateQueries({ queryKey: ["admin-movies"] });
      setError(null);
    },
    onError: (err) => {
      const errorMessage =
        err instanceof Error ? err.message : "Failed to update movie";
      setError(errorMessage);
      console.error("Update movie error:", errorMessage);
    },
  });

  // Delete movie mutation (hard delete)
  const deleteMovieMutation = useMutation({
    mutationFn: async (id: number) => {
      return await movieApi.deleteMovie(id);
    },
    onSuccess: () => {
      // Invalidate and refetch movies
      queryClient.invalidateQueries({ queryKey: ["admin-movies"] });
      setError(null);
    },
    onError: (err) => {
      const errorMessage =
        err instanceof Error ? err.message : "Failed to delete movie";
      setError(errorMessage);
      console.error("Delete movie error:", errorMessage);
    },
  });

  // Soft delete movie mutation
  const softDeleteMovieMutation = useMutation({
    mutationFn: async (id: number) => {
      return await movieApi.softDeleteMovie(id);
    },
    onSuccess: () => {
      // Invalidate and refetch movies
      queryClient.invalidateQueries({ queryKey: ["admin-movies"] });
      setError(null);
    },
    onError: (err) => {
      const errorMessage =
        err instanceof Error ? err.message : "Failed to soft delete movie";
      setError(errorMessage);
      console.error("Soft delete movie error:", errorMessage);
    },
  });

  // Get movie by ID with useQuery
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

  // Get movie with relations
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

  // Navigation functions
  const goToPage = useCallback(
    (page: number) => {
      debouncedSearch({ page });
    },
    [debouncedSearch]
  );

  const changeItemsPerPage = useCallback(
    (newItemsPerPage: number) => {
      debouncedSearch({ take: newItemsPerPage, page: 1 });
    },
    [debouncedSearch]
  );

  const applyFilters = useCallback(
    (newFilters: Partial<MovieFilters>) => {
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
    };
    setFilters(defaultFilters);
    debouncedSearch(defaultFilters);
  }, [itemsPerPage, debouncedSearch]);

  // CRUD operations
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

  // Utility functions
  const clearError = useCallback(() => setError(null), []);
  const getActiveMovies = useCallback(
    () => movies.filter((movie) => !movie.is_deleted),
    [movies]
  );
  const getDeletedMovies = useCallback(
    () => movies.filter((movie) => movie.is_deleted),
    [movies]
  );

  // Loading states
  const loading =
    moviesLoading ||
    createMovieMutation.isPending ||
    updateMovieMutation.isPending ||
    deleteMovieMutation.isPending ||
    softDeleteMovieMutation.isPending;

  // Error handling
  const currentError = error || moviesError?.message || null;

  return {
    // Data
    movies,
    genres,
    actors,
    versions,

    // Loading states
    loading,
    moviesLoading,
    genresLoading,
    actorsLoading,
    versionsLoading,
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
    getMovieById,
    getMovieWithRelations,

    // Utility
    clearError,
    getActiveMovies,
    getDeletedMovies,
    refetchMovies,
  };
}
