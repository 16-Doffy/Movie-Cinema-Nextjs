import { useState, useMemo, useCallback } from "react";
import { Version, movieApi } from "@/api/modules/movies";

interface VersionFormData {
  format: string;
  language: string;
}

export function useVersionManagement(versions: Version[], onVersionsChange: (versions: Version[]) => void) {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState<"all" | "active" | "deleted">("active");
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

  // Memoized filtered versions for performance
  const filteredVersions = useMemo(() => {
    return versions.filter((version) => {
      const matchesSearch = version.name
        .toLowerCase()
        .includes(searchTerm.toLowerCase());

      if (filterStatus === "active")
        return matchesSearch && !version.is_deleted;
      if (filterStatus === "deleted")
        return matchesSearch && version.is_deleted;
      return matchesSearch;
    });
  }, [versions, searchTerm, filterStatus]);

  // Memoized stats
  const stats = useMemo(
    () => ({
      total: versions.length,
      active: versions.filter((v) => !v.is_deleted).length,
      deleted: versions.filter((v) => v.is_deleted).length,
      filtered: filteredVersions.length,
    }),
    [versions, filteredVersions]
  );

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

  const refreshVersions = useCallback(async () => {
    try {
      const updatedVersions = await movieApi.getAllVersions();
      onVersionsChange(updatedVersions);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to refresh versions"
      );
    }
  }, [onVersionsChange]);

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

        if (isCreating) {
          await movieApi.createVersion({
            name: `${formData.format} - ${formData.language}`,
          });
        } else if (editingVersion) {
          await movieApi.updateVersion(editingVersion.id, {
            name: `${formData.format} - ${formData.language}`,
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
    filteredVersions,
    stats,
    
    // Actions
    handleCreateClick,
    handleEditClick,
    handleCancelEdit,
    refreshVersions,
    handleSubmit,
    handleDeleteClick,
    confirmDelete,
    handleResetFilters,
    clearSearch,
    dismissError,
  };
} 