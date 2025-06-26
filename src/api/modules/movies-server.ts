import { fetcher, buildUrl, handleApiError } from "../utils";
// import { fetcher } from "@/lib/api/fetcher";
import { Movie, Genre, Actor, Version } from "./movies";

// Server-side API functions (no authentication needed for public endpoints)
export const movieServerApi = {
  // Get all movies (server-side)
  async getAllMovies(): Promise<Movie[]> {
    try {
      return await fetcher(buildUrl("/movies"));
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
