import { useState, useEffect } from "react";
import { EmployeeBookingMovie, API_URL } from "@/constants/employee-booking";

export function useMovies() {
  const [movies, setMovies] = useState<EmployeeBookingMovie[]>([]);
  const [selectedMovie, setSelectedMovie] = useState<EmployeeBookingMovie | null>(null);
  const [loading, setLoading] = useState(false);

  const fetchMovies = async () => {
    try {
      setLoading(true);
      const token = sessionStorage.getItem("access_token");
      const response = await fetch(`${API_URL}/movies`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const data = await response.json();
      setMovies(data);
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
