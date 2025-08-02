import { useState, useMemo, useCallback, useEffect } from "react";
import { Actor } from "@/api/modules/movies";
import {
  actorsApi,
  CreateActorDto,
  UpdateActorDto,
  Gender,
} from "@/api/modules/actors";

interface ActorFormData {
  name: string;
  stage_name: string;
  gender: Gender;
  date_of_birth: string;
  nationality: string;
  biography: string;
  profile_image: string;
}

interface ActorFilters {
  search?: string;
  is_deleted?: boolean;
  page?: number;
  take?: number;
  sortBy?: string;
  sortOrder?: "ASC" | "DESC";
}

interface UseActorManagementProps {
  initialActors?: Actor[];
  initialStats?: {
    total: number;
    active: number;
    deleted: number;
  };
}

export function useActorManagement({
  initialActors = [],
  initialStats = { total: 0, active: 0, deleted: 0 },
}: UseActorManagementProps = {}) {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState<
    "all" | "active" | "deleted"
  >("active");
  const [editingActor, setEditingActor] = useState<Actor | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [formData, setFormData] = useState<ActorFormData>({
    name: "",
    stage_name: "",
    gender: Gender.OTHER,
    date_of_birth: "",
    nationality: "",
    biography: "",
    profile_image: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showDeleteDialog, setShowDeleteDialog] = useState<{
    actor: Actor;
    type: "soft" | "hard";
  } | null>(null);
  const [showDetailModal, setShowDetailModal] = useState<Actor | null>(null);

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(8);
  const [totalItems, setTotalItems] = useState(initialStats.total);
  const [totalPages, setTotalPages] = useState(0);

  // Server-side data state
  const [actors, setActors] = useState<Actor[]>(initialActors);
  const [stats, setStats] = useState({
    total: initialStats.total,
    active: initialStats.active,
    deleted: initialStats.deleted,
    filtered: initialActors.length,
  });
  const [hasFetched, setHasFetched] = useState(false);

  // Build server-side filters with pagination
  const filters = useMemo((): ActorFilters => {
    const baseFilters: ActorFilters = {
      page: currentPage,
      take: itemsPerPage,
      sortBy: "actor.name",
      sortOrder: "ASC",
    };

    // Add search filter
    if (searchTerm.trim()) {
      baseFilters.search = searchTerm.trim();
    }

    // Add status filter - actors API now supports is_deleted filter
    if (filterStatus === "active") {
      baseFilters.is_deleted = false;
    } else if (filterStatus === "deleted") {
      baseFilters.is_deleted = true;
    }
    // For "all", don't set is_deleted filter

    return baseFilters;
  }, [searchTerm, filterStatus, currentPage, itemsPerPage]);

  // Determine if we should use initial data (first render, page 1, no search/filter)
  const shouldUseInitialData =
    !hasFetched &&
    currentPage === 1 &&
    itemsPerPage === 8 &&
    !searchTerm.trim() &&
    filterStatus === "active";

  // Fetch actors with server-side filtering and pagination
  const fetchActors = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await actorsApi.getAllActorsAdmin(filters);
      setActors(response.data);
      setTotalItems(response.meta.total);
      setTotalPages(response.meta.totalPages);
      setCurrentPage(response.meta.page);
      setItemsPerPage(response.meta.pageSize);
      setStats({
        total: response.meta.total,
        active: response.meta.activeCount || 0,
        deleted: response.meta.deletedCount || 0,
        filtered: response.data.length,
      });
      setHasFetched(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch actors");
    } finally {
      setLoading(false);
    }
  }, [filters]);

  // Fetch actors when filters change, but only if not using initial data
  useEffect(() => {
    if (!shouldUseInitialData) {
      fetchActors();
    } else {
      // Use initial data
      setActors(initialActors);
      setTotalItems(initialStats.total);
      setTotalPages(Math.ceil(initialStats.total / itemsPerPage));
      setStats({
        total: initialStats.total,
        active: initialStats.active,
        deleted: initialStats.deleted,
        filtered: initialActors.length,
      });
    }
  }, [
    fetchActors,
    shouldUseInitialData,
    initialActors,
    initialStats,
    itemsPerPage,
  ]);

  const refreshActors = useCallback(async () => {
    await fetchActors();
  }, [fetchActors]);

  // Pagination handlers
  const goToPage = useCallback((page: number) => {
    setCurrentPage(page);
  }, []);

  const changeItemsPerPage = useCallback((newItemsPerPage: number) => {
    setItemsPerPage(newItemsPerPage);
    setCurrentPage(1); // Reset to first page when changing items per page
  }, []);

  const handleCreateClick = useCallback(() => {
    setEditingActor(null);
    setIsCreating(true);
    setFormData({
      name: "",
      stage_name: "",
      gender: Gender.OTHER,
      date_of_birth: "",
      nationality: "",
      biography: "",
      profile_image: "",
    });
  }, []);

  const handleEditClick = useCallback((actor: Actor) => {
    setEditingActor(actor);
    setIsCreating(false);
    setFormData({
      name: actor.name,
      stage_name: actor.stage_name || "",
      gender: (actor.gender as Gender) || Gender.OTHER,
      date_of_birth: actor.date_of_birth
        ? new Date(actor.date_of_birth).toISOString().split("T")[0]
        : "",
      nationality: actor.nationality || "",
      biography: actor.biography || "",
      profile_image: actor.profile_image || "",
    });
  }, []);

  const handleCancelEdit = useCallback(() => {
    setEditingActor(null);
    setIsCreating(false);
    setFormData({
      name: "",
      stage_name: "",
      gender: Gender.OTHER,
      date_of_birth: "",
      nationality: "",
      biography: "",
      profile_image: "",
    });
    setError(null);
  }, []);

  const validateForm = useCallback(() => {
    if (!formData.name.trim()) return "Name is required";
    if (!formData.date_of_birth) return "Date of birth is required";
    if (!formData.nationality.trim()) return "Nationality is required";
    if (!formData.biography.trim()) return "Biography is required";
    if (!formData.profile_image.trim()) return "Profile image URL is required";

    try {
      new URL(formData.profile_image);
    } catch {
      return "Please enter a valid profile image URL";
    }

    const birthDate = new Date(formData.date_of_birth);
    const today = new Date();
    if (birthDate > today) return "Date of birth cannot be in the future";

    return null;
  }, [formData]);

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();

      const validationError = validateForm();
      if (validationError) {
        setError(validationError);
        return;
      }

      try {
        setLoading(true);
        setError(null);

        const submitData = {
          name: formData.name.trim(),
          stage_name: formData.stage_name.trim() || undefined,
          gender: formData.gender,
          date_of_birth: new Date(formData.date_of_birth),
          nationality: formData.nationality.trim(),
          biography: formData.biography.trim(),
          profile_image: formData.profile_image.trim(),
        };

        if (isCreating) {
          await actorsApi.create(submitData as CreateActorDto);
        } else if (editingActor) {
          await actorsApi.update(editingActor.id, submitData as UpdateActorDto);
        }

        await refreshActors();
        handleCancelEdit();
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to save actor");
      } finally {
        setLoading(false);
      }
    },
    [
      formData,
      isCreating,
      editingActor,
      validateForm,
      refreshActors,
      handleCancelEdit,
    ]
  );

  const handleDeleteClick = useCallback(
    (actor: Actor, type: "soft" | "hard") => {
      setShowDeleteDialog({ actor, type });
    },
    []
  );

  const confirmDelete = useCallback(async () => {
    if (!showDeleteDialog) return;

    try {
      setLoading(true);
      setError(null);

      const { actor, type } = showDeleteDialog;
      if (type === "soft") {
        await actorsApi.softDelete(actor.id);
      } else {
        await actorsApi.hardDelete(actor.id);
      }

      await refreshActors();
      setShowDeleteDialog(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete actor");
    } finally {
      setLoading(false);
    }
  }, [showDeleteDialog, refreshActors]);

  const handleRestoreClick = useCallback(
    async (actor: Actor) => {
      try {
        setLoading(true);
        setError(null);

        await actorsApi.restore(actor.id);
        await refreshActors();
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to restore actor"
        );
      } finally {
        setLoading(false);
      }
    },
    [refreshActors]
  );

  const handleResetFilters = useCallback(() => {
    setSearchTerm("");
    setFilterStatus("active");
    setCurrentPage(1);
    setItemsPerPage(8);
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
    editingActor,
    isCreating,
    formData,
    setFormData,
    loading,
    error,
    showDeleteDialog,
    setShowDeleteDialog,
    showDetailModal,
    setShowDetailModal,

    // Pagination
    currentPage,
    itemsPerPage,
    totalItems,
    totalPages,
    goToPage,
    changeItemsPerPage,

    // Computed
    actors,
    stats,

    // Actions
    handleCreateClick,
    handleEditClick,
    handleCancelEdit,
    refreshActors,
    handleSubmit,
    handleDeleteClick,
    confirmDelete,
    handleRestoreClick,
    handleResetFilters,
    clearSearch,
    dismissError,
  };
}
