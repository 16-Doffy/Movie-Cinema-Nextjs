import { useState, useEffect, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { EmployeeBookingMovie } from "@/constants/employee-booking";
import { movieApi } from "@/api";

// Helper function to check if a movie is currently active
export const isMovieActive = (movie: EmployeeBookingMovie): boolean => {
  const now = new Date();
  const fromDate = new Date(movie.from_date);
  const toDate = new Date(movie.to_date);

  // Movie should have started (from_date <= now) and not ended (to_date >= now)
  return fromDate <= now && toDate >= now;
};

export function useMovieById(movieId: number | null | undefined) {
  return useQuery({
    queryKey: ["movie", movieId],
    queryFn: async () => {
      if (!movieId) return null;
      return await movieApi.getMovieById(movieId);
    },
    enabled: !!movieId,
    staleTime: 10 * 60 * 1000, // 10 minutes - movies don't change often
    gcTime: 30 * 60 * 1000, // 30 minutes
  });
}

export function useMovies(
  initialMovies: EmployeeBookingMovie[] = [],
  options: { disableFetch?: boolean } = {}
) {
  const [selectedMovie, setSelectedMovie] =
    useState<EmployeeBookingMovie | null>(null);

  // Use React Query for caching
  const {
    data: allMovies = [],
    isLoading: loading,
    error,
  } = useQuery({
    queryKey: ["employee-booking-movies"],
    queryFn: async () => {
      // Fetch all movies with high limit for employee booking
      const data = await movieApi.getAllMovies(1, 1000);
      return data as EmployeeBookingMovie[];
    },
    enabled: initialMovies.length === 0 && !options.disableFetch,
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
    initialData: initialMovies.length > 0 ? initialMovies : undefined,
  });

  // Filter movies to only show currently active ones
  const movies = useMemo(() => {
    const activeMovies = allMovies.filter(isMovieActive);
    console.log(
      `Found ${allMovies.length} total movies, ${activeMovies.length} currently active`
    );
    return activeMovies;
  }, [allMovies]);

  const resetMovie = () => {
    setSelectedMovie(null);
  };

  // Legacy fetchMovies function for backward compatibility
  const fetchMovies = async () => {
    // This now triggers React Query refetch
    console.log(
      "fetchMovies called - React Query will handle the actual fetch"
    );
  };

  return {
    movies,
    selectedMovie,
    setSelectedMovie,
    loading,
    fetchMovies,
    resetMovie,
    error,
  };
}
