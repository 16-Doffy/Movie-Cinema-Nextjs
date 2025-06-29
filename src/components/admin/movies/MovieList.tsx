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
  Calendar,
  Clock,
  Users,
  Tag,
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
import Image from "next/image";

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
        <Badge className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white border-blue-500 hover:from-blue-700 hover:to-indigo-700">
          Upcoming
        </Badge>
      );
    } else if (now >= startDate && now <= endDate) {
      return (
        <Badge className="bg-gradient-to-r from-emerald-600 to-green-600 text-white border-emerald-500 hover:from-emerald-700 hover:to-green-700">
          Now Showing
        </Badge>
      );
    } else {
      return (
        <Badge className="bg-gradient-to-r from-slate-600 to-gray-600 text-white border-slate-500 hover:from-slate-700 hover:to-gray-700">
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
    <div className="min-h-screen bg-background relative overflow-hidden">
      <div className="space-y-8 p-6 relative z-10">
        {/* Enhanced Header with Background Pattern */}
        <div className="relative overflow-hidden rounded-2xl glass-effect-ultra border border-primary/30 shadow-2xl shadow-primary/10 backdrop-blur-2xl">
          <div className="absolute inset-0 bg-cinema-pattern opacity-[0.03] animate-bubble-shift" />
          <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-primary/5" />
          <div className="relative p-8 md:p-12">
            <div className="flex items-center justify-between">
              <div className="space-y-4">
                <h1 className="text-5xl md:text-6xl font-bold bg-gradient-to-r from-foreground via-primary to-foreground bg-clip-text text-transparent tracking-tight animate-fade-in-up animation-delay-200 leading-tight pb-2">
                  Movie Management
                </h1>
                <p className="text-muted-foreground text-xl max-w-3xl leading-relaxed animate-fade-in-up animation-delay-400">
                  Comprehensive movie management with genres, versions, and all
                  cinema details in one powerful dashboard
                </p>
              </div>
            </div>
          </div>
        </div>
        {/* <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-card via-card to-card/95 border border-border/50 shadow-2xl backdrop-blur-sm mb-8">
          <div className="absolute inset-0 bg-cinema-pattern opacity-[0.03] animate-bubble-shift" />
          <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-primary/5" />
          <div className="relative p-8 md:p-12">
            <div className="flex items-center justify-between">
              <div className="space-y-4">
                <h1
                  className="text-5xl md:text-6xl font-bold bg-gradient-to-r from-foreground via-primary to-foreground bg-clip-text text-transparent tracking-tight leading-tight pb-2"
                  style={{
                    color: "rgb(248 250 252)",
                    textShadow: "0 0 30px rgba(239, 68, 68, 0.3)",
                  }}
                >
                  Movie Management
                </h1>
                <p className="text-muted-foreground text-xl max-w-3xl leading-relaxed">
                  Comprehensive movie management with genres, versions, and all
                  cinema details in one powerful dashboard
                </p>
              </div>
            </div>
          </div>
        </div> */}

        {/* Tab Navigation */}
        <Card className="glass-effect-strong shadow-2xl shadow-primary/5 backdrop-blur-xl overflow-hidden animate-fade-in animation-delay-200">
          <div className="bg-gradient-to-r from-primary/5 via-transparent to-primary/5">
            <div className="flex">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex-1 flex items-center gap-3 px-6 py-4 text-left transition-all duration-300 relative ${
                      isActive
                        ? "bg-gradient-to-r from-primary/15 via-primary/10 to-transparent text-foreground glass-effect-strong"
                        : "text-muted-foreground"
                    }`}
                  >
                    <div
                      className={`p-2 rounded-lg ${
                        isActive ? "bg-primary/20" : "bg-accent/50"
                      }`}
                    >
                      <Icon
                        className={`h-5 w-5 ${
                          isActive
                            ? `${
                                tab.id === "movies"
                                  ? "text-primary"
                                  : tab.id === "genres"
                                  ? "text-primary"
                                  : "text-primary"
                              }`
                            : "text-muted-foreground"
                        }`}
                      />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold">{tab.label}</span>
                        <Badge
                          className={`${
                            isActive
                              ? "bg-primary text-primary-foreground border-primary"
                              : "bg-accent text-muted-foreground border-border"
                          }`}
                        >
                          {tab.count}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {tab.description}
                      </p>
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
                <Card className="glass-effect border border-primary/20 shadow-xl shadow-primary/5 backdrop-blur-xl animate-fade-in animation-delay-400">
                  <div className="p-4">
                    <div className="flex flex-col lg:flex-row gap-4">
                      <div className="flex-1">
                        <div className="relative group">
                          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-primary transition-colors duration-300" />
                          <input
                            type="text"
                            placeholder="Search movies..."
                            value={searchTerm}
                            onChange={(e) => handleSearchChange(e.target.value)}
                            className="w-full pl-10 pr-4 py-3 glass-effect border border-border/50 rounded-xl text-foreground placeholder-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 hover:glass-effect-strong focus:glass-effect-strong transition-all duration-300"
                          />
                          {searchTerm && (
                            <button
                              onClick={() => handleSearchChange("")}
                              className="absolute right-3 top-1/2 transform -translate-y-1/2 p-1 text-muted-foreground hover:text-primary transition-colors duration-300 hover:glass-effect rounded-full"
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
                          className="px-4 py-3 glass-effect border border-border/50 rounded-xl text-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 hover:glass-effect-strong focus:glass-effect-strong transition-all duration-300"
                        >
                          <option value="all">All Movies</option>
                          <option value="active">Active Movies</option>
                          <option value="deleted">Deleted Movies</option>
                        </select>

                        <Button
                          onClick={handleResetFilters}
                          variant="outline"
                          className="glass-effect border-border/50 text-muted-foreground hover:bg-primary/10 hover:border-primary/50 hover:text-primary hover:glass-effect-strong transition-all duration-300 hover:shadow-lg"
                        >
                          <RotateCcw className="h-4 w-4 mr-2" />
                          Reset
                        </Button>

                        <Button
                          onClick={handleCreateClick}
                          className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-semibold shadow-lg shadow-indigo-500/25 hover:shadow-indigo-500/40 transition-all duration-300"
                        >
                          <Plus className="h-4 w-4 mr-2" />
                          Add Movie
                        </Button>
                      </div>
                    </div>
                  </div>
                </Card>

                {/* Movie Statistics */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 animate-fade-in animation-delay-500">
                  <Card className="glass-effect border border-primary/20 backdrop-blur-xl hover:border-primary/40 hover:glass-effect-strong transition-all duration-300 hover:scale-105 hover-lift shadow-lg hover:shadow-xl group">
                    <div className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="p-3 bg-primary/20 rounded-xl glass-effect group-hover:glass-effect-strong transition-all duration-300">
                          <Film className="h-6 w-6 text-primary group-hover:scale-110 transition-transform duration-300" />
                        </div>
                        <div>
                          <div className="text-3xl font-bold text-foreground group-hover:text-primary transition-colors duration-300">
                            {allFilteredMovies.length}
                          </div>
                          <div className="text-muted-foreground text-sm font-medium">
                            {searchTerm ? "Filtered" : "Total"} Movies
                          </div>
                        </div>
                      </div>
                    </div>
                  </Card>

                  <Card className="glass-effect border border-emerald-500/20 backdrop-blur-xl hover:border-emerald-500/40 hover:glass-effect-strong transition-all duration-300 hover:scale-105 hover-lift shadow-lg hover:shadow-xl group">
                    <div className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="p-3 bg-emerald-500/20 rounded-xl glass-effect group-hover:glass-effect-strong transition-all duration-300">
                          <Calendar className="h-6 w-6 text-emerald-400 group-hover:scale-110 transition-transform duration-300" />
                        </div>
                        <div>
                          <div className="text-3xl font-bold text-foreground group-hover:text-emerald-400 transition-colors duration-300">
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
                          <div className="text-muted-foreground text-sm font-medium">
                            Now Showing
                          </div>
                        </div>
                      </div>
                    </div>
                  </Card>

                  <Card className="glass-effect border border-amber-500/20 backdrop-blur-xl hover:border-amber-500/40 hover:glass-effect-strong transition-all duration-300 hover:scale-105 hover-lift shadow-lg hover:shadow-xl group">
                    <div className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="p-3 bg-amber-500/20 rounded-xl glass-effect group-hover:glass-effect-strong transition-all duration-300">
                          <Clock className="h-6 w-6 text-amber-400 group-hover:scale-110 transition-transform duration-300" />
                        </div>
                        <div>
                          <div className="text-3xl font-bold text-foreground group-hover:text-amber-400 transition-colors duration-300">
                            {
                              allFilteredMovies.filter((movie) => {
                                const now = new Date();
                                const startDate = toDate(movie.from_date);
                                return startDate && now < startDate;
                              }).length
                            }
                          </div>
                          <div className="text-muted-foreground text-sm font-medium">
                            Upcoming
                          </div>
                        </div>
                      </div>
                    </div>
                  </Card>

                  <Card className="glass-effect border border-purple-500/20 backdrop-blur-xl hover:border-purple-500/40 hover:glass-effect-strong transition-all duration-300 hover:scale-105 hover-lift shadow-lg hover:shadow-xl group">
                    <div className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="p-3 bg-purple-500/20 rounded-xl glass-effect group-hover:glass-effect-strong transition-all duration-300">
                          <Users className="h-6 w-6 text-purple-400 group-hover:scale-110 transition-transform duration-300" />
                        </div>
                        <div>
                          <div className="text-3xl font-bold text-foreground group-hover:text-purple-400 transition-colors duration-300">
                            {movies.filter((movie) => movie.is_deleted).length}
                          </div>
                          <div className="text-muted-foreground text-sm font-medium">
                            Deleted Movies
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
                            className="bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-700 hover:to-orange-700"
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
                            : "bg-gray-800/30 border-gray-700/50 hover:border-red-500/50 hover:shadow-xl hover:shadow-red-500/10"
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
                              <Image
                                src={movie.thumbnail}
                                alt={movie.name}
                                fill
                                sizes="(max-width: 640px) 50vw, (max-width: 768px) 33vw, (max-width: 1024px) 25vw, (max-width: 1280px) 20vw, 16vw"
                                className={`object-contain bg-gray-800 group-hover:scale-105 transition-all duration-300 ${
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
                              className={`w-full h-full flex items-center justify-center bg-gradient-to-br from-rose-950 to-red-950 ${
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
                                      : `${
                                          [
                                            "bg-violet-600/20 text-violet-300 border-violet-500/30",
                                            "bg-cyan-600/20 text-cyan-300 border-cyan-500/30",
                                            "bg-teal-600/20 text-teal-300 border-teal-500/30",
                                            "bg-emerald-600/20 text-emerald-300 border-emerald-500/30",
                                            "bg-amber-600/20 text-amber-300 border-amber-500/30",
                                            "bg-orange-600/20 text-orange-300 border-orange-500/30",
                                          ][genre.id % 6]
                                        }`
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
                                  : "bg-gradient-to-r from-rose-600 to-pink-600 text-white border-rose-500 shadow-lg shadow-rose-500/25"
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
                              className="flex-1 border-blue-600/50 text-blue-400 hover:bg-blue-600/20 hover:border-blue-500 hover:text-blue-300 text-xs py-1 h-7 transition-all duration-300"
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
                                  : "border-amber-600/50 text-amber-400 hover:bg-amber-600/20 hover:border-amber-500 hover:text-amber-300"
                              } px-2 py-1 h-7 transition-all duration-300`}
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
                    className="border-gray-600 text-gray-300 hover:bg-cyan-500/10 hover:border-cyan-500/50 hover:text-cyan-300 transition-all duration-300"
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={confirmDelete}
                    className={`${
                      showDeleteDialog.type === "soft"
                        ? "bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 shadow-lg shadow-amber-500/25"
                        : "bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-700 hover:to-rose-700 shadow-lg shadow-red-500/25"
                    } text-white transition-all duration-300`}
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
