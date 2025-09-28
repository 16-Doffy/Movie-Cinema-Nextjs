"use client";
import { useEffect, useState, useCallback, useMemo } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { MovieSearchResult } from "./SearchMovie.types";
import SearchResults from "../SearchResults/SearchResults";
import { useDebounce } from "@/hooks";
import SearchBar from "../SearchBar";
import styles from "../SearchMovie/SearchMovie.styles";
import { getAllMovies } from "@/api/modules/search";

export default function SearchPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const query = searchParams.get("q") || ""; //// Lấy giá trị tham số `q` từ URL (ví dụ: `/search?q=Avengers`)
  const [allMovies, setAllMovies] = useState<MovieSearchResult[]>([]);
  const [filtered, setFiltered] = useState<MovieSearchResult[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [searchInput, setSearchInput] = useState(query);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(8);
  const debouncedSearch = useDebounce(searchInput, 500);

  const sortMovies = useCallback((movies: MovieSearchResult[]) => {
    return [...movies].sort((a, b) => {
      if (a.id !== b.id) {
        return a.id - b.id;
      }
      return new Date(b.from_date).getTime() - new Date(a.to_date).getTime();
    });
  }, []);

  const filterMovies = useCallback(
    (query: string, movies: MovieSearchResult[]) => {
      if (!query) return sortMovies(movies);

      const lowerQuery = query.toLowerCase();
      const filtered = movies.filter((movie) => {
        const name = movie.name?.toLowerCase() || "";
        return name.includes(lowerQuery);
      });

      return sortMovies(filtered);
    },
    [sortMovies]
  );

  const paginatedMovies = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filtered.slice(startIndex, startIndex + itemsPerPage);
  }, [filtered, currentPage, itemsPerPage]);

  // Fetch movie list
  useEffect(() => {
    const fetchMovies = async () => {
      try {
        setLoading(true);
        const movies = await getAllMovies();
        const activeMovies = movies.filter(
          (movie) => movie.is_deleted !== true
        );

        if (activeMovies.length > 0) {
          const sortedAndFilteredMovies = filterMovies(query, activeMovies);
          setFiltered(sortedAndFilteredMovies);
          setAllMovies(activeMovies);
        } else {
          setFiltered([]);
        }
      } catch (error) {
        setError("Can't download movie lists");
        console.error("Fetch movies error:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchMovies();
  }, [query, filterMovies]);

  // Update URL when search changes
  useEffect(() => {
    if (debouncedSearch !== query) {
      setCurrentPage(1);
      router.replace(`/search?q=${encodeURIComponent(debouncedSearch)}`);
    }
  }, [debouncedSearch, query, router]);

  const handleSearch = (query: string) => {
    setSearchInput(query);
  };

  const PaginationControls = () => {
    const totalPages = Math.ceil(filtered.length / itemsPerPage);

    return (
      <div className="flex items-center justify-center gap-1 sm:gap-2 mt-6 sm:mt-8 px-2">
        <button
          onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
          disabled={currentPage === 1}
          className="px-2 sm:px-4 py-1 sm:py-2 text-sm sm:text-base font-sans rounded bg-gradient-to-r from-pink-500 to-slate-800 hover:bg-red-500 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <span className="hidden sm:inline">Previous</span>
          <span className="sm:hidden">Prev</span>
        </button>

        {Array.from({ length: Math.min(totalPages, 5) }).map((_, i) => {
          let pageNum;
          if (totalPages <= 5) {
            pageNum = i + 1;
          } else if (currentPage <= 3) {
            pageNum = i + 1;
          } else if (currentPage >= totalPages - 2) {
            pageNum = totalPages - 4 + i;
          } else {
            pageNum = currentPage - 2 + i;
          }

          return (
            <button
              key={pageNum}
              onClick={() => setCurrentPage(pageNum)}
              className={`px-2 sm:px-4 py-1 sm:py-2 text-sm sm:text-base rounded ${
                currentPage === pageNum
                  ? "text-black bg-slate-500"
                  : "hover:bg-pink-700"
              }`}
            >
              {pageNum}
            </button>
          );
        })}

        <button
          onClick={() =>
            setCurrentPage((prev) => Math.min(prev + 1, totalPages))
          }
          disabled={currentPage === totalPages}
          className="px-2 sm:px-4 py-1 sm:py-2 text-sm sm:text-base font-sans rounded bg-gradient-to-l from-pink-500 to-slate-800 hover:bg-red-500 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Next
        </button>
      </div>
    );
  };

  return (
    <div className={styles.container}>
      <div className={styles.containSearchBar}>
        <SearchBar
          initialValue={query}
          onSearchAction={handleSearch}
          instantSearch
        />
      </div>

      <SearchResults
        movies={paginatedMovies}
        query={query}
        loading={loading}
        error={error}
      />

      {filtered.length > itemsPerPage && (
        <div className="mt-3 sm:mt-4 text-center text-gray-600 text-sm sm:text-base px-2">
          Showing {paginatedMovies.length} of {filtered.length} movies
        </div>
      )}

      {filtered.length > itemsPerPage && <PaginationControls />}
    </div>
  );
}
