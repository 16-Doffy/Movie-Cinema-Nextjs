"use client";

import { Actor } from "@/api/modules/movies";
import { useActorManagement } from "../../../hooks/features/useActorManagement";
import {
  ActorHeader,
  ActorFilters,
  ActorForm,
  ActorCard,
  ActorDetailModal,
  ActorDeleteModal,
  ActorEmptyState,
  ActorErrorAlert,
} from "./actor-management";

interface ActorManagementProps {
  actors: Actor[];
  onActorsChange: (actors: Actor[]) => void;
}

export function ActorManagement({
  actors,
  onActorsChange,
}: ActorManagementProps) {
  const {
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
  } = useActorManagement(actors, onActorsChange);

  return (
    <div className="relative">
      {/* Enhanced Background Elements - MovieList Theme */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-20 left-20 w-96 h-96 bg-red-500/5 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-20 right-20 w-80 h-80 bg-amber-500/5 rounded-full blur-3xl animate-pulse animation-delay-2000" />
        <div className="absolute top-1/2 left-1/4 w-64 h-64 bg-orange-500/5 rounded-full blur-3xl animate-pulse animation-delay-4000" />
      </div>

      <div className="relative space-y-8">
        {/* Header with Statistics */}
        <ActorHeader stats={stats} onCreateClick={handleCreateClick} />

        {/* Error Alert */}
        <ActorErrorAlert error={error} onDismiss={() => setError(null)} />

        {/* Filters Section */}
        <ActorFilters
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          filterStatus={filterStatus}
          setFilterStatus={setFilterStatus}
          onResetFilters={handleResetFilters}
          onRefresh={refreshActors}
          stats={stats}
        />

        {/* Create/Edit Form */}
        {(isCreating || editingActor) && (
          <ActorForm
            isCreating={isCreating}
            formData={formData}
            setFormData={setFormData}
            onSubmit={handleSubmit}
            onCancel={handleCancelEdit}
            loading={loading}
          />
        )}

        {/* Actors Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 animate-slide-up animation-delay-600">
          {filteredActors.map((actor, index) => (
            <ActorCard
                key={actor.id}
              actor={actor}
              index={index}
              onEdit={handleEditClick}
              onDelete={handleDeleteClick}
              onView={setShowDetailModal}
            />
          ))}
        </div>

        {/* Empty State */}
        {filteredActors.length === 0 && (
          <ActorEmptyState
            searchTerm={searchTerm}
            filterStatus={filterStatus}
            onCreateClick={handleCreateClick}
          />
        )}

        {/* Actor Detail Modal */}
        <ActorDetailModal
          actor={showDetailModal}
          onClose={() => setShowDetailModal(null)}
        />

        {/* Delete Confirmation Modal */}
        <ActorDeleteModal
          deleteDialog={showDeleteDialog}
          onCancel={() => setShowDeleteDialog(null)}
          onConfirm={confirmDelete}
          loading={loading}
        />
      </div>
    </div>
  );
}
