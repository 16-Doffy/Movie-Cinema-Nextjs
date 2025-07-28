"use client";

import React, { useEffect } from "react";
import { Genre } from "@/api/modules/movies";
import { useGenreManagement } from "../../../hooks/features/useGenreManagement";
import {
  GenreHeader,
  GenreFilters,
  GenreForm,
  GenreCard,
  GenreDeleteModal,
  GenreEmptyState,
  GenreErrorAlert,
  GenreLoadingSkeleton,
} from "./genre-management";
import { TrendingUp } from "lucide-react";
import { Pagination } from "@/components/ui/pagination";
import { Card } from "@/components/ui/card";

interface GenreManagementProps {
  initialGenres?: Genre[];
  initialStats?: {
    total: number;
    active: number;
    deleted: number;
  };
  externalCreateTrigger?: boolean;
  onCreateTriggerReset?: () => void;
}

export function GenreManagement({
  initialGenres = [],
  initialStats = { total: 0, active: 0, deleted: 0 },
  externalCreateTrigger = false,
  onCreateTriggerReset,
}: GenreManagementProps) {
  const {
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
    handleSubmit,
    handleDeleteClick,
    confirmDelete,
    handleRestoreClick,
    handleResetFilters,
    clearSearch,
    dismissError,
  } = useGenreManagement({ initialGenres, initialStats });

  // Handle external create trigger
  useEffect(() => {
    if (externalCreateTrigger) {
      handleCreateClick();
      onCreateTriggerReset?.();
    }
  }, [externalCreateTrigger, handleCreateClick, onCreateTriggerReset]);

  return (
    <div className="relative">
      {/* Enhanced Background Elements */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-20 left-20 w-96 h-96 bg-purple-500/5 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-20 right-20 w-80 h-80 bg-indigo-500/5 rounded-full blur-3xl animate-pulse animation-delay-2000" />
        <div className="absolute top-1/2 left-1/4 w-64 h-64 bg-blue-500/5 rounded-full blur-3xl animate-pulse animation-delay-4000" />
      </div>

      <div className="relative space-y-8">
        {/* Header */}
        <GenreHeader stats={stats} onCreateClick={handleCreateClick} />

        {/* Error Alert */}
        <GenreErrorAlert error={error} onDismiss={dismissError} />

        {/* Filters */}
        <GenreFilters
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          filterStatus={filterStatus}
          setFilterStatus={setFilterStatus}
          onResetFilters={handleResetFilters}
          onClearSearch={clearSearch}
          stats={stats}
        />

        {/* Create/Edit Form */}
        {(isCreating || editingGenre) && (
          <GenreForm
            isCreating={isCreating}
            formData={formData}
            setFormData={setFormData}
            onSubmit={handleSubmit}
            onCancel={handleCancelEdit}
            loading={loading}
          />
        )}

        {/* Results Info */}
        {genres.length > 0 && (
          <div className="flex items-center justify-between text-sm animate-slide-up animation-delay-600">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-purple-400" />
              <span className="text-gray-400">
                Showing{" "}
                <span className="text-purple-400 font-bold">
                  {genres.length}
                </span>{" "}
                of <span className="text-white font-bold">{stats.total}</span>{" "}
                genres
              </span>
            </div>
          </div>
        )}

        {/* Genres Grid */}
        {loading && !isCreating && !editingGenre ? (
          <GenreLoadingSkeleton />
        ) : genres.length === 0 ? (
          <GenreEmptyState
            searchTerm={searchTerm}
            filterStatus={filterStatus}
            onCreateClick={handleCreateClick}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-slide-up animation-delay-800">
            {genres.map((genre: Genre, index: number) => (
              <div
                key={genre.id}
                style={{ animationDelay: `${index * 100 + 800}ms` }}
                className="animate-slide-up"
              >
                <GenreCard
                  genre={genre}
                  onEdit={handleEditClick}
                  onDelete={handleDeleteClick}
                  onRestore={handleRestoreClick}
                />
              </div>
            ))}
          </div>
        )}

        {/* Pagination */}
        {!loading && genres.length > 0 && totalPages > 1 && (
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
                itemsPerPageOptions={[9, 12, 18, 36]}
              />
            </div>
          </Card>
        )}

        {/* Delete Confirmation Modal */}
        <GenreDeleteModal
          deleteDialog={showDeleteDialog}
          onCancel={() => setShowDeleteDialog(null)}
          onConfirm={confirmDelete}
          loading={loading}
        />
      </div>
    </div>
  );
}
