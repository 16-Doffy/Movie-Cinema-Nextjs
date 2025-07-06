"use client";

import React from "react";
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
import { TrendingUp, Grid3x3 } from "lucide-react";

interface GenreManagementProps {
  genres: Genre[];
  onGenresChange: (genres: Genre[]) => void;
}

export function GenreManagement({
  genres,
  onGenresChange,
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
  } = useGenreManagement(genres, onGenresChange);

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
        {filteredGenres.length > 0 && (
          <div className="flex items-center justify-between text-sm animate-slide-up animation-delay-600">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-purple-400" />
              <span className="text-gray-400">
                Showing{" "}
                <span className="text-purple-400 font-bold">
                  {filteredGenres.length}
                </span>{" "}
                of <span className="text-white font-bold">{genres.length}</span>{" "}
                genres
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Grid3x3 className="h-4 w-4 text-gray-400" />
              <span className="text-gray-400">Grid View</span>
            </div>
          </div>
        )}

        {/* Genres Grid */}
        {loading && !isCreating && !editingGenre ? (
          <GenreLoadingSkeleton />
        ) : filteredGenres.length === 0 ? (
          <GenreEmptyState
            searchTerm={searchTerm}
            filterStatus={filterStatus}
            onCreateClick={handleCreateClick}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-slide-up animation-delay-800">
            {filteredGenres.map((genre, index) => (
              <div
                key={genre.id}
                style={{ animationDelay: `${index * 100 + 800}ms` }}
                className="animate-slide-up"
              >
                <GenreCard
                  genre={genre}
                  onEdit={handleEditClick}
                  onDelete={handleDeleteClick}
                />
              </div>
            ))}
          </div>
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
