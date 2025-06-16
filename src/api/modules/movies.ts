import { buildUrl, fetcher, handleApiError } from '../utils';
import { Movie } from '../types';

// Constants for error messages
const MOVIE_ERRORS = {
  NOT_FOUND: 'Movie not found',
  INVALID_ID: 'Invalid movie ID',
  INVALID_DATA: 'Invalid movie data',
  INVALID_STATUS: 'Invalid movie status'
} as const;

// Cache implementation
const cache = new Map<string, { data: any; timestamp: number }>();
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

const getFromCache = (key: string) => {
  const cached = cache.get(key);
  if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
    return cached.data;
  }
  return null;
};

const setCache = (key: string, data: any) => {
  cache.set(key, { data, timestamp: Date.now() });
};

// Validation functions
const validateId = (id: string): boolean => {
  return typeof id === 'string' && id.trim().length > 0;
};

const validateMovieData = (data: Partial<Movie>): boolean => {
  return !!data && typeof data === 'object' && Object.keys(data).length > 0;
};

/**
 * API module để quản lý phim
 */
export const moviesApi = {
  /**
   * Lấy danh sách tất cả phim
   * @returns Danh sách phim
   */
  getAll: async (): Promise<Movie[] | undefined> => {
    const cacheKey = '/movies';
    const cachedData = getFromCache(cacheKey);
    if (cachedData) return cachedData;
    try {
      const data = await fetcher(buildUrl('/movies'));
      setCache(cacheKey, data);
      return data;
    } catch (error) {
      handleApiError(error);
    }
  },

  /**
   * Lấy thông tin chi tiết của một phim
   * @param id ID của phim
   * @returns Thông tin phim
   */
  getById: async (id: string): Promise<Movie | undefined> => {
    if (!validateId(id)) {
      throw new Error(MOVIE_ERRORS.INVALID_ID);
    }

    const cacheKey = `/movies/${id}`;
    const cachedData = getFromCache(cacheKey);
    if (cachedData) return cachedData;
    try {
      const data = await fetcher(buildUrl(`/movies/${id}`));
      setCache(cacheKey, data);
      return data;
    } catch (error) {
      handleApiError(error);
    }
  },

  /**
   * Tạo một phim mới
   * @param data Thông tin phim cần tạo
   * @returns Thông tin phim đã tạo
   */
  create: async (data: Omit<Movie, 'id'>): Promise<Movie | undefined> => {
    if (!validateMovieData(data)) {
      throw new Error(MOVIE_ERRORS.INVALID_DATA);
    }
    try {
      return await fetcher(buildUrl('/movies'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
    } catch (error) {
      handleApiError(error);
    }
  },

  /**
   * Cập nhật thông tin phim
   * @param id ID của phim cần cập nhật
   * @param data Thông tin cần cập nhật
   * @returns Thông tin phim sau khi cập nhật
   */
  update: async (id: string, data: Partial<Movie>): Promise<Movie | undefined> => {
    if (!validateId(id)) {
      throw new Error(MOVIE_ERRORS.INVALID_ID);
    }
    if (!validateMovieData(data)) {
      throw new Error(MOVIE_ERRORS.INVALID_DATA);
    }
    try {
      return await fetcher(buildUrl(`/movies/${id}`), {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
    } catch (error) {
      handleApiError(error);
    }
  },

  /**
   * Xóa một phim
   * @param id ID của phim cần xóa
   * @returns Thông báo kết quả
   */
  delete: async (id: string): Promise<{ message: string } | undefined> => {
    if (!validateId(id)) {
      throw new Error(MOVIE_ERRORS.INVALID_ID);
    }
    try {
      return await fetcher(buildUrl(`/movies/${id}`), {
        method: 'DELETE'
      });
    } catch (error) {
      handleApiError(error);
    }
  },

  /**
   * Lấy danh sách phim đang chiếu
   * @returns Danh sách phim đang chiếu
   */
  getNowShowing: async (): Promise<Movie[] | undefined> => {
    const cacheKey = '/movies/now_showing';
    const cachedData = getFromCache(cacheKey);
    if (cachedData) return cachedData;
    try {
      const data = await fetcher(buildUrl('/movies?status=now_showing'));
      setCache(cacheKey, data);
      return data;
    } catch (error) {
      handleApiError(error);
    }
  },

  /**
   * Lấy danh sách phim sắp chiếu
   * @returns Danh sách phim sắp chiếu
   */
  getComingSoon: async (): Promise<Movie[] | undefined> => {
    try {
      return await fetcher(buildUrl('/movies?status=coming_soon'));
    } catch (error) {
      handleApiError(error);
    }
  },

  /**
   * Lấy danh sách phim theo thể loại
   * @param genre Thể loại phim
   * @returns Danh sách phim thuộc thể loại
   */
  getByGenre: async (genre: string): Promise<Movie[] | undefined> => {
    try {
      return await fetcher(buildUrl(`/movies?genre=${genre}`));
    } catch (error) {
      handleApiError(error);
    }
  },

  /**
   * Tìm kiếm phim
   * @param query Từ khóa tìm kiếm
   * @returns Danh sách phim phù hợp
   */
  search: async (query: string): Promise<Movie[] | undefined> => {
    try {
      return await fetcher(buildUrl(`/movies/search?q=${encodeURIComponent(query)}`));
    } catch (error) {
      handleApiError(error);
    }
  }
};