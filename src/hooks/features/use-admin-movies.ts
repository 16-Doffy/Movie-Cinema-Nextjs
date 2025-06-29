import { useState, useEffect } from "react";
import {
  movieApi,
  Movie,
  CreateMovieDto,
  UpdateMovieDto,
  Genre,
  Actor,
  Version,
} from "@/api/modules/movies";

export function useAdminMovies() {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [genres, setGenres] = useState<Genre[]>([]);
  const [actors, setActors] = useState<Actor[]>([]);
  const [versions, setVersions] = useState<Version[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch all movies
  const fetchMovies = async () => {
    try {
      setLoading(true);
      setError(null);
      // Fetch all movies with high limit for admin management
      const moviesData = await movieApi.getAllMovies(1, 1000);
      setMovies(moviesData);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch movies");
    } finally {
      setLoading(false);
    }
  };

  // Fetch all genres
  const fetchGenres = async () => {
    try {
      const genresData = await movieApi.getAllGenres();
      setGenres(genresData.filter((genre) => !genre.is_deleted));
    } catch (err) {
      console.error("Failed to fetch genres:", err);
    }
  };

  // Fetch all actors
  const fetchActors = async () => {
    try {
      const actorsData = await movieApi.getAllActors();
      setActors(actorsData.filter((actor) => !actor.is_deleted));
    } catch (err) {
      console.error("Failed to fetch actors:", err);
    }
  };

  // Fetch all versions
  const fetchVersions = async () => {
    try {
      const versionsData = await movieApi.getAllVersions();
      setVersions(versionsData.filter((version) => !version.is_deleted));
    } catch (err) {
      console.error("Failed to fetch versions:", err);
    }
  };

  // Create new movie
  const createMovie = async (movieData: CreateMovieDto): Promise<boolean> => {
    try {
      setLoading(true);
      setError(null);
      await movieApi.createMovie(movieData);
      await fetchMovies(); // Refresh the list
      return true;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Failed to create movie";
      setError(errorMessage);
      console.error("Create movie error:", errorMessage);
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
      await fetchMovies(); // Refresh the list
      return true;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Failed to update movie";
      setError(errorMessage);
      console.error("Update movie error:", errorMessage);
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
      await fetchMovies(); // Refresh the list
      return true;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Failed to delete movie";
      setError(errorMessage);
      console.error("Delete movie error:", errorMessage);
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
      await fetchMovies(); // Refresh the list
      return true;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Failed to soft delete movie";
      setError(errorMessage);
      console.error("Soft delete movie error:", errorMessage);
      return false;
    } finally {
      setLoading(false);
    }
  };

  // Get movie by ID
  const getMovieById = async (id: number): Promise<Movie | null> => {
    try {
      setLoading(true);
      setError(null);
      const movie = await movieApi.getMovieById(id);
      return movie;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch movie");
      return null;
    } finally {
      setLoading(false);
    }
  };

  // Get movie with relationships
  const getMovieWithRelations = async (id: number) => {
    try {
      const [movie, movieActors, movieGenres] = await Promise.all([
        movieApi.getMovieById(id),
        movieApi.getMovieActors(id),
        movieApi.getMovieGenres(id),
      ]);

      return {
        ...movie,
        actors: movieActors,
        gernes: movieGenres,
      };
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to fetch movie details"
      );
      return null;
    }
  };

  // Initialize data
  useEffect(() => {
    fetchMovies();
    fetchGenres();
    fetchActors();
    fetchVersions();
  }, []);

  // Clear error
  const clearError = () => setError(null);

  // Filter functions
  const getActiveMovies = () => movies.filter((movie) => !movie.is_deleted);
  const getDeletedMovies = () => movies.filter((movie) => movie.is_deleted);

  return {
    // State
    movies,
    genres,
    actors,
    versions,
    loading,
    error,

    // Actions
    fetchMovies,
    createMovie,
    updateMovie,
    deleteMovie,
    softDeleteMovie,
    getMovieById,
    getMovieWithRelations,
    clearError,

    // Computed
    getActiveMovies,
    getDeletedMovies,
  };
}
