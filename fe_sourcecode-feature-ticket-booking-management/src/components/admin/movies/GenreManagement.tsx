"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Edit,
  Trash2,
  Plus,
  Search,
  Tag,
  RotateCcw,
  X as XMarkIcon,
  Save,
  AlertTriangle,
  Loader2,
} from "lucide-react";
import { Genre, movieApi } from "@/api/modules/movies";

interface GenreManagementProps {
  genres: Genre[];
  onGenresChange: (genres: Genre[]) => void;
}

interface GenreFormData {
  genre_name: string;
}

export function GenreManagement({
  genres,
  onGenresChange,
}: GenreManagementProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState<
    "all" | "active" | "deleted"
  >("active");
  const [editingGenre, setEditingGenre] = useState<Genre | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [formData, setFormData] = useState<GenreFormData>({ genre_name: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showDeleteDialog, setShowDeleteDialog] = useState<{
    genre: Genre;
    type: "soft" | "hard";
  } | null>(null);

  // Filter genres based on search and status
  const filteredGenres = genres.filter((genre) => {
    const matchesSearch = genre.genre_name
      .toLowerCase()
      .includes(searchTerm.toLowerCase());

    if (filterStatus === "active") return matchesSearch && !genre.is_deleted;
    if (filterStatus === "deleted") return matchesSearch && genre.is_deleted;
    return matchesSearch;
  });

  const handleCreateClick = () => {
    setEditingGenre(null);
    setIsCreating(true);
    setFormData({ genre_name: "" });
  };

  const handleEditClick = (genre: Genre) => {
    setEditingGenre(genre);
    setIsCreating(false);
    setFormData({ genre_name: genre.genre_name });
  };

  const handleCancelEdit = () => {
    setEditingGenre(null);
    setIsCreating(false);
    setFormData({ genre_name: "" });
    setError(null);
  };

  const refreshGenres = async () => {
    try {
      const updatedGenres = await movieApi.getAllGenres();
      onGenresChange(updatedGenres);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to refresh genres");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.genre_name.trim()) {
      setError("Genre name is required");
      return;
    }

    try {
      setLoading(true);
      setError(null);

      if (isCreating) {
        await movieApi.createGenre({ genre_name: formData.genre_name.trim() });
      } else if (editingGenre) {
        await movieApi.updateGenre(editingGenre.id, {
          genre_name: formData.genre_name.trim(),
        });
      }

      await refreshGenres();
      handleCancelEdit();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save genre");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteClick = (genre: Genre, type: "soft" | "hard") => {
    setShowDeleteDialog({ genre, type });
  };

  const confirmDelete = async () => {
    if (!showDeleteDialog) return;

    try {
      setLoading(true);
      setError(null);

      const { genre, type } = showDeleteDialog;
      if (type === "soft") {
        await movieApi.softDeleteGenre(genre.id);
      } else {
        await movieApi.deleteGenre(genre.id);
      }

      await refreshGenres();
      setShowDeleteDialog(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete genre");
    } finally {
      setLoading(false);
    }
  };

  const handleResetFilters = () => {
    setSearchTerm("");
    setFilterStatus("all");
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-indigo-600/20 rounded-lg border border-indigo-400/30">
            <Tag className="h-5 w-5 text-indigo-400" />
          </div>
          <div>
            <h3 className="text-xl font-semibold text-white">
              Genre Management
            </h3>
            <p className="text-gray-400 text-sm">
              Manage movie genres and categories
            </p>
          </div>
        </div>
        <Button
          onClick={handleCreateClick}
          className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-semibold shadow-lg shadow-purple-500/25 hover:shadow-purple-500/40 transition-all duration-300"
        >
          <Plus className="h-4 w-4 mr-2" />
          Add Genre
        </Button>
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
              onClick={() => setError(null)}
              className="border-red-500/50 text-red-400 hover:bg-red-500/10"
            >
              Dismiss
            </Button>
          </div>
        </Card>
      )}

      {/* Filters */}
      <Card className="bg-gray-800/40 border-gray-700/50 backdrop-blur-sm">
        <div className="p-4">
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="flex-1">
              <div className="relative group">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400 group-focus-within:text-indigo-400 transition-colors" />
                <input
                  type="text"
                  placeholder="Search genres..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 bg-gray-700/50 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all duration-200"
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

            <div className="flex gap-3">
              <select
                value={filterStatus}
                onChange={(e) =>
                  setFilterStatus(
                    e.target.value as "all" | "active" | "deleted"
                  )
                }
                className="px-4 py-2 bg-gray-700/50 border border-gray-600 rounded-lg text-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all duration-200"
              >
                <option value="all">All Genres</option>
                <option value="active">Active Genres</option>
                <option value="deleted">Deleted Genres</option>
              </select>

              <Button
                onClick={handleResetFilters}
                variant="outline"
                className="border-gray-600 text-gray-300 hover:bg-gray-700/50 hover:text-white transition-all duration-200"
              >
                <RotateCcw className="h-4 w-4 mr-2" />
                Reset
              </Button>
            </div>
          </div>
        </div>
      </Card>

      {/* Create/Edit Form */}
      {(isCreating || editingGenre) && (
        <Card className="bg-gray-800/40 border-gray-700/50 backdrop-blur-sm">
          <div className="p-4">
            <h4 className="text-lg font-semibold text-white mb-4">
              {isCreating ? "Create New Genre" : "Edit Genre"}
            </h4>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Genre Name *
                </label>
                <Input
                  value={formData.genre_name}
                  onChange={(e) => setFormData({ genre_name: e.target.value })}
                  placeholder="Enter genre name..."
                  className="bg-gray-700/50 border-gray-600 text-white placeholder-gray-400 focus:border-indigo-500"
                />
              </div>
              <div className="flex gap-3">
                <Button
                  type="submit"
                  disabled={loading}
                  className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white glass-effect-strong shadow-lg shadow-indigo-500/20 hover:shadow-indigo-500/30 hover:glass-effect-ultra transition-all duration-300"
                >
                  {loading ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save className="h-4 w-4 mr-2" />
                      {isCreating ? "Create Genre" : "Update Genre"}
                    </>
                  )}
                </Button>
                <Button
                  type="button"
                  onClick={handleCancelEdit}
                  variant="outline"
                  className="border-gray-600 text-gray-300 hover:bg-gray-700/50"
                >
                  Cancel
                </Button>
              </div>
            </form>
          </div>
        </Card>
      )}
      {filteredGenres.length > 0 && (
        <div className="text-sm text-gray-400">
          Current Showing: {filteredGenres.length} of {genres.length}
        </div>
      )}

      {/* Genres List */}
      {loading && !isCreating && !editingGenre ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 ">
          {[...Array(6)].map((_, i) => (
            <Card
              key={i}
              className="bg-gray-800/50 border-gray-700/50 animate-pulse"
            >
              <div className="p-4 space-y-3">
                <div className="h-4 bg-gray-700 rounded"></div>
                <div className="h-3 bg-gray-700 rounded w-3/4"></div>
              </div>
            </Card>
          ))}
        </div>
      ) : filteredGenres.length === 0 ? (
        <Card className="bg-gray-800/50 border-gray-700/50 p-8 text-center">
          <div className="flex flex-col items-center gap-4">
            <div className="p-4 bg-gray-700/50 rounded-full">
              <Tag className="h-8 w-8 text-gray-400" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-white mb-2">
                No genres found
              </h3>
              <p className="text-gray-400 mb-4">
                {searchTerm
                  ? `No genres match "${searchTerm}"`
                  : "No genres in this category"}
              </p>
              {filterStatus === "active" && !searchTerm && (
                <Button
                  onClick={handleCreateClick}
                  className="bg-rose-600 hover:bg-rose-700"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Create Your First Genre
                </Button>
              )}
            </div>
          </div>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredGenres.map((genre) => (
            <Card
              key={genre.id}
              className={`${
                genre.is_deleted
                  ? "bg-gray-600/30 border-gray-500/50 hover:border-gray-400/50"
                  : "bg-gray-800/30 border-gray-700/50 hover:border-indigo-500/50"
              } transition-all duration-300 backdrop-blur-sm hover:shadow-lg ${
                genre.is_deleted
                  ? "hover:shadow-gray-500/10"
                  : "hover:shadow-indigo-500/10"
              }`}
            >
              <div className="p-4">
                <div className="flex items-start justify-between gap-2 mb-3">
                  <h4
                    className={`font-semibold text-lg ${
                      genre.is_deleted ? "text-gray-400" : "text-white"
                    }`}
                  >
                    {genre.genre_name}
                  </h4>
                  <Badge
                    className={`${
                      genre.is_deleted
                        ? "bg-gray-600/90 text-white border-gray-500"
                        : "bg-indigo-600/90 text-white border-indigo-500"
                    }`}
                  >
                    {genre.is_deleted ? "Deleted" : "Active"}
                  </Badge>
                </div>

                {/* <div
                  className={`text-sm mb-4 ${
                    genre.is_deleted ? "text-gray-500" : "text-gray-400"
                  }`}
                >
                  ID: {genre.id}
                </div> */}

                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleEditClick(genre)}
                    className="flex-1 border-indigo-600/50 text-indigo-400 hover:bg-indigo-600/20 hover:border-indigo-500 hover:text-indigo-300 transition-all duration-200"
                  >
                    <Edit className="h-4 w-4 mr-2" />
                    Edit
                  </Button>

                  {!genre.is_deleted ? (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleDeleteClick(genre, "soft")}
                      className="border-orange-600/50 text-orange-400 hover:bg-orange-600/20 hover:border-orange-500 hover:text-orange-300 transition-all duration-200 px-3"
                      title="Archive Genre"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  ) : (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleDeleteClick(genre, "hard")}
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
                  ? "Archive Genre"
                  : "Delete Genre"}
              </h3>
              <p className="text-gray-400 mb-6">
                Are you sure you want to{" "}
                {showDeleteDialog.type === "soft"
                  ? "archive"
                  : "permanently delete"}{" "}
                "{showDeleteDialog.genre.genre_name}"?{" "}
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
                  disabled={loading}
                  className={`${
                    showDeleteDialog.type === "soft"
                      ? "bg-orange-600 hover:bg-orange-700"
                      : "bg-red-600 hover:bg-red-700"
                  } text-white`}
                >
                  {loading ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Processing...
                    </>
                  ) : (
                    <>
                      <Trash2 className="h-4 w-4 mr-2" />
                      {showDeleteDialog.type === "soft" ? "Archive" : "Delete"}
                    </>
                  )}
                </Button>
              </div>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
