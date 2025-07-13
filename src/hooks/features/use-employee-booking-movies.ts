import { useState, useEffect, useCallback, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { movieApi, MovieFilters, Movie } from "@/api/modules/movies";

export interface EmployeeBookingMoviesState {
  movies: Movie[];
  loading: boolean;
  error: string | null;
  searchTerm: string;
  currentPage: number;
  itemsPerPage: number;
  totalPages: number;
  totalItems: number;
}

export function useEmployeeBookingMovies() {
  const [state, setState] = useState<EmployeeBookingMoviesState>({
    movies: [],
    loading: false,
    error: null,
    searchTerm: "",
    currentPage: 1,
    itemsPerPage: 10,
    totalPages: 0,
    totalItems: 0,
  });

  // Build filters for API call - default filter is is_deleted=false
  const filters = useMemo((): MovieFilters => {
    const baseFilters: MovieFilters = {
      page: state.currentPage,
      take: state.itemsPerPage,
      is_deleted: false, // Default filter: only show non-deleted movies
      sortBy: "movie.name",
      sortOrder: "ASC",
    };

    if (state.searchTerm.trim()) {
      baseFilters.search = state.searchTerm.trim();
    }

    return baseFilters;
  }, [
    state.currentPage,
    state.itemsPerPage,
    state.searchTerm,
  ]);

  // Main query for movies using admin API with pagination
  const {
    data: moviesResponse,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ["movies", "employee-booking", filters],
    queryFn: () => movieApi.getAllMoviesAdmin(filters),
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
  });

  // Update state when data changes
  useEffect(() => {
    if (moviesResponse) {
      setState((prev) => ({
        ...prev,
        movies: moviesResponse.data,
        totalPages: moviesResponse.meta.totalPages || 0,
        totalItems: moviesResponse.meta.total || 0,
        loading: false,
        error: null,
      }));
    }
  }, [moviesResponse]);

  // Update loading and error states
  useEffect(() => {
    setState((prev) => ({
      ...prev,
      loading: isLoading,
      error: error?.message || null,
    }));
  }, [isLoading, error]);

  // Action creators
  const setSearchTerm = useCallback((searchTerm: string) => {
    setState((prev) => ({ ...prev, searchTerm, currentPage: 1 }));
  }, []);

  const setCurrentPage = useCallback((currentPage: number) => {
    setState((prev) => ({ ...prev, currentPage }));
  }, []);

  const setItemsPerPage = useCallback((itemsPerPage: number) => {
    setState((prev) => ({ ...prev, itemsPerPage, currentPage: 1 }));
  }, []);

  const clearSearch = useCallback(() => {
    setState((prev) => ({
      ...prev,
      searchTerm: "",
      currentPage: 1,
    }));
  }, []);

  return {
    // State
    movies: state.movies,
    loading: state.loading,
    error: state.error,
    searchTerm: state.searchTerm,
    currentPage: state.currentPage,
    itemsPerPage: state.itemsPerPage,
    totalPages: state.totalPages,
    totalItems: state.totalItems,

    // Actions
    setSearchTerm,
    setCurrentPage,
    setItemsPerPage,
    clearSearch,
    refetch,
  };
} 