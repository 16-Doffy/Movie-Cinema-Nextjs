"use client";

import { useState, useEffect } from "react";
import { MovieList } from "@/components/admin/movies/MovieList";
import {
  Movie,
  Genre,
  Actor,
  Version,
  CreateMovieDto,
  UpdateMovieDto,
  movieApi,
} from "@/api/modules/movies";
import { actorsApi } from "@/api/modules/actors";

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
  const [genres, setGenres] = useState<Genre[]>(initialGenres);
  const [actors, setActors] = useState<Actor[]>(initialActors);
  const [versions, setVersions] = useState<Version[]>(initialVersions);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch all data on client-side (includes deleted items for management)
  useEffect(() => {
    const fetchClientData = async () => {
      try {
        // Fetch all genres, actors, and versions (including deleted ones for management)
        const [allGenres, allActors, allVersions] = await Promise.all([
          movieApi.getAllGenres(),
          actorsApi.getAll(),
          movieApi.getAllVersions(),
        ]);

        setGenres(allGenres);
        setActors(allActors);
        setVersions(allVersions);
      } catch (err) {
        console.error("Failed to fetch client data:", err);
        // Don't set error for auxiliary data since it's not critical for basic functionality
      }
    };

    fetchClientData();
  }, []);

  // Refresh movies from server
  const refreshMovies = async () => {
    try {
      setLoading(true);
      setError(null);
      // Fetch all movies with a high limit to get all data
      const moviesData = await movieApi.getAllMovies(1, 1000);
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
      genres={genres}
      actors={actors}
      versions={versions}
      loading={loading}
      error={error}
      onCreateMovie={createMovie}
      onUpdateMovie={updateMovie}
      onDeleteMovie={deleteMovie}
      onSoftDeleteMovie={softDeleteMovie}
      onClearError={clearError}
      onGenresChange={setGenres}
      onActorsChange={setActors}
      onVersionsChange={setVersions}
    />
  );
}
