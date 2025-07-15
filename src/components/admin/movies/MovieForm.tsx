"use client";

import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { FileUpload } from "@/components/ui/FileUpload";

// Note: Select component import removed as it's not used in this file
import { X, Film, Image, Save, Loader2 } from "lucide-react";
import {
  Movie,
  CreateMovieDto,
  UpdateMovieDto,
  Genre,
  Actor,
  Version,
} from "@/api/modules/movies";
import {
  validate,
  movieValidationSchema,
  validateDateRange,
  ValidationErrors,
} from "@/lib/validation";
import { formatDateForInput } from "@/lib/utils";

import {
  SearchableMultiSelect,
  SelectOption,
} from "@/components/ui/SearchableMultiSelect";

interface MovieFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: CreateMovieDto | UpdateMovieDto) => Promise<boolean>;
  movie?: Movie | null;
  genres: Genre[];
  actors: Actor[];
  versions: Version[];
  loading?: boolean;
}

export function MovieForm({
  isOpen,
  onClose,
  onSubmit,
  movie,
  genres,
  actors,
  versions,
  loading = false,
}: MovieFormProps) {
  const isEditing = !!movie;

  const [formData, setFormData] = useState<CreateMovieDto>({
    // Required fields
    name: "",
    duration: 90,
    from_date: new Date(),
    to_date: new Date(),
    // Optional fields with defaults
    content: "",
    director: "",
    production_company: "",
    thumbnail: "",
    banner: "",
    limited_age: "",
    trailer: "",
    nation: "",
    id_Gerne: [],
    id_Actor: [],
    id_Version: [],
  });

  const [errors, setErrors] = useState<ValidationErrors<CreateMovieDto>>({});
  const [uploadedImages, setUploadedImages] = useState<{
    thumbnail?: string;
    banner?: string;
  }>({});

  // Handle escape key and body scroll
  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener("keydown", handleEscape);
      document.body.style.overflow = "hidden";
    }

    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = "unset";
    };
  }, [isOpen, onClose]);

  // Reset uploaded images tracking when form is closed
  useEffect(() => {
    if (!isOpen) {
      setUploadedImages({});
    }
  }, [isOpen, uploadedImages]);

  // Reset uploaded images tracking when form opens
  useEffect(() => {
    if (isOpen) {
      setUploadedImages({});
    }
  }, [isOpen]);

  // Reset form when modal opens/closes or movie changes
  useEffect(() => {
    if (isOpen) {
      if (movie) {
        setFormData({
          name: movie.name,
          content: movie.content,
          director: movie.director,
          duration: movie.duration,
          from_date: new Date(movie.from_date),
          to_date: new Date(movie.to_date),
          production_company: movie.production_company,
          thumbnail: movie.thumbnail,
          banner: movie.banner,
          limited_age: movie.limited_age || "",
          trailer: movie.trailer || "",
          nation: movie.nation || "",
          id_Gerne: movie.gernes?.map((g) => g.id) || [],
          id_Actor: movie.actors?.map((a) => a.id) || [],
          id_Version: movie.versions?.map((v) => v.id) || [],
        });
        // Don't track existing images as uploaded
        setUploadedImages({});
      } else {
        setFormData({
          // Required fields
          name: "",
          duration: 90,
          from_date: new Date(),
          to_date: new Date(),
          // Optional fields with defaults
          content: "",
          director: "",
          production_company: "",
          thumbnail: "",
          banner: "",
          limited_age: "",
          trailer: "",
          nation: "",
          id_Gerne: [],
          id_Actor: [],
          id_Version: [],
        });
        setUploadedImages({});
      }
      setErrors({});
    }
  }, [isOpen, movie]);

  const handleInputChange = (field: keyof CreateMovieDto, value: any) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));

    // Clear error when user starts typing
    if (errors[field]) {
      setErrors((prev) => ({
        ...prev,
        [field]: "",
      }));
    }
  };

  const validateForm = (): boolean => {
    // Use the reusable validation utility
    const validationErrors = validate(formData, movieValidationSchema);

    // Add custom date range validation
    if (formData.from_date && formData.to_date) {
      const dateRangeError = validateDateRange(
        formData.from_date,
        formData.to_date
      );
      if (dateRangeError) {
        validationErrors.to_date = dateRangeError;
      }
    }

    setErrors(validationErrors);
    return Object.keys(validationErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    const success = await onSubmit(formData);
    if (success) {
      // Clear uploaded images tracking since they were saved
      setUploadedImages({});
      onClose();
    }
  };

  if (!isOpen) return null;

  const modalContent = (
    <div className="fixed inset-0 z-[999999] overflow-y-auto">
      {/* Enhanced Backdrop with stronger blur */}
      <div
        className="fixed inset-0 bg-black/85 backdrop-blur-xl transition-opacity"
        onClick={onClose}
      />

      {/* Modal Content - Full screen centered */}
      <div className="flex min-h-screen items-center justify-center p-4">
        <div
          className="w-full max-w-7xl max-h-[95vh] overflow-hidden"
          onClick={(e) => e.stopPropagation()}
        >
          <Card className="relative overflow-hidden bg-gradient-to-br from-gray-800/95 to-gray-900/95 border-gray-700/50 backdrop-blur-xl shadow-2xl shadow-black/50">
            {/* Enhanced Header with Gradient Background */}
            <div className="relative overflow-hidden bg-gradient-to-r from-cyan-600/20 via-blue-600/20 to-purple-800/20 border-b border-gray-700/50">
              <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/5 via-transparent to-purple-500/5"></div>
              <div className="relative flex items-center justify-between p-6">
                <div className="flex items-center gap-4">
                  <div className="relative">
                    <div className="absolute inset-0 bg-gradient-to-br from-cyan-600 to-purple-600 rounded-xl blur-lg opacity-30"></div>
                    <div className="relative p-3 bg-gradient-to-br from-cyan-600 to-purple-600 rounded-xl border border-cyan-400/30">
                      <Film className="h-7 w-7 text-white" />
                    </div>
                  </div>
                  <div>
                    <h2 className="text-3xl font-bold bg-gradient-to-r from-white to-cyan-200 bg-clip-text text-transparent">
                      {isEditing ? "Edit Movie" : "Create New Movie"}
                    </h2>
                    <p className="text-cyan-200/80 text-base mt-1">
                      {isEditing
                        ? "Update movie information and settings"
                        : "Add a new movie to your cinema collection"}
                    </p>
                  </div>
                </div>
                <Button
                  onClick={onClose}
                  variant="outline"
                  className="border-gray-600/50 text-gray-300 hover:bg-gray-700/50 hover:border-gray-500 transition-all duration-200 p-3"
                >
                  <X className="h-5 w-5" />
                </Button>
              </div>
            </div>

            {/* Enhanced Form with Scrolling */}
            <div className="max-h-[calc(90vh-120px)] overflow-y-auto">
              <form onSubmit={handleSubmit} className="p-8">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  {/* Basic Information */}
                  <div className="space-y-4">
                    <div className="relative mb-6">
                      <div className="flex items-center gap-3 p-4 bg-gradient-to-r from-emerald-600/10 to-teal-800/10 rounded-xl border border-emerald-500/20">
                        <div className="p-2 bg-emerald-600/20 rounded-lg border border-emerald-400/30">
                          <Film className="h-5 w-5 text-emerald-400" />
                        </div>
                        <h3 className="text-xl font-semibold text-white">
                          Basic Information
                        </h3>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        Movie Name *
                      </label>
                      <Input
                        value={formData.name}
                        onChange={(e) =>
                          handleInputChange("name", e.target.value)
                        }
                        placeholder="Enter movie name"
                        className="bg-gray-700/40 border-gray-600/50 text-white placeholder-gray-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition-all duration-200 hover:border-gray-500"
                      />
                      {errors.name && (
                        <p className="text-red-400 text-sm mt-1">
                          {errors.name}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        Duration (minutes) *
                      </label>
                      <Input
                        type="number"
                        value={formData.duration}
                        onChange={(e) =>
                          handleInputChange(
                            "duration",
                            parseInt(e.target.value) || 0
                          )
                        }
                        placeholder="90"
                        min="1"
                        className="bg-gray-700/50 border-gray-600 text-white placeholder-gray-400 focus:border-red-500"
                      />
                      {errors.duration && (
                        <p className="text-red-400 text-sm mt-1">
                          {errors.duration}
                        </p>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">
                          Start Date *
                        </label>
                        <Input
                          type="date"
                          value={
                            formData.from_date
                              ? formatDateForInput(formData.from_date)
                              : ""
                          }
                          onChange={(e) =>
                            handleInputChange(
                              "from_date",
                              new Date(e.target.value)
                            )
                          }
                          className="bg-gray-700/50 border-gray-600 text-white placeholder-gray-400 focus:border-red-500"
                        />
                        {errors.from_date && (
                          <p className="text-red-400 text-sm mt-1">
                            {errors.from_date}
                          </p>
                        )}
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">
                          End Date *
                        </label>
                        <Input
                          type="date"
                          value={
                            formData.to_date
                              ? formatDateForInput(formData.to_date)
                              : ""
                          }
                          onChange={(e) =>
                            handleInputChange(
                              "to_date",
                              new Date(e.target.value)
                            )
                          }
                          className="bg-gray-700/50 border-gray-600 text-white placeholder-gray-400 focus:border-red-500"
                        />
                        {errors.to_date && (
                          <p className="text-red-400 text-sm mt-1">
                            {errors.to_date}
                          </p>
                        )}
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        Description
                      </label>
                      <textarea
                        value={formData.content}
                        onChange={(e) =>
                          handleInputChange("content", e.target.value)
                        }
                        className="w-full px-4 py-3 bg-gray-700/40 border border-gray-600/50 rounded-xl text-white placeholder-gray-400 focus:border-red-500 focus:ring-2 focus:ring-red-500/20 transition-all duration-200 hover:border-gray-500 min-h-[120px] resize-none"
                        placeholder="Enter a compelling movie description..."
                      />
                      {errors.content && (
                        <p className="text-red-400 text-sm mt-1">
                          {errors.content}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        Director
                      </label>
                      <Input
                        value={formData.director}
                        onChange={(e) =>
                          handleInputChange("director", e.target.value)
                        }
                        placeholder="Enter director name"
                        className="bg-gray-700/50 border-gray-600 text-white placeholder-gray-400 focus:border-red-500"
                      />
                      {errors.director && (
                        <p className="text-red-400 text-sm mt-1">
                          {errors.director}
                        </p>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">
                          Age Limit
                        </label>
                        <Input
                          type="text"
                          value={formData.limited_age}
                          onChange={(e) =>
                            handleInputChange("limited_age", e.target.value)
                          }
                          placeholder="18+, 13A, etc."
                          maxLength={3}
                          className="bg-gray-700/50 border-gray-600 text-white placeholder-gray-400 focus:border-red-500"
                        />
                        {errors.limited_age && (
                          <p className="text-red-400 text-sm mt-1">
                            {errors.limited_age}
                          </p>
                        )}
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">
                          Nation
                        </label>
                        <Input
                          value={formData.nation}
                          onChange={(e) =>
                            handleInputChange("nation", e.target.value)
                          }
                          placeholder="Enter country"
                          className="bg-gray-700/50 border-gray-600 text-white placeholder-gray-400 focus:border-red-500"
                        />
                        {errors.nation && (
                          <p className="text-red-400 text-sm mt-1">
                            {errors.nation}
                          </p>
                        )}
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        Production Company
                      </label>
                      <Input
                        value={formData.production_company}
                        onChange={(e) =>
                          handleInputChange(
                            "production_company",
                            e.target.value
                          )
                        }
                        placeholder="Enter production company"
                        className="bg-gray-700/50 border-gray-600 text-white placeholder-gray-400 focus:border-red-500"
                      />
                      {errors.production_company && (
                        <p className="text-red-400 text-sm mt-1">
                          {errors.production_company}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Media & Marketing */}
                  <div className="space-y-4">
                    <div className="relative mb-6">
                      <div className="flex items-center gap-3 p-4 bg-gradient-to-r from-violet-600/10 to-purple-800/10 rounded-xl border border-violet-500/20">
                        <div className="p-2 bg-violet-600/20 rounded-lg border border-violet-400/30">
                          <Image className="h-5 w-5 text-violet-400" />
                        </div>
                        <h3 className="text-xl font-semibold text-white">
                          Media & Marketing
                        </h3>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        Movie Thumbnail
                      </label>
                      {isEditing &&
                      formData.thumbnail &&
                      !uploadedImages.thumbnail ? (
                        <div className="space-y-2">
                          <Input
                            value={formData.thumbnail}
                            onChange={(e) =>
                              handleInputChange("thumbnail", e.target.value)
                            }
                            placeholder="Enter thumbnail URL"
                            className="bg-gray-600/50 border-gray-500 text-gray-300 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                          />
                          <p className="text-xs text-gray-400">
                            Edit URL manually or click "Change Image" below to
                            upload a new thumbnail
                          </p>
                        </div>
                      ) : null}
                      <FileUpload
                        label={
                          isEditing && formData.thumbnail
                            ? "Change Thumbnail"
                            : "Movie Thumbnail"
                        }
                        onUpload={(url) => {
                          handleInputChange("thumbnail", url);
                          setUploadedImages((prev) => ({
                            ...prev,
                            thumbnail: url,
                          }));
                        }}
                        onRemove={() => {
                          handleInputChange("thumbnail", "");
                          setUploadedImages((prev) => ({
                            ...prev,
                            thumbnail: undefined,
                          }));
                        }}
                        currentUrl={
                          uploadedImages.thumbnail || formData.thumbnail
                        }
                        accept="image/*"
                        maxSize={5}
                        className="text-gray-300"
                      />
                      {errors.thumbnail && (
                        <p className="text-red-400 text-sm mt-1">
                          {errors.thumbnail}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        Movie Banner
                      </label>
                      {isEditing &&
                      formData.banner &&
                      !uploadedImages.banner ? (
                        <div className="space-y-2">
                          <Input
                            value={formData.banner}
                            onChange={(e) =>
                              handleInputChange("banner", e.target.value)
                            }
                            placeholder="Enter banner URL"
                            className="bg-gray-600/50 border-gray-500 text-gray-300 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                          />
                          <p className="text-xs text-gray-400">
                            Edit URL manually or click "Change Image" below to
                            upload a new banner
                          </p>
                        </div>
                      ) : null}
                      <FileUpload
                        label={
                          isEditing && formData.banner
                            ? "Change Banner"
                            : "Movie Banner"
                        }
                        onUpload={(url) => {
                          handleInputChange("banner", url);
                          setUploadedImages((prev) => ({
                            ...prev,
                            banner: url,
                          }));
                        }}
                        onRemove={() => {
                          handleInputChange("banner", "");
                          setUploadedImages((prev) => ({
                            ...prev,
                            banner: undefined,
                          }));
                        }}
                        currentUrl={uploadedImages.banner || formData.banner}
                        accept="image/*"
                        maxSize={10}
                        className="text-gray-300"
                      />
                      {errors.banner && (
                        <p className="text-red-400 text-sm mt-1">
                          {errors.banner}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        Trailer URL
                      </label>
                      <Input
                        value={formData.trailer}
                        onChange={(e) =>
                          handleInputChange("trailer", e.target.value)
                        }
                        placeholder="https://example.com/trailer.mp4"
                        className="bg-gray-700/50 border-gray-600 text-white placeholder-gray-400 focus:border-red-500"
                      />
                      {errors.trailer && (
                        <p className="text-red-400 text-sm mt-1">
                          {errors.trailer}
                        </p>
                      )}
                    </div>

                    {/* Enhanced Genres */}
                    <SearchableMultiSelect
                      label="Movie Genres"
                      options={genres.map(
                        (genre): SelectOption => ({
                          id: genre.id,
                          label: genre.genre_name,
                        })
                      )}
                      selectedIds={formData.id_Gerne || []}
                      onSelectionChange={(selectedIds) =>
                        handleInputChange("id_Gerne", selectedIds)
                      }
                      placeholder="Select movie genres..."
                      searchPlaceholder="Search genres..."
                      maxHeight="max-h-48"
                    />

                    {/* Enhanced Actors */}
                    <SearchableMultiSelect
                      label="Cast & Actors"
                      options={actors.map(
                        (actor): SelectOption => ({
                          id: actor.id,
                          label: actor.name,
                          sublabel: actor.stage_name
                            ? `(${actor.stage_name})`
                            : undefined,
                        })
                      )}
                      selectedIds={formData.id_Actor || []}
                      onSelectionChange={(selectedIds) =>
                        handleInputChange("id_Actor", selectedIds)
                      }
                      placeholder="Select actors..."
                      searchPlaceholder="Search actors..."
                      maxHeight="max-h-64"
                    />

                    {/* Enhanced Versions */}
                    <SearchableMultiSelect
                      label="Movie Versions"
                      options={versions.map(
                        (version): SelectOption => ({
                          id: version.id,
                          label: version.name,
                        })
                      )}
                      selectedIds={formData.id_Version || []}
                      onSelectionChange={(selectedIds) =>
                        handleInputChange("id_Version", selectedIds)
                      }
                      placeholder="Select movie versions (2D, 3D, IMAX, etc.)..."
                      searchPlaceholder="Search versions..."
                      maxHeight="max-h-48"
                    />
                  </div>
                </div>

                {/* Enhanced Actions */}
                <div className="sticky bottom-0 bg-gradient-to-t from-gray-900/95 to-gray-900/90 backdrop-blur-sm border-t border-gray-700/50 p-6 mt-8">
                  <div className="flex items-center justify-between">
                    <div className="text-sm text-gray-400">
                      <span className="text-red-400">*</span> Required fields
                    </div>
                    <div className="flex items-center gap-4">
                      <Button
                        type="button"
                        onClick={onClose}
                        variant="outline"
                        className="border-gray-600/50 text-gray-300 hover:bg-gray-700/50 hover:border-gray-500 transition-all duration-200 px-6 py-3"
                      >
                        Cancel
                      </Button>
                      <Button
                        type="submit"
                        disabled={loading}
                        className="bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700 text-white font-semibold shadow-lg shadow-cyan-500/25 hover:shadow-cyan-500/40 transition-all duration-300 px-8 py-3"
                      >
                        {loading ? (
                          <>
                            <Loader2 className="h-5 w-5 mr-3 animate-spin" />
                            {isEditing ? "Updating..." : "Creating..."}
                          </>
                        ) : (
                          <>
                            <Save className="h-5 w-5 mr-3" />
                            {isEditing ? "Update Movie" : "Create Movie"}
                          </>
                        )}
                      </Button>
                    </div>
                  </div>
                </div>
              </form>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );

  // Use portal to render modal at document root level
  return typeof document !== "undefined" 
    ? createPortal(modalContent, document.body)
    : null;
}
