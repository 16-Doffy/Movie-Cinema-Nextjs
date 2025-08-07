import { useState, useEffect, useCallback, useRef } from "react";
import { actorApi, Actor } from "@/api/modules/actors";

// ✅ Hook: Danh sách diễn viên với phân trang được cải tiến
interface UseActorsReturn {
  actors: Actor[];
  loading: boolean;
  error: string | null;
  totalPages: number;
  currentPage: number;
  fetchActors: (page?: number) => Promise<void>;
  refreshActors: () => Promise<void>;
}

export const useActors = (
  initialPage: number = 1,
  initialTake: number = 12
): UseActorsReturn => {
  const [actors, setActors] = useState<Actor[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [totalPages, setTotalPages] = useState(0);
  const [currentPage, setCurrentPage] = useState(initialPage);
  const [take] = useState(initialTake);

  // ✅ Cache để tránh fetch lại data đã có
  const cacheRef = useRef<Map<number, { data: Actor[]; totalPages: number }>>(
    new Map()
  );
  const abortControllerRef = useRef<AbortController | null>(null);

  const fetchActors = useCallback(
    async (page: number = currentPage) => {
      // ✅ Kiểm tra cache trước
      const cached = cacheRef.current.get(page);
      if (cached) {
        setActors(cached.data);
        setTotalPages(cached.totalPages);
        setCurrentPage(page);
        return;
      }

      // ✅ Cancel request cũ nếu có
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }

      // ✅ Tạo AbortController mới
      abortControllerRef.current = new AbortController();
      const signal = abortControllerRef.current.signal;

      setLoading(true);
      setError(null);

      try {
        const response = await actorApi.getAllActors(page, take, "");

        // ✅ Kiểm tra nếu request bị cancel
        if (signal.aborted) return;

        const { data, meta } = response;
        const totalPagesCount = meta?.totalPages || 1;

        // ✅ Cache kết quả
        cacheRef.current.set(page, {
          data,
          totalPages: totalPagesCount,
        });

        // ✅ Giới hạn cache size (max 10 pages)
        if (cacheRef.current.size > 10) {
          const firstKey = cacheRef.current.keys().next().value;
          if (firstKey !== undefined) {
            cacheRef.current.delete(firstKey);
          }
        }

        setActors(data);
        setTotalPages(totalPagesCount);
        setCurrentPage(page);
      } catch (err: any) {
        if (err.name === "AbortError") return; // Ignore aborted requests

        setError("Không thể tải danh sách diễn viên. Vui lòng thử lại.");
        console.error("Error fetching actors:", err);
      } finally {
        if (!signal.aborted) {
          setLoading(false);
        }
      }
    },
    [currentPage, take]
  );

  const refreshActors = useCallback(() => {
    // ✅ Clear cache khi refresh
    cacheRef.current.clear();
    return fetchActors(currentPage);
  }, [fetchActors, currentPage]);

  // ✅ Cleanup khi unmount
  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  // ✅ Fetch initial data
  useEffect(() => {
    fetchActors(initialPage);
  }, [initialPage]); // Remove fetchActors from deps to avoid infinite loop

  return {
    actors,
    loading,
    error,
    totalPages,
    currentPage,
    fetchActors,
    refreshActors,
  };
};

// ✅ Hook: Tìm kiếm diễn viên theo tên (improved)
interface UseActorSearchReturn {
  searchResults: Actor[];
  searching: boolean;
  searchError: string | null;
  searchActors: (query: string) => Promise<void>;
  clearSearch: () => void;
}

export const useActorSearch = (): UseActorSearchReturn => {
  const [searchResults, setSearchResults] = useState<Actor[]>([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);

  // ✅ Debounce và cache cho search
  const searchCacheRef = useRef<Map<string, Actor[]>>(new Map());
  const searchTimeoutRef = useRef<NodeJS.Timeout | undefined>(undefined);
  const abortControllerRef = useRef<AbortController | null>(null);

  const searchActors = useCallback(async (query: string) => {
    const trimmedQuery = query.trim().toLowerCase();

    if (!trimmedQuery) {
      setSearchResults([]);
      return;
    }

    // ✅ Kiểm tra cache
    const cached = searchCacheRef.current.get(trimmedQuery);
    if (cached) {
      setSearchResults(cached);
      return;
    }

    // ✅ Clear timeout cũ
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }

    // ✅ Cancel request cũ
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    // ✅ Debounce 300ms
    searchTimeoutRef.current = setTimeout(async () => {
      abortControllerRef.current = new AbortController();
      const signal = abortControllerRef.current.signal;

      setSearching(true);
      setSearchError(null);

      try {
        const results = await actorApi.searchActorByName(trimmedQuery);

        if (signal.aborted) return;

        // ✅ Cache kết quả
        searchCacheRef.current.set(trimmedQuery, results);

        // ✅ Giới hạn cache size
        if (searchCacheRef.current.size > 20) {
          const firstKey = searchCacheRef.current.keys().next().value;
          if (firstKey !== undefined) {
            searchCacheRef.current.delete(firstKey);
          }
        }

        setSearchResults(results);
      } catch (err: any) {
        if (err.name === "AbortError") return;

        setSearchError("Không thể tìm kiếm diễn viên. Vui lòng thử lại.");
        console.error("Error searching actors:", err);
      } finally {
        if (!signal.aborted) {
          setSearching(false);
        }
      }
    }, 300);
  }, []);

  const clearSearch = useCallback(() => {
    setSearchResults([]);
    setSearchError(null);

    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
  }, []);

  // ✅ Cleanup
  useEffect(() => {
    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  return {
    searchResults,
    searching,
    searchError,
    searchActors,
    clearSearch,
  };
};

// ✅ Hook: Lấy chi tiết 1 diễn viên theo ID (improved)
interface UseActorDetailReturn {
  actor: Actor | null;
  loading: boolean;
  error: string | null;
  fetchActor: (id: number) => Promise<void>;
}

export const useActorDetail = (): UseActorDetailReturn => {
  const [actor, setActor] = useState<Actor | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const cacheRef = useRef<Map<number, Actor>>(new Map());
  const abortControllerRef = useRef<AbortController | null>(null);

  const fetchActor = useCallback(async (id: number) => {
    // ✅ Kiểm tra cache
    const cached = cacheRef.current.get(id);
    if (cached) {
      setActor(cached);
      return;
    }

    // ✅ Cancel request cũ
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    abortControllerRef.current = new AbortController();
    const signal = abortControllerRef.current.signal;

    setLoading(true);
    setError(null);
    setActor(null);

    try {
      const actorData = await actorApi.getActorById(id);

      if (signal.aborted) return;

      // ✅ Cache kết quả
      cacheRef.current.set(id, actorData);

      // ✅ Giới hạn cache size
      if (cacheRef.current.size > 50) {
        const firstKey = cacheRef.current.keys().next().value;
        if (firstKey !== undefined) {
          cacheRef.current.delete(firstKey);
        }
      }

      setActor(actorData);
    } catch (err: any) {
      if (err.name === "AbortError") return;

      setError("Không thể tải thông tin diễn viên. Vui lòng thử lại.");
      console.error("Error fetching actor detail:", err);
    } finally {
      if (!signal.aborted) {
        setLoading(false);
      }
    }
  }, []);

  // ✅ Cleanup
  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  return {
    actor,
    loading,
    error,
    fetchActor,
  };
};
