import { useState, useMemo, useCallback, useEffect } from "react";
import { Version, movieApi } from "@/api/modules/movies";

interface VersionFormData {
  format: string;
  language: string;
}

interface VersionFilters {
  search?: string;
  is_deleted?: boolean;
  page?: number;
  take?: number;
  sortBy?: string;
  sortOrder?: "ASC" | "DESC";
}

export function useVersionManagement() {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState<
    "all" | "active" | "deleted"
  >("active");
  const [editingVersion, setEditingVersion] = useState<Version | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [formData, setFormData] = useState<VersionFormData>({
    format: "",
    language: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showDeleteDialog, setShowDeleteDialog] = useState<{
    version: Version;
    type: "soft" | "hard";
  } | null>(null);

  // Server-side data state
  const [versions, setVersions] = useState<Version[]>([]);
  const [totalVersions, setTotalVersions] = useState(0);
  const [activeCount, setActiveCount] = useState(0);
  const [deletedCount, setDeletedCount] = useState(0);

  // Build server-side filters
  const filters = useMemo((): VersionFilters => {
    const baseFilters: VersionFilters = {
      page: 1,
      take: 100,
      sortBy: "version.name",
      sortOrder: "ASC",
    };

    // Add search filter
    if (searchTerm.trim()) {
      baseFilters.search = searchTerm.trim();
    }

    // Add status filter
    if (filterStatus === "active") {
      baseFilters.is_deleted = false;
    } else if (filterStatus === "deleted") {
      baseFilters.is_deleted = true;
    }
    // For "all", don't set is_deleted filter

    return baseFilters;
  }, [searchTerm, filterStatus]);

  // Memoized stats
  const stats = useMemo(
    () => ({
      total: totalVersions,
      active: activeCount,
      deleted: deletedCount,
      filtered: versions.length,
    }),
    [totalVersions, activeCount, deletedCount, versions.length]
  );

  // Fetch versions with server-side filtering
  const fetchVersions = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await movieApi.getAllVersionsAdmin(filters);
      setVersions(response.data);

      // Update counts - fetch active and deleted counts separately
      const [activeResponse, deletedResponse] = await Promise.all([
        movieApi.getAllVersionsAdmin({
          page: 1,
          take: 100, // Maximum allowed by backend
          sortBy: "version.name",
          sortOrder: "ASC",
          is_deleted: false,
        }),
        movieApi.getAllVersionsAdmin({
          page: 1,
          take: 100, // Maximum allowed by backend
          sortBy: "version.name",
          sortOrder: "ASC",
          is_deleted: true,
        }),
      ]);

      // Use meta.total from responses for accurate counts
      const activeTotal = activeResponse.meta?.total || 0;
      const deletedTotal = deletedResponse.meta?.total || 0;

      setActiveCount(activeTotal);
      setDeletedCount(deletedTotal);
      setTotalVersions(activeTotal + deletedTotal);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch versions");
    } finally {
      setLoading(false);
    }
  }, [filters]);

  // Fetch versions when filters change
  useEffect(() => {
    fetchVersions();
  }, [fetchVersions]);

  const refreshVersions = useCallback(async () => {
    await fetchVersions();
  }, [fetchVersions]);

  // Memoized callbacks
  const handleCreateClick = useCallback(() => {
    setEditingVersion(null);
    setIsCreating(true);
    setFormData({ format: "", language: "" });
  }, []);

  const handleEditClick = useCallback((version: Version) => {
    setEditingVersion(version);
    setIsCreating(false);

    // Try to parse existing version name
    const parts = version.name.split(" - ");
    if (parts.length === 2) {
      setFormData({ format: parts[0], language: parts[1] });
    } else {
      const knownFormats = ["2D", "3D", "IMAX", "4DX"];
      const knownLanguages = ["Long Tieng", "Thuyet Minh", "Vietsub"];

      const foundFormat = knownFormats.find((f) => version.name.includes(f));
      const foundLanguage = knownLanguages.find((l) =>
        version.name.includes(l)
      );

      setFormData({
        format: foundFormat || "",
        language: foundLanguage || "",
      });
    }
  }, []);

  const handleCancelEdit = useCallback(() => {
    setEditingVersion(null);
    setIsCreating(false);
    setFormData({ format: "", language: "" });
    setError(null);
  }, []);

    const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      
      if (!formData.format.trim() || !formData.language.trim()) {
        setError("Format and language are required");
        return;
      }

      try {
        setLoading(true);
        setError(null);

        const versionName = `${formData.format} - ${formData.language}`;
        if (isCreating) {
          await movieApi.createVersion({
            name: versionName,
          });
        } else if (editingVersion) {
          await movieApi.updateVersion(editingVersion.id, {
            name: versionName,
          });
        }
        await refreshVersions();
        handleCancelEdit();
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to save version");
      } finally {
        setLoading(false);
      }
    },
    [formData, isCreating, editingVersion, refreshVersions, handleCancelEdit]
  );

  const handleDeleteClick = useCallback(
    (version: Version, type: "soft" | "hard") => {
      setShowDeleteDialog({ version, type });
    },
    []
  );

  const confirmDelete = useCallback(async () => {
    if (!showDeleteDialog) return;

    try {
      setLoading(true);
      setError(null);

      const { version, type } = showDeleteDialog;
      if (type === "soft") {
        await movieApi.softDeleteVersion(version.id);
      } else {
        await movieApi.deleteVersion(version.id);
      }

      await refreshVersions();
      setShowDeleteDialog(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete version");
    } finally {
      setLoading(false);
    }
  }, [showDeleteDialog, refreshVersions]);

  const handleRestoreClick = useCallback(async (version: Version) => {
    try {
      setLoading(true);
      setError(null);
      
      await movieApi.restoreVersion(version.id);
      await refreshVersions();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to restore version");
    } finally {
      setLoading(false);
    }
  }, [refreshVersions]);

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
    editingVersion,
    isCreating,
    formData,
    setFormData,
    loading,
    error,
    showDeleteDialog,
    setShowDeleteDialog,

    // Computed
    versions,
    stats,

    // Actions
    handleCreateClick,
    handleEditClick,
    handleCancelEdit,
    refreshVersions,
    handleSubmit,
    handleDeleteClick,
    confirmDelete,
    handleRestoreClick,
    handleResetFilters,
    clearSearch,
    dismissError,
  };
}
