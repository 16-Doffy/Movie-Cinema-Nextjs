import { useState, useEffect } from "react";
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

export function useMovies(initialMovies: EmployeeBookingMovie[] = []) {
  const [movies, setMovies] = useState<EmployeeBookingMovie[]>(initialMovies);
  const [selectedMovie, setSelectedMovie] =
    useState<EmployeeBookingMovie | null>(null);
  const [loading, setLoading] = useState(false);

  const fetchMovies = async () => {
    try {
      setLoading(true);
      // Fetch all movies with high limit for employee booking
      const data = await movieApi.getAllMovies(1, 1000);

      // Filter movies to only show currently active ones
      const allMovies = data as EmployeeBookingMovie[];
      const activeMovies = allMovies.filter(isMovieActive);

      console.log(
        `Found ${allMovies.length} total movies, ${activeMovies.length} currently active`
      );
      setMovies(activeMovies);
    } catch (error) {
      console.error("Error fetching movies:", error);
      setMovies([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Only fetch if no initial data was provided
    if (initialMovies.length === 0) {
      fetchMovies();
    }
  }, [initialMovies.length]);

  const resetMovie = () => {
    setSelectedMovie(null);
  };

  const filteredMovies = movies.filter(
    (movie) => isMovieActive(movie) && (movie as any).is_deleted !== true
  );

  return {
    movies,
    filteredMovies,
    selectedMovie,
    setSelectedMovie,
    loading,
    fetchMovies,
    resetMovie,
  };
}
