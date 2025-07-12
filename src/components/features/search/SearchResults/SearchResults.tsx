"use client";
import { SearchResultsProps } from "./SearchResults.types";
import MovieCard from "../MovieCard/MovieCard";
import styles from "./SearchResults.styles";
import { Loader2, TicketsPlane } from "lucide-react";
import Link from "next/link";

const SearchResults = ({
  movies = [],
  query,
  loading,
  error,
}: SearchResultsProps) => {
  if (loading) {
    return (
      <div className={styles.containerLoading}>
        <Loader2 className={styles.loading2} />
        <p className={styles.loadingResult}>Đang tải kết quả...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles.containerError}>
        <h3 className={styles.error}>{error}</h3>
        <p className={styles.errorResult}>
          Vui lòng thử lại sau hoặc kiểm tra kết nối mạng
        </p>
      </div>
    );
  }

  return (
    <div className={styles.Container} suppressHydrationWarning>
      <h2 className={styles.Containerh2}>
        {query ? `Kết quả tìm kiếm cho "${query}"` : "Danh sách phim hiện có"}
        <span className={styles.ContainerResult}>
          ({movies.length} kết quả)
        </span>
      </h2>
      <Link href="/booking">
        <span className="text-2xl text-white font-bold hover:scale-110 inline-flex items-center  ease-in-out duration-300">
          Đặt vé ngay{" "}
          <TicketsPlane className="animate-pulse ml-2 text-red-500" />
        </span>
      </Link>

      {movies.length > 0 ? (
        <div className={styles.movieGrid}>
          {movies.map((movie) => (
            <MovieCard key={movie.id} movie={movie} />
          ))}
        </div>
      ) : query ? (
        <div className={styles.containerNotify}>
          <h3 className={styles.h3}>
            Không tìm thấy phim phù hợp với "{query}"
          </h3>
          <p className={styles.p}>
            Thử với từ khóa khác hoặc kiểm tra chính tả
          </p>
        </div>
      ) : (
        <div className={styles.notifyError}>
          <h3 className={styles.not1}>Hiện không có phim nào</h3>
          <p className={styles.not2}>Vui lòng quay lại sau</p>
        </div>
      )}
    </div>
  );
};

export default SearchResults;
