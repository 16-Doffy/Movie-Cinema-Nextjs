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
    <div className="min-h-screen bg-black text-white">
      {/* Custom CSS cho animations */}
      <style jsx>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        
        @keyframes shimmer {
          0% { background-position: -200% 0; }
          100% { background-position: 200% 0; }
        }
        
        @keyframes skeletonFloat {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-3px); }
        }
        
        @keyframes gradientShift {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        
        .animate-fadeIn {
          animation: fadeIn 0.4s ease-out forwards;
          opacity: 0;
        }
        
        .skeleton-shimmer {
          background-size: 200% 100%;
          animation: shimmer 2s infinite ease-in-out;
        }
        
        .skeleton-card {
          animation: skeletonFloat 3s ease-in-out infinite;
          border: 1px solid rgba(63, 63, 70, 0.3);
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        }
        
        .skeleton-card:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 25px rgba(0, 0, 0, 0.2);
          transition: all 0.3s ease;
        }
      `}</style>

      <div className="bg-zinc-900 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
            <div>
              <h1 className="text-3xl font-bold text-white">WikiActor</h1>
              <p className="text-gray-300 mt-1">Explore the world of actors</p>
            </div>

            <div className="flex flex-col sm:flex-row items-center space-y-4 sm:space-y-0 sm:space-x-4">
              <SearchBar />
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setViewMode("grid")}
                  title="Grid View"
                  className={`p-2 rounded transition-all duration-200 ${viewMode === "grid"
                    ? "bg-blue-600 text-white shadow-lg"
                    : "bg-zinc-800 text-gray-300 hover:bg-zinc-700"
                    }`}
                >
                  <Grid size={24} />
                </button>
                <button
                  onClick={() => setViewMode("list")}
                  title="List View"
                  className={`p-2 rounded transition-all duration-200 ${viewMode === "list"
                    ? "bg-blue-600 text-white shadow-lg"
                    : "bg-zinc-800 text-gray-300 hover:bg-zinc-700"
                    }`}
                >
                  <List size={24} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {error ? (
          <ErrorMessage message={error} onRetry={refreshActors} />
        ) : (loading && displayActors.length === 0) ? (
          // Show skeleton chỉ khi loading lần đầu
          viewMode === "grid" ? renderSkeletonGrid() : renderSkeletonList()
        ) : displayActors.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-gray-400 text-xl">No actors found.</p>
            <p className="text-gray-500">Try different keywords or refresh the page.</p>
          </div>
        ) : (
          <>
            <div className="mb-4 text-sm text-gray-300 flex items-center justify-between">
              <span>Showing {displayActors.length} actors (Page {currentPage} / {totalPages})</span>
              {(isTransitioning || loading) && (
                <div className="flex items-center space-x-2 text-blue-400">
                  <LoadingSpinner />
                  <span className="text-xs">Loading...</span>
                </div>
              )}
            </div>
            
            {viewMode === "grid" ? renderActorGrid() : renderActorList()}
            
            {totalPages > 1 && renderPagination()}
          </>
        )}
      </div>
    </div>
  );
}