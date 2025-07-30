"use client";

import { memo, useState, useCallback, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Edit, Trash2, Calendar, Clock, RotateCcw, Film } from "lucide-react";
import { Movie } from "@/api/modules/movies";
import { formatDate, toDate } from "@/lib/utils";
import Image from "next/image";

// Staggered animations utility (reused from MovieList)
const staggeredAnimations = {
  fadeIn: (index: number, delay: number = 50) => ({
    animationDelay: `${index * delay}ms`,
    animationDuration: "500ms",
    animationFillMode: "both",
    animationName: "fadeIn",
  }),
};

// OptimizedImage component (extracted from MovieList)
interface OptimizedImageProps {
  src: string;
  alt: string;
  fill?: boolean;
  sizes?: string;
  className?: string;
  onLoadError?: () => void;
  fallbackComponent?: React.ReactNode;
}

const OptimizedImage: React.FC<OptimizedImageProps> = memo(
  ({
    src,
    alt,
    fill = false,
    sizes,
    className,
    onLoadError,
    fallbackComponent,
  }) => {
    const [imageError, setImageError] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [retryCount, setRetryCount] = useState(0);
    const maxRetries = 2;

    const handleError = useCallback(() => {
      if (retryCount < maxRetries) {
        setRetryCount((prev) => prev + 1);
        setIsLoading(true);
        // Small delay before retry
        setTimeout(() => {
          setIsLoading(false);
        }, 1000);
      } else {
        setImageError(true);
        setIsLoading(false);
        onLoadError?.();

        // Log error for debugging in development
        if (process.env.NODE_ENV === "development") {
          console.warn(
            `Failed to load image after ${maxRetries} retries: ${src}`
          );
        }
      }
    }, [src, onLoadError, retryCount, maxRetries]);

    const handleLoad = useCallback(() => {
      setIsLoading(false);
      setImageError(false);
      setRetryCount(0);
    }, []);

    // Reset states when src changes
    useEffect(() => {
      setImageError(false);
      setIsLoading(true);
      setRetryCount(0);
    }, [src]);

    if (imageError) {
      return (
        fallbackComponent || (
          <div
            className="w-full h-full bg-muted flex items-center justify-center"
            role="img"
            aria-label={`Failed to load image: ${alt}`}
          >
            <Film className="h-6 w-6 text-muted-foreground" />
          </div>
        )
      );
    }

    return (
      <>
        <Image
          src={src}
          alt={alt}
          fill={fill}
          sizes={sizes}
          className={className}
          onError={handleError}
          onLoad={handleLoad}
          loading="lazy"
          quality={75}
          placeholder="blur"
          blurDataURL="data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzIwIiBoZWlnaHQ9IjMyMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIiB2ZXJzaW9uPSIxLjEiLz4="
          priority={false}
        />
        {isLoading && (
          <div
            className="absolute inset-0 bg-muted animate-pulse flex items-center justify-center"
            aria-hidden="true"
          >
            <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          </div>
        )}
      </>
    );
  }
);

OptimizedImage.displayName = "OptimizedImage";

// StatusBadge component (extracted from MovieList)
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

interface MovieGridProps {
  movies: Movie[];
  viewMode: "grid" | "list";
  onEditClick: (movie: Movie) => void;
  onDeleteClick: (movie: Movie, type: "soft" | "hard") => void;
  onRestoreClick: (movie: Movie) => void;
}

export const MovieGrid = memo(
  ({
    movies,
    viewMode,
    onEditClick,
    onDeleteClick,
    onRestoreClick,
  }: MovieGridProps) => {
    return (
      <section
        className={`grid gap-4 animate-fade-in transition-all duration-300 ${
          viewMode === "grid"
            ? "grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6"
            : "grid-cols-1"
        }`}
        aria-label={`Movies displayed in ${viewMode} view`}
        role="region"
      >
        {movies.map((movie, index) =>
          viewMode === "grid" ? (
            // Grid View Card
            <Card
              key={movie.id}
              className={`glass-effect border backdrop-blur-xl hover:glass-effect-strong transition-all duration-300 group overflow-hidden relative ${
                movie.is_deleted
                  ? "border-gray-500/30 hover:border-gray-400/50 hover:shadow-xl hover:shadow-gray-500/10"
                  : "border-primary/20 hover:border-primary/40 hover:shadow-xl hover:shadow-primary/10"
              } hover:scale-105 hover-lift`}
              style={staggeredAnimations.fadeIn(index, 50)}
            >
              <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-primary/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              <div className="relative bg-gradient-to-br from-gray-900/50 to-gray-800/50">
                <div className="aspect-[2/3] relative">
                  {movie.thumbnail ? (
                    <OptimizedImage
                      src={movie.thumbnail}
                      alt={movie.name}
                      fill
                      sizes="(max-width: 640px) 50vw, (max-width: 768px) 33vw, (max-width: 1024px) 25vw, (max-width: 1280px) 20vw, 16vw"
                      className={`object-cover group-hover:scale-105 transition-all duration-300 ${
                        movie.is_deleted ? "grayscale opacity-70" : ""
                      }`}
                      onLoadError={() => {
                        // Handle load error if needed
                      }}
                      fallbackComponent={
                        <div
                          className={`w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-900/80 to-gray-800/80 ${
                            movie.is_deleted ? "grayscale opacity-70" : ""
                          }`}
                        >
                          <div className="text-center p-4">
                            <div className="p-3 bg-primary/20 rounded-full mx-auto mb-3 glass-effect">
                              <Film className="h-8 w-8 text-primary" />
                            </div>
                            <div className="text-xs text-gray-400 font-medium">
                              No Poster
                            </div>
                          </div>
                        </div>
                      }
                    />
                  ) : null}

                  {/* Enhanced Fallback placeholder */}
                  <div
                    className={`w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-900/80 to-gray-800/80 ${
                      movie.thumbnail ? "hidden" : "flex"
                    } ${movie.is_deleted ? "grayscale opacity-70" : ""}`}
                    style={{
                      display: movie.thumbnail ? "none" : "flex",
                    }}
                  >
                    <div className="text-center p-4">
                      <div className="p-3 bg-primary/20 rounded-full mx-auto mb-3 glass-effect">
                        <Film className="h-8 w-8 text-primary" />
                      </div>
                      <div className="text-xs text-gray-400 font-medium">
                        No Poster
                      </div>
                    </div>
                  </div>

                  {/* Status Badge - Top Left */}
                  <div className="absolute top-2 left-2 z-10">
                    {getStatusBadge(movie)}
                  </div>

                  {/* Duration Badge - Top Right */}
                  <div className="absolute top-2 right-2 z-10">
                    <div className="flex items-center gap-1 bg-black/70 backdrop-blur-sm rounded-lg px-2 py-1">
                      <Clock className="h-3 w-3 text-gray-300" />
                      <span className="text-xs text-gray-300 font-medium">
                        {movie.duration}m
                      </span>
                    </div>
                  </div>

                  {/* Hover overlay with quick actions */}
                  <div className="absolute inset-0 bg-black/60 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-all duration-300 flex items-center justify-center">
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        onClick={() => onEditClick(movie)}
                        className="bg-blue-600/90 hover:bg-blue-500 text-white border-blue-500/50 shadow-lg backdrop-blur-sm"
                        aria-label={`Edit movie: ${movie.name}`}
                        title={`Edit movie: ${movie.name}`}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      {movie.is_deleted ? (
                        <>
                          <Button
                            size="sm"
                            onClick={() => onRestoreClick(movie)}
                            className="bg-green-600/90 hover:bg-green-500 text-white border-green-500/50 shadow-lg backdrop-blur-sm"
                            aria-label={`Restore movie: ${movie.name}`}
                            title={`Restore movie: ${movie.name}`}
                          >
                            <RotateCcw className="h-4 w-4" />
                          </Button>
                          <Button
                            size="sm"
                            onClick={() => onDeleteClick(movie, "hard")}
                            className="bg-red-600/90 hover:bg-red-500 border-red-500/50 text-white shadow-lg backdrop-blur-sm"
                            aria-label={`Permanently delete movie: ${movie.name}`}
                            title={`Permanently delete movie: ${movie.name}`}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </>
                      ) : (
                        <Button
                          size="sm"
                          onClick={() => onDeleteClick(movie, "soft")}
                          className="bg-amber-600/90 hover:bg-amber-500 border-amber-500/50 text-white shadow-lg backdrop-blur-sm"
                          aria-label={`Archive movie: ${movie.name}`}
                          title={`Archive movie: ${movie.name}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Enhanced Movie Info Section */}
              <div className="p-3 space-y-2 relative z-10">
                {/* Movie Title */}
                <h3
                  className={`font-semibold text-sm leading-tight line-clamp-2 group-hover:text-primary transition-colors duration-300 ${
                    movie.is_deleted ? "text-gray-400" : "text-foreground"
                  }`}
                  title={movie.name}
                >
                  {movie.name}
                </h3>

                {/* Director */}
                <p
                  className={`text-xs ${
                    movie.is_deleted ? "text-gray-500" : "text-muted-foreground"
                  }`}
                  title={movie.director}
                >
                  {movie.director}
                </p>

                {/* Date Range */}
                <div
                  className={`flex items-center gap-1 text-xs ${
                    movie.is_deleted ? "text-gray-500" : "text-muted-foreground"
                  }`}
                >
                  <Calendar className="h-3 w-3 flex-shrink-0" />
                  <span className="truncate text-xs">
                    {formatDate(movie.from_date)} - {formatDate(movie.to_date)}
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
            </Card>
          ) : (
            // List View Card
            <Card
              key={movie.id}
              className={`glass-effect border backdrop-blur-xl hover:glass-effect-strong transition-all duration-300 group overflow-hidden relative ${
                movie.is_deleted
                  ? "border-gray-500/30 hover:border-gray-400/50"
                  : "border-primary/20 hover:border-primary/40"
              }`}
              style={staggeredAnimations.fadeIn(index, 50)}
            >
              <div className="flex items-center gap-4 p-4">
                {/* Movie Poster Thumbnail */}
                <div className="relative w-16 h-24 flex-shrink-0">
                  {movie.thumbnail ? (
                    <OptimizedImage
                      src={movie.thumbnail}
                      alt={movie.name}
                      fill
                      sizes="64px"
                      className={`object-cover rounded-lg ${
                        movie.is_deleted ? "grayscale opacity-70" : ""
                      }`}
                    />
                  ) : (
                    <div
                      className={`w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-900/80 to-gray-800/80 rounded-lg ${
                        movie.is_deleted ? "grayscale opacity-70" : ""
                      }`}
                    >
                      <Film className="h-6 w-6 text-primary" />
                    </div>
                  )}
                </div>

                {/* Movie Details */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between">
                    <div className="flex-1 min-w-0">
                      <h3
                        className={`font-semibold text-lg leading-tight truncate ${
                          movie.is_deleted ? "text-gray-400" : "text-foreground"
                        }`}
                      >
                        {movie.name}
                      </h3>
                      <p
                        className={`text-sm ${
                          movie.is_deleted
                            ? "text-gray-500"
                            : "text-muted-foreground"
                        }`}
                      >
                        Directed by {movie.director}
                      </p>

                      <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <Clock className="h-4 w-4" />
                          <span>{movie.duration}m</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Calendar className="h-4 w-4" />
                          <span>
                            {formatDate(movie.from_date)} -{" "}
                            {formatDate(movie.to_date)}
                          </span>
                        </div>
                      </div>

                      {/* Genres */}
                      {movie.gernes && movie.gernes.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-2">
                          {movie.gernes.slice(0, 4).map((genre) => (
                            <Badge
                              key={genre.id}
                              className={`text-xs ${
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
                          {movie.gernes.length > 4 && (
                            <Badge className="bg-gray-600/20 text-gray-400 border-gray-500/30 text-xs">
                              +{movie.gernes.length - 4}
                            </Badge>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Status and Actions */}
                    <div className="flex items-center gap-3 ml-4">
                      {getStatusBadge(movie)}
                      {movie.limited_age && (
                        <Badge
                          className={`${
                            movie.is_deleted
                              ? "bg-gray-600/90 text-white border-gray-500"
                              : "bg-gradient-to-r from-rose-600 to-pink-600 text-white border-rose-500"
                          }`}
                        >
                          {movie.limited_age}
                        </Badge>
                      )}

                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => onEditClick(movie)}
                          className="border-blue-600/50 text-blue-400 hover:bg-blue-600/20 hover:border-blue-500 hover:text-blue-300 transition-all duration-300"
                          aria-label={`Edit movie: ${movie.name}`}
                          title={`Edit movie: ${movie.name}`}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        {movie.is_deleted ? (
                          <>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => onRestoreClick(movie)}
                              className="border-green-600/50 text-green-400 hover:bg-green-600/20 hover:border-green-500 hover:text-green-300 transition-all duration-300"
                              aria-label={`Restore movie: ${movie.name}`}
                              title={`Restore movie: ${movie.name}`}
                            >
                              <RotateCcw className="h-4 w-4" />
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => onDeleteClick(movie, "hard")}
                              className="border-red-600/50 text-red-400 hover:bg-red-600/20 hover:border-red-500 hover:text-red-300 transition-all duration-300"
                              aria-label={`Permanently delete movie: ${movie.name}`}
                              title={`Permanently delete movie: ${movie.name}`}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </>
                        ) : (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => onDeleteClick(movie, "soft")}
                            className="border-amber-600/50 text-amber-400 hover:bg-amber-600/20 hover:border-amber-500 hover:text-amber-300 transition-all duration-300"
                            aria-label={`Archive movie: ${movie.name}`}
                            title={`Archive movie: ${movie.name}`}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          )
        )}
      </section>
    );
  }
);

MovieGrid.displayName = "MovieGrid";
