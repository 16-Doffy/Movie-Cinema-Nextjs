"use client";

import React, { useEffect } from "react";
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
import { TrendingUp } from "lucide-react";
import { Pagination } from "@/components/ui/pagination";
import { Card } from "@/components/ui/card";

interface VersionManagementProps {
  initialVersions?: Version[];
  initialStats?: {
    total: number;
    active: number;
    deleted: number;
  };
  externalCreateTrigger?: boolean;
  onCreateTriggerReset?: () => void;
}

export function VersionManagement({
  initialVersions = [],
  initialStats = { total: 0, active: 0, deleted: 0 },
  externalCreateTrigger = false,
  onCreateTriggerReset,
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
    versions,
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

    // Pagination
    currentPage,
    itemsPerPage,
    totalItems,
    totalPages,
    goToPage,
    changeItemsPerPage,
  } = useVersionManagement({ initialVersions, initialStats });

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
        {versions.length > 0 && (
          <div className="flex items-center justify-between text-sm animate-slide-up animation-delay-600">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-teal-400" />
              <span className="text-gray-400">
                Showing{" "}
                <span className="text-teal-400 font-bold">
                  {versions.length}
                </span>{" "}
                of <span className="text-white font-bold">{stats.total}</span>{" "}
                versions
              </span>
            </div>
          </div>
        )}

        {/* Versions Grid */}
        {loading && !isCreating && !editingVersion ? (
          <VersionLoadingSkeleton />
        ) : versions.length === 0 ? (
          <VersionEmptyState
            searchTerm={searchTerm}
            filterStatus={filterStatus}
            onCreateClick={handleCreateClick}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 animate-slide-up animation-delay-800">
            {versions.map((version: Version, index: number) => (
              <div
                key={version.id}
                style={{ animationDelay: `${index * 100 + 800}ms` }}
                className="animate-slide-up"
              >
                <VersionCard
                  version={version}
                  onEdit={handleEditClick}
                  onDelete={handleDeleteClick}
                  onRestore={handleRestoreClick}
                />
              </div>
            ))}
          </div>
        )}

        {/* Pagination */}
        {!loading && versions.length > 0 && totalPages > 1 && (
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
