import { useState } from "react";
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

export function useActorManagement(actors: Actor[], onActorsChange: (actors: Actor[]) => void) {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState<"all" | "active" | "deleted">("active");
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

  // Filter actors based on search and status
  const filteredActors = actors.filter((actor) => {
    const matchesSearch =
      actor.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (actor.stage_name &&
        actor.stage_name.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (actor.nationality &&
        actor.nationality.toLowerCase().includes(searchTerm.toLowerCase()));

    if (filterStatus === "active") return matchesSearch && !actor.is_deleted;
    if (filterStatus === "deleted") return matchesSearch && actor.is_deleted;
    return matchesSearch;
  });

  // Enhanced statistics
  const stats = {
    total: actors.length,
    active: actors.filter((a) => !a.is_deleted).length,
    deleted: actors.filter((a) => a.is_deleted).length,
    filtered: filteredActors.length,
  };

  const handleCreateClick = () => {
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
  };

  const handleEditClick = (actor: Actor) => {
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
  };

  const handleCancelEdit = () => {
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
  };

  const refreshActors = async () => {
    try {
      const updatedActors = await actorsApi.getAll();
      onActorsChange(updatedActors);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to refresh actors");
    }
  };

  const validateForm = () => {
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
  };

  const handleSubmit = async (e: React.FormEvent) => {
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
  };

  const handleDeleteClick = (actor: Actor, type: "soft" | "hard") => {
    setShowDeleteDialog({ actor, type });
  };

  const confirmDelete = async () => {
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
  };

  const handleResetFilters = () => {
    setSearchTerm("");
    setFilterStatus("all");
  };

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
    setError,
    showDeleteDialog,
    setShowDeleteDialog,
    showDetailModal,
    setShowDetailModal,
    
    // Computed
    filteredActors,
    stats,
    
    // Actions
    handleCreateClick,
    handleEditClick,
    handleCancelEdit,
    refreshActors,
    handleSubmit,
    handleDeleteClick,
    confirmDelete,
    handleResetFilters,
  };
} 