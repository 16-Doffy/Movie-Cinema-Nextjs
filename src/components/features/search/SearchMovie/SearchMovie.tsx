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
  const query = searchParams.get("q") || "";
  const [allMovies, setAllMovies] = useState<MovieSearchResult[]>([]);
  const [filtered, setFiltered] = useState<MovieSearchResult[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [searchInput, setSearchInput] = useState(query);
  const [currentPage, setCurrentPage] = useState(1);
  //const [itemsPerPage] = useState(10); 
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


  // const paginatedMovies = useMemo(() => {
  //   const startIndex = (currentPage - 1) * itemsPerPage;
  //   return filtered.slice(startIndex, startIndex + itemsPerPage);
  // }, [filtered, currentPage, itemsPerPage]);

  // Fetch danh sách phim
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
        setError("Không thể tải danh sách phim");
        console.error("Fetch movies error:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchMovies();
  }, [query, filterMovies]);

  // Cập nhật URL khi search thay đổi
  useEffect(() => {
    if (debouncedSearch !== query) {
      setCurrentPage(1); 
      router.replace(`/search?q=${encodeURIComponent(debouncedSearch)}`);
    }
  }, [debouncedSearch, query, router]);


  const handleSearch = (query: string) => {
    setSearchInput(query);
  };


  // const PaginationControls = () => {
  //   const totalPages = Math.ceil(filtered.length / itemsPerPage);

  //   return (
  //     <div className="flex items-center justify-center gap-2 mt-8">
  //       <button
  //         onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
  //         disabled={currentPage === 1}
  //         className="px-4 py-2 rounded bg-gray-200 hover:bg-gray-300 disabled:opacity-50"
  //       >
  //         Previous
  //       </button>

  //       {Array.from({ length: Math.min(totalPages, 5) }).map((_, i) => {
  //         let pageNum;
  //         if (totalPages <= 5) {
  //           pageNum = i + 1;
  //         } else if (currentPage <= 3) {
  //           pageNum = i + 1;
  //         } else if (currentPage >= totalPages - 2) {
  //           pageNum = totalPages - 4 + i;
  //         } else {
  //           pageNum = currentPage - 2 + i;
  //         }

  //         return (
  //           <button
  //             key={pageNum}
  //             onClick={() => setCurrentPage(pageNum)}
  //             className={`px-4 py-2 rounded ${
  //               currentPage === pageNum ? " text-black" : " hover:bg-gray-300"
  //             }`}
  //           >
  //             {pageNum}
  //           </button>
  //         );
  //       })}

  //       <button
  //         onClick={() =>
  //           setCurrentPage((prev) => Math.min(prev + 1, totalPages))
  //         }
  //         disabled={currentPage === totalPages}
  //         className="px-4 py-2 rounded bg-pink-600 hover:bg-gray-300 disabled:opacity-50"
  //       >
  //         Next
  //       </button>
  //     </div>
  //   );
  // };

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
        movies={filtered}
        query={query}
        loading={loading}
        error={error}
      />
{/* 
      {filtered.length > itemsPerPage && (
        <div className="mt-4 text-center text-gray-600">
          Hiển thị {paginatedMovies.length} trong tổng số {filtered.length} phim
        </div>
      )} */}

      {/* {filtered.length > itemsPerPage && <PaginationControls />} */}
    </div>
  );
}
