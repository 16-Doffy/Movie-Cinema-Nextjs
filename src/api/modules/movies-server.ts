import { buildUrl, handleApiError } from "../utils";
import { Movie, Genre, Actor, Version } from "./movies";

// Server-side API functions (no authentication needed for public endpoints)
export const movieServerApi = {
  // Get all movies for user (server-side) - uses user endpoint
  async getAllMovies(): Promise<Movie[]> {
    try {
      const res = await fetch(buildUrl(`/movies/user`), {
        credentials: "include",
      });
      const response = await res.json();
      return Array.isArray(response) ? response : [];
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  },

  // Get all genres (server-side) - uses admin endpoint for full access
  async getAllGenres(): Promise<Genre[]> {
    try {
      const response = await this.getAllGenresAdmin({
        page: 1,
        take: 100,
        sortBy: "gerne.genre_name",
        sortOrder: "ASC",
      });
      return response.data;
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  },

  // Get all genres for admin with pagination (server-side)
  async getAllGenresAdmin(
    filters: {
      page?: number;
      take?: number;
      search?: string;
      sortBy?: string;
      sortOrder?: "ASC" | "DESC";
    } = {}
  ): Promise<{
    data: Genre[];
    meta: {
      total: number;
      page: number;
      pageSize: number;
      totalPages: number;
    };
  }> {
    try {
      const params = new URLSearchParams();

      if (filters.page) params.append("page", filters.page.toString());
      if (filters.take) params.append("take", filters.take.toString());
      if (filters.search) params.append("search", filters.search);
      if (filters.sortBy) params.append("sortBy", filters.sortBy);
      if (filters.sortOrder) params.append("sortOrder", filters.sortOrder);

      const url = params.toString()
        ? `/gernes/admin?${params.toString()}`
        : "/gernes/admin";
      const res = await fetch(buildUrl(url), { credentials: "include" });
      const data = await res.json();

      return {
        data: Array.isArray(data?.data) ? data.data : [],
        meta: {
          total: data?.meta?.total || 0,
          page: data?.meta?.page || 1,
          pageSize: data?.meta?.pageSize || 10,
          totalPages: data?.meta?.totalPages || 0,
        },
      };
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
      const res = await fetch(buildUrl(`/movies/${id}`), {
        credentials: "include",
      });
      return await res.json();
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  },

  // Get all versions (server-side) - legacy endpoint
  async getAllVersions(): Promise<Version[]> {
    try {
      const res = await fetch(buildUrl("/versions"), {
        credentials: "include",
      });
      return await res.json();
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  },

  // Get all versions for admin with pagination (server-side)
  async getAllVersionsAdmin(
    filters: {
      page?: number;
      take?: number;
      search?: string;
      sortBy?: string;
      sortOrder?: "ASC" | "DESC";
      is_deleted?: boolean;
    } = {}
  ): Promise<{
    data: Version[];
    meta: {
      total: number;
      page: number;
      pageSize: number;
      totalPages: number;
    };
  }> {
    try {
      const params = new URLSearchParams();

      if (filters.page) params.append("page", filters.page.toString());
      if (filters.take) params.append("take", filters.take.toString());
      if (filters.search) params.append("search", filters.search);
      if (filters.sortBy) params.append("sortBy", filters.sortBy);
      if (filters.sortOrder) params.append("sortOrder", filters.sortOrder);
      if (filters.is_deleted !== undefined)
        params.append("is_deleted", filters.is_deleted.toString());

      const url = params.toString()
        ? `/versions/admin?${params.toString()}`
        : "/versions/admin";
      const res = await fetch(buildUrl(url), { credentials: "include" });
      const data = await res.json();

      return {
        data: Array.isArray(data?.data) ? data.data : [],
        meta: {
          total: data?.meta?.total || 0,
          page: data?.meta?.page || 1,
          pageSize: data?.meta?.pageSize || 10,
          totalPages: data?.meta?.totalPages || 0,
        },
      };
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  },
};
