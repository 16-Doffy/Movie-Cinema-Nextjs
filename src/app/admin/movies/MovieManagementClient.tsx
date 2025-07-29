"use client";

import { useState, useCallback } from "react";
import { MovieList } from "@/components/admin/movies/MovieList";
import { MovieForm } from "@/components/admin/movies/MovieForm";
import { FloatingActionButton } from "@/components/admin/movies/movie-management";
import { useAdminMovies } from "@/hooks/features/use-admin-movies";
import { Movie, CreateMovieDto, UpdateMovieDto } from "@/api/modules/movies";

type TabType = "movies" | "genres" | "actors" | "versions";

export function MovieManagementClient() {
  const [activeTab, setActiveTab] = useState<TabType>("movies");
  const [showForm, setShowForm] = useState(false);
  const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);
  
  // State for other management components
  const [showGenreForm, setShowGenreForm] = useState(false);
  const [showActorForm, setShowActorForm] = useState(false);
  const [showVersionForm, setShowVersionForm] = useState(false);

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

  const handleActiveTabChange = useCallback((tab: TabType) => {
    setActiveTab(tab);
  }, []);

  const handleCreateClick = useCallback(() => {
    // Handle create action based on active tab
    switch (activeTab) {
      case "movies":
        setShowForm(true);
        break;
      case "genres":
        setShowGenreForm(true);
        break;
      case "actors":
        setShowActorForm(true);
        break;
      case "versions":
        setShowVersionForm(true);
        break;
    }
  }, [activeTab]);

  // Reset handlers for create triggers
  const handleGenreCreateReset = useCallback(() => {
    setShowGenreForm(false);
  }, []);

  const handleActorCreateReset = useCallback(() => {
    setShowActorForm(false);
  }, []);

  const handleVersionCreateReset = useCallback(() => {
    setShowVersionForm(false);
  }, []);

  const handleMovieCreateClick = useCallback(() => {
    setSelectedMovie(null);
    setShowForm(true);
  }, []);

  const handleMovieEditClick = useCallback((movie: Movie) => {
    setSelectedMovie(movie);
    setShowForm(true);
  }, []);

  const handleFormSubmit = useCallback(
    async (data: CreateMovieDto | UpdateMovieDto) => {
      const success = selectedMovie
        ? await updateMovie(selectedMovie.id, data as UpdateMovieDto)
        : await createMovie(data as CreateMovieDto);

      if (success) {
        setShowForm(false);
        setSelectedMovie(null);
      }
      return success;
    },
    [selectedMovie, updateMovie, createMovie]
  );

  const handleFormClose = useCallback(() => {
    setShowForm(false);
    setSelectedMovie(null);
  }, []);

  return (
    <>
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
        onCreateClick={handleMovieCreateClick}
        onEditClick={handleMovieEditClick}
        onActiveTabChange={handleActiveTabChange}
        genreCreateTrigger={showGenreForm}
        actorCreateTrigger={showActorForm}
        versionCreateTrigger={showVersionForm}
        onGenreCreateReset={handleGenreCreateReset}
        onActorCreateReset={handleActorCreateReset}
        onVersionCreateReset={handleVersionCreateReset}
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

      <MovieForm
        isOpen={showForm}
        onClose={handleFormClose}
        onSubmit={handleFormSubmit}
        movie={selectedMovie}
        genres={genres.filter((g) => !g.is_deleted)}
        actors={actors}
        versions={versions.filter((v) => !v.is_deleted)}
        loading={loading}
      />

      <FloatingActionButton
        activeTab={activeTab}
        onCreateClick={handleCreateClick}
      />
    </>
  );
}
