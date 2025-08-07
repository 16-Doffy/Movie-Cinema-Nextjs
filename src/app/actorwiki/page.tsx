"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import { useActors } from "@/hooks/features/useActorWiki";
import { Actor } from "@/api/modules/actors";
import { ActorCard } from "@/components/features/wikiactor/ActorCard";
import { SearchBar } from "@/components/features/wikiactor/SearchBar";
import { LoadingSpinner } from "@/components/features/wikiactor/LoadingSpinner";
import { ErrorMessage } from "@/components/features/wikiactor/ErrorMessage";
import { ChevronLeft, ChevronRight, Grid, List } from "lucide-react";
import { slugify } from "@/utils/slugify";

export default function ActorWikiPage() {
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [currentPage, setCurrentPage] = useState(1);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [displayActors, setDisplayActors] = useState<Actor[]>([]);
  const transitionTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const debounceTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const { actors, loading, error, totalPages, fetchActors, refreshActors } = useActors(currentPage, 8);
  const router = useRouter();

  // ✅ Smooth transition khi actors thay đổi
  useEffect(() => {
    if (!loading && actors.length > 0) {
      if (isTransitioning) {
        // Delay để hiển thị loading một chút
        transitionTimeoutRef.current = setTimeout(() => {
          setDisplayActors(actors);
          setIsTransitioning(false);
        }, 200);
      } else {
        setDisplayActors(actors);
      }
    }
    
    return () => {
      if (transitionTimeoutRef.current) {
        clearTimeout(transitionTimeoutRef.current);
      }
    };
  }, [actors, loading, isTransitioning]);

  // ✅ Fetch data khi currentPage thay đổi
  useEffect(() => {
    fetchActors(currentPage);
  }, [currentPage]);

  const handleActorClick = (actor: Actor) => {
    const slug = slugify(actor.name);
    router.push(`/actorwiki/${slug}`);
  };

  // ✅ Debounced page change để tránh spam click
  const handlePageChange = useCallback((page: number) => {
    if (page >= 1 && page <= totalPages && page !== currentPage && !isTransitioning) {
      // Clear timeout cũ nếu có
      if (debounceTimeoutRef.current) {
        clearTimeout(debounceTimeoutRef.current);
      }

      // Debounce 150ms
      debounceTimeoutRef.current = setTimeout(() => {
        setIsTransitioning(true);
        setCurrentPage(page);
      }, 150);
    }
  }, [currentPage, totalPages, isTransitioning]);

  // Cleanup timeouts
  useEffect(() => {
    return () => {
      if (debounceTimeoutRef.current) {
        clearTimeout(debounceTimeoutRef.current);
      }
      if (transitionTimeoutRef.current) {
        clearTimeout(transitionTimeoutRef.current);
      }
    };
  }, []);

  const renderPagination = () => {
    const pages = [];
    const maxVisiblePages = 5;

    let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));
    let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);

    if (endPage - startPage + 1 < maxVisiblePages) {
      startPage = Math.max(1, endPage - maxVisiblePages + 1);
    }

    for (let i = startPage; i <= endPage; i++) {
      pages.push(
        <button
          key={i}
          aria-label={`Go to page ${i}`}
          onClick={() => handlePageChange(i)}
          disabled={isTransitioning || loading}
          className={`px-3 py-2 mx-1 rounded text-sm transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed ${
            i === currentPage
              ? "bg-blue-600 text-white shadow-lg"
              : "bg-zinc-800 text-gray-300 hover:bg-zinc-700 hover:scale-105"
          }`}
        >
          {i}
        </button>
      );
    }

    return (
      <div className="flex justify-center items-center mt-8 space-x-2">
        <button
          onClick={() => handlePageChange(currentPage - 1)}
          disabled={currentPage === 1 || isTransitioning || loading}
          className="flex items-center px-3 py-2 bg-zinc-800 text-gray-300 rounded disabled:opacity-50 disabled:cursor-not-allowed hover:bg-zinc-700 transition-all duration-200"
          aria-label="Previous page"
        >
          <ChevronLeft size={20} />
        </button>
        {pages}
        <button
          onClick={() => handlePageChange(currentPage + 1)}
          disabled={currentPage === totalPages || isTransitioning || loading}
          className="flex items-center px-3 py-2 bg-zinc-800 text-gray-300 rounded disabled:opacity-50 disabled:cursor-not-allowed hover:bg-zinc-700 transition-all duration-200"
          aria-label="Next page"
        >
          <ChevronRight size={20} />
        </button>
      </div>
    );
  };

  const renderSkeletonGrid = () => (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {Array.from({ length: 8 }).map((_, i) => (
        <div 
          key={i} 
          className="bg-gradient-to-br from-zinc-800 to-zinc-900 rounded-lg overflow-hidden skeleton-card"
          style={{ 
            animationDelay: `${i * 150}ms`,
            minHeight: '280px'
          }}
        >
          {/* Image skeleton */}
          <div className="h-40 bg-gradient-to-r from-zinc-700 via-zinc-600 to-zinc-700 skeleton-shimmer relative">
            <div className="absolute inset-0 bg-gradient-to-t from-zinc-800/80 to-transparent" />
          </div>
          
          {/* Content skeleton */}
          <div className="p-4 space-y-3">
            <div className="h-5 bg-gradient-to-r from-zinc-700 via-zinc-600 to-zinc-700 rounded skeleton-shimmer" />
            <div className="h-3 bg-gradient-to-r from-zinc-700 via-zinc-600 to-zinc-700 rounded w-2/3 skeleton-shimmer" />
            <div className="flex space-x-2 pt-2">
              <div className="h-6 w-16 bg-gradient-to-r from-zinc-700 via-zinc-600 to-zinc-700 rounded-full skeleton-shimmer" />
              <div className="h-6 w-12 bg-gradient-to-r from-zinc-700 via-zinc-600 to-zinc-700 rounded-full skeleton-shimmer" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );

  const renderSkeletonList = () => (
    <div className="space-y-4">
      {Array.from({ length: 8 }).map((_, i) => (
        <div 
          key={i} 
          className="flex items-center p-4 bg-gradient-to-r from-zinc-800 to-zinc-900 rounded-lg overflow-hidden skeleton-card"
          style={{ animationDelay: `${i * 100}ms` }}
        >
          {/* Avatar skeleton */}
          <div className="w-16 h-16 rounded-full bg-gradient-to-br from-zinc-700 via-zinc-600 to-zinc-700 mr-4 flex-shrink-0 skeleton-shimmer" />
          
          {/* Content skeleton */}
          <div className="flex-1 space-y-3">
            <div className="h-5 bg-gradient-to-r from-zinc-700 via-zinc-600 to-zinc-700 rounded w-1/3 skeleton-shimmer" />
            <div className="h-4 bg-gradient-to-r from-zinc-700 via-zinc-600 to-zinc-700 rounded w-1/4 skeleton-shimmer" />
            <div className="flex space-x-4">
              <div className="h-3 bg-gradient-to-r from-zinc-700 via-zinc-600 to-zinc-700 rounded w-20 skeleton-shimmer" />
              <div className="h-3 bg-gradient-to-r from-zinc-700 via-zinc-600 to-zinc-700 rounded w-16 skeleton-shimmer" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );

  // ✅ Smooth fade transition cho grid
  const renderActorGrid = () => (
    <div 
      className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 transition-opacity duration-300 ${
        isTransitioning ? 'opacity-50' : 'opacity-100'
      }`}
      style={{ minHeight: '400px' }}
    >
      {displayActors.map((actor, index) => (
        <div
          key={actor.id}
          onClick={() => handleActorClick(actor)}
          className="cursor-pointer transition-all duration-300 transform hover:-translate-y-1 hover:shadow-lg animate-fadeIn"
          style={{ animationDelay: `${index * 50}ms` }}
        >
          <ActorCard actor={actor} />
        </div>
      ))}
    </div>
  );

  // ✅ Smooth fade transition cho list
  const renderActorList = () => (
    <div 
      className={`space-y-4 transition-opacity duration-300 ${
        isTransitioning ? 'opacity-50' : 'opacity-100'
      }`}
      style={{ minHeight: '400px' }}
    >
      {displayActors.map((actor, index) => (
        <div
          key={actor.id}
          onClick={() => handleActorClick(actor)}
          className="flex items-center p-4 bg-zinc-800 rounded-lg shadow-md cursor-pointer hover:shadow-lg transition-all duration-300 hover:bg-zinc-700 animate-fadeIn"
          style={{ animationDelay: `${index * 50}ms` }}
        >
          <div className="w-16 h-16 rounded-full overflow-hidden mr-4">
            <img
              src={actor.profile_image || "/default-avatar.png"}
              alt={actor.name}
              className="w-full h-full object-cover transition-opacity duration-500 ease-in-out opacity-0"
              onLoad={(e) => e.currentTarget.classList.remove("opacity-0")}
              onError={(e) => {
                const target = e.target as HTMLImageElement;
                target.src = "/default-avatar.png";
              }}
            />
          </div>
          <div className="flex-1">
            <h3 className="font-bold text-lg text-white">{actor.name}</h3>
            {actor.stage_name && <p className="text-gray-200">Stage Name: {actor.stage_name}</p>}
            <div className="flex items-center space-x-4 text-sm text-gray-400 mt-1">
              <span>{actor.nationality}</span>
              <span>{actor.gender === "male" ? "Male" : "Female"}</span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900 text-white">
      {/* Enhanced Header with Gradient and Glass Effect */}
      <div className="relative bg-gradient-to-r from-red-900/20 via-black/80 to-red-900/20 backdrop-blur-xl border-b border-red-500/20">
        {/* Background Pattern */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(255,255,255,0.05)_1px,transparent_0)] bg-[length:20px_20px]"></div>
        
        <div className="relative max-w-7xl mx-auto px-3 sm:px-4 lg:px-6 xl:px-8 py-6 sm:py-8 lg:py-12">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-6 lg:space-y-0 gap-4">
            <div className="text-center lg:text-left">
              <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-bold bg-gradient-to-r from-red-400 via-white to-red-400 bg-clip-text text-transparent leading-tight">
                WikiActor
              </h1>
              <p className="text-gray-300 mt-2 text-base sm:text-lg lg:text-xl max-w-md mx-auto lg:mx-0">
                Discover the stars behind your favorite movies
              </p>
              <div className="flex items-center justify-center lg:justify-start gap-2 mt-3 flex-wrap">
                <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
                <span className="text-xs sm:text-sm text-gray-400">Explore • Discover • Connect</span>
                <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center space-y-4 sm:space-y-0 sm:space-x-4 w-full lg:w-auto">
              <div className="w-full sm:w-auto">
                <SearchBar />
              </div>
              <div className="flex items-center space-x-1 sm:space-x-2 bg-black/30 backdrop-blur-sm rounded-xl p-1 border border-red-500/20 shrink-0">
                <button
                  onClick={() => setViewMode("grid")}
                  title="Grid View"
                  className={`p-2 sm:p-3 rounded-lg transition-all duration-300 ${
                    viewMode === "grid" 
                      ? "bg-gradient-to-r from-red-600 to-red-700 text-white shadow-lg shadow-red-500/25" 
                      : "text-gray-300 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <Grid size={16} className="sm:w-5 sm:h-5" />
                </button>
                <button
                  onClick={() => setViewMode("list")}
                  title="List View"
                  className={`p-2 sm:p-3 rounded-lg transition-all duration-300 ${
                    viewMode === "list" 
                      ? "bg-gradient-to-r from-red-600 to-red-700 text-white shadow-lg shadow-red-500/25" 
                      : "text-gray-300 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <List size={16} className="sm:w-5 sm:h-5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Enhanced Content Area */}
      <div className="relative max-w-7xl mx-auto px-3 sm:px-4 lg:px-6 xl:px-8 py-8 sm:py-12 lg:py-16">
        {loading ? (
          renderSkeletonGrid()
        ) : error ? (
          <ErrorMessage message={error} onRetry={refreshActors} />
        ) : actors.length === 0 ? (
          <div className="text-center py-12 sm:py-16 lg:py-20">
            <div className="max-w-sm sm:max-w-md mx-auto px-4">
              <div className="w-16 h-16 sm:w-20 sm:h-20 lg:w-24 lg:h-24 mx-auto mb-4 sm:mb-6 bg-gradient-to-br from-red-500/20 to-red-600/20 rounded-full flex items-center justify-center border border-red-500/30">
                <Grid className="w-8 h-8 sm:w-10 sm:h-10 lg:w-12 lg:h-12 text-red-400" />
              </div>
              <h3 className="text-xl sm:text-2xl lg:text-3xl font-bold text-white mb-2 sm:mb-3">No actors found</h3>
              <p className="text-gray-400 mb-4 sm:mb-6 text-sm sm:text-base">Try different keywords or refresh the page to discover amazing actors.</p>
              <button 
                onClick={refreshActors}
                className="px-4 sm:px-6 py-2 sm:py-3 bg-gradient-to-r from-red-600 to-red-700 text-white rounded-lg hover:from-red-700 hover:to-red-800 transition-all duration-300 shadow-lg shadow-red-500/25 text-sm sm:text-base"
              >
                Refresh Page
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* Enhanced Stats Bar */}
            <div className="mb-6 sm:mb-8 p-3 sm:p-4 lg:p-6 bg-gradient-to-r from-black/40 via-red-900/10 to-black/40 backdrop-blur-sm rounded-xl border border-red-500/20">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4">
                <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 sm:w-3 sm:h-3 bg-green-500 rounded-full animate-pulse"></div>
                    <span className="text-xs sm:text-sm text-gray-300">
                      Showing <span className="text-white font-semibold">{actors.length}</span> actors
                    </span>
                  </div>
                  <div className="hidden sm:block w-px h-4 bg-gray-600"></div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs sm:text-sm text-gray-400">
                      Page <span className="text-red-400 font-semibold">{currentPage}</span> of <span className="text-red-400 font-semibold">{totalPages}</span>
                    </span>
                  </div>
                </div>
                <div className="text-xs text-gray-500 bg-black/30 px-2 sm:px-3 py-1 rounded-full w-fit">
                  {viewMode === "grid" ? "Grid View" : "List View"}
                </div>
              </div>
            </div>

            {/* Actor Content */}
            <div className="relative">
              {viewMode === "grid" ? renderActorGrid() : renderActorList()}
            </div>

            {/* Enhanced Pagination */}
            {totalPages > 1 && (
              <div className="mt-8 sm:mt-12 flex justify-center px-4">
                <div className="bg-black/40 backdrop-blur-sm rounded-xl p-2 sm:p-3 border border-red-500/20 max-w-full overflow-x-auto">
                  <div className="min-w-fit">
                    {renderPagination()}
                  </div>
                </div>
              </div>
            )}
          </>
        )}

        {/* Enhanced Loading Overlay */}
        {isTransitioning && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-black/80 backdrop-blur-xl rounded-xl p-6 sm:p-8 border border-red-500/30 max-w-sm w-full mx-auto">
              <LoadingSpinner />
              <p className="text-white mt-4 text-center text-sm sm:text-base">Loading actors...</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}