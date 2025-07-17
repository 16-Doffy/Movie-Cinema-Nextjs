"use client";

import { useState } from "react";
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
  const [isPageChanging, setIsPageChanging] = useState(false);
  const { actors, loading, error, totalPages, currentPage, fetchActors, refreshActors } = useActors(1, 12);
  const router = useRouter();

  const handleActorClick = (actor: Actor) => {
    const slug = slugify(actor.name);
    router.push(`/actorwiki/${slug}`);
  };

  const handlePageChange = async (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setIsPageChanging(true);
      await fetchActors(page);
      setIsPageChanging(false);
    }
  };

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
          className={`px-3 py-2 mx-1 rounded text-sm ${
            i === currentPage ? "bg-blue-600 text-white" : "bg-zinc-800 text-gray-300 hover:bg-zinc-700"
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
          disabled={currentPage === 1}
          className="flex items-center px-3 py-2 bg-zinc-800 text-gray-300 rounded disabled:opacity-50 hover:bg-zinc-700"
          aria-label="Previous page"
        >
          <ChevronLeft size={20} />
        </button>
        {pages}
        <button
          onClick={() => handlePageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
          className="flex items-center px-3 py-2 bg-zinc-800 text-gray-300 rounded disabled:opacity-50 hover:bg-zinc-700"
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
        <div key={i} className="bg-zinc-800 h-48 rounded-lg animate-pulse" />
      ))}
    </div>
  );

  const renderActorGrid = () => (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {actors.map((actor) => (
        <div
          key={actor.id}
          onClick={() => handleActorClick(actor)}
          className="cursor-pointer transition-transform transform hover:-translate-y-1 hover:shadow-lg"
        >
          <ActorCard actor={actor} />
        </div>
      ))}
    </div>
  );

  const renderActorList = () => (
    <div className="space-y-4">
      {actors.map((actor) => (
        <div
          key={actor.id}
          onClick={() => handleActorClick(actor)}
          className="flex items-center p-4 bg-zinc-800 rounded-lg shadow-md cursor-pointer hover:shadow-lg transition-shadow"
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
                  className={`p-2 rounded ${viewMode === "grid" ? "bg-blue-600 text-white" : "bg-zinc-800 text-gray-300 hover:bg-zinc-700"}`}
                >
                  <Grid size={24} />
                </button>
                <button
                  onClick={() => setViewMode("list")}
                  title="List View"
                  className={`p-2 rounded ${viewMode === "list" ? "bg-blue-600 text-white" : "bg-zinc-800 text-gray-300 hover:bg-zinc-700"}`}
                >
                  <List size={24} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {loading ? (
          renderSkeletonGrid()
        ) : error ? (
          <ErrorMessage message={error} onRetry={refreshActors} />
        ) : actors.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-gray-400 text-xl">No actors found.</p>
            <p className="text-gray-500">Try different keywords or refresh the page.</p>
          </div>
        ) : (
          <>
            <div className="mb-4 text-sm text-gray-300">
              Showing {actors.length} actors (Page {currentPage} / {totalPages})
            </div>
            {viewMode === "grid" ? renderActorGrid() : renderActorList()}
            {totalPages > 1 && renderPagination()}
          </>
        )}

        {isPageChanging && (
          <div className="flex justify-center mt-4">
            <LoadingSpinner />
          </div>
        )}
      </div>
    </div>
  );
}
