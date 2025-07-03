"use client";
import { useEffect, useState, useCallback, useMemo } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { getAllMovies } from "@/api/modules/search";
import { MovieSearchResult } from "./SearchMovie.types";
import SearchResults from "../SearchResults/SearchResults";
import { useDebounce } from "@/hooks";
import SearchBar from "../SearchBar";
import styles from "../SearchMovie/SearchMovie.styles";

const MOVIES_PER_PAGE = 8; // Số phim mỗi trang

export default function SearchPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const query = searchParams.get("q") || "";
  const [allMovies, setAllMovies] = useState<MovieSearchResult[]>([]);
  const [filtered, setFiltered] = useState<MovieSearchResult[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [searchInput, setSearchInput] = useState(query);
  const [currentPage, setCurrentPage] = useState(1); // Thêm state cho trang hiện tại
  const debouncedSearch = useDebounce(searchInput, 2000);

  // Tính toán phim hiển thị trên trang hiện tại
  const paginatedMovies = useMemo(() => {
    const startIndex = (currentPage - 1) * MOVIES_PER_PAGE;
    return filtered.slice(startIndex, startIndex + MOVIES_PER_PAGE);
  }, [filtered, currentPage]);

  // Tính tổng số trang
  const totalPages = Math.ceil(filtered.length / MOVIES_PER_PAGE);

  const sortMovies = useCallback((movies: MovieSearchResult[]) => {
    return [...movies].sort((a, b) => {
      const aHasBanner = a.banner && a.banner !== "N/A";
      const bHasBanner = b.banner && b.banner !== "N/A";

      const aIsInRange = a.id >= 1 && a.id <= 5;
      const bIsInRange = b.id >= 1 && b.id <= 5;

      if (aIsInRange && !bIsInRange) return -1;
      if (!aIsInRange && bIsInRange) return 1;
      return 0;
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

  useEffect(() => {
    const fetchMovies = async () => {
      try {
        setLoading(true);
        const movies = await getAllMovies();
        if (movies.length > 0) {
          const sortedAndFilteredMovies = filterMovies(query, movies);
          setFiltered(sortMovies(sortedAndFilteredMovies));
          setCurrentPage(1); // Reset về trang 1 khi có kết quả tìm kiếm mới
        }
      } catch (error) {
        setError("Không thể tải danh sách phim");
      } finally {
        setLoading(false);
      }
    };
    fetchMovies();
  }, [query, filterMovies]);

  useEffect(() => {
    if (debouncedSearch !== query) {
      router.replace(`/search?q=${encodeURIComponent(debouncedSearch)}`);
    }
  }, [debouncedSearch, query, router]);

  const handleSearch = (query: string) => {
    setSearchInput(query);
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: "smooth" }); // Cuộn lên đầu trang khi chuyển trang
  };

  return (
    <div className={styles.container}>
      <div className={styles.containSearchBar}>
        <SearchBar initialValue={query} onSearchAction={handleSearch} />
      </div>

      <SearchResults
        movies={paginatedMovies} // Truyền paginatedMovies thay vì filtered
        query={query}
        loading={loading}
        error={error}
      />

      {/* Thêm Pagination */}
      {filtered.length > MOVIES_PER_PAGE && (
        <div className="flex justify-center mt-8 mb-12">
          <div className="flex items-center space-x-2">
            {/* Nút Previous */}
            <button
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1}
              className={`px-4 py-2 border rounded-md ${
                currentPage === 1
                  ? "bg-gray-200 text-gray-500 cursor-not-allowed"
                  : "bg-white text-gray-700 hover:bg-gray-50"
              }`}
            >
              Previous
            </button>

            {/* Các số trang */}
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <button
                key={page}
                onClick={() => handlePageChange(page)}
                className={`px-4 py-2 border rounded-md ${
                  currentPage === page
                    ? "bg-blue-500 text-white hover:bg-blue-600"
                    : "bg-white text-gray-700 hover:bg-gray-50"
                }`}
              >
                {page}
              </button>
            ))}

            {/* Nút Next */}
            <button
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
              className={`px-4 py-2 border rounded-md ${
                currentPage === totalPages
                  ? "bg-gray-200 text-gray-500 cursor-not-allowed"
                  : "bg-white text-white hover:bg-gray-800"
              }`}
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
