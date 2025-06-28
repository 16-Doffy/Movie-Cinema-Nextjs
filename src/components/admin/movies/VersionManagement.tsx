"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import Alert from "@/components/ui/Alert";
import {
  Edit,
  Trash2,
  Plus,
  Search,
  Monitor,
  RotateCcw,
  X as XMarkIcon,
  Save,
  AlertTriangle,
  Loader2,
} from "lucide-react";
import { Version, movieApi } from "@/api/modules/movies";

interface VersionManagementProps {
  versions: Version[];
  onVersionsChange: (versions: Version[]) => void;
}

interface VersionFormData {
  format: string;
  language: string;
}

export function VersionManagement({
  versions,
  onVersionsChange,
}: VersionManagementProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState<
    "all" | "active" | "deleted"
  >("active");
  const [editingVersion, setEditingVersion] = useState<Version | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [formData, setFormData] = useState<VersionFormData>({
    format: "",
    language: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showDeleteDialog, setShowDeleteDialog] = useState<{
    version: Version;
    type: "soft" | "hard";
  } | null>(null);

  // Filter versions based on search and status
  const filteredVersions = versions.filter((version) => {
    const matchesSearch = version.name
      .toLowerCase()
      .includes(searchTerm.toLowerCase());

    if (filterStatus === "active") return matchesSearch && !version.is_deleted;
    if (filterStatus === "deleted") return matchesSearch && version.is_deleted;
    return matchesSearch;
  });

  const handleCreateClick = () => {
    setEditingVersion(null);
    setIsCreating(true);
    setFormData({ format: "", language: "" });
  };

  const handleEditClick = (version: Version) => {
    setEditingVersion(version);
    setIsCreating(false);

    // Try to parse existing version name
    const parts = version.name.split(" - ");
    if (parts.length === 2) {
      // New format: "2D - Long Tieng"
      setFormData({ format: parts[0], language: parts[1] });
    } else {
      // Legacy format or single word - try to guess or leave format empty
      const knownFormats = ["2D", "3D", "IMAX", "4DX"];
      const knownLanguages = ["Long Tieng", "Thuyet Minh", "Vietsub"];

      const foundFormat = knownFormats.find((f) => version.name.includes(f));
      const foundLanguage = knownLanguages.find((l) =>
        version.name.includes(l)
      );

      setFormData({
        format: foundFormat || "",
        language: foundLanguage || "",
      });
    }
  };

  const handleCancelEdit = () => {
    setEditingVersion(null);
    setIsCreating(false);
    setFormData({ format: "", language: "" });
    setError(null);
  };

  const refreshVersions = async () => {
    try {
      const updatedVersions = await movieApi.getAllVersions();
      onVersionsChange(updatedVersions);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to refresh versions"
      );
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.format.trim() || !formData.language.trim()) {
      setError("Format and language are required");
      return;
    }

    try {
      setLoading(true);
      setError(null);

      if (isCreating) {
        await movieApi.createVersion({
          name: `${formData.format} - ${formData.language}`,
        });
      } else if (editingVersion) {
        await movieApi.updateVersion(editingVersion.id, {
          name: `${formData.format} - ${formData.language}`,
        });
      }

      await refreshVersions();
      handleCancelEdit();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save version");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteClick = (version: Version, type: "soft" | "hard") => {
    setShowDeleteDialog({ version, type });
  };

  const confirmDelete = async () => {
    if (!showDeleteDialog) return;

    try {
      setLoading(true);
      setError(null);

      const { version, type } = showDeleteDialog;
      if (type === "soft") {
        await movieApi.softDeleteVersion(version.id);
      } else {
        await movieApi.deleteVersion(version.id);
      }

      await refreshVersions();
      setShowDeleteDialog(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete version");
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
          <div className="p-2 bg-teal-600/20 rounded-lg border border-teal-400/30">
            <Monitor className="h-5 w-5 text-teal-400" />
          </div>
          <div>
            <h3 className="text-xl font-semibold text-white">
              Version Management
            </h3>
            <p className="text-gray-400 text-sm">
              Manage movie formats and versions (2D, 3D, IMAX, etc.)
            </p>
          </div>
        </div>
        <Button
          onClick={handleCreateClick}
          className="bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-700 hover:to-cyan-700 text-white font-semibold shadow-lg shadow-teal-500/25 hover:shadow-teal-500/40 transition-all duration-300"
        >
          <Plus className="h-4 w-4 mr-2" />
          Add Version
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
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400 group-focus-within:text-teal-400 transition-colors" />
                <input
                  type="text"
                  placeholder="Search versions..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 bg-gray-700/50 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 transition-all duration-200"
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
                className="px-4 py-2 bg-gray-700/50 border border-gray-600 rounded-lg text-white focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 transition-all duration-200"
              >
                <option value="all">All Versions</option>
                <option value="active">Active Versions</option>
                <option value="deleted">Deleted Versions</option>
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
      {(isCreating || editingVersion) && (
        <Card className="bg-gray-800/40 border-gray-700/50 backdrop-blur-sm">
          <div className="p-4">
            <h4 className="text-lg font-semibold text-white mb-4">
              {isCreating ? "Create New Version" : "Edit Version"}
            </h4>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Format *
                </label>
                <select
                  value={formData.format}
                  onChange={(e) =>
                    setFormData({ ...formData, format: e.target.value })
                  }
                  className="w-full px-4 py-2 bg-gray-700/50 border border-gray-600 rounded-lg text-white focus:border-green-500 focus:ring-2 focus:ring-green-500/20 transition-all duration-200"
                  required
                >
                  <option value="">Select format...</option>
                  <option value="2D">2D</option>
                  <option value="3D">3D</option>
                  <option value="IMAX">IMAX</option>
                  <option value="4DX">4DX</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Language *
                </label>
                <select
                  value={formData.language}
                  onChange={(e) =>
                    setFormData({ ...formData, language: e.target.value })
                  }
                  className="w-full px-4 py-2 bg-gray-700/50 border border-gray-600 rounded-lg text-white focus:border-green-500 focus:ring-2 focus:ring-green-500/20 transition-all duration-200"
                  required
                >
                  <option value="">Select language...</option>
                  <option value="Long Tieng">Long Tieng</option>
                  <option value="Thuyet Minh">Thuyet Minh</option>
                  <option value="Vietsub">Vietsub</option>
                </select>
              </div>
              <div className="flex gap-3">
                <Button
                  type="submit"
                  disabled={loading}
                  className="bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-500 hover:to-cyan-500 text-white glass-effect-strong shadow-lg shadow-teal-500/20 hover:shadow-teal-500/30 hover:glass-effect-ultra transition-all duration-300"
                >
                  {loading ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save className="h-4 w-4 mr-2" />
                      {isCreating ? "Create Version" : "Update Version"}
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

      {/* Versions List */}
      {loading && !isCreating && !editingVersion ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(8)].map((_, i) => (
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
      ) : filteredVersions.length === 0 ? (
        <Card className="bg-gray-800/50 border-gray-700/50 p-8 text-center">
          <div className="flex flex-col items-center gap-4">
            <div className="p-4 bg-gray-700/50 rounded-full">
              <Monitor className="h-8 w-8 text-gray-400" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-white mb-2">
                No versions found
              </h3>
              <p className="text-gray-400 mb-4">
                {searchTerm
                  ? `No versions match "${searchTerm}"`
                  : "No versions in this category"}
              </p>
              {filterStatus === "active" && !searchTerm && (
                <Button
                  onClick={handleCreateClick}
                  className="bg-green-600 hover:bg-green-700"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Create Your First Version
                </Button>
              )}
            </div>
          </div>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {filteredVersions.map((version) => (
            <Card
              key={version.id}
              className={`${
                version.is_deleted
                  ? "bg-gray-600/30 border-gray-500/50 hover:border-gray-400/50"
                  : "bg-gray-800/30 border-gray-700/50 hover:border-teal-500/50"
              } transition-all duration-300 backdrop-blur-sm hover:shadow-lg ${
                version.is_deleted
                  ? "hover:shadow-gray-500/10"
                  : "hover:shadow-teal-500/10"
              }`}
            >
              <div className="p-4">
                <div className="flex items-start justify-between gap-2 mb-3">
                  <h4
                    className={`font-semibold text-lg ${
                      version.is_deleted ? "text-gray-400" : "text-white"
                    }`}
                  >
                    {version.name}
                  </h4>
                  <Badge
                    className={`${
                      version.is_deleted
                        ? "bg-gray-600/90 text-white border-gray-500"
                        : "bg-teal-600/90 text-white border-teal-500"
                    }`}
                  >
                    {version.is_deleted ? "Deleted" : "Active"}
                  </Badge>
                </div>

                <div
                  className={`text-sm mb-4 ${
                    version.is_deleted ? "text-gray-500" : "text-gray-400"
                  }`}
                >
                  ID: {version.id}
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleEditClick(version)}
                    className="flex-1 border-teal-600/50 text-teal-400 hover:bg-teal-600/20 hover:border-teal-500 hover:text-teal-300 transition-all duration-200"
                  >
                    <Edit className="h-4 w-4 mr-2" />
                    Edit
                  </Button>

                  {!version.is_deleted ? (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleDeleteClick(version, "soft")}
                      className="border-orange-600/50 text-orange-400 hover:bg-orange-600/20 hover:border-orange-500 hover:text-orange-300 transition-all duration-200 px-3"
                      title="Archive Version"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  ) : (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleDeleteClick(version, "hard")}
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
                  ? "Archive Version"
                  : "Delete Version"}
              </h3>
              <p className="text-gray-400 mb-6">
                Are you sure you want to{" "}
                {showDeleteDialog.type === "soft"
                  ? "archive"
                  : "permanently delete"}{" "}
                "{showDeleteDialog.version.name}"?{" "}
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
