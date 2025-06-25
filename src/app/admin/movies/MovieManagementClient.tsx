"use client";

import { useState, useEffect } from "react";
import { MovieList } from "@/components/admin/movies/MovieList";
import { Movie, Genre, Actor, Version, CreateMovieDto, UpdateMovieDto, movieApi } from "@/api/modules/movies";

interface MovieManagementClientProps {
  initialMovies: Movie[];
  initialGenres: Genre[];
  initialActors: Actor[];
  initialVersions: Version[];
}

export function MovieManagementClient({
  initialMovies,
  initialGenres,
  initialActors,
  initialVersions,
}: MovieManagementClientProps) {
  const [movies, setMovies] = useState<Movie[]>(initialMovies);
  const [versions, setVersions] = useState<Version[]>(initialVersions);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch versions on client-side (requires authentication)
  useEffect(() => {
    const fetchVersions = async () => {
      try {
        const versionsData = await movieApi.getAllVersions();
        setVersions(versionsData.filter((version) => !version.is_deleted));
      } catch (err) {
        console.error("Failed to fetch versions:", err);
        // Don't set error for versions since it's not critical for basic functionality
      }
    };

    // Only fetch if we don't have initial versions (means they weren't fetched server-side)
    if (initialVersions.length === 0) {
      fetchVersions();
    }
  }, [initialVersions]);

  // Refresh movies from server
  const refreshMovies = async () => {
    try {
      setLoading(true);
      setError(null);
      const moviesData = await movieApi.getAllMovies();
      setMovies(moviesData);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch movies");
    } finally {
      setLoading(false);
    }
  };

  // Create new movie
  const createMovie = async (movieData: CreateMovieDto): Promise<boolean> => {
    try {
      setLoading(true);
      setError(null);
      await movieApi.createMovie(movieData);
      await refreshMovies(); // Refresh the list
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create movie");
      return false;
    } finally {
      setLoading(false);
    }
  };

  // Update movie
  const updateMovie = async (
    id: number,
    movieData: UpdateMovieDto
  ): Promise<boolean> => {
    try {
      setLoading(true);
      setError(null);
      await movieApi.updateMovie(id, movieData);
      await refreshMovies(); // Refresh the list
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update movie");
      return false;
    } finally {
      setLoading(false);
    }
  };

  // Delete movie (hard delete)
  const deleteMovie = async (id: number): Promise<boolean> => {
    try {
      setLoading(true);
      setError(null);
      await movieApi.deleteMovie(id);
      await refreshMovies(); // Refresh the list
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete movie");
      return false;
    } finally {
      setLoading(false);
    }
  };

  // Soft delete movie
  const softDeleteMovie = async (id: number): Promise<boolean> => {
    try {
      setLoading(true);
      setError(null);
      await movieApi.softDeleteMovie(id);
      await refreshMovies(); // Refresh the list
      return true;
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to soft delete movie"
      );
      return false;
    } finally {
      setLoading(false);
    }
  };

  // Clear error
  const clearError = () => setError(null);

  return (
    <MovieList
      movies={movies}
      genres={initialGenres}
      actors={initialActors}
      versions={versions}
      loading={loading}
      error={error}
      onCreateMovie={createMovie}
      onUpdateMovie={updateMovie}
      onDeleteMovie={deleteMovie}
      onSoftDeleteMovie={softDeleteMovie}
      onClearError={clearError}
    />
  );
} 