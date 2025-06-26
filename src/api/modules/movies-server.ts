import { fetcher, buildUrl, handleApiError } from "../utils";
// import { fetcher } from "@/lib/api/fetcher";
import { Movie, Genre, Actor, Version } from "./movies";

// Server-side API functions (no authentication needed for public endpoints)
export const movieServerApi = {
  // Get all movies with pagination (server-side)
  async getAllMovies(page: number = 1, limit: number = 100): Promise<Movie[]> {
    try {
      const response = await fetcher(
        buildUrl(`/movies?page=${page}&limit=${limit}`)
      );
      // Return just the data array, not the pagination wrapper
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
      return await fetcher(buildUrl(`/movies?page=${page}&limit=${limit}`));
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  },

  // Get all genres (server-side)
  async getAllGenres(): Promise<Genre[]> {
    try {
      return await fetcher(buildUrl("/gernes"));
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  },

  // Get all actors (server-side)
  async getAllActors(): Promise<Actor[]> {
    try {
      return await fetcher(buildUrl("/actor"));
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  },

  // Get movie by ID (server-side)
  async getMovieById(id: number): Promise<Movie> {
    try {
      return await fetcher(buildUrl(`/movies/${id}`));
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  },
};
