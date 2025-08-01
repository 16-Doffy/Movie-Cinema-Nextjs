import { useState, useMemo, useCallback, useEffect } from "react";
import { Genre, movieApi } from "@/api/modules/movies";

interface GenreFormData {
  genre_name: string;
}

interface GenreFilters {
  search?: string;
  is_deleted?: boolean;
  page?: number;
  take?: number;
  sortBy?: string;
  sortOrder?: "ASC" | "DESC";
}

interface UseGenreManagementProps {
  initialGenres?: Genre[];
  initialStats?: {
    total: number;
    active: number;
    deleted: number;
  };
}

export function useGenreManagement({
  initialGenres = [],
  initialStats = { total: 0, active: 0, deleted: 0 },
}: UseGenreManagementProps = {}) {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState<
    "all" | "active" | "deleted"
  >("active");
  const [editingGenre, setEditingGenre] = useState<Genre | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [formData, setFormData] = useState<GenreFormData>({ genre_name: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showDeleteDialog, setShowDeleteDialog] = useState<{
    genre: Genre;
    type: "soft" | "hard";
  } | null>(null);

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(9);
  const [totalItems, setTotalItems] = useState(initialStats.total);
  const [totalPages, setTotalPages] = useState(0);

  // Server-side data state
  const [genres, setGenres] = useState<Genre[]>(initialGenres);
  const [stats, setStats] = useState({
    total: initialStats.total,
    active: initialStats.active,
    deleted: initialStats.deleted,
    filtered: initialGenres.length,
  });
  const [hasFetched, setHasFetched] = useState(false);

  // Build server-side filters with pagination
  const filters = useMemo((): GenreFilters => {
    const baseFilters: GenreFilters = {
      page: currentPage,
      take: itemsPerPage,
      sortBy: "gerne.genre_name",
      sortOrder: "ASC",
    };

    // Add search filter
    if (searchTerm.trim()) {
      baseFilters.search = searchTerm.trim();
    }

    // Add status filter - now supported by backend
    if (filterStatus === "active") {
      baseFilters.is_deleted = false;
    } else if (filterStatus === "deleted") {
      baseFilters.is_deleted = true;
    }

    return baseFilters;
  }, [searchTerm, currentPage, itemsPerPage, filterStatus]);

  // Determine if we should use initial data (first render, page 1, no search/filter)
  const shouldUseInitialData =
    !hasFetched &&
    currentPage === 1 &&
    itemsPerPage === 9 &&
    !searchTerm.trim() &&
    filterStatus === "active";

  // Memoized callbacks
  const handleCreateClick = useCallback(() => {
    setEditingGenre(null);
    setIsCreating(true);
    setFormData({ genre_name: "" });
  }, []);

  const handleEditClick = useCallback((genre: Genre) => {
    setEditingGenre(genre);
    setIsCreating(false);
    setFormData({ genre_name: genre.genre_name });
  }, []);

  const handleCancelEdit = useCallback(() => {
    setEditingGenre(null);
    setIsCreating(false);
    setFormData({ genre_name: "" });
    setError(null);
  }, []);

  // Fetch genres with server-side filtering and pagination
  const fetchGenres = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await movieApi.getAllGenresAdmin(filters);
      const genres = response.data;

      setGenres(genres);
      setTotalItems(response.meta.total);
      setTotalPages(response.meta.totalPages);
      setCurrentPage(response.meta.page);
      setItemsPerPage(response.meta.pageSize);
      setStats({
        total: response.meta.total,
        active: response.meta.activeCount || 0,
        deleted: response.meta.deletedCount || 0,
        filtered: genres.length,
      });
      setHasFetched(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch genres");
    } finally {
      setLoading(false);
    }
  }, [filters]);

  // Fetch genres when filters change, but only if not using initial data
  useEffect(() => {
    if (!shouldUseInitialData) {
      fetchGenres();
    } else {
      // Use initial data
      setGenres(initialGenres);
      setTotalItems(initialStats.total);
      setTotalPages(Math.ceil(initialStats.total / itemsPerPage));
      setStats({
        total: initialStats.total,
        active: initialStats.active,
        deleted: initialStats.deleted,
        filtered: initialGenres.length,
      });
    }
  }, [
    fetchGenres,
    shouldUseInitialData,
    initialGenres,
    initialStats,
    itemsPerPage,
  ]);

  const refreshGenres = useCallback(async () => {
    await fetchGenres();
  }, [fetchGenres]);

  // Pagination handlers
  const goToPage = useCallback((page: number) => {
    setCurrentPage(page);
  }, []);

  const changeItemsPerPage = useCallback((newItemsPerPage: number) => {
    setItemsPerPage(newItemsPerPage);
    setCurrentPage(1); // Reset to first page when changing items per page
  }, []);

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      if (!formData.genre_name.trim()) {
        setError("Genre name is required");
        return;
      }

      try {
        setLoading(true);
        setError(null);

        if (isCreating) {
          await movieApi.createGenre({
            genre_name: formData.genre_name.trim(),
          });
        } else if (editingGenre) {
          await movieApi.updateGenre(editingGenre.id, {
            genre_name: formData.genre_name.trim(),
          });
        }

        await refreshGenres();
        handleCancelEdit();
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to save genre");
      } finally {
        setLoading(false);
      }
    },
    [formData, isCreating, editingGenre, refreshGenres, handleCancelEdit]
  );

  const handleDeleteClick = useCallback(
    (genre: Genre, type: "soft" | "hard") => {
      setShowDeleteDialog({ genre, type });
    },
    []
  );

  const confirmDelete = useCallback(async () => {
    if (!showDeleteDialog) return;

    try {
      setLoading(true);
      setError(null);

      const { genre, type } = showDeleteDialog;
      if (type === "soft") {
        await movieApi.softDeleteGenre(genre.id);
      } else {
        await movieApi.deleteGenre(genre.id);
      }

      await refreshGenres();
      setShowDeleteDialog(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete genre");
    } finally {
      setLoading(false);
    }
  }, [showDeleteDialog, refreshGenres]);

  const handleRestoreClick = useCallback(
    async (genre: Genre) => {
      try {
        setLoading(true);
        setError(null);

        await movieApi.restoreGenre(genre.id);
        await refreshGenres();
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to restore genre"
        );
      } finally {
        setLoading(false);
      }
    },
    [refreshGenres]
  );

  const handleResetFilters = useCallback(() => {
    setSearchTerm("");
    setFilterStatus("active");
    setCurrentPage(1);
    setItemsPerPage(9);
    setHasFetched(false);
  }, []);

  const clearSearch = useCallback(() => setSearchTerm(""), []);
  const dismissError = useCallback(() => setError(null), []);

  return {
    // State
    searchTerm,
    setSearchTerm,
    filterStatus,
    setFilterStatus,
    editingGenre,
    isCreating,
    formData,
    setFormData,
    loading,
    error,
    showDeleteDialog,
    setShowDeleteDialog,

    // Pagination
    currentPage,
    itemsPerPage,
    totalItems,
    totalPages,
    goToPage,
    changeItemsPerPage,

    // Computed
    genres,
    stats,

    // Actions
    handleCreateClick,
    handleEditClick,
    handleCancelEdit,
    refreshGenres,
    handleSubmit,
    handleDeleteClick,
    confirmDelete,
    handleRestoreClick,
    handleResetFilters,
    clearSearch,
    dismissError,
  };
}
