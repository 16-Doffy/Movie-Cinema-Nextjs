import { useState, useEffect } from "react";
import { EmployeeBookingMovie } from "@/constants/employee-booking";
import { movieApi } from "@/api";

export function useMovies(initialMovies: EmployeeBookingMovie[] = []) {
  const [movies, setMovies] = useState<EmployeeBookingMovie[]>(initialMovies);
  const [selectedMovie, setSelectedMovie] = useState<EmployeeBookingMovie | null>(null);
  const [loading, setLoading] = useState(false);

  const fetchMovies = async () => {
    try {
      setLoading(true);
      // Fetch all movies with high limit for employee booking
      const data = await movieApi.getAllMovies(1, 1000);
      setMovies(data as EmployeeBookingMovie[]);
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

  return {
    movies,
    selectedMovie,
    setSelectedMovie,
    loading,
    fetchMovies,
    resetMovie,
  };
}
