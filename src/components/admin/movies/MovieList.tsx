"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Alert from "@/components/ui/Alert";
import {
  Edit,
  Trash2,
  Eye,
  Plus,
  Search,
  Filter,
  Calendar,
  Clock,
  Users,
  Tag,
  MoreVertical,
  AlertTriangle,
  RotateCcw,
  X as XMarkIcon,
  Film,
  Monitor,
} from "lucide-react";
import { Movie, Genre, Actor, Version } from "@/api/modules/movies";
import { MovieForm } from "./MovieForm";
import { GenreManagement } from "./GenreManagement";
import { VersionManagement } from "./VersionManagement";
import { formatDate, toDate } from "@/lib/utils";
import { Pagination } from "@/components/ui/pagination";

interface MovieListProps {
  movies: Movie[];
  genres: Genre[];
  actors: Actor[];
  versions: Version[];
  loading: boolean;
  error: string | null;
  onCreateMovie: (data: any) => Promise<boolean>;
  onUpdateMovie: (id: number, data: any) => Promise<boolean>;
  onDeleteMovie: (id: number) => Promise<boolean>;
  onSoftDeleteMovie: (id: number) => Promise<boolean>;
  onClearError: () => void;
  onGenresChange: (genres: Genre[]) => void;
  onVersionsChange: (versions: Version[]) => void;
}

type TabType = "movies" | "genres" | "versions";

export function MovieList({
  movies,
  genres,
  actors,
  versions,
  loading,
  error,
  onCreateMovie,
  onUpdateMovie,
  onDeleteMovie,
  onSoftDeleteMovie,
  onClearError,
  onGenresChange,
  onVersionsChange,
}: MovieListProps) {
  const [activeTab, setActiveTab] = useState<TabType>("movies");
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState<
    "all" | "active" | "deleted"
  >("active");
  const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState<{
    movie: Movie;
    type: "soft" | "hard";
  } | null>(null);

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(12);

  // Filter movies based on search and status
  const allFilteredMovies = movies.filter((movie) => {
    const matchesSearch =
      movie.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      movie.director.toLowerCase().includes(searchTerm.toLowerCase());

    if (filterStatus === "active") return matchesSearch && !movie.is_deleted;
    if (filterStatus === "deleted") return matchesSearch && movie.is_deleted;
    return matchesSearch;
  });

  // Pagination logic
  const totalItems = allFilteredMovies.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const filteredMovies = allFilteredMovies.slice(startIndex, endIndex);

  // Reset to first page when filters change
  const handleSearchChange = (value: string) => {
    setSearchTerm(value);
    setCurrentPage(1);
  };

  const handleFilterChange = (value: "all" | "active" | "deleted") => {
    setFilterStatus(value);
    setCurrentPage(1);
  };

  const handleResetFilters = () => {
    setSearchTerm("");
    setFilterStatus("all");
    setCurrentPage(1);
  };

  const handleCreateClick = () => {
    setSelectedMovie(null);
    setShowForm(true);
  };

  const handleEditClick = (movie: Movie) => {
    setSelectedMovie(movie);
    setShowForm(true);
  };

  const handleFormSubmit = async (data: any) => {
    const success = selectedMovie
      ? await onUpdateMovie(selectedMovie.id, data)
      : await onCreateMovie(data);

    if (success) {
      setShowForm(false);
      setSelectedMovie(null);
    }
    return success;
  };

  const handleDeleteClick = (movie: Movie, type: "soft" | "hard") => {
    setShowDeleteDialog({ movie, type });
  };

  const confirmDelete = async () => {
    if (!showDeleteDialog) return;

    const { movie, type } = showDeleteDialog;
    const success =
      type === "soft"
        ? await onSoftDeleteMovie(movie.id)
        : await onDeleteMovie(movie.id);

    if (success) {
      setShowDeleteDialog(null);
    }
  };

  const getStatusBadge = (movie: Movie) => {
    if (movie.is_deleted) {
      return (
        <Badge className="bg-gray-600/90 text-white border-gray-500 hover:bg-gray-600">
          Deleted
        </Badge>
      );
    }

    const now = new Date();
    const startDate = toDate(movie.from_date);
    const endDate = toDate(movie.to_date);

    // Handle invalid dates gracefully
    if (!startDate || !endDate) {
      return (
        <Badge className="bg-gray-600/90 text-white border-gray-500 hover:bg-gray-600">
          Unknown
        </Badge>
      );
    }

    if (now < startDate) {
      return (
        <Badge className="bg-blue-600/90 text-white border-blue-500 hover:bg-blue-600">
          Upcoming
        </Badge>
      );
    } else if (now >= startDate && now <= endDate) {
      return (
        <Badge className="bg-green-600/90 text-white border-green-500 hover:bg-green-600">
          Now Showing
        </Badge>
      );
    } else {
      return (
        <Badge className="bg-gray-600/90 text-white border-gray-500 hover:bg-gray-600">
          Ended
        </Badge>
      );
    }
  };

  const tabs = [
    {
      id: "movies" as TabType,
      label: "Movies",
      icon: Film,
      description: "Manage movie catalog",
      count: movies.filter((m) => !m.is_deleted).length,
    },
    {
      id: "genres" as TabType,
      label: "Genres",
      icon: Tag,
      description: "Manage movie genres",
      count: genres.filter((g) => !g.is_deleted).length,
    },
    {
      id: "versions" as TabType,
      label: "Versions",
      icon: Monitor,
      description: "Manage movie formats",
      count: versions.filter((v) => !v.is_deleted).length,
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
      <div className="space-y-8 p-6">
        {/* Enhanced Header with Background Pattern */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-blue-600/20 via-purple-600/20 to-blue-800/20 border border-blue-500/30 backdrop-blur-sm">
          <div className="absolute inset-0 opacity-20">
            <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 via-transparent to-purple-500/10"></div>
            <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_20%_20%,rgba(59,130,246,0.1),transparent)] animate-pulse"></div>
          </div>
          <div className="relative p-8">
            <div className="flex items-center justify-between">
              <div className="space-y-2">
                <h1 className="text-4xl font-bold text-white tracking-tight">
                  Movie Management
                </h1>
                <p className="text-blue-200/80 text-lg max-w-2xl">
                  Movie management with genres, versions, and all movie details
                </p>
              </div>
              <div className="hidden lg:flex items-center gap-4">
                <div className="text-right">
                  <div className="text-2xl font-bold text-white">
                    {movies.filter((m) => !m.is_deleted).length}
                  </div>
                  <div className="text-blue-200/60 text-sm">Total Movies</div>
                </div>
                <div className="h-12 w-px bg-blue-400/30"></div>
                <div className="text-right">
                  <div className="text-2xl font-bold text-white">
                    {genres.filter((g) => !g.is_deleted).length}
                  </div>
                  <div className="text-blue-200/60 text-sm">Genres</div>
                </div>
                <div className="h-12 w-px bg-blue-400/30"></div>
                <div className="text-right">
                  <div className="text-2xl font-bold text-white">
                    {versions.filter((v) => !v.is_deleted).length}
                  </div>
                  <div className="text-blue-200/60 text-sm">Versions</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <Card className="bg-gray-800/50 border-gray-700/50 backdrop-blur-sm overflow-hidden">
          <div className="border-b border-gray-700/50">
            <div className="flex">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex-1 flex items-center gap-3 px-6 py-4 text-left transition-all duration-200 relative ${
                      isActive
                        ? "bg-gradient-to-r from-blue-600/20 to-purple-600/20 text-white border-b-2 border-blue-500"
                        : "text-gray-400 hover:text-white hover:bg-gray-700/30"
                    }`}
                  >
                    <div
                      className={`p-2 rounded-lg ${
                        isActive
                          ? "bg-blue-600/30 border border-blue-500/30"
                          : "bg-gray-700/50 border border-gray-600/30"
                      }`}
                    >
                      <Icon
                        className={`h-5 w-5 ${
                          isActive ? "text-blue-400" : "text-gray-400"
                        }`}
                      />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold">{tab.label}</span>
                        <Badge
                          className={`${
                            isActive
                              ? "bg-blue-600/90 text-white border-blue-500"
                              : "bg-gray-600/90 text-gray-300 border-gray-500"
                          }`}
                        >
                          {tab.count}
                        </Badge>
                      </div>
                      <p className="text-sm text-gray-400">{tab.description}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </Card>

        {/* Error Alert */}
        {error && (
          <Alert
            variant="error"
            title="Error"
            message={error}
            onClose={onClearError}
          />
        )}

        {/* Tab Content */}
        {activeTab === "movies" && (
          <>
            {/* Movies Content */}
            {showForm ? (
              <MovieForm
                isOpen={true}
                onClose={() => {
                  setShowForm(false);
                  setSelectedMovie(null);
                }}
                movie={selectedMovie}
                genres={genres.filter((g) => !g.is_deleted)}
                actors={actors}
                versions={versions.filter((v) => !v.is_deleted)}
                onSubmit={handleFormSubmit}
                loading={loading}
              />
            ) : (
              <>
                {/* Movie Filters and Controls */}
                <Card className="bg-gray-800/40 border-gray-700/50 backdrop-blur-sm">
                  <div className="p-4">
                    <div className="flex flex-col lg:flex-row gap-4">
                      <div className="flex-1">
                        <div className="relative group">
                          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400 group-focus-within:text-blue-400 transition-colors" />
                          <input
                            type="text"
                            placeholder="Search movies..."
                            value={searchTerm}
                            onChange={(e) => handleSearchChange(e.target.value)}
                            className="w-full pl-10 pr-4 py-2 bg-gray-700/50 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all duration-200"
                          />
                          {searchTerm && (
                            <button
                              onClick={() => handleSearchChange("")}
                              className="absolute right-3 top-1/2 transform -translate-y-1/2 p-1 text-gray-400 hover:text-white transition-colors"
                            >
                              <XMarkIcon className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      </div>

                      <div className="flex gap-3">
                        <select
                          value={filterStatus}
                          onChange={(e) =>
                            handleFilterChange(
                              e.target.value as "all" | "active" | "deleted"
                            )
                          }
                          className="px-4 py-2 bg-gray-700/50 border border-gray-600 rounded-lg text-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all duration-200"
                        >
                          <option value="all">All Movies</option>
                          <option value="active">Active Movies</option>
                          <option value="deleted">Deleted Movies</option>
                        </select>

                        <Button
                          onClick={handleResetFilters}
                          variant="outline"
                          className="border-gray-600 text-gray-300 hover:bg-gray-700/50 hover:text-white transition-all duration-200"
                        >
                          <RotateCcw className="h-4 w-4 mr-2" />
                          Reset
                        </Button>

                        <Button
                          onClick={handleCreateClick}
                          className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold shadow-lg shadow-blue-500/25 hover:shadow-blue-500/40 transition-all duration-300"
                        >
                          <Plus className="h-4 w-4 mr-2" />
                          Add Movie
                        </Button>
                      </div>
                    </div>
                  </div>
                </Card>

                {/* Movie Statistics */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <Card className="bg-gray-800/30 border-gray-700/50 backdrop-blur-sm hover:border-blue-500/50 transition-all duration-300">
                    <div className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-blue-600/20 rounded-lg">
                          <Film className="h-5 w-5 text-blue-400" />
                        </div>
                        <div>
                          <div className="text-2xl font-bold text-white">
                            {allFilteredMovies.length}
                          </div>
                          <div className="text-gray-400 text-sm">
                            {searchTerm ? "Filtered" : "Total"} Movies
                          </div>
                        </div>
                      </div>
                    </div>
                  </Card>

                  <Card className="bg-gray-800/30 border-gray-700/50 backdrop-blur-sm hover:border-green-500/50 transition-all duration-300">
                    <div className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-green-600/20 rounded-lg">
                          <Calendar className="h-5 w-5 text-green-400" />
                        </div>
                        <div>
                          <div className="text-2xl font-bold text-white">
                            {
                              allFilteredMovies.filter((movie) => {
                                const now = new Date();
                                const startDate = toDate(movie.from_date);
                                const endDate = toDate(movie.to_date);
                                return (
                                  startDate &&
                                  endDate &&
                                  now >= startDate &&
                                  now <= endDate
                                );
                              }).length
                            }
                          </div>
                          <div className="text-gray-400 text-sm">
                            Now Showing
                          </div>
                        </div>
                      </div>
                    </div>
                  </Card>

                  <Card className="bg-gray-800/30 border-gray-700/50 backdrop-blur-sm hover:border-yellow-500/50 transition-all duration-300">
                    <div className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-yellow-600/20 rounded-lg">
                          <Clock className="h-5 w-5 text-yellow-400" />
                        </div>
                        <div>
                          <div className="text-2xl font-bold text-white">
                            {
                              allFilteredMovies.filter((movie) => {
                                const now = new Date();
                                const startDate = toDate(movie.from_date);
                                return startDate && now < startDate;
                              }).length
                            }
                          </div>
                          <div className="text-gray-400 text-sm">Upcoming</div>
                        </div>
                      </div>
                    </div>
                  </Card>

                  <Card className="bg-gray-800/30 border-gray-700/50 backdrop-blur-sm hover:border-purple-500/50 transition-all duration-300">
                    <div className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-purple-600/20 rounded-lg">
                          <Users className="h-5 w-5 text-purple-400" />
                        </div>
                        <div>
                          <div className="text-2xl font-bold text-white">
                            {Math.round(
                              allFilteredMovies.reduce(
                                (acc, movie) => acc + movie.duration,
                                0
                              ) / Math.max(allFilteredMovies.length, 1)
                            )}
                          </div>
                          <div className="text-gray-400 text-sm">
                            Avg Duration
                          </div>
                        </div>
                      </div>
                    </div>
                  </Card>
                </div>

                {/* Movie Grid */}
                {loading ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {[...Array(8)].map((_, i) => (
                      <Card
                        key={i}
                        className="bg-gray-800/50 border-gray-700/50 animate-pulse"
                      >
                        <div className="h-64 bg-gray-700 rounded-t-lg"></div>
                        <div className="p-4 space-y-3">
                          <div className="h-4 bg-gray-700 rounded"></div>
                          <div className="h-3 bg-gray-700 rounded w-3/4"></div>
                          <div className="h-3 bg-gray-700 rounded w-1/2"></div>
                        </div>
                      </Card>
                    ))}
                  </div>
                ) : allFilteredMovies.length === 0 ? (
                  <Card className="bg-gray-800/50 border-gray-700/50 p-12 text-center">
                    <div className="flex flex-col items-center gap-4">
                      <div className="p-4 bg-gray-700/50 rounded-full">
                        <Eye className="h-8 w-8 text-gray-400" />
                      </div>
                      <div>
                        <h3 className="text-xl font-semibold text-white mb-2">
                          No movies found
                        </h3>
                        <p className="text-gray-400 mb-4">
                          {searchTerm
                            ? `No movies match "${searchTerm}"`
                            : "No movies in this category"}
                        </p>
                        {filterStatus === "active" && !searchTerm && (
                          <Button
                            onClick={handleCreateClick}
                            className="bg-blue-600 hover:bg-blue-700"
                          >
                            <Plus className="h-4 w-4 mr-2" />
                            Create Your First Movie
                          </Button>
                        )}
                      </div>
                    </div>
                  </Card>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
                    {filteredMovies.map((movie) => (
                      <Card
                        key={movie.id}
                        className={`${
                          movie.is_deleted
                            ? "bg-gray-600/30 border-gray-500/50 hover:border-gray-400/50 hover:shadow-xl hover:shadow-gray-500/10"
                            : "bg-gray-800/30 border-gray-700/50 hover:border-blue-500/50 hover:shadow-xl hover:shadow-blue-500/10"
                        } transition-all duration-300 group backdrop-blur-sm ${
                          movie.is_deleted
                            ? "hover:bg-gray-600/50"
                            : "hover:bg-gray-800/50"
                        } overflow-hidden`}
                      >
                        {/* Movie Poster - Takes up most of the card space */}
                        <div className="relative bg-gray-800">
                          <div className="aspect-[2/3] relative">
                            {movie.thumbnail ? (
                              <img
                                src={movie.thumbnail}
                                alt={movie.name}
                                className={`w-full h-full object-contain bg-gray-800 group-hover:scale-105 transition-all duration-300 ${
                                  movie.is_deleted ? "grayscale opacity-70" : ""
                                }`}
                                onError={(e) => {
                                  const target = e.target as HTMLImageElement;
                                  // Hide the broken image and show fallback
                                  target.style.display = "none";
                                  const fallback =
                                    target.nextElementSibling as HTMLElement;
                                  if (fallback) {
                                    fallback.style.display = "flex";
                                  }
                                }}
                              />
                            ) : null}

                            {/* Fallback placeholder when no image or image fails to load */}
                            <div
                              className={`w-full h-full flex items-center justify-center bg-gray-700 ${
                                movie.thumbnail ? "hidden" : "flex"
                              } ${
                                movie.is_deleted ? "grayscale opacity-70" : ""
                              }`}
                              style={{
                                display: movie.thumbnail ? "none" : "flex",
                              }}
                            >
                              <div className="text-center p-4">
                                <Film className="h-12 w-12 text-gray-400 mx-auto mb-2" />
                                <div className="text-xs text-gray-400 font-medium">
                                  No Poster
                                </div>
                                <div className="text-xs text-gray-500 mt-1">
                                  {movie.name.length > 20
                                    ? `${movie.name.substring(0, 20)}...`
                                    : movie.name}
                                </div>
                              </div>
                            </div>

                            {/* Status Badge - Top Left */}
                            <div className="absolute top-2 left-2">
                              {getStatusBadge(movie)}
                            </div>

                            {/* Duration Badge - Top Right */}
                            <div className="absolute top-2 right-2">
                              <div className="flex items-center gap-1 bg-black/70 backdrop-blur-sm rounded-lg px-2 py-1">
                                <Clock className="h-3 w-3 text-gray-300" />
                                <span className="text-xs text-gray-300 font-medium">
                                  {movie.duration}m
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Compact Movie Info Section */}
                        <div className="p-2 space-y-1">
                          {/* Movie Title */}
                          <h3
                            className={`font-semibold text-sm leading-tight line-clamp-2 ${
                              movie.is_deleted ? "text-gray-400" : "text-white"
                            }`}
                            title={movie.name}
                          >
                            {movie.name}
                          </h3>

                          {/* Director */}
                          <p
                            className={`text-xs ${
                              movie.is_deleted
                                ? "text-gray-500"
                                : "text-gray-400"
                            }`}
                            title={movie.director}
                          >
                            {movie.director}
                          </p>

                          {/* Date Range */}
                          <div
                            className={`flex items-center gap-1 text-xs ${
                              movie.is_deleted
                                ? "text-gray-500"
                                : "text-gray-400"
                            }`}
                          >
                            <Calendar className="h-3 w-3 flex-shrink-0" />
                            <span className="truncate text-xs">
                              {formatDate(movie.from_date)} -{" "}
                              {formatDate(movie.to_date)}
                            </span>
                          </div>

                          {/* Genres - Show only 1-2 */}
                          {movie.gernes && movie.gernes.length > 0 && (
                            <div className="flex flex-wrap gap-1">
                              {movie.gernes.slice(0, 2).map((genre) => (
                                <Badge
                                  key={genre.id}
                                  className={`text-xs px-1.5 py-0.5 ${
                                    movie.is_deleted
                                      ? "bg-gray-600/20 text-gray-400 border-gray-500/30"
                                      : "bg-purple-600/20 text-purple-300 border-purple-500/30"
                                  }`}
                                >
                                  {genre.genre_name}
                                </Badge>
                              ))}
                              {movie.gernes.length > 2 && (
                                <Badge className="bg-gray-600/20 text-gray-400 border-gray-500/30 text-xs px-1.5 py-0.5">
                                  +{movie.gernes.length - 2}
                                </Badge>
                              )}
                            </div>
                          )}

                          {/* Age Limit */}
                          {movie.limited_age && (
                            <Badge
                              className={`text-xs w-fit ${
                                movie.is_deleted
                                  ? "bg-gray-600/90 text-white border-gray-500"
                                  : "bg-amber-600/90 text-white border-amber-500"
                              }`}
                            >
                              {movie.limited_age}
                            </Badge>
                          )}
                        </div>

                        {/* Compact Action Buttons */}
                        <div className="px-2 pb-2">
                          <div className="flex items-center gap-1">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleEditClick(movie)}
                              className="flex-1 border-blue-600/50 text-blue-400 hover:bg-blue-600/20 hover:border-blue-500 hover:text-blue-300 text-xs py-1 h-7"
                            >
                              <Edit className="h-3 w-3 mr-1" />
                              Edit
                            </Button>

                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() =>
                                movie.is_deleted
                                  ? handleDeleteClick(movie, "hard")
                                  : handleDeleteClick(movie, "soft")
                              }
                              className={`${
                                movie.is_deleted
                                  ? "border-red-600/50 text-red-400 hover:bg-red-600/20 hover:border-red-500 hover:text-red-300"
                                  : "border-orange-600/50 text-orange-400 hover:bg-orange-600/20 hover:border-orange-500 hover:text-orange-300"
                              } px-2 py-1 h-7`}
                              title={
                                movie.is_deleted
                                  ? "Delete Permanently"
                                  : "Archive Movie"
                              }
                            >
                              <Trash2 className="h-3 w-3" />
                            </Button>
                          </div>
                        </div>
                      </Card>
                    ))}
                  </div>
                )}

                {/* Pagination */}
                {!loading && allFilteredMovies.length > 0 && totalPages > 1 && (
                  <Card className="bg-gray-800/40 border-gray-700/50 backdrop-blur-sm shadow-xl shadow-black/20">
                    <div className="p-6">
                      <Pagination
                        currentPage={currentPage}
                        totalPages={totalPages}
                        totalItems={totalItems}
                        itemsPerPage={itemsPerPage}
                        onPageChange={setCurrentPage}
                        onItemsPerPageChange={setItemsPerPage}
                        showItemsPerPage={true}
                      />
                    </div>
                  </Card>
                )}
              </>
            )}
          </>
        )}

        {/* Genre Management Tab */}
        {activeTab === "genres" && (
          <GenreManagement genres={genres} onGenresChange={onGenresChange} />
        )}

        {/* Version Management Tab */}
        {activeTab === "versions" && (
          <VersionManagement
            versions={versions}
            onVersionsChange={onVersionsChange}
          />
        )}

        {/* Delete Confirmation Modal */}
        {showDeleteDialog && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
            <Card className="bg-gray-800 border-gray-700 p-6 max-w-md w-full mx-4">
              <div className="text-center">
                <div className="p-3 bg-red-600/20 rounded-full w-fit mx-auto mb-4">
                  <AlertTriangle className="h-8 w-8 text-red-400" />
                </div>
                <h3 className="text-lg font-semibold text-white mb-2">
                  {showDeleteDialog.type === "soft"
                    ? "Archive Movie"
                    : "Delete Movie"}
                </h3>
                <p className="text-gray-400 mb-6">
                  Are you sure you want to{" "}
                  {showDeleteDialog.type === "soft"
                    ? "archive"
                    : "permanently delete"}{" "}
                  "{showDeleteDialog.movie.name}"?{" "}
                  {showDeleteDialog.type === "hard" &&
                    "This action cannot be undone."}
                </p>
                <div className="flex gap-3 justify-center">
                  <Button
                    onClick={() => setShowDeleteDialog(null)}
                    variant="outline"
                    className="border-gray-600 text-gray-300 hover:bg-gray-700/50"
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={confirmDelete}
                    className={`${
                      showDeleteDialog.type === "soft"
                        ? "bg-orange-600 hover:bg-orange-700"
                        : "bg-red-600 hover:bg-red-700"
                    } text-white`}
                  >
                    {showDeleteDialog.type === "soft" ? "Archive" : "Delete"}
                  </Button>
                </div>
              </div>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
