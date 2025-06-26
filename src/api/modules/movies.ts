import { fetcher, buildUrl, handleApiError } from "../utils";
// import { fetcher } from "@/lib/api/fetcher";

// Types based on the backend DTOs
export interface Movie {
  id: number;
  name: string;
  content: string;
  director: string;
  duration: number;
  from_date: Date;
  to_date: Date;
  production_company: string;
  thumbnail: string;
  banner: string;
  limited_age?: string;
  trailer?: string;
  nation?: string;
  is_deleted: boolean;
  actors?: Actor[];
  gernes?: Genre[];
  versions?: Version[];
}

export interface CreateMovieDto {
  name?: string;
  content?: string;
  director?: string;
  duration?: number;
  from_date?: Date;
  to_date?: Date;
  production_company?: string;
  thumbnail?: string;
  banner?: string;
  limited_age?: string;
  trailer?: string;
  nation?: string;
  id_Gerne?: number[];
  id_Actor?: number[];
  id_Version?: number[];
}

export interface UpdateMovieDto extends Partial<CreateMovieDto> {}

export interface Genre {
  id: number;
  genre_name: string;
  is_deleted?: boolean; // Optional for simplified responses
}

export interface Actor {
  id: number;
  name: string;
  stage_name?: string;
  gender?: string;
  date_of_birth?: Date;
  nationality?: string;
  biography?: string;
  profile_image?: string;
  is_deleted?: boolean; // Optional for simplified responses
}

export interface Version {
  id: number;
  name: string;
  is_deleted?: boolean; // Optional for simplified responses
}

// API Functions
export const movieApi = {
  // Get all movies with pagination
  async getAllMovies(page: number = 1, limit: number = 100): Promise<Movie[]> {
    try {
      const response = await fetcher(buildUrl(`/movies?page=${page}&limit=${limit}`));
      // Return just the data array, not the pagination wrapper
      return response.data || [];
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  },

  // Get movies with pagination info
  async getMoviesPaginated(page: number = 1, limit: number = 10): Promise<{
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

  // Get movie by ID
  async getMovieById(id: number): Promise<Movie> {
    try {
      return await fetcher(buildUrl(`/movies/${id}`));
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  },

  // Create new movie
  async createMovie(movieData: CreateMovieDto): Promise<Movie> {
    try {
      // Ensure proper data formatting for creation
      const formattedMovieData: any = {};

      // Required fields - always include even if empty (backend might need them)
      formattedMovieData.name = movieData.name
        ? String(movieData.name).trim()
        : "";
      formattedMovieData.content = movieData.content
        ? String(movieData.content).trim()
        : "";
      formattedMovieData.director = movieData.director
        ? String(movieData.director).trim()
        : "";
      formattedMovieData.duration = movieData.duration || 0;
      formattedMovieData.production_company = movieData.production_company
        ? String(movieData.production_company).trim()
        : "";
      formattedMovieData.thumbnail = movieData.thumbnail
        ? String(movieData.thumbnail).trim()
        : "";

      // Optional fields - only include if they have values
      if (movieData.banner && movieData.banner.trim()) {
        formattedMovieData.banner = String(movieData.banner).trim();
      }
      if (movieData.limited_age !== undefined && movieData.limited_age.trim()) {
        formattedMovieData.limited_age = String(movieData.limited_age).trim();
      }
      if (movieData.trailer && movieData.trailer.trim()) {
        formattedMovieData.trailer = String(movieData.trailer).trim();
      }
      if (movieData.nation && movieData.nation.trim()) {
        formattedMovieData.nation = String(movieData.nation).trim();
      }

      // Arrays - only include if they have items (backend throws error for empty arrays)
      if (movieData.id_Gerne && movieData.id_Gerne.length > 0) {
        formattedMovieData.id_Gerne = movieData.id_Gerne;
      }
      if (movieData.id_Actor && movieData.id_Actor.length > 0) {
        formattedMovieData.id_Actor = movieData.id_Actor;
      }
      if (movieData.id_Version && movieData.id_Version.length > 0) {
        formattedMovieData.id_Version = movieData.id_Version;
      }

      // Dates - format as YYYY-MM-DD strings
      if (movieData.from_date) {
        formattedMovieData.from_date =
          movieData.from_date instanceof Date
            ? movieData.from_date.toISOString().split("T")[0]
            : movieData.from_date;
      }
      if (movieData.to_date) {
        formattedMovieData.to_date =
          movieData.to_date instanceof Date
            ? movieData.to_date.toISOString().split("T")[0]
            : movieData.to_date;
      }

      return await fetcher(buildUrl("/movies"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formattedMovieData),
      });
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  },

  // Update movie
  async updateMovie(id: number, movieData: UpdateMovieDto): Promise<Movie> {
    try {
      // Ensure proper data formatting
      const formattedMovieData = {
        ...movieData,
        // Ensure string fields are strings
        ...(movieData.limited_age !== undefined && {
          limited_age: movieData.limited_age,
        }),
        ...(movieData.trailer !== undefined && {
          trailer: String(movieData.trailer || ""),
        }),
        ...(movieData.nation !== undefined && {
          nation: String(movieData.nation || ""),
        }),
        ...(movieData.name !== undefined && {
          name: String(movieData.name || ""),
        }),
        ...(movieData.content !== undefined && {
          content: String(movieData.content || ""),
        }),
        ...(movieData.director !== undefined && {
          director: String(movieData.director || ""),
        }),
        ...(movieData.production_company !== undefined && {
          production_company: String(movieData.production_company || ""),
        }),
        ...(movieData.thumbnail !== undefined && {
          thumbnail: String(movieData.thumbnail || ""),
        }),
        ...(movieData.banner !== undefined && {
          banner: String(movieData.banner || ""),
        }),
        // Ensure dates are formatted as YYYY-MM-DD strings
        ...(movieData.from_date && {
          from_date:
            movieData.from_date instanceof Date
              ? movieData.from_date.toISOString().split("T")[0]
              : movieData.from_date,
        }),
        ...(movieData.to_date && {
          to_date:
            movieData.to_date instanceof Date
              ? movieData.to_date.toISOString().split("T")[0]
              : movieData.to_date,
        }),
      };

      return await fetcher(buildUrl(`/movies/${id}`), {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formattedMovieData),
      });
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  },

  // Hard delete movie
  async deleteMovie(id: number): Promise<{ message: string }> {
    try {
      return await fetcher(buildUrl(`/movies/${id}`), {
        method: "DELETE",
      });
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  },

  // Soft delete movie
  async softDeleteMovie(id: number): Promise<{ message: string }> {
    try {
      return await fetcher(buildUrl(`/movies/${id}`), {
        method: "PATCH",
      });
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  },

  // Get all genres
  async getAllGenres(): Promise<Genre[]> {
    try {
      return await fetcher(buildUrl("/gernes"));
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  },

  // Get all actors
  async getAllActors(): Promise<Actor[]> {
    try {
      return await fetcher(buildUrl("/actor"));
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  },

  // Get movie actors
  async getMovieActors(movieId: number): Promise<Actor[]> {
    try {
      return await fetcher(buildUrl(`/movies/${movieId}/actors`));
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  },

  // Get movie genres
  async getMovieGenres(movieId: number): Promise<Genre[]> {
    try {
      return await fetcher(buildUrl(`/movies/${movieId}/gernes`));
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  },

  // Get movie versions
  async getMovieVersions(movieId: number): Promise<Version[]> {
    try {
      return await fetcher(buildUrl(`/movies/${movieId}/versions`));
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  },

  // Get all versions
  async getAllVersions(): Promise<Version[]> {
    try {
      return await fetcher(buildUrl("/versions"));
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  },

  // ==================== GENRE CRUD OPERATIONS ====================
  
  // Create genre
  async createGenre(data: { genre_name: string }): Promise<Genre> {
    try {
      return await fetcher(buildUrl("/gernes"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  },

  // Update genre
  async updateGenre(id: number, data: { genre_name: string }): Promise<Genre> {
    try {
      return await fetcher(buildUrl(`/gernes/${id}`), {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  },

  // Soft delete genre
  async softDeleteGenre(id: number): Promise<{ message: string }> {
    try {
      return await fetcher(buildUrl(`/gernes/${id}/soft-delete`), {
        method: "PATCH",
      });
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  },

  // Hard delete genre
  async deleteGenre(id: number): Promise<{ message: string }> {
    try {
      return await fetcher(buildUrl(`/gernes/${id}`), {
        method: "DELETE",
      });
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  },

  // ==================== VERSION CRUD OPERATIONS ====================
  
  // Create version
  async createVersion(data: { name: string }): Promise<Version> {
    try {
      return await fetcher(buildUrl("/versions"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  },

  // Update version
  async updateVersion(id: number, data: { name: string }): Promise<Version> {
    try {
      return await fetcher(buildUrl(`/versions/${id}`), {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  },

  // Soft delete version
  async softDeleteVersion(id: number): Promise<{ message: string }> {
    try {
      return await fetcher(buildUrl(`/versions/${id}/soft-delete`), {
        method: "PATCH",
      });
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  },

  // Hard delete version
  async deleteVersion(id: number): Promise<{ message: string }> {
    try {
      return await fetcher(buildUrl(`/versions/${id}`), {
        method: "DELETE",
      });
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  },
};
