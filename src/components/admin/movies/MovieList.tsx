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
} from "lucide-react";
import { Movie, Genre, Actor, Version } from "@/api/modules/movies";
import { MovieForm } from "./MovieForm";
import { formatDate, toDate } from "@/lib/utils";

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
}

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
}: MovieListProps) {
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

  // Filter movies based on search and status
  const filteredMovies = movies.filter((movie) => {
    const matchesSearch =
      movie.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      movie.director.toLowerCase().includes(searchTerm.toLowerCase());

    if (filterStatus === "active") return matchesSearch && !movie.is_deleted;
    if (filterStatus === "deleted") return matchesSearch && movie.is_deleted;
    return matchesSearch;
  });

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
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-blue-600/20 rounded-xl border border-blue-400/30">
                    <Eye className="h-8 w-8 text-blue-400" />
                  </div>
                  <div>
                    <h1 className="text-4xl font-bold bg-gradient-to-r from-white to-blue-200 bg-clip-text text-transparent">
                      Movie Management
                    </h1>
                    <p className="text-blue-200/80 text-lg">
                      Manage your cinema's movie collection with ease
                    </p>
                  </div>
                </div>
              </div>
              <Button
                onClick={handleCreateClick}
                className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold shadow-lg shadow-blue-500/25 hover:shadow-blue-500/40 transition-all duration-300 px-6 py-3 text-lg"
              >
                <Plus className="h-5 w-5 mr-2" />
                Add New Movie
              </Button>
            </div>
          </div>
        </div>

        {/* Error Alert */}
        {error && (
          <Card className="bg-red-900/20 border-red-500/30 p-4">
            <div className="flex items-center gap-3">
              <AlertTriangle className="h-5 w-5 text-red-400" />
              <div className="flex-1">
                <h4 className="font-semibold text-red-200">Error</h4>
                <p className="text-red-300">{error}</p>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={onClearError}
                className="border-red-500/50 text-red-400 hover:bg-red-500/10"
              >
                Dismiss
              </Button>
            </div>
          </Card>
        )}

        {/* Enhanced Filters */}
        <Card className="bg-gray-800/40 border-gray-700/50 backdrop-blur-sm shadow-xl shadow-black/20">
          <div className="p-6">
            <div className="flex flex-col lg:flex-row gap-6">
              <div className="flex-1">
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Search Movies
                </label>
                <div className="relative group">
                  <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400 group-focus-within:text-blue-400 transition-colors" />
                  <input
                    type="text"
                    placeholder="Search by movie name, director, or description..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-12 pr-4 py-3 bg-gray-700/50 border border-gray-600 rounded-xl text-white placeholder-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all duration-200"
                  />
                  {searchTerm && (
                    <button
                      onClick={() => setSearchTerm("")}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 p-1 text-gray-400 hover:text-white transition-colors"
                    >
                      <XMarkIcon className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Filter by Status
                  </label>
                  <select
                    value={filterStatus}
                    onChange={(e) =>
                      setFilterStatus(
                        e.target.value as "all" | "active" | "deleted"
                      )
                    }
                    className="px-4 py-3 bg-gray-700/50 border border-gray-600 rounded-xl text-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all duration-200 min-w-[140px]"
                  >
                    <option value="all">🎬 All Movies</option>
                    <option value="active">✅ Active Movies</option>
                    <option value="deleted">🗑️ Deleted Movies</option>
                  </select>
                </div>

                <div className="flex items-end">
                  <Button
                    onClick={() => {
                      setSearchTerm("");
                      setFilterStatus("all");
                    }}
                    variant="outline"
                    className="px-4 py-3 border-gray-600 text-gray-300 hover:bg-gray-700/50 hover:text-white transition-all duration-200"
                  >
                    <RotateCcw className="h-4 w-4 mr-2" />
                    Reset
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </Card>

        {/* Enhanced Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
          <Card className="relative overflow-hidden bg-gradient-to-br from-blue-600/20 to-blue-800/20 border-blue-500/30 backdrop-blur-sm hover:from-blue-600/30 hover:to-blue-800/30 transition-all duration-300 group">
            <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-transparent"></div>
            <div className="relative p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-blue-200/80 text-sm font-medium">
                    Total Movies
                  </p>
                  <p className="text-3xl font-bold text-white mt-1">
                    {movies.length}
                  </p>
                  <p className="text-blue-300/60 text-xs mt-1">
                    All time collection
                  </p>
                </div>
                <div className="p-3 bg-blue-600/30 rounded-xl border border-blue-400/30 group-hover:scale-110 transition-transform duration-300">
                  <Eye className="h-7 w-7 text-blue-400" />
                </div>
              </div>
            </div>
          </Card>

          <Card className="relative overflow-hidden bg-gradient-to-br from-green-600/20 to-green-800/20 border-green-500/30 backdrop-blur-sm hover:from-green-600/30 hover:to-green-800/30 transition-all duration-300 group">
            <div className="absolute inset-0 bg-gradient-to-br from-green-500/5 to-transparent"></div>
            <div className="relative p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-green-200/80 text-sm font-medium">
                    Active Movies
                  </p>
                  <p className="text-3xl font-bold text-white mt-1">
                    {movies.filter((m) => !m.is_deleted).length}
                  </p>
                  <p className="text-green-300/60 text-xs mt-1">
                    Available for booking
                  </p>
                </div>
                <div className="p-3 bg-green-600/30 rounded-xl border border-green-400/30 group-hover:scale-110 transition-transform duration-300">
                  <Users className="h-7 w-7 text-green-400" />
                </div>
              </div>
            </div>
          </Card>

          <Card className="relative overflow-hidden bg-gradient-to-br from-orange-600/20 to-orange-800/20 border-orange-500/30 backdrop-blur-sm hover:from-orange-600/30 hover:to-orange-800/30 transition-all duration-300 group">
            <div className="absolute inset-0 bg-gradient-to-br from-orange-500/5 to-transparent"></div>
            <div className="relative p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-orange-200/80 text-sm font-medium">
                    Now Showing
                  </p>
                  <p className="text-3xl font-bold text-white mt-1">
                    {
                      movies.filter((m) => {
                        if (m.is_deleted) return false;

                        const now = new Date();
                        const startDate = toDate(m.from_date);
                        const endDate = toDate(m.to_date);

                        // Only count movies with valid dates
                        if (!startDate || !endDate) return false;

                        return now >= startDate && now <= endDate;
                      }).length
                    }
                  </p>
                  <p className="text-orange-300/60 text-xs mt-1">
                    Currently playing
                  </p>
                </div>
                <div className="p-3 bg-orange-600/30 rounded-xl border border-orange-400/30 group-hover:scale-110 transition-transform duration-300">
                  <Calendar className="h-7 w-7 text-orange-400" />
                </div>
              </div>
            </div>
          </Card>

          <Card className="relative overflow-hidden bg-gradient-to-br from-red-600/20 to-red-800/20 border-red-500/30 backdrop-blur-sm hover:from-red-600/30 hover:to-red-800/30 transition-all duration-300 group">
            <div className="absolute inset-0 bg-gradient-to-br from-red-500/5 to-transparent"></div>
            <div className="relative p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-red-200/80 text-sm font-medium">
                    Deleted Movies
                  </p>
                  <p className="text-3xl font-bold text-white mt-1">
                    {movies.filter((m) => m.is_deleted).length}
                  </p>
                  <p className="text-red-300/60 text-xs mt-1">Archived items</p>
                </div>
                <div className="p-3 bg-red-600/30 rounded-xl border border-red-400/30 group-hover:scale-110 transition-transform duration-300">
                  <Trash2 className="h-7 w-7 text-red-400" />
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
        ) : filteredMovies.length === 0 ? (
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
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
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
                }`}
              >
                {/* Movie Poster */}
                <div className="relative overflow-hidden rounded-t-lg">
                  <img
                    src={
                      movie.thumbnail ||
                      "https://upload.wikimedia.org/wikipedia/commons/thumb/0/0f/Blank_Square.svg/2048px-Blank_Square.svg.png"
                    }
                    alt={movie.name}
                    className={`w-full h-64 object-cover group-hover:scale-105 transition-all duration-300 ${
                      movie.is_deleted ? "grayscale opacity-70" : ""
                    }`}
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.src =
                        "https://upload.wikimedia.org/wikipedia/commons/thumb/0/0f/Blank_Square.svg/2048px-Blank_Square.svg.png";
                    }}
                  />
                  <div className="absolute top-2 left-2">
                    {getStatusBadge(movie)}
                  </div>
                  <div className="absolute top-2 right-2">
                    <div className="flex items-center gap-1 bg-black/60 backdrop-blur-sm rounded-lg px-2 py-1">
                      <Clock className="h-3 w-3 text-gray-300" />
                      <span className="text-xs text-gray-300">
                        {movie.duration}m
                      </span>
                    </div>
                  </div>
                </div>

                {/* Movie Info */}
                <div className="p-4">
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <h3
                      className={`font-semibold text-lg leading-tight line-clamp-2 ${
                        movie.is_deleted ? "text-gray-400" : "text-white"
                      }`}
                    >
                      {movie.name}
                    </h3>
                  </div>

                  <p
                    className={`text-sm mb-2 ${
                      movie.is_deleted ? "text-gray-500" : "text-gray-400"
                    }`}
                  >
                    <span className="font-medium">Director:</span>{" "}
                    {movie.director}
                  </p>

                  <p
                    className={`text-sm mb-3 line-clamp-2 ${
                      movie.is_deleted ? "text-gray-500" : "text-gray-400"
                    }`}
                  >
                    {movie.content}
                  </p>

                  {/* Genres */}
                  {movie.gernes && movie.gernes.length > 0 && (
                    <div className="mb-3">
                      <p
                        className={`text-xs mb-1 ${
                          movie.is_deleted ? "text-gray-600" : "text-gray-500"
                        }`}
                      >
                        Genres
                      </p>
                      <div className="flex flex-wrap gap-1">
                        {movie.gernes.slice(0, 3).map((genre) => (
                          <Badge
                            key={genre.id}
                            className={`text-xs px-2 py-1 ${
                              movie.is_deleted
                                ? "bg-gray-600/20 text-gray-400 border-gray-500/30"
                                : "bg-purple-600/20 text-purple-300 border-purple-500/30 hover:bg-purple-600/30"
                            }`}
                          >
                            {genre.genre_name}
                          </Badge>
                        ))}
                        {movie.gernes.length > 3 && (
                          <Badge className="bg-gray-600/20 text-gray-400 border-gray-500/30 text-xs px-2 py-1">
                            +{movie.gernes.length - 3}
                          </Badge>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Versions */}
                  {movie.versions && movie.versions.length > 0 && (
                    <div className="mb-3">
                      <p
                        className={`text-xs mb-1 ${
                          movie.is_deleted ? "text-gray-600" : "text-gray-500"
                        }`}
                      >
                        Versions
                      </p>
                      <div className="flex flex-wrap gap-1">
                        {movie.versions.slice(0, 3).map((version) => (
                          <Badge
                            key={version.id}
                            className={`text-xs px-2 py-1 ${
                              movie.is_deleted
                                ? "bg-gray-600/20 text-gray-400 border-gray-500/30"
                                : "bg-green-600/20 text-green-300 border-green-500/30 hover:bg-green-600/30"
                            }`}
                          >
                            {version.name}
                          </Badge>
                        ))}
                        {movie.versions.length > 3 && (
                          <Badge className="bg-gray-600/20 text-gray-400 border-gray-500/30 text-xs px-2 py-1">
                            +{movie.versions.length - 3}
                          </Badge>
                        )}
                      </div>
                    </div>
                  )}

                  <div
                    className={`flex items-center gap-2 text-sm mb-3 ${
                      movie.is_deleted ? "text-gray-500" : "text-gray-400"
                    }`}
                  >
                    <Calendar className="h-4 w-4" />
                    <span>
                      {formatDate(movie.from_date)} -{" "}
                      {formatDate(movie.to_date)}
                    </span>
                  </div>

                  {movie.limited_age && (
                    <Badge
                      className={`mb-3 ${
                        movie.is_deleted
                          ? "bg-gray-600/90 text-white border-gray-500 hover:bg-gray-600"
                          : "bg-amber-600/90 text-white border-amber-500 hover:bg-amber-600"
                      }`}
                    >
                      {movie.limited_age}
                    </Badge>
                  )}

                  {/* Enhanced Actions */}
                  <div className="flex items-center gap-2 pt-4 border-t border-gray-700/50">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleEditClick(movie)}
                      className="flex-1 border-blue-600/50 text-blue-400 hover:bg-blue-600/20 hover:border-blue-500 hover:text-blue-300 transition-all duration-200"
                    >
                      <Edit className="h-4 w-4 mr-2" />
                      Edit
                    </Button>

                    {!movie.is_deleted ? (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleDeleteClick(movie, "soft")}
                        className="border-orange-600/50 text-orange-400 hover:bg-orange-600/20 hover:border-orange-500 hover:text-orange-300 transition-all duration-200 px-3"
                        title="Archive Movie"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    ) : (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleDeleteClick(movie, "hard")}
                        className="border-red-600/50 text-red-400 hover:bg-red-600/20 hover:border-red-500 hover:text-red-300 transition-all duration-200 px-3"
                        title="Delete Permanently"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}

        {/* Movie Form Modal */}
        <MovieForm
          isOpen={showForm}
          onClose={() => {
            setShowForm(false);
            setSelectedMovie(null);
          }}
          onSubmit={handleFormSubmit}
          movie={selectedMovie}
          genres={genres}
          actors={actors}
          versions={versions}
          loading={loading}
        />

        {/* Delete Confirmation Modal */}
        {showDeleteDialog && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
            <Card className="bg-gray-800 border-gray-700 max-w-md mx-4">
              <div className="p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2 bg-red-600/20 rounded-full">
                    <AlertTriangle className="h-6 w-6 text-red-400" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-white">
                      {showDeleteDialog.type === "soft"
                        ? "Archive Movie"
                        : "Delete Movie Permanently"}
                    </h3>
                    <p className="text-gray-400 text-sm">
                      {showDeleteDialog.type === "soft"
                        ? "This movie will be archived and hidden from users"
                        : "This action cannot be undone"}
                    </p>
                  </div>
                </div>

                <p className="text-gray-300 mb-6">
                  Are you sure you want to{" "}
                  {showDeleteDialog.type === "soft"
                    ? "archive"
                    : "permanently delete"}{" "}
                  <span className="font-semibold">
                    "{showDeleteDialog.movie.name}"
                  </span>
                  ?
                </p>

                <div className="flex gap-3">
                  <Button
                    variant="outline"
                    onClick={() => setShowDeleteDialog(null)}
                    className="flex-1 border-gray-600 text-gray-300 hover:bg-gray-700/50"
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={confirmDelete}
                    className={`flex-1 ${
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
