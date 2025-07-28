"use client";

import { useEffect } from "react";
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
import { Pagination } from "@/components/ui/pagination";
import { Card } from "@/components/ui/card";

interface ActorManagementProps {
  initialActors?: Actor[];
  initialStats?: {
    total: number;
    active: number;
    deleted: number;
  };
  externalCreateTrigger?: boolean;
  onCreateTriggerReset?: () => void;
}

export function ActorManagement({
  initialActors = [],
  initialStats = { total: 0, active: 0, deleted: 0 },
  externalCreateTrigger = false,
  onCreateTriggerReset,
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
    dismissError,
  } = useActorManagement({ initialActors, initialStats });

  // Handle external create trigger
  useEffect(() => {
    if (externalCreateTrigger) {
      handleCreateClick();
      onCreateTriggerReset?.();
    }
  }, [externalCreateTrigger, handleCreateClick, onCreateTriggerReset]);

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
        <ActorErrorAlert error={error} onDismiss={dismissError} />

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
          {actors.map((actor: Actor, index: number) => (
            <ActorCard
              key={actor.id}
              actor={actor}
              index={index}
              onEdit={handleEditClick}
              onDelete={handleDeleteClick}
              onView={setShowDetailModal}
              onRestore={handleRestoreClick}
            />
          ))}
        </div>

        {/* Empty State */}
        {actors.length === 0 && (
          <ActorEmptyState
            searchTerm={searchTerm}
            filterStatus={filterStatus}
            onCreateClick={handleCreateClick}
          />
        )}

        {/* Pagination */}
        {!loading && actors.length > 0 && totalPages > 1 && (
          <Card className="glass-effect border border-primary/20 backdrop-blur-xl shadow-xl shadow-primary/5 animate-fade-in mt-3">
            <div className="p-3">
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                totalItems={totalItems}
                itemsPerPage={itemsPerPage}
                onPageChange={goToPage}
                onItemsPerPageChange={changeItemsPerPage}
                showItemsPerPage={true}
                itemsPerPageOptions={[8, 12, 16, 20, 32, 40]}
              />
            </div>
          </Card>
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
