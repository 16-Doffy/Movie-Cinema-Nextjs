import { buildUrl, handleApiError } from "../utils";
import { Movie, Genre, Actor, Version } from "./movies";

// Server-side API functions (no authentication needed for public endpoints)
export const movieServerApi = {
  // Get all movies with pagination (server-side)
  async getAllMovies(page: number = 1, limit: number = 100): Promise<Movie[]> {
    try {
      const res = await fetch(buildUrl(`/movies?page=${page}&limit=${limit}`), {
        credentials: "include",
      });
      const response = await res.json();
      return response.data || [];
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  },

  // Get movies with pagination info (server-side)
  async getMoviesPaginated(
    page: number = 1,
    limit: number = 10
  ): Promise<{
    data: Movie[];
    total: number;
    page: number;
    limit: number;
  }> {
    try {
      const res = await fetch(buildUrl(`/movies?page=${page}&limit=${limit}`), {
        credentials: "include",
      });
      return await res.json();
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  },

  // Get all genres (server-side)
  async getAllGenres(): Promise<Genre[]> {
    try {
      const res = await fetch(buildUrl("/gernes"), { credentials: "include" });
      return await res.json();
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  },

  // Get all actors (server-side)
  async getAllActors(): Promise<Actor[]> {
    try {
      const res = await fetch(buildUrl("/actor"), { credentials: "include" });
      return await res.json();
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  },

  // Get movie by ID (server-side)
  async getMovieById(id: number): Promise<Movie> {
    try {
      const res = await fetch(buildUrl(`/movies/${id}`), { credentials: "include" });
      return await res.json();
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  },
};
