import { useState, useEffect } from "react";
import { EmployeeBookingMovie } from "@/constants/employee-booking";
import { movieApi } from "@/api";

export function useMovies() {
  const [movies, setMovies] = useState<EmployeeBookingMovie[]>([]);
  const [selectedMovie, setSelectedMovie] = useState<EmployeeBookingMovie | null>(null);
  const [loading, setLoading] = useState(false);

  const fetchMovies = async () => {
    try {
      setLoading(true);
      const data = await movieApi.getAllMovies();
      setMovies(data as EmployeeBookingMovie[]);
    } catch (error) {
      console.error("Error fetching movies:", error);
      setMovies([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMovies();
  }, []);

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
