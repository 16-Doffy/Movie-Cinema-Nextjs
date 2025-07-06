"use client";

import React from "react";
import { Version } from "@/api/modules/movies";
import { useVersionManagement } from "../../../hooks/features/useVersionManagement";
import {
  VersionHeader,
  VersionFilters,
  VersionForm,
  VersionCard,
  VersionDeleteModal,
  VersionEmptyState,
  VersionErrorAlert,
  VersionLoadingSkeleton,
} from "./version-management";
import { TrendingUp, Grid3x3 } from "lucide-react";

interface VersionManagementProps {
  versions: Version[];
  onVersionsChange: (versions: Version[]) => void;
}

export function VersionManagement({
  versions,
  onVersionsChange,
}: VersionManagementProps) {
  const {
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
  } = useVersionManagement(versions, onVersionsChange);

  return (
    <div className="relative">
      {/* Enhanced Background Elements */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-20 left-20 w-96 h-96 bg-teal-500/5 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-20 right-20 w-80 h-80 bg-cyan-500/5 rounded-full blur-3xl animate-pulse animation-delay-2000" />
        <div className="absolute top-1/2 left-1/4 w-64 h-64 bg-blue-500/5 rounded-full blur-3xl animate-pulse animation-delay-4000" />
      </div>

      <div className="relative space-y-8">
        {/* Header */}
        <VersionHeader stats={stats} onCreateClick={handleCreateClick} />

        {/* Error Alert */}
        <VersionErrorAlert error={error} onDismiss={dismissError} />

        {/* Filters */}
        <VersionFilters
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          filterStatus={filterStatus}
          setFilterStatus={setFilterStatus}
          onResetFilters={handleResetFilters}
          onClearSearch={clearSearch}
          stats={stats}
        />

        {/* Create/Edit Form */}
        {(isCreating || editingVersion) && (
          <VersionForm
            isCreating={isCreating}
            formData={formData}
            setFormData={setFormData}
            onSubmit={handleSubmit}
            onCancel={handleCancelEdit}
            loading={loading}
          />
        )}

        {/* Results Info */}
        {filteredVersions.length > 0 && (
          <div className="flex items-center justify-between text-sm animate-slide-up animation-delay-600">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-teal-400" />
              <span className="text-gray-400">
                Showing{" "}
                <span className="text-teal-400 font-bold">
                  {filteredVersions.length}
                </span>{" "}
                of{" "}
                <span className="text-white font-bold">{versions.length}</span>{" "}
                versions
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Grid3x3 className="h-4 w-4 text-gray-400" />
              <span className="text-gray-400">Grid View</span>
            </div>
          </div>
        )}

        {/* Versions Grid */}
        {loading && !isCreating && !editingVersion ? (
          <VersionLoadingSkeleton />
        ) : filteredVersions.length === 0 ? (
          <VersionEmptyState
            searchTerm={searchTerm}
            filterStatus={filterStatus}
            onCreateClick={handleCreateClick}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 animate-slide-up animation-delay-800">
            {filteredVersions.map((version, index) => (
              <div
                key={version.id}
                style={{ animationDelay: `${index * 100 + 800}ms` }}
                className="animate-slide-up"
              >
                <VersionCard
                  version={version}
                  onEdit={handleEditClick}
                  onDelete={handleDeleteClick}
                />
              </div>
            ))}
          </div>
        )}

        {/* Delete Confirmation Modal */}
        <VersionDeleteModal
          deleteDialog={showDeleteDialog}
          onCancel={() => setShowDeleteDialog(null)}
          onConfirm={confirmDelete}
          loading={loading}
        />
      </div>
    </div>
  );
}
