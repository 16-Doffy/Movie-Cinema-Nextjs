import { useState, useMemo, useCallback } from "react";
import { Genre, movieApi } from "@/api/modules/movies";

interface GenreFormData {
  genre_name: string;
}

export function useGenreManagement(
  genres: Genre[],
  onGenresChange: (genres: Genre[]) => void
) {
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

  // Memoized filtered genres for performance
  const filteredGenres = useMemo(() => {
    return genres.filter((genre) => {
      const matchesSearch = genre.genre_name
        .toLowerCase()
        .includes(searchTerm.toLowerCase());

      if (filterStatus === "active") return matchesSearch && !genre.is_deleted;
      if (filterStatus === "deleted") return matchesSearch && genre.is_deleted;
      return matchesSearch;
    });
  }, [genres, searchTerm, filterStatus]);

  // Memoized stats
  const stats = useMemo(
    () => ({
      total: genres.length,
      active: genres.filter((g) => !g.is_deleted).length,
      deleted: genres.filter((g) => g.is_deleted).length,
      filtered: filteredGenres.length,
    }),
    [genres, filteredGenres]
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

  const refreshGenres = useCallback(async () => {
    try {
      const updatedGenres = await movieApi.getAllGenres();
      onGenresChange(updatedGenres);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to refresh genres");
    }
  }, [onGenresChange]);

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
    filteredGenres,
    stats,

    // Actions
    handleCreateClick,
    handleEditClick,
    handleCancelEdit,
    refreshGenres,
    handleSubmit,
    handleDeleteClick,
    confirmDelete,
    handleResetFilters,
    clearSearch,
    dismissError,
  };
}
