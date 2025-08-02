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
  initialStats = { total: 0, active: 0, deleted: 0 } 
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
  const [itemsPerPage, setItemsPerPage] = useState(12);
  const [totalItems, setTotalItems] = useState(initialStats.total);
  const [totalPages, setTotalPages] = useState(0);

  // Server-side data state - initialize with props
  const [genres, setGenres] = useState<Genre[]>(initialGenres);
  const [hasInitialData, setHasInitialData] = useState(initialGenres.length > 0);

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

    // Add status filter - note: genres API doesn't support is_deleted filter
    // We'll handle this by fetching all and filtering client-side for now
    // In a real implementation, the API should support is_deleted filtering

    return baseFilters;
  }, [searchTerm, currentPage, itemsPerPage]);

  // Memoized stats
  const stats = useMemo(
    () => ({
      total: totalItems,
      active: genres.filter(g => !g.is_deleted).length,
      deleted: genres.filter(g => g.is_deleted).length,
      filtered: genres.length,
    }),
    [totalItems, genres]
  );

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
      const allGenres = response.data;
      
      // Apply client-side status filtering since API doesn't support is_deleted filter
      let filteredGenres = allGenres;
      if (filterStatus === "active") {
        filteredGenres = allGenres.filter((g) => !g.is_deleted);
      } else if (filterStatus === "deleted") {
        filteredGenres = allGenres.filter((g) => g.is_deleted);
      }
      
      setGenres(filteredGenres);
      setTotalItems(response.meta.total);
      setTotalPages(response.meta.totalPages);
      setCurrentPage(response.meta.page);
      setItemsPerPage(response.meta.pageSize);
      setHasInitialData(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch genres");
    } finally {
      setLoading(false);
    }
  }, [filters, filterStatus]);

  // Fetch genres when filters change
  useEffect(() => {
    // Reset to page 1 when search or filter changes
    if (searchTerm.trim() || filterStatus !== "active") {
      setCurrentPage(1);
    }
    
    // If we have initial data and no search term and active filter, use initial data
    if (hasInitialData && !searchTerm.trim() && filterStatus === "active" && currentPage === 1) {
      // Apply client-side filtering to initial data
      let filteredGenres = initialGenres;
      if (filterStatus === "active") {
        filteredGenres = initialGenres.filter((g) => !g.is_deleted);
      } else if (filterStatus === "deleted") {
        filteredGenres = initialGenres.filter((g) => g.is_deleted);
      }
      
      setGenres(filteredGenres);
      setTotalItems(initialStats.total);
      setTotalPages(Math.ceil(initialStats.total / itemsPerPage));
    } else {
      // Fetch from server if we need to search, change filters, or paginate
      fetchGenres();
    }
  }, [fetchGenres, hasInitialData, searchTerm, filterStatus, currentPage, itemsPerPage, initialGenres, initialStats]);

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

  const handleRestoreClick = useCallback(async (genre: Genre) => {
    try {
      setLoading(true);
      setError(null);
      
      await movieApi.restoreGenre(genre.id);
      await refreshGenres();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to restore genre");
    } finally {
      setLoading(false);
    }
  }, [refreshGenres]);

  const handleResetFilters = useCallback(() => {
    setSearchTerm("");
    setFilterStatus("active");
    setCurrentPage(1);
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
