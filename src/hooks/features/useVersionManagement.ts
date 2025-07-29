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

interface UseVersionManagementProps {
  initialVersions?: Version[];
  initialStats?: {
    total: number;
    active: number;
    deleted: number;
  };
}

export function useVersionManagement({ 
  initialVersions = [], 
  initialStats = { total: 0, active: 0, deleted: 0 } 
}: UseVersionManagementProps = {}) {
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

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(12);
  const [totalItems, setTotalItems] = useState(initialStats.total);
  const [totalPages, setTotalPages] = useState(0);

  // Server-side data state - initialize with props
  const [versions, setVersions] = useState<Version[]>(initialVersions);
  const [hasInitialData, setHasInitialData] = useState(initialVersions.length > 0);

  // Build server-side filters with pagination
  const filters = useMemo((): VersionFilters => {
    const baseFilters: VersionFilters = {
      page: currentPage,
      take: itemsPerPage,
      sortBy: "version.name",
      sortOrder: "ASC",
    };

    // Add search filter
    if (searchTerm.trim()) {
      baseFilters.search = searchTerm.trim();
    }

    // Add status filter - versions API supports is_deleted filter
    if (filterStatus === "active") {
      baseFilters.is_deleted = false;
    } else if (filterStatus === "deleted") {
      baseFilters.is_deleted = true;
    }
    // For "all", don't set is_deleted filter

    return baseFilters;
  }, [searchTerm, filterStatus, currentPage, itemsPerPage]);

  // Memoized stats
  const stats = useMemo(
    () => ({
      total: totalItems,
      active: versions.filter(v => !v.is_deleted).length,
      deleted: versions.filter(v => v.is_deleted).length,
      filtered: versions.length,
    }),
    [totalItems, versions]
  );

  // Fetch versions with server-side filtering and pagination
  const fetchVersions = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await movieApi.getAllVersionsAdmin(filters);
      setVersions(response.data);
      setTotalItems(response.meta.total);
      setTotalPages(response.meta.totalPages);
      setCurrentPage(response.meta.page);
      setItemsPerPage(response.meta.pageSize);
      setHasInitialData(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch versions");
    } finally {
      setLoading(false);
    }
  }, [filters]);

  // Fetch versions when filters change
  useEffect(() => {
    // Reset to page 1 when search or filter changes
    if (searchTerm.trim() || filterStatus !== "active") {
      setCurrentPage(1);
    }
    
    // If we have initial data and no search term and active filter, use initial data
    if (hasInitialData && !searchTerm.trim() && filterStatus === "active" && currentPage === 1) {
      // Apply client-side filtering to initial data
      let filteredVersions = initialVersions;
      if (filterStatus === "active") {
        filteredVersions = initialVersions.filter((v) => !v.is_deleted);
      } else if (filterStatus === "deleted") {
        filteredVersions = initialVersions.filter((v) => v.is_deleted);
      }
      
      setVersions(filteredVersions);
      setTotalItems(initialStats.total);
      setTotalPages(Math.ceil(initialStats.total / itemsPerPage));
    } else {
      // Fetch from server if we need to search, change filters, or paginate
      fetchVersions();
    }
  }, [fetchVersions, hasInitialData, searchTerm, filterStatus, currentPage, itemsPerPage, initialVersions, initialStats]);

  const refreshVersions = useCallback(async () => {
    await fetchVersions();
  }, [fetchVersions]);

  // Pagination handlers
  const goToPage = useCallback((page: number) => {
    setCurrentPage(page);
  }, []);

  const changeItemsPerPage = useCallback((newItemsPerPage: number) => {
    setItemsPerPage(newItemsPerPage);
    setCurrentPage(1); // Reset to first page when changing items per page
  }, []);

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
    editingVersion,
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
