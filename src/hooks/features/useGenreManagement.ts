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

export function useGenreManagement() {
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

  // Server-side data state
  const [genres, setGenres] = useState<Genre[]>([]);
  const [totalGenres, setTotalGenres] = useState(0);
  const [activeCount, setActiveCount] = useState(0);
  const [deletedCount, setDeletedCount] = useState(0);

  // Build server-side filters
  const filters = useMemo((): GenreFilters => {
    const baseFilters: GenreFilters = {
      page: 1,
      take: 100,
      sortBy: "gerne.genre_name",
      sortOrder: "ASC",
    };

    // Add search filter
    if (searchTerm.trim()) {
      baseFilters.search = searchTerm.trim();
    }

    // Note: is_deleted filtering is not supported by the genres API
    // We'll handle status filtering client-side after fetching

    return baseFilters;
  }, [searchTerm]);

  // Memoized stats
  const stats = useMemo(
    () => ({
      total: totalGenres,
      active: activeCount,
      deleted: deletedCount,
      filtered: genres.length,
    }),
    [totalGenres, activeCount, deletedCount, genres.length]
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

  // Fetch genres with server-side filtering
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
      
      // Calculate counts from all genres
      const activeCount = allGenres.filter((g) => !g.is_deleted).length;
      const deletedCount = allGenres.filter((g) => g.is_deleted).length;
      
      setTotalGenres(allGenres.length);
      setActiveCount(activeCount);
      setDeletedCount(deletedCount);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch genres");
    } finally {
      setLoading(false);
    }
  }, [filters, filterStatus]);

  // Fetch genres when filters change
  useEffect(() => {
    fetchGenres();
  }, [fetchGenres]);

  const refreshGenres = useCallback(async () => {
    await fetchGenres();
  }, [fetchGenres]);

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
    setFilterStatus("all");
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
