"use client";

import { MovieList } from "@/components/admin/movies/MovieList";
import { useAdminMovies } from "@/hooks/features/use-admin-movies";
import {
  Movie,
  Genre,
  Actor,
  Version,
  CreateMovieDto,
  UpdateMovieDto,
} from "@/api/modules/movies";

export function MovieManagementClient() { 
  const {
    // Data
    movies,
    genres,
    actors,
    versions,
    metadata, // New: metadata for badge stats
    
    // Loading states
    loading,
    moviesLoading,
    genresLoading,
    actorsLoading,
    versionsLoading,
    metadataLoading, // New: metadata loading state
    searchLoading,
    
    // Error
    error,

    // Pagination
    currentPage,
    itemsPerPage,
    totalItems,
    totalPages,
    activeCount,
    deletedCount,
    filters,

    // Performance indicators
    isUsingCachedData, // New: indicates when using cached data
    cachedPages, // New: list of cached pages

    // CRUD operations
    createMovie,
    updateMovie,
    deleteMovie,
    softDeleteMovie,
    getMovieById,
    getMovieWithRelations,
    clearError,

    // Navigation
    goToPage,
    changeItemsPerPage,

    // Filter actions
    applyFilters,
    clearFilters,

    // Utility
    getActiveMovies,
    getDeletedMovies,
    refetchMovies,
  } = useAdminMovies();

  return (
    <MovieList
      movies={movies}
      genres={genres}
      actors={actors}
      versions={versions}
      metadata={metadata} // New: metadata for badge stats
      loading={loading}
      metadataLoading={metadataLoading} // New: metadata loading state
      error={error}
      onCreateMovie={createMovie}
      onUpdateMovie={updateMovie}
      onDeleteMovie={deleteMovie}
      onSoftDeleteMovie={softDeleteMovie}
      onClearError={clearError}
      onGenresChange={() => {}} // Handled by the hook now
      onActorsChange={() => {}} // Handled by the hook now
      onVersionsChange={() => {}} // Handled by the hook now
      // Pagination props
      currentPage={currentPage}
      itemsPerPage={itemsPerPage}
      totalItems={totalItems}
      totalPages={totalPages}
      activeCount={activeCount}
      deletedCount={deletedCount}
      onPageChange={goToPage}
      onItemsPerPageChange={changeItemsPerPage}
      // Filter props
      filters={filters}
      onApplyFilters={applyFilters}
      onClearFilters={clearFilters}
      // Performance indicators
      isUsingCachedData={isUsingCachedData} // New: cached data indicator
      cachedPages={cachedPages} // New: cached pages list
    />
  );
}
