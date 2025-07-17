"use client";

import { MovieList } from "@/components/admin/movies/MovieList";
import { useAdminMovies } from "@/hooks/features/use-admin-movies";

export function MovieManagementClient() {
  const {
    movies,
    genres,
    actors,
    versions,
    metadata,
    loading,
    metadataLoading,
    error,
    currentPage,
    itemsPerPage,
    totalItems,
    totalPages,
    activeCount,
    deletedCount,
    filters,
    isUsingCachedData,
    cachedPages,
    createMovie,
    updateMovie,
    deleteMovie,
    softDeleteMovie,
    restoreMovie,
    restoreGenre,
    restoreActor,
    restoreVersion,
    clearError,
    goToPage,
    changeItemsPerPage,
    applyFilters,
    clearFilters,
  } = useAdminMovies();

  return (
    <MovieList
      movies={movies}
      genres={genres}
      actors={actors}
      versions={versions}
      metadata={metadata}
      loading={loading}
      metadataLoading={metadataLoading}
      error={error}
      onCreateMovie={createMovie}
      onUpdateMovie={updateMovie}
      onDeleteMovie={deleteMovie}
      onSoftDeleteMovie={softDeleteMovie}
      onRestoreMovie={restoreMovie}
      onClearError={clearError}
      onGenresChange={() => {}}
      onActorsChange={() => {}}
      onVersionsChange={() => {}}
      onRestoreGenre={restoreGenre}
      onRestoreActor={restoreActor}
      onRestoreVersion={restoreVersion}
      currentPage={currentPage}
      itemsPerPage={itemsPerPage}
      totalItems={totalItems}
      totalPages={totalPages}
      activeCount={activeCount}
      deletedCount={deletedCount}
      onPageChange={goToPage}
      onItemsPerPageChange={changeItemsPerPage}
      filters={filters}
      onApplyFilters={applyFilters}
      onClearFilters={clearFilters}
      isUsingCachedData={isUsingCachedData}
      cachedPages={cachedPages}
    />
  );
}
