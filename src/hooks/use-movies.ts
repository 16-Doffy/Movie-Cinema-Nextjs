import { useState, useEffect } from 'react';
import { Movie } from '@/types';
import { FEATURED_MOVIES } from '@/constants';

export function useMovies() {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Simulate API call
    const fetchMovies = async () => {
      try {
        setLoading(true);
        // In a real app, this would be an API call
        await new Promise(resolve => setTimeout(resolve, 1000));
        setMovies(FEATURED_MOVIES);
      } catch {
        setError('Failed to fetch movies');
      } finally {
        setLoading(false);
      }
    };

    fetchMovies();
  }, []);

  const getFeaturedMovie = () => movies[0];
  const getRegularMovies = () => movies.slice(1);
  const getComingSoonMovies = () => movies.slice(3);

  return {
    movies,
    loading,
    error,
    getFeaturedMovie,
    getRegularMovies,
    getComingSoonMovies,
  };
} 