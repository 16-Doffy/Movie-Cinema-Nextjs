"use client";

import { slugify } from "@/utils/slugify";
import { FC, useState, useCallback, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Search, X } from "lucide-react";
import { useActorSearch } from "@/hooks/features/useActorWiki";

export const SearchBar: FC = () => {
  const [query, setQuery] = useState("");
  const [showResults, setShowResults] = useState(false);
  const { searchResults, searching, searchError, searchActors, clearSearch } = useActorSearch();
  const router = useRouter();

  // ✅ Debounce search input
  useEffect(() => {
    const delay = setTimeout(() => {
      if (query.trim()) {
        searchActors(query);
        setShowResults(true);
      } else {
        clearSearch();
        setShowResults(false);
      }
    }, 300);

    return () => clearTimeout(delay); // cleanup
  }, [query]);

  const handleSelectActor = (actorResult: { id: number; name: string }) => {
    if (!actorResult?.name) return;
    const slug = slugify(actorResult.name);
    router.push(`/actorwiki/${slug}`);
    clearSearchInput(); // ✅ reset sau khi chọn
  };

  const clearSearchInput = () => {
    setQuery("");
    setShowResults(false);
    clearSearch();
  };

  return (
    <div className="relative w-full max-w-md mx-auto">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
        <input
          type="text"
          placeholder="Search..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="w-full pl-10 pr-10 py-2 border border-zinc-700 bg-zinc-900 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
        {query && (
          <button
            onClick={clearSearchInput}
            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-200"
          >
            <X size={20} />
          </button>
        )}
      </div>

      {showResults && (
        <div className="absolute top-full left-0 right-0 mt-1 bg-zinc-800 border border-zinc-700 rounded-lg shadow-lg z-10 max-h-60 overflow-y-auto">
          {searching && <div className="p-3 text-center text-gray-400">Searching...</div>}
          {searchError && <div className="p-3 text-center text-red-400">{searchError}</div>}
          {!searching && !searchError && searchResults.length === 0 && query && (
            <div className="p-3 text-center text-gray-400">No actor found.</div>
          )}
          {searchResults.map((actor) => (
            <div
              key={actor.id}
              onClick={() => handleSelectActor(actor)}
              className="p-3 hover:bg-zinc-700 cursor-pointer border-b border-zinc-700 last:border-b-0"
            >
              <div className="font-medium text-white">{actor.name}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
