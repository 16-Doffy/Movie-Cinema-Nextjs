import { useState, useEffect, useCallback } from "react";
import { actorApi, Actor } from "@/api/modules/actors";

// ✅ Hook: Danh sách diễn viên với phân trang (dùng được cho admin)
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
  const [take] = useState(initialTake); // ✅ Lưu take cố định trong state

  const fetchActors = useCallback(
    async (page: number = currentPage) => {
      setLoading(true);
      setError(null);

      try {
        const response = await actorApi.getAllActors(page, take); // ✅ dùng take
        setActors(response.data);
        setTotalPages(response.meta?.totalPages || 1);
        setCurrentPage(page);
      } catch (err) {
        setError("Không thể tải danh sách diễn viên. Vui lòng thử lại.");
        console.error("Error fetching actors:", err);
      } finally {
        setLoading(false);
      }
    },
    [currentPage, take]
  );

  const refreshActors = useCallback(
    () => fetchActors(currentPage),
    [fetchActors, currentPage]
  );

  useEffect(() => {
    fetchActors(initialPage);
  }, [fetchActors, initialPage]);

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

// ✅ Hook: Tìm kiếm diễn viên theo tên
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

  const searchActors = useCallback(async (query: string) => {
    if (!query.trim()) {
      setSearchResults([]);
      return;
    }

    setSearching(true);
    setSearchError(null);

    try {
      const results = await actorApi.searchActorByName(query);
      setSearchResults(results);
    } catch (err) {
      setSearchError("Không thể tìm kiếm diễn viên. Vui lòng thử lại.");
      console.error("Error searching actors:", err);
    } finally {
      setSearching(false);
    }
  }, []);

  const clearSearch = useCallback(() => {
    setSearchResults([]);
    setSearchError(null);
  }, []);

  return {
    searchResults,
    searching,
    searchError,
    searchActors,
    clearSearch,
  };
};

// ✅ Hook: Lấy chi tiết 1 diễn viên theo ID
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

  const fetchActor = useCallback(async (id: number) => {
    setLoading(true);
    setError(null);
    setActor(null);

    try {
      const actorData = await actorApi.getActorById(id);
      setActor(actorData);
    } catch (err) {
      setError("Không thể tải thông tin diễn viên. Vui lòng thử lại.");
      console.error("Error fetching actor detail:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    actor,
    loading,
    error,
    fetchActor,
  };
};
